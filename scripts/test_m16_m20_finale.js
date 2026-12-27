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

async function killAllEnemies(page) {
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => { e.health = 0; e.isDead = true; });
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 120));
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — M16 through M20 Grand Finale Test Suite          ');
  console.log('================================================================\n');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--use-gl=angle',
      '--window-size=1280,720'
    ],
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

  // Verify all 4 new POIs
  for (const poiId of ['silver_coast_substation', 'precinct_09', 'silver_coast_hangar', 'vespera_city_hall']) {
    assert(await page.evaluate(id => window.game.world.pois.some(p => p.id === id), poiId), `POI registered: ${poiId}`);
  }

  // ---- M16: BLACKOUT ----
  console.log('\n--- M16: BLACKOUT ---');
  await page.evaluate(() => { window.game.policeMgr.setWantedLevel(0); window.game.debugMenu.warpToMission('M16', 0); });
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(127, 0, 55), -Math.PI / 2); window.game.update(0.016); window.game.update(0.016); });
  assert(await page.evaluate(() => window.game.enemyMgr.enemies.length === 3), 'M16 spawned 3 relay guards');
  await killAllEnemies(page);
  await pressKey(page, 'KeyE'); // sabotage
  await advanceDialogue(page);
  await pressKey(page, 'KeyE'); // modal
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M16 comms intercept modal opened');
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 150));
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(30, 0, 55), 0); window.game.update(0.016); });
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M16')), 'M16 completed');

  // ---- M17: PRECINCT 09 ----
  console.log('\n--- M17: PRECINCT 09 ---');
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.policeMgr.setWantedLevel(0); window.game.debugMenu.warpToMission('M17', 0); });
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(-55, 0, -80), 0); window.game.update(0.016); });
  await pressKey(page, 'KeyE'); // breach annex
  assert(await page.evaluate(() => window.game.enemyMgr.enemies.length === 3), 'M17 spawned 3 corrupt officers');
  await killAllEnemies(page);
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(-55, 0, -90), 0); });
  await pressKey(page, 'KeyE'); // wiretaps modal
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M17 wiretap modal opened');
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 200));
  await page.evaluate(() => {
    window.game.policeMgr.update(0.016, window.game.player, window.game.vehicleMgr.activeVehicle, window.game.world.colliders);
  });
  assert(await page.evaluate(() => window.game.policeMgr.wantedLevel >= 4 && window.game.policeMgr.helicopter.isActive), 'M17 escalated to 4★ and dispatched Helicopter Air Support');
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(-55, 0, 20), Math.PI); window.game.update(0.016); });
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M17')), 'M17 completed');

  // ---- M18: LAST STAND ----
  console.log('\n--- M18: LAST STAND ---');
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.policeMgr.clearWanted(); window.game.debugMenu.warpToMission('M18', 0); });
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(-58, 0, 66), Math.PI); window.game.update(0.016); window.game.update(0.016); });
  assert(await page.evaluate(() => window.game.enemyMgr.enemies.length === 4), 'M18 spawned 4 hit squad assassins');
  await killAllEnemies(page);
  await pressKey(page, 'KeyF'); // check jonah
  await advanceDialogue(page);
  await pressKey(page, 'KeyE'); // transponder modal
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M18 transponder coordinates modal opened');
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 150));
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M18')), 'M18 completed');

  // ---- M19: CROSSING THE LINE ----
  console.log('\n--- M19: CROSSING THE LINE ---');
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('M19', 0); });
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(103, 0, 140), -Math.PI / 2); window.game.update(0.016); });
  await pressKey(page, 'KeyE'); // breach hangar
  assert(await page.evaluate(() => window.game.enemyMgr.enemies.length === 4), 'M19 spawned 4 elite guards');
  await killAllEnemies(page);
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(114, 0, 140), -Math.PI / 2); });
  await pressKey(page, 'KeyE'); // confront cross
  await advanceDialogue(page);
  await pressKey(page, 'KeyE'); // keycard modal
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M19 master keycard modal opened');
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 150));
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M19')), 'M19 completed');

  // ---- M20: LAST LIGHT (GRAND FINALE) ----
  console.log('\n--- M20: LAST LIGHT (FINALE) ---');
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('M20', 0); });
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(0, 0, -88), 0); window.game.update(0.016); });
  await pressKey(page, 'KeyE'); // confront harlan
  await advanceDialogue(page);
  await pressKey(page, 'Digit1'); // Public Tribunal ending
  await advanceDialogue(page);
  await pressKey(page, 'KeyE'); // epilogue modal
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M20 finale epilogue modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'm20_finale_epilogue.png') });
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 150));
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(0, 0, -70), Math.PI); window.game.update(0.016); });
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M20') && window.game.campaignComplete === true), 'M20 completed and campaignComplete=true');

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);

  console.log('\n================================================================');
  console.log('  ALL M16-M20 TESTS PASSED — CAMPAIGN M01-M20 COMPLETE!         ');
  console.log('================================================================');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
