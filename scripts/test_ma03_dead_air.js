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

async function testBranch(page, key, expectedChoice, saveShot = false) {
  console.log(`\n--- Testing MA03 branch ${key} -> ${expectedChoice} ---`);
  const startCash = await page.evaluate(() => {
    window.game.hud.dismissMissionResult();
    window.game.ma03EthicsChoice = null;
    window.game.debugMenu.warpToMission('MA03', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 150));

  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'ma03_goto_substation'), 'Advanced to ma03_goto_substation');

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(124, 0, 55), -Math.PI / 2);
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'ma03_clear_crew'), 'Advanced to ma03_clear_crew');

  await page.evaluate(() => window.game.update(0.016));
  const crewCount = await page.evaluate(() => window.game.enemyMgr.enemies.length);
  assert(crewCount === 3, `Spawned 3 spoof-rig enforcers (got ${crewCount})`);
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => e.takeDamage(9999));
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'ma03_inspect_calllist'), 'Advanced to ma03_inspect_calllist');

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(130, 0, 55), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'MA03 burner threat log modal opened');
  if (saveShot) {
    await page.screenshot({ path: path.join(screenshotDir, 'ma03_burner_list.png') });
  }
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 120));

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(50, 0, 38), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'ma03_ethics_choice'), 'Advanced to ma03_ethics_choice');

  await pressKey(page, key);
  await advanceDialogue(page);
  await new Promise(r => setTimeout(r, 150));

  const res = await page.evaluate(() => ({
    choice: window.game.ma03EthicsChoice,
    completed: window.game.missionMgr.completedMissions.has('MA03'),
    cash: window.game.player.cash
  }));
  assert(res.choice === expectedChoice, `ma03EthicsChoice=${res.choice}`);
  assert(res.completed === true, 'MA03 completed');
  assert(res.cash === startCash + 3100, `+$3,100 reward applied (${startCash} -> ${res.cash})`);
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Side Mission MA03 (DEAD AIR) 2-Branch Test Suite ');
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

  await testBranch(page, 'Digit1', 'anonymous', true);
  await testBranch(page, 'Digit2', 'named', false);

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL MA03 DEAD AIR 2-BRANCH TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
