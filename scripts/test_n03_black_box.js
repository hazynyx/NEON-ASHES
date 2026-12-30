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
  console.log('  NEON ASHES — Side Mission N03 (BLACK BOX) Test Suite          ');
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

  const startCash = await page.evaluate(() => {
    if (window.game.pauseMenu.isOpen()) window.game.pauseMenu.close();
    if (window.game.debugMenu.isOpen()) window.game.debugMenu.close();
    if (window.game.player.isInVehicle) window.game.vehicleMgr.exitVehicle(window.game.player);
    window.game.hud.dismissMissionResult();
    window.game.debugMenu.warpToMission('N03', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 160));

  assert(await page.evaluate(() => Boolean(document.querySelector('#debug-mission-select option[value="N03"]'))), 'N03 registered in Debug Menu dropdown');

  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'n03_goto_redwater'), 'Advanced to n03_goto_redwater');

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, 130), Math.PI);
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'n03_clear_ops'), 'Advanced to n03_clear_ops');

  await page.evaluate(() => window.game.update(0.016));
  const opsCount = await page.evaluate(() => window.game.enemyMgr.enemies.length);
  assert(opsCount === 3, `Spawned 3 VSS containment operators (got ${opsCount})`);
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => e.takeDamage(9999));
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'n03_recover_box'), 'Advanced to n03_recover_box');

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, 141), Math.PI);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  const boxState = await page.evaluate(() => ({
    open: window.game.hud.isEvidenceOpen,
    recovered: window.game.n03BoxRecovered
  }));
  assert(boxState.open && boxState.recovered, 'N03 Dragnet black box modal opened & n03BoxRecovered=true');
  await page.screenshot({ path: path.join(screenshotDir, 'n03_dragnet_blackbox.png') });
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 140));

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-120, 0, 14), Math.PI / 2);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  await new Promise(r => setTimeout(r, 160));

  const endState = await page.evaluate(() => ({
    completed: window.game.missionMgr.completedMissions.has('N03'),
    cash: window.game.player.cash
  }));
  assert(endState.completed === true, 'N03 completed');
  assert(endState.cash === startCash + 3600, `+$3,600 reward applied (${startCash} -> ${endState.cash})`);
  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);

  console.log('\nALL N03 BLACK BOX TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
