import puppeteer from 'puppeteer-core';

function assert(condition, message) {
  if (!condition) {
    console.error(`  FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`  PASS: ${message}`);
}

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Phase 7 §20 World Simulation Verification Suite  ');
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
  await page.waitForSelector('#start-game-btn', { timeout: 25000 });
  await page.click('#start-game-btn');
  await new Promise(r => setTimeout(r, 2000));

  assert(await page.evaluate(() => document.pointerLockElement === null), 'Host OS pointer stays unlocked');

  // 1. NPC Schedules & Job Roles
  const npcRush = await page.evaluate(() => {
    window.game.lighting.timeOfDay = 8.5; // Morning rush
    window.game.npcMgr.update(0.016, window.game.player, window.game.input, 8.5);
    const civs = window.game.npcMgr.npcs.filter(n => !n.data.isStoryNPC);
    return {
      count: civs.length,
      roles: [...new Set(civs.map(n => n.scheduleRole))],
      activities: [...new Set(civs.map(n => n.currentActivity))]
    };
  });
  assert(npcRush.count >= 4 && npcRush.roles.length >= 2, `Civilian NPCs have schedule roles (${npcRush.roles.join(', ')})`);

  const npcNight = await page.evaluate(() => {
    window.game.npcMgr.update(0.016, window.game.player, window.game.input, 2.0);
    const civs = window.game.npcMgr.npcs.filter(n => !n.data.isStoryNPC);
    return [...new Set(civs.map(n => n.currentActivity))];
  });
  assert(
    JSON.stringify(npcNight) !== JSON.stringify(npcRush.activities),
    `NPC activities shift from rush (${npcRush.activities.join('/')}) to night (${npcNight.join('/')})`
  );

  // 2. Traffic Density Multiplier
  const density = await page.evaluate(() => ({
    rush: window.game.vehicleMgr.getTrafficDensityMultiplier(8.5),
    day: window.game.vehicleMgr.getTrafficDensityMultiplier(13.0),
    night: window.game.vehicleMgr.getTrafficDensityMultiplier(2.0)
  }));
  assert(
    density.rush === 1.15 && density.day === 1.0 && density.night === 0.65,
    `Traffic density scales properly (rush=${density.rush}, day=${density.day}, night=${density.night})`
  );

  // 3. Ambient Police Patrol at 0 Stars
  const patrol = await page.evaluate(() => {
    const c = window.game.policeMgr.cruisers[0];
    return {
      count: window.game.policeMgr.cruisers.length,
      isPatrolling: Boolean(c?.isPatrolling),
      isPursuing: Boolean(c?.isPursuing),
      wanted: window.game.policeMgr.wantedLevel
    };
  });
  assert(patrol.count >= 1 && patrol.isPatrolling && !patrol.isPursuing && patrol.wanted === 0, 'Ambient VCPD cruiser patrols smoothly at 0 stars');

  // 4. Random event boosts civilian standing (+5)
  const repCheck = await page.evaluate(() => {
    window.game.missionMgr.isMissionActive = false;
    window.game.missionMgr.currentMission = null;
    const before = window.game.economyMgr.reputation.civilians;
    window.game.randomEventMgr.triggerRandomEvent('robbery', window.game.player.position);
    window.game.enemyMgr.enemies.forEach(e => e.takeDamage(9999));
    window.game.update(0.016);
    return { before, after: window.game.economyMgr.reputation.civilians };
  });
  assert(repCheck.after === repCheck.before + 5, `Resolving random event raises civilian rep (${repCheck.before} -> ${repCheck.after})`);

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL PHASE 7 §20 WORLD SIMULATION TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
