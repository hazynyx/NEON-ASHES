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
  console.log('  NEON ASHES — Side Mission MA02 (OFF THE RECORD) Test Suite    ');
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
    window.game.debugMenu.warpToMission('MA02', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 180));

  // Verify Mara custom mesh & dropdown registration
  const maraCheck = await page.evaluate(() => {
    const mara = window.game.npcMgr.npcs.find(n => n.data.id === 'mara_vale');
    const opt = document.querySelector('#debug-mission-select option[value="MA02"]');
    return { parts: mara?.mesh.children.length || 0, hasOption: Boolean(opt) };
  });
  assert(maraCheck.hasOption, 'MA02 registered in Debug Menu dropdown');
  assert(maraCheck.parts >= 14, `Mara Vale custom reporter mesh active (${maraCheck.parts} parts)`);

  await page.screenshot({ path: path.join(screenshotDir, 'ma02_mara_diner.png') });

  // Stage 1: Talk to Mara
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'ma02_goto_meridian'), 'Advanced to ma02_goto_meridian');

  // Stage 2: Arrive at Meridian Properties Tower
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, -155), 0);
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'ma02_recover_proofs'), 'Advanced to ma02_recover_proofs');

  // Stage 3: Pull killed galley proofs & verify modal
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, -162), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  const modalState = await page.evaluate(() => ({
    open: window.game.hud.isEvidenceOpen,
    title: document.querySelector('.evidence-title')?.innerText || '',
    secured: window.game.ma02ProofsSecured
  }));
  assert(modalState.open && modalState.secured, 'MA02 bespoke killed galley proof modal opened & ma02ProofsSecured=true');
  assert(/GALLEY PROOF/i.test(modalState.title), `Modal title matches (${modalState.title})`);
  await page.screenshot({ path: path.join(screenshotDir, 'ma02_spiked_proof.png') });
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 140));

  // Stage 4: Reach VBN Broadcast Relay
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(122, 0, -25), -Math.PI / 2);
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'ma02_clear_fixers'), 'Advanced to ma02_clear_fixers');

  // Stage 5: Spawn & neutralize 2 Apex fixers
  await page.evaluate(() => window.game.update(0.016));
  const fixerCount = await page.evaluate(() => window.game.enemyMgr.enemies.length);
  assert(fixerCount === 2, `Spawned 2 Apex fixers at VBN relay (got ${fixerCount})`);
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => e.takeDamage(9999));
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'ma02_return_mara'), 'Advanced to ma02_return_mara after clearing fixers');

  // Stage 6: Return to Mara at Southside Diner
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(50, 0, 38), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  await new Promise(r => setTimeout(r, 160));

  const endState = await page.evaluate(() => ({
    completed: window.game.missionMgr.completedMissions.has('MA02'),
    cash: window.game.player.cash
  }));
  assert(endState.completed === true, 'MA02 completed');
  assert(endState.cash === startCash + 2800, `+$2,800 reward applied (${startCash} -> ${endState.cash})`);
  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);

  console.log('\nALL MA02 OFF THE RECORD TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
