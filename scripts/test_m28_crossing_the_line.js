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

async function testVerdict(page, digitKey, expectedFate, expectedAlive, expectedVisible, saveShot = false) {
  console.log(`\n--- Testing M28 verdict: ${expectedFate} ---`);
  await page.evaluate(() => {
    window.game.hud.dismissMissionResult();
    window.game.debugMenu.warpToMission('M28', 0);
  });
  await new Promise(r => setTimeout(r, 150));

  // Verify Cross starts visible on M28 warp
  assert(
    await page.evaluate(() => window.game.npcMgr.npcs.find(n => n.data.id === 'damien_cross')?.mesh.visible === true),
    `${expectedFate}: Damien Cross starts visible`
  );

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(102, 0, 140), -Math.PI / 2);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyE'); // breach hangar
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => { e.health = 0; e.isDead = true; });
    window.game.update(0.016);
  });
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(114.5, 0, 140), -Math.PI / 2);
    window.game.update(0.016);
  });
  if (saveShot) {
    await page.screenshot({ path: path.join(screenshotDir, 'm28_cross_hangar.png') });
  }
  await pressKey(page, 'KeyE'); await advanceDialogue(page); // confront
  await pressKey(page, digitKey); await advanceDialogue(page); // verdict

  const post = await page.evaluate(() => ({
    fate: window.game.m28CrossFate,
    alive: window.game.crossAlive,
    visible: window.game.npcMgr.npcs.find(n => n.data.id === 'damien_cross')?.mesh.visible
  }));
  assert(post.fate === expectedFate, `${expectedFate}: m28CrossFate=${post.fate}`);
  assert(post.alive === expectedAlive, `${expectedFate}: crossAlive=${post.alive}`);
  assert(post.visible === expectedVisible, `${expectedFate}: cross mesh visible=${post.visible}`);

  // Keycard modal
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), `${expectedFate}: tailored titanium keycard modal opened`);
  if (saveShot) {
    await page.screenshot({ path: path.join(screenshotDir, 'm28_keycard_verdict.png') });
  }
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 150));
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M28')), `${expectedFate}: M28 completed`);
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Mission M28 (CROSSING THE LINE) 3-Verdict Suite  ');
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

  await testVerdict(page, 'Digit1', 'kill', false, false, true);
  await testVerdict(page, 'Digit2', 'expose', true, true, false);
  await testVerdict(page, 'Digit3', 'leverage', true, true, false);

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL M28 CROSSING THE LINE 3-VERDICT TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
