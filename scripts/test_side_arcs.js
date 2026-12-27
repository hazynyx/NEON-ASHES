import puppeteer from 'puppeteer-core';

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
  console.log('  NEON ASHES — Side Mission Arcs (J02, MA01, W01) Test Suite    ');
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

  // ---- J02: THE DEBT ----
  console.log('--- J02: THE DEBT ---');
  await page.evaluate(() => window.game.debugMenu.warpToMission('J02', 0));
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(50, 0, 58), Math.PI); window.game.update(0.016); window.game.update(0.016); });
  assert(await page.evaluate(() => window.game.enemyMgr.enemies.length === 2), 'J02 spawned 2 collectors');
  await killAllEnemies(page);
  await page.evaluate(() => window.game.player.teleport(new window.THREE.Vector3(-56, 0, 70), Math.PI));
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('J02')), 'J02 completed');

  // ---- MA01: PROTECT THE SOURCE ----
  console.log('\n--- MA01: PROTECT THE SOURCE ---');
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('MA01', 0); });
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(75, 0, 78), Math.PI); window.game.update(0.016); window.game.update(0.016); });
  assert(await page.evaluate(() => window.game.enemyMgr.enemies.length === 3), 'MA01 spawned 3 sweepers');
  await killAllEnemies(page);
  await page.evaluate(() => window.game.player.teleport(new window.THREE.Vector3(50, 0, 38), 0));
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('MA01')), 'MA01 completed');

  // ---- W01: DEAD DROP ----
  console.log('\n--- W01: DEAD DROP ---');
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.policeMgr.clearWanted(); window.game.debugMenu.warpToMission('W01', 0); });
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(65, 0, -177), 0); window.game.update(0.016); });
  await pressKey(page, 'KeyE');
  assert(await page.evaluate(() => window.game.policeMgr.wantedLevel >= 2), 'W01 escalated wanted level to 2★ on drop pickup');
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(65, 0, -80), Math.PI); window.game.update(0.016); });
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('W01')), 'W01 completed');

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL SIDE ARC TESTS PASSED (J02, MA01, W01)!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
