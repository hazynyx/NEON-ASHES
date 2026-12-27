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

async function advanceDialogue(page, maxSteps = 6) {
  for (let i = 0; i < maxSteps; i++) {
    const isOpen = await page.evaluate(() => window.game.dialogueMgr.isActive);
    if (!isOpen) break;
    await page.evaluate(() => window.game.dialogueMgr.advanceDialogue());
    await new Promise(r => setTimeout(r, 80));
  }
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Mission M15 (NORTH HEIGHTS) Test Suite           ');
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

  assert(
    await page.evaluate(() => window.game.world.pois.some(p => p.id === 'north_heights_tower')),
    'North Heights Capital Tower POI is registered'
  );

  const startCash = await page.evaluate(() => {
    window.game.policeMgr.setWantedLevel(0);
    window.game.debugMenu.warpToMission('M15', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 250));

  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm15_drive_tower'),
    'M15 started at m15_drive_tower'
  );

  // Stage 1: Approach tower
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-100, 0, -137), 0);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 150));
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm15_enter_lobby'),
    'Objective 1 advanced to m15_enter_lobby'
  );

  // Stage 2: Breach lobby [E]
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);

  const combat = await page.evaluate(() => ({
    objId: window.game.missionMgr.currentObjective?.id,
    enemies: window.game.enemyMgr.enemies.length
  }));
  assert(combat.objId === 'm15_clear_directorate', 'Objective 2 advanced to m15_clear_directorate');
  assert(combat.enemies === 3, `Spawned 3 Directorate operatives (got ${combat.enemies})`);

  // Stage 3: Neutralize operatives
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => {
      e.health = 0;
      e.isDead = true;
    });
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 150));
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm15_confront_cross_terminal'),
    'Objective 3 advanced to m15_confront_cross_terminal'
  );

  // Stage 4: Access D. Cross terminal [E]
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-100, 0, -150), 0);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm15_inspect_directorate_file'),
    'Objective 4 advanced to m15_inspect_directorate_file'
  );

  // Stage 5: Inspect Directorate Burn Order modal
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 250));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'Directorate Burn Order modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'm15_burn_order.png') });

  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 200));
  assert(
    await page.evaluate(() => window.game.harlanExposed === true && window.game.policeMgr.wantedLevel >= 3),
    'harlanExposed=true and wanted level escalated to 3+'
  );

  // Stage 6: Escape >85m
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-100, 0, -40), Math.PI);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 250));

  const finished = await page.evaluate(() => ({
    completed: window.game.missionMgr.completedMissions.has('M15'),
    cash: window.game.player.cash
  }));
  assert(finished.completed === true, 'M15 is marked completed');
  assert(finished.cash === startCash + 6000, `Cash reward +$6,000 awarded (${startCash} -> ${finished.cash})`);
  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);

  console.log('\n================================================================');
  console.log('  ALL M15 NORTH HEIGHTS TESTS PASSED SUCCESSFULLY               ');
  console.log('================================================================');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
