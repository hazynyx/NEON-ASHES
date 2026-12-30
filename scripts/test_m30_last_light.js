import puppeteer from 'puppeteer-core';
import path from 'path';
import fs from 'fs';

const screenshotDir = path.resolve('screenshots');
fs.mkdirSync(screenshotDir, { recursive: true });

function assert(condition, message) {
  if (!condition) {
    console.error(`  FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`  PASS: ${message}`);
}

async function advanceDialogueAndCollect(page, maxSteps = 10) {
  const lines = [];
  for (let i = 0; i < maxSteps; i++) {
    const state = await page.evaluate(() => {
      if (!window.game.dialogueMgr.isActive) return null;
      const line = window.game.dialogueMgr.currentLines?.[window.game.dialogueMgr.lineIndex] || null;
      return line ? { speaker: line.speaker, text: line.text } : null;
    });
    if (!state) {
      const stillOpen = await page.evaluate(() => window.game.dialogueMgr.isActive);
      if (!stillOpen) break;
    } else {
      lines.push(state);
    }
    await page.evaluate(() => window.game.dialogueMgr.advanceDialogue());
    await new Promise(r => setTimeout(r, 60));
  }
  return lines;
}

async function pressKey(page, code) {
  await page.evaluate(c => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true }));
  }, code);
  await new Promise(r => setTimeout(r, 120));
}

async function testEndingCombo(page, crossFate, ledgerChoice, expectedHarlanSnippet, expectedCrossSpeaker, expectedTitleSnippet, saveShots = false) {
  console.log(`\n--- Testing M30 combo: cross=${crossFate}, ledger=${ledgerChoice} ---`);
  const startCash = await page.evaluate(({ cf, lc }) => {
    window.game.hud.dismissMissionResult();
    window.game.campaignComplete = false;
    window.game.m28CrossFate = cf;
    window.game.m29LedgerChoice = lc;
    window.game.lighting.timeOfDay = 21.5; // Night before dawn shift
    window.game.lighting.update(0, window.game.player.position);
    window.game.debugMenu.warpToMission('M30', 0);
    return window.game.player.cash;
  }, { cf: crossFate, lc: ledgerChoice });
  await new Promise(r => setTimeout(r, 160));

  // Verify Chief Harlan custom mesh + Lena/Mara/Ward staged at plaza
  const setupCheck = await page.evaluate(() => {
    const harlan = window.game.npcMgr.npcs.find(n => n.data.id === 'chief_harlan');
    const lena = window.game.npcMgr.npcs.find(n => n.data.id === 'lena_voss');
    const mara = window.game.npcMgr.npcs.find(n => n.data.id === 'mara_vale');
    const ward = window.game.npcMgr.npcs.find(n => n.data.id === 'detective_ward');
    const prompt = window.game.determineInteraction();
    return {
      harlanChildren: harlan?.mesh.children.length || 0,
      harlanHasCustom: Boolean(harlan && harlan.mesh.children.length >= 16),
      lenaZ: lena?.mesh.position.z,
      maraZ: mara?.mesh.position.z,
      wardZ: ward?.mesh.position.z,
      prompt
    };
  });
  assert(setupCheck.harlanHasCustom, `Chief Harlan custom dress-uniform mesh built (${setupCheck.harlanChildren} parts)`);
  assert(
    setupCheck.lenaZ < -80 && setupCheck.maraZ < -80 && setupCheck.wardZ < -80,
    `Finale plaza allies staged: Lena(${setupCheck.lenaZ}), Mara(${setupCheck.maraZ}), Ward(${setupCheck.wardZ})`
  );
  assert(
    setupCheck.prompt?.key === 'E' && /Harlan/i.test(setupCheck.prompt?.text || ''),
    `M30 prompt yields to bespoke [E] Harlan confrontation (got ${JSON.stringify(setupCheck.prompt)})`
  );

  if (saveShots) {
    await page.screenshot({ path: path.join(screenshotDir, 'm30_harlan_plaza.png') });
  }

  // Trigger confrontation dialogue
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 120));
  const lines = await advanceDialogueAndCollect(page);
  const fullText = lines.map(l => `${l.speaker}: ${l.text}`).join(' | ');
  assert(lines.length === 5, `Harlan confrontation has 5 dialogue lines (got ${lines.length})`);
  assert(fullText.toLowerCase().includes(expectedHarlanSnippet.toLowerCase()), `Dialogue references M29 ledger=${ledgerChoice} ("${expectedHarlanSnippet}")`);
  assert(lines.some(l => l.speaker === expectedCrossSpeaker), `Dialogue references M28 cross=${crossFate} via speaker ${expectedCrossSpeaker}`);

  // Stage 2: Read Vespera Chronicle Epilogue modal
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  const modalInfo = await page.evaluate(() => ({
    open: window.game.hud.isEvidenceOpen,
    title: document.querySelector('.evidence-title')?.innerText || ''
  }));
  assert(modalInfo.open, 'M30 Vespera Chronicle epilogue modal opened');
  assert(modalInfo.title.toUpperCase().includes(expectedTitleSnippet), `Epilogue modal matches ${ledgerChoice} ("${modalInfo.title}")`);
  if (saveShots) {
    await page.screenshot({ path: path.join(screenshotDir, 'm30_chronicle_epilogue.png') });
  }

  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 180));

  // Verify morning dawn lighting shift (06:45)
  const dawnState = await page.evaluate(() => ({
    timeOfDay: window.game.lighting.timeOfDay,
    campaignComplete: window.game.campaignComplete,
    currentObjId: window.game.missionMgr.getCurrentObjective()?.id
  }));
  assert(dawnState.timeOfDay >= 6.5 && dawnState.timeOfDay < 8.0, `Dawn lighting shifted cleanly (timeOfDay=${dawnState.timeOfDay})`);
  assert(dawnState.campaignComplete === true, 'campaignComplete set to true');
  assert(dawnState.currentObjId === 'm30_final_walk', `Advanced to m30_final_walk (got ${dawnState.currentObjId})`);

  // Stage 3: Walk into the dawn down Central Avenue
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, -72), Math.PI);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 220));
  if (saveShots) {
    await page.screenshot({ path: path.join(screenshotDir, 'm30_dawn_walk.png') });
  }

  const endState = await page.evaluate(() => ({
    completed: window.game.missionMgr.completedMissions.has('M30'),
    cash: window.game.player.cash
  }));
  assert(endState.completed === true, 'M30 completed on final dawn walk');
  assert(endState.cash === startCash + 20000, `+$20,000 finale reward applied (${startCash} -> ${endState.cash})`);
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Mission M30 (LAST LIGHT) Grand Finale Test Suite ');
  console.log('================================================================');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=angle', '--window-size=1280,720'],
    defaultViewport: { width: 1280, height: 720 }
  });

  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#start-game-btn', { timeout: 25000 });
  await page.click('#start-game-btn');
  await new Promise(r => setTimeout(r, 2000));

  await page.evaluate(() => {
    if (window.game.pauseMenu.isOpen()) window.game.pauseMenu.close();
    if (window.game.debugMenu.isOpen()) window.game.debugMenu.close();
    if (window.game.player.isInVehicle) window.game.vehicleMgr.exitVehicle(window.game.player);
  });

  await testEndingCombo(page, 'kill', 'release_all', 'dumped everything', 'KALEB', 'RELEASE EVERYTHING', true);
  await testEndingCombo(page, 'expose', 'selected', 'carved the list', 'MARA VALE', 'CONTROLLED DISCLOSURE', false);
  await testEndingCombo(page, 'leverage', 'authorities', 'Internal Affairs', 'DET. MARCUS WARD', 'BY THE BOOK', false);
  await testEndingCombo(page, 'kill', 'sell', 'took the money', 'KALEB', 'BLOOD MONEY', false);
  await testEndingCombo(page, 'expose', 'destroy', 'ash', 'MARA VALE', 'ASHES TO ASHES', false);

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL M30 LAST LIGHT 5-ENDING TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
