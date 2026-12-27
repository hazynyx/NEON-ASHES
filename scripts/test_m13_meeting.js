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
    await new Promise(r => setTimeout(r, 80));
  }
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Mission M13 (THE MEETING) Automated Test Suite   ');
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
    await page.evaluate(() => window.game.world.pois.some(p => p.id === 'coastal_overlook')),
    'Coastal Pier Overlook POI is registered'
  );
  assert(
    await page.evaluate(() => window.game.npcMgr.npcs.some(n => n.data.id === 'lena_voss')),
    'Lena Voss story NPC is spawned'
  );

  const startCash = await page.evaluate(() => {
    window.game.finalVerdict = 'exposure';
    window.game.debugMenu.warpToMission('M13', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 300));

  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm13_drive_overlook'),
    'M13 started at m13_drive_overlook'
  );

  // Stage 1: Reach overlook
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(115, 0, -153), 0);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 200));
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm13_approach_lena'),
    'Objective 1 advanced to m13_approach_lena'
  );
  await page.screenshot({ path: path.join(screenshotDir, 'm13_lena_overlook.png') });

  // Stage 2: Meet Lena [F]
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyF', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyF', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm13_lena_confession'),
    'Objective 2 advanced to m13_lena_confession'
  );

  // Stage 3: Hear confession [E]
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm13_inspect_lena_letter'),
    'Objective 3 advanced to m13_inspect_lena_letter'
  );

  // Stage 4: Read Adrian's Final Letter modal
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 250));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), "Adrian's final letter modal opened");
  await page.screenshot({ path: path.join(screenshotDir, 'm13_adrian_letter.png') });

  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 200));
  assert(
    await page.evaluate(() => window.game.lenaReunited === true && window.game.missionMgr.currentObjective?.id === 'm13_walk_back'),
    'lenaReunited=true and objective advanced to m13_walk_back'
  );

  // Stage 5: Return to pier entrance
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(100, 0, -135), Math.PI);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 250));

  const finished = await page.evaluate(() => ({
    completed: window.game.missionMgr.completedMissions.has('M13'),
    cash: window.game.player.cash
  }));
  assert(finished.completed === true, 'M13 is marked completed');
  assert(finished.cash === startCash + 3000, `Cash reward +$3,000 awarded (${startCash} -> ${finished.cash})`);
  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);

  console.log('\n================================================================');
  console.log('  ALL M13 THE MEETING TESTS PASSED SUCCESSFULLY                 ');
  console.log('================================================================');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
