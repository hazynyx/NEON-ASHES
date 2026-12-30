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
  console.log(`\n--- Testing W04 branch ${key} -> ${expectedChoice} ---`);
  const startCash = await page.evaluate(() => {
    window.game.hud.dismissMissionResult();
    window.game.wardArcComplete = false;
    window.game.w04Choice = null;
    window.game.debugMenu.warpToMission('W04', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 150));

  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'w04_goto_plaza'), 'Advanced to w04_goto_plaza');

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, -76), 0);
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'w04_clear_hitcrew'), 'Advanced to w04_clear_hitcrew');

  await page.evaluate(() => window.game.update(0.016));
  const crewCount = await page.evaluate(() => window.game.enemyMgr.enemies.length);
  assert(crewCount === 3, `Spawned 3 dirty-cop enforcers at City Hall Plaza (got ${crewCount})`);
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => e.takeDamage(9999));
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'w04_open_subpoena'), 'Advanced to w04_open_subpoena');

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, -89), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'W04 federal IA subpoena modal opened');
  if (saveShot) {
    await page.screenshot({ path: path.join(screenshotDir, 'w04_ia_subpoena.png') });
  }
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 140));

  await pressKey(page, key);
  await advanceDialogue(page);
  await new Promise(r => setTimeout(r, 160));

  const res = await page.evaluate(() => ({
    choice: window.game.w04Choice,
    arcDone: window.game.wardArcComplete,
    alliance: window.game.wardAlliance,
    completed: window.game.missionMgr.completedMissions.has('W04'),
    cash: window.game.player.cash
  }));
  assert(res.choice === expectedChoice, `w04Choice=${res.choice}`);
  assert(res.arcDone && res.alliance && res.completed, 'W04 completed, wardArcComplete=true, wardAlliance=true');
  assert(res.cash === startCash + 4500, `+$4,500 reward applied (${startCash} -> ${res.cash})`);
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Side Mission W04 (BADGE AND OATH) 2-Branch Finale');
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

  await testBranch(page, 'Digit1', 'federal', true);
  await testBranch(page, 'Digit2', 'mercy', false);

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL W04 BADGE AND OATH 2-BRANCH TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
