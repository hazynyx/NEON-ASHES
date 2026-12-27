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

async function advanceDialogue(page, maxSteps = 8) {
  for (let i = 0; i < maxSteps; i++) {
    const isOpen = await page.evaluate(() => window.game.dialogueMgr.isActive);
    if (!isOpen) break;
    await page.evaluate(() => window.game.dialogueMgr.advanceDialogue());
    await new Promise(r => setTimeout(r, 60));
  }
}

async function pressKey(page, code) {
  await page.evaluate(c => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true }));
  }, code);
  await new Promise(r => setTimeout(r, 120));
}

async function testChoice(page, key, expectedChoice, expectedIntegrity, expectSellBonus = false, saveShots = false) {
  console.log(`\n--- Testing M29 choice ${key}: ${expectedChoice} (${expectedIntegrity}) ---`);
  const startCash = await page.evaluate(() => {
    window.game.hud.dismissMissionResult();
    window.game.m28CrossFate = 'leverage';
    window.game.debugMenu.warpToMission('M29', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 150));

  // Verify Lena, Mara, and Ward staged at City Hall Plaza
  const plaza = await page.evaluate(() => {
    const lena = window.game.npcMgr.npcs.find(n => n.data.id === 'lena_voss');
    const mara = window.game.npcMgr.npcs.find(n => n.data.id === 'mara_vale');
    const ward = window.game.npcMgr.npcs.find(n => n.data.id === 'detective_ward');
    return {
      lenaZ: lena?.mesh.position.z,
      maraZ: mara?.mesh.position.z,
      wardZ: ward?.mesh.position.z
    };
  });
  assert(
    plaza.lenaZ < -80 && plaza.maraZ < -80 && plaza.wardZ < -80,
    `Lena (${plaza.lenaZ}), Mara (${plaza.maraZ}), Ward (${plaza.wardZ}) staged at City Hall Plaza`
  );

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, -89), 0);
    window.game.update(0.016);
  });
  if (saveShots) {
    await page.screenshot({ path: path.join(screenshotDir, 'm29_plaza_allies.png') });
  }

  // Open Black Ledger terminal modal
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M29 bespoke Black Ledger terminal modal opened');
  if (saveShots) {
    await page.screenshot({ path: path.join(screenshotDir, 'm29_ledger_terminal.png') });
  }
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 120));
  await advanceDialogue(page);

  // Pick option [1-5]
  await pressKey(page, key);
  await advanceDialogue(page);
  await new Promise(r => setTimeout(r, 150));

  const res = await page.evaluate(() => ({
    choice: window.game.m29LedgerChoice,
    integrity: window.game.ledgerIntegrity,
    completed: window.game.missionMgr.completedMissions.has('M29'),
    cash: window.game.player.cash
  }));
  assert(res.choice === expectedChoice, `m29LedgerChoice=${res.choice}`);
  assert(res.integrity === expectedIntegrity, `ledgerIntegrity=${res.integrity}`);
  assert(res.completed === true, 'M29 completed');
  const expectedCash = startCash + 10000 + (expectSellBonus ? 50000 : 0);
  assert(res.cash === expectedCash, `Cash updated accurately (${startCash} -> ${res.cash}, expect ${expectedCash})`);
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Mission M29 (THE LEDGER) 5-Choice Test Suite     ');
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
  await page.waitForSelector('#start-game-btn', { timeout: 10000 });
  await page.click('#start-game-btn');
  await new Promise(r => setTimeout(r, 2000));

  await page.evaluate(() => {
    if (window.game.pauseMenu.isOpen()) window.game.pauseMenu.close();
    if (window.game.debugMenu.isOpen()) window.game.debugMenu.close();
    if (window.game.player.isInVehicle) window.game.vehicleMgr.exitVehicle(window.game.player);
  });

  await testChoice(page, 'Digit1', 'release_all', 'intact', false, true);
  await testChoice(page, 'Digit2', 'selected', 'filtered', false, false);
  await testChoice(page, 'Digit3', 'authorities', 'intact', false, false);
  await testChoice(page, 'Digit4', 'sell', 'sold', true, false);
  await testChoice(page, 'Digit5', 'destroy', 'destroyed', false, false);

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL M29 THE LEDGER 5-CHOICE TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
