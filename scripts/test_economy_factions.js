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
  console.log('  NEON ASHES — Phase 7 Economy & Factions Verification Suite    ');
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

  assert(await page.evaluate(() => document.pointerLockElement === null), 'Host OS pointer stays unlocked in automated run');

  // Seed cash & open ShopModal via KeyB
  await page.evaluate(() => {
    window.game.player.cash = 40000;
    window.game.player.health = 100;
    window.game.player.hasShotgun = false;
    window.game.player.ammoReserve = 24;
    window.game.shopModal.open('supplies');
  });
  await new Promise(r => setTimeout(r, 200));
  assert(await page.evaluate(() => window.game.shopModal.isOpen()), 'ShopModal opened cleanly');
  await page.screenshot({ path: path.join(screenshotDir, 'economy_supplies.png') });

  // Buy pistol ammo (-$30 -> +12)
  await page.click('#buy-pistol-ammo');
  await new Promise(r => setTimeout(r, 100));
  let st = await page.evaluate(() => ({ cash: window.game.player.cash, ammo: window.game.player.ammoReserve }));
  assert(st.cash === 39970 && st.ammo === 36, `Pistol ammo box worked ($39,970, ammo=${st.ammo})`);

  // Buy shotgun (-$2,500)
  await page.click('#buy-shotgun');
  await new Promise(r => setTimeout(r, 100));
  st = await page.evaluate(() => ({ cash: window.game.player.cash, hasShotgun: window.game.player.hasShotgun }));
  assert(st.cash === 37470 && st.hasShotgun === true, '12G Tactical Shotgun unlocked (-$2,500)');

  // Repair cost before Workshop
  const preRepair = await page.evaluate(() => window.game.economyMgr.getRepairCost(100));
  assert(preRepair === 150, `Minor repair cost before Workshop = $150 (got ${preRepair})`);

  // Switch to Properties tab & buy all 3
  await page.click('[data-shop-tab="properties"]');
  await new Promise(r => setTimeout(r, 150));
  await page.click('#buy-prop-workshop');
  await new Promise(r => setTimeout(r, 100));
  await page.click('#buy-prop-small_business');
  await new Promise(r => setTimeout(r, 100));
  await page.click('#buy-prop-warehouse');
  await new Promise(r => setTimeout(r, 150));

  const postProp = await page.evaluate(() => ({
    cash: window.game.player.cash,
    daily: window.game.economyMgr.getTotalDailyIncome(),
    repairDiscounted: window.game.economyMgr.getRepairCost(100)
  }));
  // 37470 - 6500 - 9000 - 14000 = 7970
  assert(postProp.cash === 7970, `All 3 properties purchased accurately ($${postProp.cash})`);
  assert(postProp.daily === 1050, `Daily income = $1,050/day ($200 + $350 + $500)`);
  assert(postProp.repairDiscounted === 75, `Workshop perk halves repair cost ($150 -> $${postProp.repairDiscounted})`);

  // Advance 10 days -> confirm $5,000 cap (§40)
  await page.evaluate(() => {
    for (let i = 0; i < 10; i++) window.game.economyMgr.advanceGameDay();
    window.game.shopModal.render();
  });
  await new Promise(r => setTimeout(r, 150));
  const stored = await page.evaluate(() => window.game.economyMgr.storedIncome);
  assert(stored === 5000, `Passive income capped strictly at $5,000 (got $${stored})`);
  await page.screenshot({ path: path.join(screenshotDir, 'economy_properties.png') });

  // Collect $5,000
  await page.click('#collect-income-btn');
  await new Promise(r => setTimeout(r, 100));
  assert(await page.evaluate(() => window.game.player.cash === 12970 && window.game.economyMgr.storedIncome === 0), 'Collected $5,000 into player cash');

  // Test Faction reputation clamping & Eastside 10% discount (§48–§49)
  await page.evaluate(() => {
    window.game.economyMgr.adjustReputation('eastside_crew', 200);
    window.game.economyMgr.adjustReputation('marrow_syndicate', -200);
  });
  const fac = await page.evaluate(() => ({
    east: window.game.economyMgr.reputation.eastside_crew,
    marrow: window.game.economyMgr.reputation.marrow_syndicate,
    disc: window.game.economyMgr.getDiscountMultiplier()
  }));
  assert(fac.east === 100 && fac.marrow === -100, `Faction clamping [-100, +100] works (${fac.east}, ${fac.marrow})`);
  assert(fac.disc === 0.9, 'Friendly Eastside Crew applies 10% supply discount');

  await page.click('[data-shop-tab="factions"]');
  await new Promise(r => setTimeout(r, 180));
  await page.screenshot({ path: path.join(screenshotDir, 'economy_factions.png') });

  assert(pageErrors.length === 0, `Zero page errors (got ${pageErrors.length})`);
  console.log('\nALL PHASE 7 ECONOMY & FACTIONS TESTS PASSED!');
  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
