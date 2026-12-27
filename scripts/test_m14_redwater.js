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
  console.log('  NEON ASHES — Mission M14 (REDWATER VAULT) Test Suite          ');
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
    await page.evaluate(() => window.game.world.pois.some(p => p.id === 'redwater_vault')),
    'Redwater Dockyard Vault POI is registered'
  );

  const startCash = await page.evaluate(() => {
    window.game.policeMgr.setWantedLevel(0);
    window.game.debugMenu.warpToMission('M14', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 250));

  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm14_drive_redwater'),
    'M14 started at m14_drive_redwater'
  );

  // Stage 1: Drive to vault
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, 132), Math.PI);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 150));
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm14_breach_vault_door'),
    'Objective 1 advanced to m14_breach_vault_door'
  );
  await page.screenshot({ path: path.join(screenshotDir, 'm14_redwater_exterior.png') });

  // Stage 2: Breach vault door [E]
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);

  const combat = await page.evaluate(() => ({
    objId: window.game.missionMgr.currentObjective?.id,
    enemies: window.game.enemyMgr.enemies.length
  }));
  assert(combat.objId === 'm14_clear_vault_guards', 'Objective 2 advanced to m14_clear_vault_guards');
  assert(combat.enemies === 3, `Spawned 3 vault guards (got ${combat.enemies})`);

  // Stage 3: Clear vault guards
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => {
      e.health = 0;
      e.isDead = true;
    });
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 150));
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm14_access_second_archive'),
    'Objective 3 advanced to m14_access_second_archive'
  );

  // Stage 4: Decrypt terminal [E]
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, 145), Math.PI);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm14_inspect_redwater_ledger'),
    'Objective 4 advanced to m14_inspect_redwater_ledger'
  );

  // Stage 5: Inspect Shadow Registry modal
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 250));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'Redwater Shadow Registry modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'm14_shadow_registry.png') });

  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 200));
  assert(
    await page.evaluate(() => window.game.redwaterRegistrySecured === true && window.game.policeMgr.wantedLevel >= 2),
    'redwaterRegistrySecured=true and wanted level escalated to 2+'
  );

  // Stage 6: Escape >80m
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, 40), 0);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 250));

  const finished = await page.evaluate(() => ({
    completed: window.game.missionMgr.completedMissions.has('M14'),
    cash: window.game.player.cash
  }));
  assert(finished.completed === true, 'M14 is marked completed');
  assert(finished.cash === startCash + 5000, `Cash reward +$5,000 awarded (${startCash} -> ${finished.cash})`);
  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);

  console.log('\n================================================================');
  console.log('  ALL M14 REDWATER VAULT TESTS PASSED SUCCESSFULLY              ');
  console.log('================================================================');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
