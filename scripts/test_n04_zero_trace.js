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

async function testBranch(page, key, expectedChoice, expectedNoraVisible, saveShot = false) {
  console.log(`\n--- Testing N04 branch ${key} -> ${expectedChoice} ---`);
  const startCash = await page.evaluate(() => {
    window.game.hud.dismissMissionResult();
    window.game.noraArcComplete = false;
    window.game.n04Choice = null;
    window.game.debugMenu.warpToMission('N04', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 150));

  assert(await page.evaluate(() => window.game.npcMgr.npcs.find(n => n.data.id === 'nora_kess')?.mesh.visible === true), 'Nora Kess visible at loft start');

  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'n04_defend_loft'), 'Advanced to n04_defend_loft');

  await page.evaluate(() => window.game.update(0.016));
  const wipeCount = await page.evaluate(() => window.game.enemyMgr.enemies.length);
  assert(wipeCount === 3, `Spawned 3 VSS wipe team agents (got ${wipeCount})`);
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => e.takeDamage(9999));
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'n04_open_purge'), 'Advanced to n04_open_purge');

  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'N04 purge console modal opened');
  if (saveShot) {
    await page.screenshot({ path: path.join(screenshotDir, 'n04_purge_console.png') });
  }
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 140));

  await pressKey(page, key);
  await advanceDialogue(page);
  await new Promise(r => setTimeout(r, 160));

  const res = await page.evaluate(() => ({
    choice: window.game.n04Choice,
    arcDone: window.game.noraArcComplete,
    trusts: window.game.noraTrustsKaleb,
    noraVis: window.game.npcMgr.npcs.find(n => n.data.id === 'nora_kess')?.mesh.visible,
    completed: window.game.missionMgr.completedMissions.has('N04'),
    cash: window.game.player.cash
  }));
  assert(res.choice === expectedChoice, `n04Choice=${res.choice}`);
  assert(res.arcDone && res.trusts && res.completed, 'N04 completed, noraArcComplete=true, noraTrustsKaleb=true');
  assert(res.noraVis === expectedNoraVisible, `Nora visibility=${res.noraVis} (expected ${expectedNoraVisible})`);
  assert(res.cash === startCash + 4200, `+$4,200 reward applied (${startCash} -> ${res.cash})`);
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Side Mission N04 (ZERO TRACE) 2-Branch Finale    ');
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

  await testBranch(page, 'Digit1', 'ghost', false, true);
  await testBranch(page, 'Digit2', 'record', true, false);

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL N04 ZERO TRACE 2-BRANCH TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
