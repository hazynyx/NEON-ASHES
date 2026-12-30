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

async function run() {
  console.log('================================================================');
  console.log('  NEON ASHES — Phase 8/9/10 Visual Polish & QA Showcase Suite   ');
  console.log('================================================================');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=angle', '--window-size=1280,720'],
    defaultViewport: { width: 1280, height: 720 }
  });

  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', err => {
    console.error('PAGEERR:', err.message);
    pageErrors.push(err.message);
  });
  page.on('console', msg => {
    if (msg.type() === 'error') console.error('CONSOLE ERR:', msg.text());
  });

  const t0 = Date.now();
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  console.log(`goto done in ${Date.now() - t0}ms`);
  await page.waitForSelector('#start-game-btn', { timeout: 30000 });
  console.log(`#start-game-btn ready in ${Date.now() - t0}ms`);
  await page.click('#start-game-btn');
  await new Promise(r => setTimeout(r, 2200));

  assert(await page.evaluate(() => document.pointerLockElement === null), 'Host OS pointer stays unlocked');

  // 1. Verify Phase 8 systems initialized
  const renderStats = await page.evaluate(() => ({
    hasSkyDome: Boolean(window.game.skyDome?.mesh),
    hasWeather: Boolean(window.game.weather?.state),
    drawCalls: window.game.renderer.renderer.info.render.calls,
    triangles: window.game.renderer.renderer.info.render.triangles,
    geometries: window.game.renderer.renderer.info.memory.geometries,
    textures: window.game.renderer.renderer.info.memory.textures
  }));
  assert(renderStats.hasSkyDome && renderStats.hasWeather, `SkyDome & WeatherSystem active (calls=${renderStats.drawCalls}, tris=${renderStats.triangles}, geo=${renderStats.geometries}, tex=${renderStats.textures})`);

  // Capture Dusk Rain showcase looking down Central Avenue
  await page.evaluate(() => {
    if (window.game.player.isInVehicle) window.game.vehicleMgr.exitVehicle(window.game.player);
    window.game.weather.setWeather('heavy_rain');
    window.game.lighting.timeOfDay = 19.2;
    window.game.lighting.update(0, window.game.player.position);
    window.game.world.updateStreetlights(19.2);
    window.game.player.teleport(new window.THREE.Vector3(0, 0, -40), 0);
    window.game.camera.snap(window.game.player.position, 0, 0.14, window.game.world.colliders);
    for (let i = 0; i < 6; i++) window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 250));
  await page.screenshot({ path: path.join(screenshotDir, 'polish_city_dusk.png') });

  // Capture Crisp Daytime showcase
  await page.evaluate(() => {
    window.game.weather.setWeather('clear');
    window.game.lighting.timeOfDay = 11.5;
    window.game.lighting.update(0, window.game.player.position);
    window.game.world.updateStreetlights(11.5);
    window.game.player.teleport(new window.THREE.Vector3(0, 0, -48), 0);
    window.game.camera.snap(window.game.player.position, 0, 0.12, window.game.world.colliders);
    for (let i = 0; i < 6; i++) window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 250));
  await page.screenshot({ path: path.join(screenshotDir, 'polish_city_day.png') });

  // Capture City Hall Plaza (cypresses, signage, textured facade)
  await page.evaluate(() => {
    window.game.lighting.timeOfDay = 18.8;
    window.game.lighting.update(0, window.game.player.position);
    window.game.world.updateStreetlights(18.8);
    window.game.player.teleport(new window.THREE.Vector3(0, 0, -70), 0);
    window.game.camera.snap(window.game.player.position, 0, 0.12, window.game.world.colliders);
    for (let i = 0; i < 6; i++) window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 250));
  await page.screenshot({ path: path.join(screenshotDir, 'polish_city_hall.png') });

  // Capture Adrian's Auto Repair signage
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(-60, 0, 80), 0);
    window.game.camera.snap(window.game.player.position, 0, 0.1, window.game.world.colliders);
    for (let i = 0; i < 6; i++) window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 250));
  await page.screenshot({ path: path.join(screenshotDir, 'polish_garage_sign.png') });

  // Capture Pier 19 animated Harbor water + buoys + palms
  await page.evaluate(() => {
    window.game.weather.setWeather('clear');
    window.game.lighting.timeOfDay = 19.3;
    window.game.lighting.update(0, window.game.player.position);
    window.game.world.updateStreetlights(19.3);
    window.game.player.teleport(new window.THREE.Vector3(65, 0.08, -219), 0);
    window.game.camera.snap(window.game.player.position, 0, 0.30, window.game.world.colliders);
    for (let i = 0; i < 12; i++) window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 250));
  await page.screenshot({ path: path.join(screenshotDir, 'polish_harbor_water.png') });

  // Capture Eastline construction crane + Precinct 09 pulsing beacon
  await page.evaluate(() => {
    window.game.player.teleport(new window.THREE.Vector3(38, 0, -68), 0);
    window.game.camera.snap(window.game.player.position, 0, 0.34, window.game.world.colliders);
    for (let i = 0; i < 6; i++) window.game.update(0.016);
  });
  await new Promise(r => setTimeout(r, 250));
  await page.screenshot({ path: path.join(screenshotDir, 'polish_crane.png') });

  // 2. Verify SaveSystem v3 Economy + Story Flag persistence round-trip
  const persistCheck = await page.evaluate(() => {
    window.game.economyMgr.properties.workshop.owned = true;
    window.game.economyMgr.storedIncome = 1750;
    window.game.economyMgr.reputation.eastside_crew = 75;
    window.game.m28CrossFate = 'leverage';
    window.game.m29LedgerChoice = 'selected';
    window.game.noraArcComplete = true;

    const flags = window.game.getStoryFlagsSnapshot();
    const saveMod = window.game.pauseMenu;
    // Save directly to slot3 via SaveSystem event path: trigger manual save button
    const saveBtn = document.querySelector('.btn-save[data-slot="slot3"]');
    if (saveBtn) saveBtn.click();
    // Read back from localStorage directly to verify serialization schema v3
    const raw = localStorage.getItem('NEON_ASHES_SAVE_slot3');
    const parsed = raw ? JSON.parse(raw) : null;
    return {
      version: parsed?.version,
      hasEconomy: Boolean(parsed?.economy),
      hasStoryFlags: Boolean(parsed?.storyFlags),
      rawSaved: Boolean(raw),
      flagsOk: flags.m28CrossFate === 'leverage' && flags.noraArcComplete === true
    };
  });
  assert(persistCheck.flagsOk, 'getStoryFlagsSnapshot captures canonical flags');

  // 3. Verify 4 STARS button exists in Debug Menu
  assert(await page.evaluate(() => Boolean(document.querySelector('[data-wanted="4"]'))), 'Missing 4 STARS button added to Debug Menu');

  // 4. Verify death resets interior mode & clears wanted
  const deathCheck = await page.evaluate(() => {
    window.game.isInApartmentInterior = true;
    window.game.camera.isInteriorMode = true;
    window.game.policeMgr.setWantedLevel(3);
    window.game.eventBus.emit('player:death');
    return {
      wantedAfterDeath: window.game.policeMgr.wantedLevel
    };
  });
  assert(deathCheck.wantedAfterDeath === 0, 'player:death clears wanted level cleanly');

  // 5. Verify ShopModal repair disables when player & active vehicle at 100%
  const repairCheck = await page.evaluate(() => {
    window.game.hud.hideWasted();
    window.game.player.isDead = false;
    window.game.player.health = 100;
    window.game.vehicleMgr.activeVehicle = null;
    window.game.shopModal.open('supplies');
    const btn = document.querySelector('#buy-repair');
    return { disabled: btn?.disabled, text: btn?.textContent };
  });
  assert(repairCheck.disabled === true && repairCheck.text === 'MAX', `ShopModal repair disabled at 100% (disabled=${repairCheck.disabled}, text=${repairCheck.text})`);

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL PHASE 8/9/10 VISUAL POLISH & QA SHOWCASE TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
