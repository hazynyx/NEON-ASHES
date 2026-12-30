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
  console.log('  NEON ASHES — City Stories (C01/C02), Random Events & Lock Fix ');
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

  // 1. Verify OS pointer lock fix
  const lockCheck = await page.evaluate(() => ({
    webdriver: navigator.webdriver,
    pointerLockElement: document.pointerLockElement,
    isPointerLocked: window.game.input.isPointerLocked
  }));
  assert(lockCheck.webdriver === true, 'Automated browser detected via navigator.webdriver');
  assert(lockCheck.pointerLockElement === null && !lockCheck.isPointerLocked, 'Pointer Lock NOT acquired in webdriver (host mouse stays free!)');

  // 2. Test C01: SLUMLORD
  console.log('\n--- Testing C01: SLUMLORD ---');
  const c01Start = await page.evaluate(() => {
    if (window.game.pauseMenu.isOpen()) window.game.pauseMenu.close();
    if (window.game.debugMenu.isOpen()) window.game.debugMenu.close();
    if (window.game.player.isInVehicle) window.game.vehicleMgr.exitVehicle(window.game.player);
    window.game.hud.dismissMissionResult();
    window.game.debugMenu.warpToMission('C01', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 150));

  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'c01_goto_courtyard'), 'Advanced to c01_goto_courtyard');

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(44, 0, -44), 0);
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'c01_clear_muscle'), 'Advanced to c01_clear_muscle');

  await page.evaluate(() => window.game.update(0.016));
  const muscle = await page.evaluate(() => window.game.enemyMgr.enemies.length);
  assert(muscle === 2, `Spawned 2 landlord muscle thugs (got ${muscle})`);
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => e.takeDamage(9999));
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'c01_inspect_notice'), 'Advanced to c01_inspect_notice');

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(44, 0, -50), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'C01 forged eviction notice modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'c01_eviction_notice.png') });
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 140));

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(26, 0, -24), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  await new Promise(r => setTimeout(r, 140));
  assert(await page.evaluate((s) => window.game.missionMgr.completedMissions.has('C01') && window.game.player.cash === s + 1800, c01Start), 'C01 completed (+$1,800)');

  // 3. Test C02: NIGHT RUN
  console.log('\n--- Testing C02: NIGHT RUN ---');
  const c02Start = await page.evaluate(() => {
    window.game.hud.dismissMissionResult();
    window.game.debugMenu.warpToMission('C02', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 140));
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  const checkpoints = [
    [65, -172, 'c02_cp2_eastline'],
    [30, -25, 'c02_cp3_diner'],
    [50, 34, 'c02_finish_garage']
  ];
  for (const [x, z, expectedNext] of checkpoints) {
    await page.evaluate(([px, pz]) => {
      window.game.player.teleport(new window.THREE.Vector3(px, 0, pz), 0);
      window.game.update(0.016);
    }, [x, z]);
    assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id) === expectedNext, `Hit checkpoint -> ${expectedNext}`);
  }
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-56, 0, 67), 0);
    window.game.update(0.016);
  });
  assert(await page.evaluate((s) => window.game.missionMgr.completedMissions.has('C02') && window.game.player.cash === s + 2400, c02Start), 'C02 completed (+$2,400)');

  // 4. Test Random Events (Robbery + Help Request)
  console.log('\n--- Testing Random Free-Roam Events ---');
  await page.evaluate(() => {
    window.game.hud.dismissMissionResult();
    window.game.missionMgr.isMissionActive = false;
    window.game.missionMgr.currentMission = null;
    window.game.randomEventMgr.triggerRandomEvent('robbery', window.game.player.position);
  });
  const robCash = await page.evaluate(() => window.game.player.cash);
  assert(await page.evaluate(() => window.game.randomEventMgr.activeEvent?.kind === 'robbery' && window.game.enemyMgr.enemies.length === 2), 'Robbery random event spawned 2 muggers');
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => e.takeDamage(9999));
    window.game.update(0.016);
  });
  assert(await page.evaluate((s) => window.game.randomEventMgr.activeEvent === null && window.game.player.cash === s + 450, robCash), 'Robbery resolved (+$450)');

  await page.evaluate(() => {
    window.game.randomEventMgr.triggerRandomEvent('help_request', window.game.player.position);
    const spot = window.game.randomEventMgr.activeEvent.position;
    window.game.player.teleport(spot.clone(), 0);
  });
  const helpCash = await page.evaluate(() => window.game.player.cash);
  await pressKey(page, 'KeyE');
  assert(await page.evaluate((s) => window.game.randomEventMgr.activeEvent === null && window.game.player.cash === s + 300, helpCash), 'Help Request resolved (+$300)');
  assert(await page.evaluate(() => window.game.randomEventMgr.completedCount === 2 && window.game.randomEventMgr.cooldownSeconds >= 45), 'Cooldown reset cleanly after event');

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL CITY STORIES, RANDOM EVENTS & POINTER LOCK FIX TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
