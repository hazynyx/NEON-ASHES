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
  console.log('  NEON ASHES — Side Mission N02 (DEAD CREDENTIALS) Test Suite   ');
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

  const startCash = await page.evaluate(() => {
    if (window.game.pauseMenu.isOpen()) window.game.pauseMenu.close();
    if (window.game.debugMenu.isOpen()) window.game.debugMenu.close();
    if (window.game.player.isInVehicle) window.game.vehicleMgr.exitVehicle(window.game.player);
    window.game.hud.dismissMissionResult();
    window.game.debugMenu.warpToMission('N02', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 160));

  assert(await page.evaluate(() => Boolean(document.querySelector('#debug-mission-select option[value="N02"]'))), 'N02 registered in Debug Menu dropdown');

  // Stage 1: Talk to Nora
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'n02_goto_vss'), 'Advanced to n02_goto_vss');

  // Stage 2: Arrive at VSS facility
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-120, 0, -68), 0);
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'n02_pull_audit'), 'Advanced to n02_pull_audit');

  // Stage 3: Pull cloned badge audit inside VSS server room
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-125, 0, -91), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  const auditState = await page.evaluate(() => ({
    open: window.game.hud.isEvidenceOpen,
    pulled: window.game.n02AuditPulled,
    wanted: window.game.policeMgr.wantedLevel,
    title: document.querySelector('.evidence-title')?.innerText || ''
  }));
  assert(auditState.open && auditState.pulled, 'N02 cloned badge audit modal opened & n02AuditPulled=true');
  assert(auditState.wanted === 2, `2-star silent alarm triggered (got ${auditState.wanted})`);
  await page.screenshot({ path: path.join(screenshotDir, 'n02_cloned_badge.png') });
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 140));

  // Stage 4: Escape >85m from VSS
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-120, 0, 15), Math.PI);
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'n02_return_nora'), 'Advanced to n02_return_nora after clearing >85m');

  // Stage 5: Deliver audit to Nora
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-120, 0, 14), Math.PI / 2);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  await new Promise(r => setTimeout(r, 160));

  const endState = await page.evaluate(() => ({
    completed: window.game.missionMgr.completedMissions.has('N02'),
    wanted: window.game.policeMgr.wantedLevel,
    cash: window.game.player.cash
  }));
  assert(endState.completed === true, 'N02 completed');
  assert(endState.wanted === 0, 'Wanted level cleared on debrief');
  assert(endState.cash === startCash + 3200, `+$3,200 reward applied (${startCash} -> ${endState.cash})`);
  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);

  console.log('\nALL N02 DEAD CREDENTIALS TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
