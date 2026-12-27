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

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Mission M24 (THE FALL) Deep Verification Suite   ');
  console.log('================================================================\n');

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

  // Verify Lena starts visible
  assert(
    await page.evaluate(() => window.game.npcMgr.npcs.find(n => n.data.id === 'lena_voss')?.mesh.visible === true),
    'Lena Voss 3D NPC starts visible'
  );

  // Start M24 with Nora as traitor branch
  const startCash = await page.evaluate(() => {
    window.game.m24Traitor = 'Nora';
    window.game.policeMgr.clearWanted();
    window.game.debugMenu.warpToMission('M24', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 200));

  // Stage 1: Arrive at Redwater
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, 145), Math.PI);
    window.game.update(0.016);
  });
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm24_trigger_ambush'),
    'Stage 1 advanced to m24_trigger_ambush'
  );

  // Stage 2: Trigger ambush & verify 4-guard crossfire + 2★ alert
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 120));
  const ambush = await page.evaluate(() => ({
    dialogueActive: window.game.dialogueMgr.isActive,
    enemies: window.game.enemyMgr.enemies.length,
    wanted: window.game.policeMgr.wantedLevel
  }));
  assert(ambush.dialogueActive === true, 'Traitor reveal multi-line dialogue triggered');
  assert(ambush.enemies === 4, `Ambush spawned 4 crossfire enforcers (got ${ambush.enemies})`);
  assert(ambush.wanted >= 2, `Wanted level escalated to 2★+ (got ${ambush.wanted})`);
  await advanceDialogue(page);

  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm24_survive_betrayal'),
    'Stage 2 advanced to m24_survive_betrayal'
  );

  // Stage 3: Clear crossfire
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => { e.health = 0; e.isDead = true; });
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 120));
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm24_inspect_leak_log'),
    'Stage 3 advanced to m24_inspect_leak_log'
  );

  // Stage 4: Open bespoke compromised relay log modal (Nora variant)
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M24 betrayal log modal opened');
  const captionText = await page.evaluate(() => document.getElementById('evidence-caption')?.innerText || '');
  assert(captionText.includes('NORA KESS'), `Modal caption reflects Nora as traitor (got: ${captionText})`);
  await page.screenshot({ path: path.join(screenshotDir, 'm24_betrayal_log.png') });

  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 200));

  // Verify Lena physically vanished from the 3D world!
  assert(
    await page.evaluate(() => window.game.npcMgr.npcs.find(n => n.data.id === 'lena_voss')?.mesh.visible === false),
    'Lena Voss 3D NPC physically hidden after betrayal'
  );

  // Stage 5: Escape Redwater >85m
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, 30), 0);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 200));

  const done = await page.evaluate(() => ({
    completed: window.game.missionMgr.completedMissions.has('M24'),
    lenaReunited: window.game.lenaReunited,
    cash: window.game.player.cash
  }));
  assert(done.completed === true, 'M24 completed');
  assert(done.lenaReunited === false, 'lenaReunited set to false');
  assert(done.cash === startCash + 4500, `Reward +$4,500 awarded (${startCash} -> ${done.cash})`);

  // Verify all 4 traitor branches produce unique text via debug hook
  const branchesOk = await page.evaluate(() => {
    const seen = new Set();
    for (const t of ['Jonah', 'Nora', 'Ward', 'Mara']) {
      window.game.m24Traitor = t;
      const lines = window.game.getM24TraitorDialogue();
      if (lines.length < 4) return false;
      seen.add(lines[1].text);
    }
    return seen.size === 4;
  });
  assert(branchesOk, 'All 4 traitor branches (Jonah, Nora, Ward, Mara) have distinct 4-line scenes');

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL M24 THE FALL DEEP VERIFICATION TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
