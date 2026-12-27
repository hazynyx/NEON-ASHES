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
  console.log('  NEON ASHES — Mission M09 & M10 Automated Test Suite           ');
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

  // Ensure game is ready and menus closed
  await page.evaluate(() => {
    if (window.game.pauseMenu.isOpen()) window.game.pauseMenu.close();
    if (window.game.debugMenu.isOpen()) window.game.debugMenu.close();
    if (window.game.player.isInVehicle) {
      window.game.vehicleMgr.exitVehicle(window.game.player);
    }
  });

  // ==========================================
  // PART 1: MISSION M09 (NIGHT SHIFT)
  // ==========================================
  console.log('\n--- PART 1: Testing Mission M09 (NIGHT SHIFT) ---');
  await page.evaluate(() => {
    // Warp to M09 Stage 0
    window.game.debugMenu.warpToMission('M09', 0);
  });
  await new Promise(r => setTimeout(r, 500));

  let m09State = await page.evaluate(() => ({
    active: window.game.missionMgr.isMissionActive,
    missionId: window.game.missionMgr.currentMission?.id,
    currentObjective: window.game.missionMgr.currentObjective?.id,
    currentObjIndex: window.game.missionMgr.currentObjectiveIndex
  }));
  assert(m09State.active === true, 'M09 is active');
  assert(m09State.missionId === 'M09', 'Mission ID is M09');
  assert(m09State.currentObjective === 'drive_to_vss', 'Objective 1 is drive_to_vss');

  // Trigger objective 1 completion by reaching VSS Facility
  console.log('Progressing M09 Objective 1 (drive_to_vss)...');
  await page.evaluate(() => {
    window.game.player.teleport(window.game.world.vssFacilityPos.clone(), 0);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 300));

  let objId = await page.evaluate(() => window.game.missionMgr.currentObjective?.id);
  assert(objId === 'infiltrate_facility', 'Objective advanced to infiltrate_facility');

  // Trigger infiltrate_facility: press E at side dock
  console.log('Progressing M09 Objective 2 (infiltrate_facility)...');
  await page.evaluate(() => {
    const sideDockPos = new window.THREE.Vector3(
      window.game.world.vssFacilityPos.x - 4,
      0,
      window.game.world.vssFacilityPos.z - 8
    );
    window.game.player.teleport(sideDockPos, 0);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 400));

  objId = await page.evaluate(() => window.game.missionMgr.currentObjective?.id);
  assert(objId === 'access_terminal', 'Objective advanced to access_terminal');

  // Trigger access_terminal: press E at vssTerminalPos
  console.log('Progressing M09 Objective 3 (access_terminal)...');
  await page.evaluate(() => {
    window.game.player.teleport(window.game.world.vssTerminalPos.clone(), 0);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 400));

  objId = await page.evaluate(() => window.game.missionMgr.currentObjective?.id);
  assert(objId === 'photograph_cctv', 'Objective advanced to photograph_cctv');

  // Trigger photograph_cctv: press E at vssCCTVPos
  console.log('Progressing M09 Objective 4 (photograph_cctv) & verifying modal...');
  await page.evaluate(() => {
    window.game.player.teleport(window.game.world.vssCCTVPos.clone(), 0);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 500));

  const evidenceOpen = await page.evaluate(() => window.game.hud.isEvidenceOpen);
  assert(evidenceOpen === true, 'CCTV evidence modal is displayed');

  await page.screenshot({ path: path.join(screenshotDir, '06_m09_cctv_evidence.png') });
  console.log('Saved screenshot: 06_m09_cctv_evidence.png');

  // Dismiss evidence modal via Continue button
  console.log('Dismissing evidence modal via #continue-mission-btn...');
  await page.evaluate(() => {
    const btn = document.getElementById('continue-mission-btn');
    if (btn) btn.click();
    if (window.game?.hud?.isEvidenceOpen) {
      window.game.hud.hideEvidence();
    }
  });
  await new Promise(r => setTimeout(r, 400));

  objId = await page.evaluate(() => window.game.missionMgr.currentObjective?.id);
  assert(objId === 'download_security_logs', 'Objective advanced to download_security_logs');

  // Trigger download_security_logs: press E at terminal -> triggers alarm & 2 wanted stars
  console.log('Progressing M09 Objective 5 (download_security_logs) & alarm trigger...');
  await page.evaluate(() => {
    window.game.player.teleport(window.game.world.vssTerminalPos.clone(), 0);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
    // Dismiss dialogue if opened
    while (window.game.dialogueMgr.isActive) {
      window.game.dialogueMgr.advanceDialogue();
    }
  });
  await new Promise(r => setTimeout(r, 500));

  const alarmState = await page.evaluate(() => ({
    wantedLevel: window.game.policeMgr.wantedLevel,
    isSirenActive: window.game.audio.isSirenActive,
    currentObjective: window.game.missionMgr.currentObjective?.id
  }));
  assert(alarmState.wantedLevel >= 2, 'Alarm triggered 2-star wanted pursuit');
  assert(alarmState.isSirenActive === true, 'Police siren active during cordon escape');
  assert(alarmState.currentObjective === 'escape_vss_cordon', 'Objective advanced to escape_vss_cordon');

  // Trigger escape_vss_cordon: move player >80m from VSS facility
  console.log('Progressing M09 Objective 6 (escape_vss_cordon)...');
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, 0), 0);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 600));

  const m09Complete = await page.evaluate(() => ({
    completedMissions: Array.from(window.game.missionMgr.completedMissions),
    activeMission: window.game.missionMgr.currentMission?.id
  }));
  assert(m09Complete.completedMissions.includes('M09'), 'Mission M09 recorded as completed');

  // ==========================================
  // PART 2: MISSION M10 (WARD)
  // ==========================================
  console.log('\n--- PART 2: Testing Mission M10 (WARD) ---');
  await page.evaluate(() => {
    // Warp to M10 Stage 0
    window.game.debugMenu.warpToMission('M10', 0);
  });
  await new Promise(r => setTimeout(r, 500));

  let m10State = await page.evaluate(() => ({
    active: window.game.missionMgr.isMissionActive,
    missionId: window.game.missionMgr.currentMission?.id,
    currentObjective: window.game.missionMgr.currentObjective?.id
  }));
  assert(m10State.active === true, 'M10 is active');
  assert(m10State.missionId === 'M10', 'Mission ID is M10');
  assert(m10State.currentObjective === 'drive_to_railyard', 'Objective 1 is drive_to_railyard');

  // Trigger objective 1 completion by driving to rail yard
  console.log('Progressing M10 Objective 1 (drive_to_railyard)...');
  await page.evaluate(() => {
    window.game.player.teleport(window.game.world.railYardPos.clone(), 0);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 300));

  objId = await page.evaluate(() => window.game.missionMgr.currentObjective?.id);
  assert(objId === 'confront_ward', 'Objective advanced to confront_ward');

  // Trigger confront_ward: press F near Detective Ward
  console.log('Progressing M10 Objective 2 (confront_ward)...');
  await page.evaluate(() => {
    window.game.player.teleport(window.game.world.detectiveWardPos.clone(), 0);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyF', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyF', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 400));

  // Advance dialogue with Ward
  console.log('Advancing Ward dialogue lines...');
  await page.evaluate(() => {
    while (window.game.dialogueMgr.isActive) {
      window.game.dialogueMgr.advanceDialogue();
    }
  });
  await new Promise(r => setTimeout(r, 400));

  objId = await page.evaluate(() => window.game.missionMgr.currentObjective?.id);
  assert(objId === 'inspect_adrian_file', 'Objective advanced to inspect_adrian_file');

  // Trigger inspect_adrian_file: press E near Ward
  console.log('Progressing M10 Objective 3 (inspect_adrian_file) & verifying IA dossier modal...');
  await page.evaluate(() => {
    window.game.player.teleport(window.game.world.detectiveWardPos.clone(), 0);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 500));

  const dossierOpen = await page.evaluate(() => window.game.hud.isEvidenceOpen);
  assert(dossierOpen === true, 'Adrian IA Informant Dossier modal is displayed');

  await page.screenshot({ path: path.join(screenshotDir, '07_m10_adrian_dossier.png') });
  console.log('Saved screenshot: 07_m10_adrian_dossier.png');

  // Dismiss evidence modal via Continue button
  console.log('Dismissing dossier modal via #continue-mission-btn...');
  await page.evaluate(() => {
    const btn = document.getElementById('continue-mission-btn');
    if (btn) btn.click();
    if (window.game?.hud?.isEvidenceOpen) {
      window.game.hud.hideEvidence();
    }
  });
  await new Promise(r => setTimeout(r, 400));

  objId = await page.evaluate(() => window.game.missionMgr.currentObjective?.id);
  assert(objId === 'decide_cooperation', 'Objective advanced to decide_cooperation');

  // Trigger decide_cooperation: press 'Digit1' for Strategy A (Police IA Support)
  console.log('Progressing M10 Objective 4 (decide_cooperation) choosing Strategy A...');
  await page.evaluate(() => {
    window.game.player.teleport(window.game.world.detectiveWardPos.clone(), 0);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Digit1', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 400));

  const choiceState = await page.evaluate(() => ({
    wardAlliance: window.game.wardAlliance,
    m10Choice: window.game.m10Choice
  }));
  assert(choiceState.wardAlliance === true, 'Strategy A alliance flagged (wardAlliance = true)');
  assert(choiceState.m10Choice === 'A', 'Strategy A choice registered (m10Choice = A)');

  await page.screenshot({ path: path.join(screenshotDir, '08_m10_choices_verified.png') });
  console.log('Saved screenshot: 08_m10_choices_verified.png');

  // Advance dialogue following choice
  await page.evaluate(() => {
    while (window.game.dialogueMgr.isActive) {
      window.game.dialogueMgr.advanceDialogue();
    }
  });
  await new Promise(r => setTimeout(r, 400));

  objId = await page.evaluate(() => window.game.missionMgr.currentObjective?.id);
  assert(objId === 'debrief_mara', 'Objective advanced to debrief_mara');

  // Trigger debrief_mara: talk to Mara Vale at Southside Diner (48, 0, 48)
  console.log('Progressing M10 Objective 5 (debrief_mara) at Southside Diner...');
  await page.evaluate(() => {
    window.game.player.teleport(window.game.world.southsideDinerPos.clone(), 0);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyF', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyF', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 400));

  // Advance debrief dialogue
  await page.evaluate(() => {
    while (window.game.dialogueMgr.isActive) {
      window.game.dialogueMgr.advanceDialogue();
    }
  });
  await new Promise(r => setTimeout(r, 600));

  const m10Complete = await page.evaluate(() => ({
    completedMissions: Array.from(window.game.missionMgr.completedMissions),
    activeMission: window.game.missionMgr.currentMission?.id
  }));
  assert(m10Complete.completedMissions.includes('M10'), 'Mission M10 recorded as completed');

  console.log('\n================================================================');
  console.log('  ALL M09 & M10 AUTOMATED TESTS PASSED SUCCESSFULLY!            ');
  console.log('================================================================\n');

  await browser.close();
}

run().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
