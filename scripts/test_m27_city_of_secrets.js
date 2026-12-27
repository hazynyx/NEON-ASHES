import puppeteer from 'puppeteer-core';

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

async function runBranch(page, approach, expectedGuards, expectedWanted) {
  console.log(`\n--- Testing M27 branch: ${approach} (expect ${expectedGuards} guards, ${expectedWanted}★) ---`);
  await page.evaluate((a) => {
    window.game.hud.dismissMissionResult();
    window.game.policeMgr.clearWanted();
    window.game.m26PrepApproach = a;
    window.game.debugMenu.warpToMission('M27', 0);
  }, approach);
  await new Promise(r => setTimeout(r, 150));

  // Arrive at tower -> m27_execute_entry
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-100, 0, -137), 0);
    window.game.update(0.016);
  });
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'm27_execute_entry'),
    `${approach}: advanced to m27_execute_entry`
  );

  // Execute entry [E]
  await pressKey(page, 'KeyE');
  await advanceDialogue(page);
  const guards = await page.evaluate(() => window.game.enemyMgr.enemies.length);
  assert(guards === expectedGuards, `${approach}: spawned ${expectedGuards} guard(s) (got ${guards})`);

  // Clear guards -> m27_pull_final_evidence
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => { e.health = 0; e.isDead = true; });
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 100));

  // Extract evidence [E]
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-100, 0, -150), 0);
  });
  await pressKey(page, 'KeyE');
  await new Promise(r => setTimeout(r, 200));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), `${approach}: opened m27_archive_core modal`);
  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 120));
  await advanceDialogue(page);

  const wanted = await page.evaluate(() => window.game.policeMgr.wantedLevel);
  assert(wanted === expectedWanted, `${approach}: wanted level is ${expectedWanted}★ (got ${wanted})`);

  // Escape >80m
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-100, 0, -40), Math.PI);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 120));
  assert(await page.evaluate(() => window.game.missionMgr.completedMissions.has('M27')), `${approach}: M27 completed`);
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Mission M27 (CITY OF SECRETS) 3-Branch Suite     ');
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

  await runBranch(page, 'hack', 1, 0);
  await runBranch(page, 'ward', 2, 1);
  await runBranch(page, 'assault', 4, 3);

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL M27 CITY OF SECRETS 3-BRANCH TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
