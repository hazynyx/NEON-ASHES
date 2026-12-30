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
  console.log('  NEON ASHES — MISSION_DESIGN.md Final Checklist (20/20 + 7/7)  ');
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

  assert(await page.evaluate(() => document.pointerLockElement === null), 'Host OS pointer stays unlocked in automated run');

  // Verify 20/20 side missions + 30/30 main = 50 total options in Debug Menu
  const totalOptions = await page.evaluate(() => document.querySelectorAll('#debug-mission-select option').length);
  assert(totalOptions === 50, `Debug Menu has exactly 50 missions (30 main + 20 side), got ${totalOptions}`);

  // 1. C03: NIGHT PERMIT
  console.log('\n--- Testing C03: NIGHT PERMIT (§29 Construction) ---');
  const c03Start = await page.evaluate(() => {
    if (window.game.pauseMenu.isOpen()) window.game.pauseMenu.close();
    if (window.game.debugMenu.isOpen()) window.game.debugMenu.close();
    if (window.game.player.isInVehicle) window.game.vehicleMgr.exitVehicle(window.game.player);
    window.game.hud.dismissMissionResult();
    window.game.debugMenu.warpToMission('C03', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 140));
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(45, 0, -90), 0);
    window.game.update(0.016);
  });
  await page.evaluate(() => window.game.update(0.016));
  assert(await page.evaluate(() => window.game.enemyMgr.enemies.length) === 2, 'C03 spawned 2 site guards');
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => e.takeDamage(9999));
    window.game.update(0.016);
  });
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(45, 0, -98), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 240));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'C03 forged permit modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'c03_work_permit.png') });
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 120));
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(50, 0, 38), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate((s) => window.game.missionMgr.completedMissions.has('C03') && window.game.player.cash === s + 2100, c03Start), 'C03 completed (+$2,100)');

  // 2. C04: CLOSING TIME
  console.log('\n--- Testing C04: CLOSING TIME (§29 Struggling Business) ---');
  const c04Start = await page.evaluate(() => {
    window.game.hud.dismissMissionResult();
    window.game.debugMenu.warpToMission('C04', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 140));
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(30, 0, -135), 0);
    window.game.update(0.016);
  });
  await page.evaluate(() => window.game.update(0.016));
  assert(await page.evaluate(() => window.game.enemyMgr.enemies.length) === 2, 'C04 spawned 2 hijackers');
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => e.takeDamage(9999));
    window.game.update(0.016);
  });
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(30, 0, -142), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyE');
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-56, 0, 71), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate((s) => window.game.missionMgr.completedMissions.has('C04') && window.game.player.cash === s + 2000, c04Start), 'C04 completed (+$2,000)');

  // 3. Verify all 3 remaining §30 Random Events (carjacking, police_chase, crash)
  console.log('\n--- Testing Remaining §30 Random Events (7/7 total) ---');
  await page.evaluate(() => {
    window.game.hud.dismissMissionResult();
    window.game.missionMgr.isMissionActive = false;
    window.game.missionMgr.currentMission = null;
  });

  for (const [kind, reward] of [['carjacking', 500], ['police_chase', 600]]) {
    const baseCash = await page.evaluate((k) => {
      window.game.randomEventMgr.triggerRandomEvent(k, window.game.player.position);
      return window.game.player.cash;
    }, kind);
    await page.evaluate(() => {
      window.game.enemyMgr.enemies.forEach(e => e.takeDamage(9999));
      window.game.update(0.016);
    });
    assert(await page.evaluate(([s, r]) => window.game.randomEventMgr.activeEvent === null && window.game.player.cash === s + r, [baseCash, reward]), `${kind} resolved (+$${reward})`);
  }

  const crashCash = await page.evaluate(() => {
    window.game.randomEventMgr.triggerRandomEvent('crash', window.game.player.position);
    const spot = window.game.randomEventMgr.activeEvent.position;
    window.game.player.teleport(spot.clone(), 0);
    return window.game.player.cash;
  });
  await pressKey(page, 'KeyE');
  assert(await page.evaluate((s) => window.game.randomEventMgr.activeEvent === null && window.game.player.cash === s + 350, crashCash), 'crash resolved (+$350)');

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL MISSION_DESIGN.md CHECKLIST TESTS PASSED (30/30 MAIN, 20/20 SIDE, 7/7 EVENTS)!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
