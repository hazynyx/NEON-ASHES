import puppeteer from 'puppeteer-core';
import path from 'path';

const screenshotDir = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\e0b2648c-94a1-4281-8266-285c2db5c5ff';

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
    await page.evaluate(() => {
      window.game.dialogueMgr.advanceDialogue();
    });
    await new Promise(r => setTimeout(r, 80));
  }
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Mission M11 (BROADCAST) Automated Test Suite     ');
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
  page.on('pageerror', err => {
    pageErrors.push(err.message);
    console.error('PAGE ERROR:', err.message);
  });

  console.log('Navigating to http://localhost:3000/...');
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });

  await page.waitForSelector('#start-game-btn', { timeout: 10000 });
  await page.click('#start-game-btn');
  await new Promise(r => setTimeout(r, 2000));

  await page.evaluate(() => {
    if (window.game.pauseMenu.isOpen()) window.game.pauseMenu.close();
    if (window.game.debugMenu.isOpen()) window.game.debugMenu.close();
    if (window.game.player.isInVehicle) {
      window.game.vehicleMgr.exitVehicle(window.game.player);
    }
  });

  // 1. Verify VBN Broadcast Relay Station POI exists
  const hasVbnPoi = await page.evaluate(() =>
    window.game.world.pois.some(p => p.id === 'vbn_broadcast_station')
  );
  assert(hasVbnPoi, 'VBN Broadcast Relay Station POI is registered in world');

  // 2. Verify Debug Menu lists M11 and can warp to M11
  const hasM11Option = await page.evaluate(() => {
    const sel = document.getElementById('debug-mission-select');
    return Array.from(sel.options).some(o => o.value === 'M11');
  });
  assert(hasM11Option, 'Debug menu mission selector contains M11');

  // 3. Test M11 under Police IA Support branch (wardAlliance = true)
  console.log('\n--- Testing M11 full flow (Police IA Support branch) ---');
  const startCash = await page.evaluate(() => {
    window.game.wardAlliance = true;
    window.game.vigilantePath = false;
    window.game.m10Choice = 'A';
    window.game.debugMenu.warpToMission('M11', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 400));

  let state = await page.evaluate(() => ({
    missionId: window.game.missionMgr.currentMission?.id,
    objId: window.game.missionMgr.currentObjective?.id,
    active: window.game.missionMgr.isMissionActive
  }));
  assert(state.active && state.missionId === 'M11' && state.objId === 'drive_to_vbn', 'M11 started at drive_to_vbn');

  await page.screenshot({ path: path.join(screenshotDir, 'm11_vbn_exterior.png') });

  // Stage 1: Drive to VBN station
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(114, 0, -25), -Math.PI / 2);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 200));
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'breach_relay_station'),
    'Objective 1 (drive_to_vbn) auto-advanced to breach_relay_station'
  );

  // Stage 2: Breach relay station entrance [E]
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'patch_uplink_console'),
    'Objective 2 (breach_relay_station) advanced to patch_uplink_console'
  );

  // Stage 3: Patch Mara's drive into uplink console [E]
  await page.evaluate(() => {
    const pos = window.game.world.vbnUplinkPos.clone();
    pos.x -= 2.2;
    window.game.player.teleport(pos, -Math.PI / 2);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'inspect_broadcast_signal'),
    'Objective 3 (patch_uplink_console) advanced to inspect_broadcast_signal'
  );

  // Stage 4: Verify live broadcast signal monitor & open evidence modal
  await page.evaluate(() => {
    const pos = window.game.world.vbnMonitorPos.clone();
    pos.x -= 2.0;
    window.game.player.teleport(pos, -Math.PI / 2);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 300));
  const modalOpen = await page.evaluate(() => window.game.hud.isEvidenceOpen);
  assert(modalOpen, 'Broadcast Signal evidence modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'm11_broadcast_signal_modal.png') });

  // Confirm evidence modal
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 200));
  await advanceDialogue(page);

  const postModal = await page.evaluate(() => ({
    objId: window.game.missionMgr.currentObjective?.id,
    broadcastLive: window.game.broadcastLive,
    enemies: window.game.enemyMgr.enemies.length,
    wanted: window.game.policeMgr.wantedLevel
  }));
  assert(postModal.objId === 'defend_transmission', 'Objective 4 advanced to defend_transmission');
  assert(postModal.broadcastLive === true, 'broadcastLive flag is set to true');
  assert(postModal.enemies === 2, `Police IA branch spawned 2 hit squad guards (got ${postModal.enemies})`);
  assert(postModal.wanted === 1, `Police IA branch escalated wanted level to 1 star (got ${postModal.wanted})`);

  // Stage 5: Neutralize Drake's hit squad
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => {
      e.health = 0;
      e.isDead = true;
    });
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'escape_broadcast_zone'),
    'Objective 5 (defend_transmission) advanced to escape_broadcast_zone'
  );

  // Stage 6: Escape >85m from VBN station
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(20, 0, -25), Math.PI / 2);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 300));

  const finished = await page.evaluate(() => ({
    completed: window.game.missionMgr.completedMissions.has('M11'),
    active: window.game.missionMgr.isMissionActive,
    cash: window.game.player.cash
  }));
  assert(finished.completed === true, 'M11 is marked completed');
  assert(finished.cash === startCash + 3500, `Cash reward +$3,500 awarded (${startCash} -> ${finished.cash})`);

  // 4. Verify Rogue Vigilante branch spawns 3 guards & 2 wanted stars
  console.log('\n--- Testing M11 Rogue Vigilante branch scaling ---');
  await page.evaluate(() => {
    window.game.hud.dismissMissionResult();
    window.game.wardAlliance = false;
    window.game.vigilantePath = true;
    window.game.m10Choice = 'B';
    window.game.policeMgr.setWantedLevel(0);
    window.game.debugMenu.warpToMission('M11', 3); // inspect_broadcast_signal
  });
  await new Promise(r => setTimeout(r, 200));
  await page.evaluate(() => {
    const pos = window.game.world.vbnMonitorPos.clone();
    pos.x -= 2.0;
    window.game.player.teleport(pos, -Math.PI / 2);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 250));
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 200));
  await advanceDialogue(page);

  const rogueState = await page.evaluate(() => ({
    enemies: window.game.enemyMgr.enemies.length,
    wanted: window.game.policeMgr.wantedLevel
  }));
  assert(rogueState.enemies === 3, `Rogue Vigilante branch spawned 3 hit squad guards (got ${rogueState.enemies})`);
  assert(rogueState.wanted === 2, `Rogue Vigilante branch escalated wanted level to 2 stars (got ${rogueState.wanted})`);

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);

  console.log('\n================================================================');
  console.log('  ALL M11 BROADCAST TESTS PASSED SUCCESSFULLY                   ');
  console.log('================================================================');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
