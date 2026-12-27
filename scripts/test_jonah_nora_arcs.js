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
  console.log('  NEON ASHES — Jonah (J03/J04) & Nora Kess (N01) Test Suite     ');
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

  assert(
    await page.evaluate(() => window.game.world.pois.some(p => p.id === 'nora_signal_loft')),
    'Kess Signal Loft POI is registered'
  );
  assert(
    await page.evaluate(() => window.game.npcMgr.npcs.some(n => n.data.id === 'nora_kess')),
    'Nora Kess story NPC is spawned'
  );

  // ---- J03: BAD CUSTOMERS ----
  console.log('\n--- J03: BAD CUSTOMERS ---');
  await page.evaluate(() => window.game.debugMenu.warpToMission('J03', 0));
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.enemyMgr.enemies.length === 3), 'J03 spawned 3 extortionists');
  await killAllEnemies(page);
  await pressKey(page, 'KeyE'); // extortion invoice modal
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'J03 extortion invoice modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'j03_extortion_invoice.png') });
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 150));
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('J03')), 'J03 completed');

  // ---- J04: FAMILY (Jonah Arc Finale) ----
  console.log('\n--- J04: FAMILY ---');
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('J04', 0); });
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(115, 0, -152), 0); window.game.update(0.016); });
  await pressKey(page, 'Digit2'); // Leave Vespera ending
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.jonahLeaves === true && window.game.jonahArcComplete === true), 'J04 choice [2] set jonahLeaves=true & jonahArcComplete=true');
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(100, 0, -135), Math.PI); window.game.update(0.016); });
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('J04')), 'J04 completed');

  // ---- N01: GHOST HARDWARE (Nora Kess Arc) ----
  console.log('\n--- N01: GHOST HARDWARE ---');
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('N01', 0); });
  await new Promise(r => setTimeout(r, 300));
  await page.screenshot({ path: path.join(screenshotDir, 'n01_kess_signal_loft.png') });
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(-121, 0, 14), Math.PI / 2); });
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(-120, 0, -61), 0); window.game.update(0.016); });
  await pressKey(page, 'KeyE'); // recover transceiver
  assert(await page.evaluate(() => window.game.enemyMgr.enemies.length === 2), 'N01 spawned 2 VSS sweepers');
  await killAllEnemies(page);
  await page.evaluate(() => { window.game.player.teleport(new window.THREE.Vector3(-121, 0, 14), Math.PI / 2); });
  await pressKey(page, 'KeyE'); // inspect VSS node manifest modal
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'N01 VSS surveillance node manifest modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'n01_vss_manifest.png') });
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 150));
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.noraTrustsKaleb === true && window.game.missionMgr.completedMissions.has('N01')), 'N01 completed and noraTrustsKaleb=true');

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL JONAH (J03/J04) & NORA KESS (N01) TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
