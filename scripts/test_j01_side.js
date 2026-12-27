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
  console.log('  NEON ASHES — Side Mission J01 (RUNNING ON EMPTY) Test Suite   ');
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
    await page.evaluate(() => window.game.world.pois.some(p => p.id === 'sw_chop_bay')),
    'South-West Industrial Chop-Bay POI is registered'
  );

  const startCash = await page.evaluate(() => {
    window.game.debugMenu.warpToMission('J01', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 250));

  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'j01_talk_jonah'),
    'J01 started at j01_talk_jonah'
  );

  // Stage 1: Talk to Jonah [F]
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-56, 0, 70), Math.PI);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyF', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyF', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'j01_locate_chopbay'),
    'Objective 1 advanced to j01_locate_chopbay'
  );

  // Stage 2: Reach Chop-Bay
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-115, 0, 85), Math.PI / 2);
    window.game.update(0.016);
    window.game.update(0.016); // Allow spawn hook on next objective tick
  });
  await new Promise(r => setTimeout(r, 250));

  const bayState = await page.evaluate(() => ({
    objId: window.game.missionMgr.currentObjective?.id,
    enemies: window.game.enemyMgr.enemies.length,
    coupeSpawned: window.game.j01CoupeSpawned
  }));
  assert(bayState.objId === 'j01_clear_thieves', 'Objective 2 advanced to j01_clear_thieves');
  assert(bayState.enemies === 2, `Spawned 2 chop-shop guards (got ${bayState.enemies})`);
  assert(bayState.coupeSpawned === true, 'Stolen Metro Coupe spawned under chop-bay canopy');
  await page.screenshot({ path: path.join(screenshotDir, 'j01_chopbay.png') });

  // Stage 3: Clear thieves
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => {
      e.health = 0;
      e.isDead = true;
    });
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 150));
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'j01_recover_coupe'),
    'Objective 3 advanced to j01_recover_coupe'
  );

  // Stage 4: Hotwire & secure coupe [E]
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-123, 0, 85), Math.PI / 2);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'j01_return_garage'),
    'Objective 4 advanced to j01_return_garage'
  );

  // Stage 5: Deliver coupe to Adrian's garage
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-60, 0, 68), Math.PI);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 250));

  const finished = await page.evaluate(() => ({
    completed: window.game.missionMgr.completedMissions.has('J01'),
    cash: window.game.player.cash
  }));
  assert(finished.completed === true, 'J01 is marked completed');
  assert(finished.cash === startCash + 1500, `Cash reward +$1,500 awarded (${startCash} -> ${finished.cash})`);
  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);

  console.log('\n================================================================');
  console.log('  ALL J01 RUNNING ON EMPTY TESTS PASSED SUCCESSFULLY            ');
  console.log('================================================================');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
