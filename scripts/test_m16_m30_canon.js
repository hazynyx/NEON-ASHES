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
    await new Promise(r => setTimeout(r, 50));
  }
}

async function pressKey(page, code) {
  await page.evaluate(c => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true }));
  }, code);
  await new Promise(r => setTimeout(r, 100));
}

async function killAllEnemies(page) {
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => { e.health = 0; e.isDead = true; });
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 100));
}

async function closeModal(page) {
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 120));
}

async function tp(page, x, z, h = 0) {
  await page.evaluate((px, pz, ph) => {
    window.game.player.teleport(new window.THREE.Vector3(px, 0, pz), ph);
    window.game.update(0.016);
    window.game.update(0.016);
  }, x, z, h);
  await new Promise(r => setTimeout(r, 80));
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Canonical M16–M30 Full Storyline Test Suite      ');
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
  await page.waitForSelector('#start-game-btn', { timeout: 25000 });
  await page.click('#start-game-btn');
  await new Promise(r => setTimeout(r, 2000));
  await page.evaluate(() => {
    if (window.game.pauseMenu.isOpen()) window.game.pauseMenu.close();
    if (window.game.debugMenu.isOpen()) window.game.debugMenu.close();
    if (window.game.player.isInVehicle) window.game.vehicleMgr.exitVehicle(window.game.player);
    window.game.campaignComplete = false;
  });

  // Check all 30 mission dropdown values exist for M16-M30
  const hasAll = await page.evaluate(() => {
    const vals = new Set(Array.from(document.getElementById('debug-mission-select').options).map(o => o.value));
    for (let i = 16; i <= 30; i++) {
      if (!vals.has(`M${i}`)) return `M${i}`;
    }
    return true;
  });
  assert(hasAll === true, `Debug dropdown registers M16–M30 (result=${hasAll})`);

  // M16: SECURITY BREACH
  await page.evaluate(() => { window.game.policeMgr.clearWanted(); window.game.debugMenu.warpToMission('M16', 0); });
  await tp(page, 127, 55, -Math.PI / 2);
  await killAllEnemies(page);
  await pressKey(page, 'KeyE'); await advanceDialogue(page);
  await pressKey(page, 'KeyE');
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M16 SECURITY BREACH modal opened');
  await closeModal(page);
  await tp(page, 25, 55, 0);
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M16')), 'M16 completed');

  // M17: THE MESSAGE
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('M17', 0); });
  await tp(page, -121, 14, Math.PI / 2); await pressKey(page, 'KeyF'); await advanceDialogue(page);
  await tp(page, 127, 55, -Math.PI / 2); await pressKey(page, 'KeyE');
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M17 THE MESSAGE trace modal opened');
  await closeModal(page);
  await tp(page, -121, 14, Math.PI / 2); await pressKey(page, 'KeyF'); await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M17')), 'M17 completed');

  // M18: FATHER'S FILE
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.policeMgr.clearWanted(); window.game.debugMenu.warpToMission('M18', 0); });
  await tp(page, -55, -80, 0); await pressKey(page, 'KeyE');
  await killAllEnemies(page);
  await tp(page, -55, -90, 0); await pressKey(page, 'KeyE');
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), "M18 FATHER'S FILE modal opened");
  await closeModal(page);
  await tp(page, -55, 20, Math.PI);
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M18')), 'M18 completed');

  // M19: BURN NOTICE
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.policeMgr.clearWanted(); window.game.debugMenu.warpToMission('M19', 0); });
  await tp(page, -58, 68, Math.PI); await killAllEnemies(page);
  await pressKey(page, 'KeyF'); await advanceDialogue(page);
  await pressKey(page, 'KeyE');
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M19 BURN NOTICE modal opened');
  await closeModal(page);
  await tp(page, -58, 175, Math.PI);
  assert(await page.evaluate(() => window.game.highSecurityAlert === true && window.game.missionMgr.completedMissions.has('M19')), 'M19 completed and highSecurityAlert=true');

  // M20: THE MEETING (must NOT end campaign!)
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('M20', 0); });
  await tp(page, 115, -153, 0); await pressKey(page, 'KeyF'); await advanceDialogue(page);
  await pressKey(page, 'KeyE'); await advanceDialogue(page);
  await tp(page, 100, -135, Math.PI);
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M20') && window.game.campaignComplete === false), 'M20 THE MEETING completed WITHOUT ending campaign');

  // M21: FAMILY BUSINESS
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('M21', 0); });
  await tp(page, 115, -153, 0); await pressKey(page, 'KeyF'); await advanceDialogue(page);
  await pressKey(page, 'KeyE');
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M21 letter modal opened');
  await closeModal(page);
  await tp(page, -60, 56, 0);
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M21')), 'M21 completed');

  // M22: THE CLEANUP
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.m22ProtectedAlly = 'Mara'; window.game.debugMenu.warpToMission('M22', 0); });
  await tp(page, 50, 38, 0); await killAllEnemies(page);
  await pressKey(page, 'KeyE'); await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M22')), 'M22 THE CLEANUP completed');

  // Verify Vincent Drake NPC spawned
  assert(await page.evaluate(() => window.game.npcMgr.npcs.some(n => n.data.id === 'vincent_drake')), 'Vincent Drake 3D NPC is spawned');

  // M23: BROKEN ALLIANCES
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('M23', 0); });
  await tp(page, -70, -172, 0);
  await page.screenshot({ path: path.join(screenshotDir, 'm23_vincent_drake.png') });
  await pressKey(page, 'KeyE'); await advanceDialogue(page);
  await pressKey(page, 'Digit3'); await advanceDialogue(page); // Pretend & Betray reaction scene
  await tp(page, -70, -80, Math.PI);
  assert(await page.evaluate(() => window.game.m23DrakeDeal === 'betray' && window.game.missionMgr.completedMissions.has('M23')), 'M23 completed with Drake deal=betray');

  // M24: THE FALL
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('M24', 0); });
  await tp(page, 0, 145, Math.PI); await pressKey(page, 'KeyE'); await advanceDialogue(page);
  await killAllEnemies(page);
  await pressKey(page, 'KeyE'); await closeModal(page); // m24_inspect_leak_log
  await tp(page, 0, 30, 0);
  assert(await page.evaluate(() => window.game.lenaReunited === false && window.game.missionMgr.completedMissions.has('M24')), 'M24 THE FALL completed (Lena vanished)');

  // M25: ASHES
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('M25', 0); });
  await tp(page, -56, 69, Math.PI); await pressKey(page, 'KeyE'); await advanceDialogue(page);
  await pressKey(page, 'KeyE');
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M25 ASHES Adrian cassette modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'm25_adrian_recording.png') });
  await closeModal(page);
  await advanceDialogue(page); // post-recording reflection
  await tp(page, -60, 82, Math.PI); // m25_leave_garage
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M25')), 'M25 completed');

  // M26: THE ARCHIVE
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('M26', 0); });
  await tp(page, -121, 14, Math.PI / 2); await pressKey(page, 'KeyF'); await advanceDialogue(page);
  await pressKey(page, 'KeyE'); await closeModal(page); // m26_inspect_blueprint
  await pressKey(page, 'Digit1'); await advanceDialogue(page); // Nora Hack reaction scene
  assert(await page.evaluate(() => window.game.m26PrepApproach === 'hack' && window.game.missionMgr.completedMissions.has('M26')), 'M26 completed with prep=hack');

  // M27: CITY OF SECRETS
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('M27', 0); });
  await tp(page, -100, -137, 0); await pressKey(page, 'KeyE'); await advanceDialogue(page); // m27_execute_entry
  await tp(page, -100, -142, 0); await killAllEnemies(page);
  await tp(page, -100, -150, 0); await pressKey(page, 'KeyE');
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M27 bespoke archive core modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'm27_archive_core.png') });
  await closeModal(page); await advanceDialogue(page);
  await tp(page, -100, -40, Math.PI);
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M27')), 'M27 completed');

  // M28: CROSSING THE LINE
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('M28', 0); });
  await tp(page, 102, 140, -Math.PI / 2); await pressKey(page, 'KeyE');
  await killAllEnemies(page);
  await tp(page, 114, 140, -Math.PI / 2); await pressKey(page, 'KeyE'); await advanceDialogue(page);
  await pressKey(page, 'Digit2'); await advanceDialogue(page); // Expose Cross reaction scene
  await pressKey(page, 'KeyE');
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M28 master keycard modal opened');
  await closeModal(page);
  assert(await page.evaluate(() => window.game.m28CrossFate === 'expose' && window.game.crossAlive === true && window.game.missionMgr.completedMissions.has('M28')), 'M28 completed (Cross exposed, alive)');

  // M29: THE LEDGER
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('M29', 0); });
  await tp(page, 0, -89, 0); await pressKey(page, 'KeyE'); await closeModal(page); await advanceDialogue(page);
  await pressKey(page, 'Digit2'); await advanceDialogue(page); // Selected disclosure reaction scene
  assert(await page.evaluate(() => window.game.m29LedgerChoice === 'selected' && window.game.ledgerIntegrity === 'filtered' && window.game.missionMgr.completedMissions.has('M29')), 'M29 completed (Ledger=selected/filtered)');

  // M30: LAST LIGHT (TRUE 30-MISSION FINALE)
  await page.evaluate(() => { window.game.hud.dismissMissionResult(); window.game.debugMenu.warpToMission('M30', 0); });
  await tp(page, 0, -89, 0); await pressKey(page, 'KeyE'); await advanceDialogue(page);
  await pressKey(page, 'KeyE');
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M30 Chronicle epilogue modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'm30_canon_finale.png') });
  await closeModal(page);
  await tp(page, 0, -70, Math.PI);
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M30') && window.game.campaignComplete === true), 'M30 completed and campaignComplete=true');

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL CANONICAL M16–M30 TESTS PASSED — 30-MISSION CAMPAIGN VERIFIED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
