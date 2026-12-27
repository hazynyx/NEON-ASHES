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
  console.log('  NEON ASHES — Mission M25 (ASHES) Deep Verification Suite      ');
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

  const startCash = await page.evaluate(() => {
    window.game.m24Traitor = 'Jonah';
    window.game.policeMgr.setWantedLevel(2);
    window.game.debugMenu.warpToMission('M25', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 200));

  // Stage 1: Arrive at garage
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-56, 0, 69), Math.PI);
    window.game.update(0.016);
  });
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm25_search_workbench'),
    'Stage 1 advanced to m25_search_workbench'
  );

  // Stage 2: Search workbench (quiet mood, shutter opens, wanted clears, traitor callback)
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 120));
  const mood = await page.evaluate(() => ({
    wanted: window.game.policeMgr.wantedLevel,
    shutterOpen: window.game.world.isGarageShutterOpen,
    hour: window.game.lighting.timeOfDay
  }));
  assert(mood.wanted === 0, `Police heat cleared for quiet garage scene (got ${mood.wanted})`);
  assert(mood.shutterOpen === true, 'Adrian garage shutter opened automatically');
  assert(mood.hour >= 22.0, `Lighting shifted to quiet night mood (got ${mood.hour})`);
  await advanceDialogue(page);

  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm25_listen_recording'),
    'Stage 2 advanced to m25_listen_recording'
  );

  // Stage 3: Play Adrian's polished cassette modal
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M25 polished cassette modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'm25_ashes_cassette.png') });

  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 150));
  assert(
    await page.evaluate(() => window.game.dialogueMgr.isActive === true),
    'Post-recording reflection dialogue triggered'
  );
  await advanceDialogue(page);

  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm25_leave_garage'),
    'Stage 3 advanced to m25_leave_garage'
  );

  // Stage 4: Step onto Southside Avenue to close Act IV
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-60, 0, 82), Math.PI);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 200));

  const done = await page.evaluate(() => ({
    completed: window.game.missionMgr.completedMissions.has('M25'),
    cash: window.game.player.cash
  }));
  assert(done.completed === true, 'M25 completed');
  assert(done.cash === startCash + 3500, `Reward +$3,500 awarded (${startCash} -> ${done.cash})`);
  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);

  console.log('\nALL M25 ASHES DEEP VERIFICATION TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
