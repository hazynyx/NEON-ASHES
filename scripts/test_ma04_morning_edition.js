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

async function testVariant(page, ethicsChoice, expectedTitleSnippet, saveShot = false) {
  console.log(`\n--- Testing MA04 with ma03EthicsChoice=${ethicsChoice} ---`);
  const startCash = await page.evaluate((ec) => {
    window.game.hud.dismissMissionResult();
    window.game.maraArcComplete = false;
    window.game.ma03EthicsChoice = ec;
    window.game.debugMenu.warpToMission('MA04', 0);
    return window.game.player.cash;
  }, ethicsChoice);
  await new Promise(r => setTimeout(r, 150));

  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'ma04_goto_plaza'), 'Advanced to ma04_goto_plaza');

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, -76), 0);
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'ma04_clear_security'), 'Advanced to ma04_clear_security');

  await page.evaluate(() => window.game.update(0.016));
  const secCount = await page.evaluate(() => window.game.enemyMgr.enemies.length);
  assert(secCount === 2, `Spawned 2 Thorne security guards (got ${secCount})`);
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => e.takeDamage(9999));
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.getCurrentObjective()?.id === 'ma04_publish_edition'), 'Advanced to ma04_publish_edition');

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(0, 0, -89), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  const modalInfo = await page.evaluate(() => ({
    open: window.game.hud.isEvidenceOpen,
    title: document.querySelector('.evidence-title')?.innerText || ''
  }));
  assert(modalInfo.open && modalInfo.title.toUpperCase().includes(expectedTitleSnippet), `Morning Edition modal matches (${modalInfo.title})`);
  if (saveShot) {
    await page.screenshot({ path: path.join(screenshotDir, 'ma04_morning_edition.png') });
  }
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 120));

  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(50, 0, 38), 0);
    window.game.update(0.016);
  });
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  await new Promise(r => setTimeout(r, 150));

  const end = await page.evaluate(() => ({
    completed: window.game.missionMgr.completedMissions.has('MA04'),
    arcDone: window.game.maraArcComplete,
    cash: window.game.player.cash
  }));
  assert(end.completed && end.arcDone, 'MA04 completed & maraArcComplete=true');
  assert(end.cash === startCash + 3800, `+$3,800 reward applied (${startCash} -> ${end.cash})`);
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Side Mission MA04 (MORNING EDITION) Finale Suite ');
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

  await testVariant(page, 'anonymous', 'PROTECTED SOURCES', false);
  await testVariant(page, 'named', 'FULL ATTRIBUTION', true);

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL MA04 MORNING EDITION TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
