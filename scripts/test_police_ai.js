import puppeteer from 'puppeteer-core';
import path from 'path';
import fs from 'fs';

const screenshotDir = path.resolve('screenshots');
fs.mkdirSync(screenshotDir, { recursive: true });

function assert(condition, message) {
  if (!condition) {
    console.error(`  ❌ FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`  ✅ PASS: ${message}`);
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Police Pursuit AI & Siren System Test Suite     ');
  console.log('================================================================\n');

  console.log('Launching headless Chrome...');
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
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  console.log('Navigating to http://localhost:3000/...');
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });

  await page.waitForSelector('#start-game-btn', { timeout: 10000 });
  await page.click('#start-game-btn');
  console.log('Waiting 2.5s for world load...');
  await new Promise(r => setTimeout(r, 2500));

  // Ensure game is in FREE_ROAM and player is on foot
  await page.evaluate(() => {
    if (window.game.pauseMenu.isOpen()) window.game.pauseMenu.close();
    if (window.game.debugMenu.isOpen()) window.game.debugMenu.close();
    window.game.state.setState('FREE_ROAM');
    if (window.game.player.isInVehicle) {
      window.game.vehicleMgr.exitVehicle(window.game.player);
    }
  });

  // ==========================================
  // TEST 1: Initial Wanted State (0 Stars)
  // ==========================================
  console.log('\n--- TEST 1: Initial Wanted State ---');
  const initialWanted = await page.evaluate(() => {
    const activeStars = document.querySelectorAll('#wanted-stars .star.active').length;
    return {
      wantedLevel: window.game.policeMgr.wantedLevel,
      activeStars,
      isSirenActive: window.game.audio.isSirenActive,
      cruiserCount: window.game.policeMgr.cruisers.length
    };
  });
  assert(initialWanted.wantedLevel === 0, 'Initial wanted level is 0');
  assert(initialWanted.activeStars === 0, 'No active HUD wanted stars initially');
  assert(initialWanted.isSirenActive === false, 'Police siren is silent initially');

  // ==========================================
  // TEST 2: Escalate to 2 Stars (Active Pursuit & Siren)
  // ==========================================
  console.log('\n--- TEST 2: Escalate to 2 Stars (Pursuit & Strobe Siren) ---');
  await page.evaluate(() => {
    window.game.policeMgr.setWantedLevel(2);
    // Tick game simulation to dispatch cruisers
    for (let i = 0; i < 30; i++) {
      window.game.update(0.016);
    }
  });
  await new Promise(r => setTimeout(r, 500));

  const twoStarState = await page.evaluate(() => {
    const activeStars = document.querySelectorAll('#wanted-stars .star.active').length;
    const cruisers = window.game.policeMgr.cruisers;
    return {
      wantedLevel: window.game.policeMgr.wantedLevel,
      activeStars,
      isSirenActive: window.game.audio.isSirenActive,
      cruiserCount: cruisers.length,
      hasPursuingCruiser: cruisers.some(c => c.isPursuing)
    };
  });
  assert(twoStarState.wantedLevel === 2, 'Wanted level escalated to 2 stars');
  assert(twoStarState.activeStars === 2, 'HUD displays 2 active wanted stars');
  assert(twoStarState.isSirenActive === true, 'Police siren audio is actively playing');
  assert(twoStarState.cruiserCount >= 1, `Police patrol cruisers dispatched (count=${twoStarState.cruiserCount})`);
  assert(twoStarState.hasPursuingCruiser, 'At least one cruiser is actively pursuing');

  await page.screenshot({ path: path.join(screenshotDir, 'police_pursuit_active_2stars.png') });
  console.log('Saved screenshot: police_pursuit_active_2stars.png');

  // ==========================================
  // TEST 3: Evasion Mechanics (Out of Range Countdown)
  // ==========================================
  console.log('\n--- TEST 3: Testing Police Evasion (>65m Perimeter) ---');
  // Teleport player far away from cruisers (>120m)
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(200, 0, 200), 0);
    // Tick update to detect out-of-range
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 400));

  const evadingState = await page.evaluate(() => ({
    isEvading: window.game.policeMgr.isEvading,
    evasionCountdown: window.game.policeMgr.evasionCountdown
  }));
  assert(evadingState.isEvading === true, 'Player entered evading state after breaking pursuit perimeter');
  assert(evadingState.evasionCountdown > 0, `Evasion countdown initiated (${evadingState.evasionCountdown.toFixed(1)}s remaining)`);

  // Fast-forward evasion countdown while player drives away outside the 65m perimeter
  console.log('Fast-forwarding evasion countdown to evasion success...');
  await page.evaluate(() => {
    for (let i = 0; i < 700; i++) {
      // Simulate keeping distance (>65m) as the player escapes
      window.game.player.position.x += 0.35;
      window.game.policeMgr.update(
        0.016,
        window.game.player,
        window.game.vehicleMgr.activeVehicle,
        window.game.world.colliders
      );
    }
  });
  await new Promise(r => setTimeout(r, 300));

  const evadedClearedState = await page.evaluate(() => {
    const activeStars = document.querySelectorAll('#wanted-stars .star.active').length;
    return {
      wantedLevel: window.game.policeMgr.wantedLevel,
      activeStars,
      isSirenActive: window.game.audio.isSirenActive,
      isEvading: window.game.policeMgr.isEvading
    };
  });
  assert(evadedClearedState.wantedLevel === 0, 'Wanted level cleared to 0 after evasion');
  assert(evadedClearedState.activeStars === 0, 'HUD wanted stars deactivated');
  assert(evadedClearedState.isSirenActive === false, 'Police siren stopped upon evasion');
  assert(evadedClearedState.isEvading === false, 'Evading state cleared');

  await page.screenshot({ path: path.join(screenshotDir, 'police_evasion_cleared.png') });
  console.log('Saved screenshot: police_evasion_cleared.png');

  // ==========================================
  // TEST 4: Debug Menu Wanted Button Integration
  // ==========================================
  console.log('\n--- TEST 4: Debug Menu Wanted Star Button Integration ---');
  await page.evaluate(() => {
    window.game.debugMenu.open();
  });
  await new Promise(r => setTimeout(r, 400));

  // Click 3-Star button in debug menu
  console.log('Clicking 3-Star button in debug menu...');
  await page.evaluate(() => {
    const btn = document.querySelector('[data-wanted="3"]');
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 400));

  const debug3Stars = await page.evaluate(() => ({
    wantedLevel: window.game.policeMgr.wantedLevel,
    isSirenActive: window.game.audio.isSirenActive
  }));
  assert(debug3Stars.wantedLevel === 3, 'Debug menu set wanted level to 3 stars');
  assert(debug3Stars.isSirenActive === true, 'Siren triggered via debug menu 3-star button');

  // Clear via 0-Star button
  console.log('Clicking 0-Star button in debug menu...');
  await page.evaluate(() => {
    const btn = document.querySelector('[data-wanted="0"]');
    if (btn) btn.click();
    window.game.debugMenu.close();
  });
  await new Promise(r => setTimeout(r, 400));

  const debug0Stars = await page.evaluate(() => ({
    wantedLevel: window.game.policeMgr.wantedLevel,
    isSirenActive: window.game.audio.isSirenActive
  }));
  assert(debug0Stars.wantedLevel === 0, 'Debug menu 0-star button reset wanted level to 0');
  assert(debug0Stars.isSirenActive === false, 'Siren stopped via debug menu 0-star reset');

  // ==========================================
  // TEST 5: 4+ Star Helicopter Air Support
  // ==========================================
  console.log('\n--- TEST 5: 4+ Star Helicopter Air Support ---');
  await page.evaluate(() => {
    window.game.policeMgr.setWantedLevel(5);
    window.game.policeMgr.update(
      0.016,
      window.game.player,
      window.game.vehicleMgr.activeVehicle,
      window.game.world.colliders
    );
  });
  await new Promise(r => setTimeout(r, 300));
  const heliActive = await page.evaluate(() => ({
    isActive: window.game.policeMgr.helicopter.isActive,
    visible: window.game.policeMgr.helicopter.group.visible
  }));
  assert(heliActive.isActive === true && heliActive.visible === true, 'Helicopter air support dispatched at 5 stars');

  await page.evaluate(() => {
    window.game.policeMgr.clearWanted();
  });
  const heliCleared = await page.evaluate(() => window.game.policeMgr.helicopter.isActive);
  assert(heliCleared === false, 'Helicopter air support recalled when wanted cleared');

  console.log('\n================================================================');
  console.log('  ALL POLICE PURSUIT & SIREN TESTS PASSED SUCCESSFULLY!         ');
  console.log('================================================================\n');

  await browser.close();
}

run().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
