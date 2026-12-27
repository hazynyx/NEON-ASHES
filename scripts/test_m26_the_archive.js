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
  console.log('  NEON ASHES — Mission M26 (THE ARCHIVE) Deep Test Suite        ');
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
    window.game.player.hasShotgun = false;
    window.game.player.shotgunReserve = 6;
    window.game.setLenaVisible(false);
    window.game.m24Traitor = 'Ward';
  });

  // Start M26
  const startCash = await page.evaluate(() => {
    window.game.debugMenu.warpToMission('M26', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 250));

  // Verify Lena & Mara staged inside Kess Signal Loft
  const team = await page.evaluate(() => {
    const lena = window.game.npcMgr.npcs.find(n => n.data.id === 'lena_voss');
    const mara = window.game.npcMgr.npcs.find(n => n.data.id === 'mara_vale');
    return {
      lenaVisible: lena?.mesh.visible,
      lenaX: lena?.mesh.position.x,
      maraX: mara?.mesh.position.x
    };
  });
  assert(team.lenaVisible === true, 'Lena Voss restored visible for M26 team regroup');
  assert(team.lenaX < -120 && team.maraX < -120, `Lena (${team.lenaX}) & Mara (${team.maraX}) staged inside Kess Signal Loft`);

  // Stage 1 -> 2
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-121, 0, 14), Math.PI / 2);
    window.game.update(0.016);
  });
  assert(await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm26_talk_team'), 'Stage 1 advanced to m26_talk_team');
  await page.screenshot({ path: path.join(screenshotDir, 'm26_team_regroup.png') });

  // Stage 2: Team briefing
  await pressKey(page, 'KeyF');
  await advanceDialogue(page);
  assert(await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm26_inspect_blueprint'), 'Stage 2 advanced to m26_inspect_blueprint');

  // Stage 3: Bespoke Heist Blueprint modal
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 250));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'M26 heist blueprint modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'm26_heist_blueprint.png') });
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 150));
  assert(await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm26_choose_prep'), 'Stage 3 advanced to m26_choose_prep');

  // Stage 4: Choose [3] Direct Assault -> real shotgun + 12 shells reward!
  await pressKey(page, 'Digit3');
  await advanceDialogue(page);
  await new Promise(r => setTimeout(r, 200));

  const post = await page.evaluate(() => {
    const lena = window.game.npcMgr.npcs.find(n => n.data.id === 'lena_voss');
    const mara = window.game.npcMgr.npcs.find(n => n.data.id === 'mara_vale');
    return {
      completed: window.game.missionMgr.completedMissions.has('M26'),
      prep: window.game.m26PrepApproach,
      hasShotgun: window.game.player.hasShotgun,
      shells: window.game.player.shotgunReserve,
      cash: window.game.player.cash,
      lenaHome: lena?.mesh.position.x === 115,
      maraHome: mara?.mesh.position.x === 50
    };
  });
  assert(post.completed === true, 'M26 completed');
  assert(post.prep === 'assault', 'm26PrepApproach=assault');
  assert(post.hasShotgun === true && post.shells === 18, `Assault prep unlocked shotgun + 12 shells (has=${post.hasShotgun}, shells=${post.shells})`);
  assert(post.cash === startCash + 6000, `Reward +$6,000 awarded (${startCash} -> ${post.cash})`);
  assert(post.lenaHome && post.maraHome, 'Lena & Mara restored cleanly to home POIs after M26');
  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);

  console.log('\nALL M26 THE ARCHIVE DEEP VERIFICATION TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
