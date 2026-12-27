import puppeteer from 'puppeteer-core';
import path from 'path';

const screenshotDir = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\e0b2648c-94a1-4281-8266-285c2db5c5ff';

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
    await page.evaluate(() => {
      window.game.dialogueMgr.advanceDialogue();
    });
    await new Promise(r => setTimeout(r, 80));
  }
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Mission M12 (SHOWDOWN) Automated Test Suite      ');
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
  page.on('pageerror', err => {
    pageErrors.push(err.message);
    console.error('PAGE ERROR:', err.message);
  });

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#start-game-btn', { timeout: 10000 });
  await page.click('#start-game-btn');
  await new Promise(r => setTimeout(r, 2000));

  await page.evaluate(() => {
    if (window.game.pauseMenu.isOpen()) window.game.pauseMenu.close();
    if (window.game.debugMenu.isOpen()) window.game.debugMenu.close();
    if (window.game.player.isInVehicle) {
      window.game.vehicleMgr.exitVehicle(window.game.player);
    }
  });

  // 1. Verify POI & Debug Menu
  assert(
    await page.evaluate(() => window.game.world.pois.some(p => p.id === 'drake_compound')),
    "Drake's Waterfront Compound POI is registered"
  );
  assert(
    await page.evaluate(() => {
      const sel = document.getElementById('debug-mission-select');
      return Array.from(sel.options).some(o => o.value === 'M12');
    }),
    'Debug menu mission selector contains M12'
  );

  // 2. Full M12 flow on Police IA path (3 guards, Justice verdict)
  console.log('\n--- Testing M12 full flow (IA Support + Justice Verdict) ---');
  const startCash = await page.evaluate(() => {
    window.game.wardAlliance = true;
    window.game.vigilantePath = false;
    window.game.policeMgr.setWantedLevel(0);
    window.game.debugMenu.warpToMission('M12', 0);
    return window.game.player.cash;
  });
  await new Promise(r => setTimeout(r, 400));

  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'drive_to_showdown'),
    'M12 started at drive_to_showdown'
  );
  await page.screenshot({ path: path.join(screenshotDir, 'm12_compound_exterior.png') });

  // Stage 1: Approach compound
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-70, 0, -156), 0);
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 150));
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'breach_compound_gate'),
    'Objective 1 (drive_to_showdown) advanced to breach_compound_gate'
  );

  // Stage 2: Breach gate [E]
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);

  const iaCombat = await page.evaluate(() => ({
    objId: window.game.missionMgr.currentObjective?.id,
    enemies: window.game.enemyMgr.enemies.length,
    wanted: window.game.policeMgr.wantedLevel
  }));
  assert(iaCombat.objId === 'neutralize_compound_guards', 'Objective 2 advanced to neutralize_compound_guards');
  assert(iaCombat.enemies === 3, `IA branch spawned 3 compound guards (got ${iaCombat.enemies})`);
  assert(iaCombat.wanted === 0, `IA branch kept wanted level at 0 (got ${iaCombat.wanted})`);

  // Stage 3: Neutralize guards
  await page.evaluate(() => {
    window.game.enemyMgr.enemies.forEach(e => {
      e.health = 0;
      e.isDead = true;
    });
    window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'confront_albright_drake'),
    'Objective 3 advanced to confront_albright_drake'
  );

  // Stage 4: Confront Albright & Drake [E]
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-70, 0, -173), 0);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);
  assert(
    await page.evaluate(() => window.game.missionMgr.currentObjective?.id === 'final_verdict'),
    'Objective 4 advanced to final_verdict'
  );

  // Stage 5: Choose Verdict [1] Justice
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Digit1', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);
  assert(
    await page.evaluate(() => window.game.finalVerdict === 'justice' && window.game.missionMgr.currentObjective?.id === 'inspect_epilogue_dossier'),
    'Verdict [1] set finalVerdict=justice and advanced to inspect_epilogue_dossier'
  );

  // Stage 6: Open Case Closed Epilogue Dossier modal
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 250));
  assert(await page.evaluate(() => window.game.hud.isEvidenceOpen), 'Epilogue dossier modal opened');
  await page.screenshot({ path: path.join(screenshotDir, 'm12_epilogue_dossier.png') });

  await page.click('#continue-mission-btn');
  await new Promise(r => setTimeout(r, 250));

  const finished = await page.evaluate(() => ({
    completed: window.game.missionMgr.completedMissions.has('M12'),
    cash: window.game.player.cash
  }));
  assert(finished.completed === true, 'M12 is marked completed');
  assert(finished.cash === startCash + 10000, `Cash reward +$10,000 awarded (${startCash} -> ${finished.cash})`);

  // 3. Test Rogue Vigilante branch scaling (4 guards, 2 wanted stars)
  console.log('\n--- Testing M12 Rogue Vigilante branch scaling ---');
  await page.evaluate(() => {
    window.game.hud.dismissMissionResult();
    window.game.wardAlliance = false;
    window.game.vigilantePath = true;
    window.game.policeMgr.setWantedLevel(0);
    window.game.debugMenu.warpToMission('M12', 1); // breach_compound_gate
  });
  await new Promise(r => setTimeout(r, 150));
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.game.update(0.016);
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 150));
  await advanceDialogue(page);

  const rogueCombat = await page.evaluate(() => ({
    enemies: window.game.enemyMgr.enemies.length,
    wanted: window.game.policeMgr.wantedLevel
  }));
  assert(rogueCombat.enemies === 4, `Rogue branch spawned 4 compound guards (got ${rogueCombat.enemies})`);
  assert(rogueCombat.wanted === 2, `Rogue branch escalated wanted level to 2 stars (got ${rogueCombat.wanted})`);

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);

  console.log('\n================================================================');
  console.log('  ALL M12 SHOWDOWN TESTS PASSED SUCCESSFULLY                    ');
  console.log('================================================================');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
