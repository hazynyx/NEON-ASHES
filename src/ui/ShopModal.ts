import type { Game } from '../core/Game.ts';
import {
  FACTION_LABELS,
  FactionId,
  PASSIVE_INCOME_CAP,
  PropertyId,
  SHOP_PRICES
} from '../economy/EconomyManager.ts';

/**
 * Solid dark-noir City Supply, Workshop, Properties & Faction Standing modal.
 * Strictly grounded surfaces (NO glassmorphism). Opened via [B] or Adrian's garage.
 */
export class ShopModal {
  private game: Game;
  private overlayEl: HTMLElement | null = null;
  private bodyEl: HTMLElement | null = null;
  private activeTab: 'supplies' | 'properties' | 'factions' = 'supplies';

  constructor(game: Game) {
    this.game = game;
    this.buildDOM();
  }

  private buildDOM(): void {
    const existing = document.getElementById('economy-shop-modal');
    if (existing) {
      this.overlayEl = existing;
      this.bodyEl = existing.querySelector('#shop-body');
      return;
    }

    const overlay = document.createElement('div');
    overlay.id = 'economy-shop-modal';
    overlay.className = 'hidden';
    overlay.style.cssText = [
      'position:fixed',
      'inset:0',
      'background:rgba(6,8,12,0.88)',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'z-index:1200',
      'font-family:Inter,system-ui,sans-serif'
    ].join(';');

    overlay.innerHTML = `
      <div style="width:640px;max-width:94vw;background:#0b0d0f;border:2px solid #e58e26;color:#f1f5f9;padding:0;box-shadow:0 24px 60px rgba(0,0,0,0.85);">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;background:#15181b;border-bottom:1px solid #2a2f36;">
          <div>
            <div style="font-size:11px;letter-spacing:2px;color:#e58e26;font-weight:700;">VESPERA CITY // ECONOMY</div>
            <div id="shop-cash-readout" style="font-size:18px;font-weight:800;color:#34d399;margin-top:2px;">$0</div>
          </div>
          <button id="shop-close-btn" type="button" style="background:#1e232a;color:#e2e8f0;border:1px solid #3f4752;padding:6px 12px;font-size:11px;font-weight:700;cursor:pointer;letter-spacing:1px;">CLOSE [ESC/B]</button>
        </div>
        <div style="display:flex;border-bottom:1px solid #2a2f36;background:#101317;">
          <button data-shop-tab="supplies" type="button" style="flex:1;padding:10px;border:none;background:#1c2128;color:#e58e26;font-weight:700;font-size:11px;letter-spacing:1px;cursor:pointer;">SUPPLIES &amp; REPAIRS</button>
          <button data-shop-tab="properties" type="button" style="flex:1;padding:10px;border:none;background:#101317;color:#94a3b8;font-weight:700;font-size:11px;letter-spacing:1px;cursor:pointer;">PROPERTIES</button>
          <button data-shop-tab="factions" type="button" style="flex:1;padding:10px;border:none;background:#101317;color:#94a3b8;font-weight:700;font-size:11px;letter-spacing:1px;cursor:pointer;">FACTIONS</button>
        </div>
        <div id="shop-body" style="padding:16px 18px;max-height:420px;overflow-y:auto;"></div>
      </div>
    `;

    document.body.appendChild(overlay);
    this.overlayEl = overlay;
    this.bodyEl = overlay.querySelector('#shop-body');

    overlay.querySelector('#shop-close-btn')?.addEventListener('click', () => this.close());
    overlay.querySelectorAll('[data-shop-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-shop-tab') as 'supplies' | 'properties' | 'factions';
        this.activeTab = tab;
        this.render();
      });
    });
  }

  public isOpen(): boolean {
    return !!this.overlayEl && !this.overlayEl.classList.contains('hidden');
  }

  public toggle(): void {
    if (this.isOpen()) this.close();
    else this.open();
  }

  public open(tab: 'supplies' | 'properties' | 'factions' = this.activeTab): void {
    if (!this.overlayEl) return;
    this.activeTab = tab;
    this.overlayEl.classList.remove('hidden');
    this.game.input.exitPointerLock();
    this.render();
  }

  public close(relock: boolean = true): void {
    if (!this.overlayEl) return;
    this.overlayEl.classList.add('hidden');
    if (relock) {
      this.game.input.requestPointerLock();
    }
  }

  public render(): void {
    if (!this.overlayEl || !this.bodyEl) return;
    const eco = this.game.economyMgr;
    const player = this.game.player;

    const cashEl = this.overlayEl.querySelector('#shop-cash-readout');
    if (cashEl) {
      cashEl.textContent = `$${player.cash.toLocaleString()}`;
    }

    this.overlayEl.querySelectorAll('[data-shop-tab]').forEach(btn => {
      const isActive = btn.getAttribute('data-shop-tab') === this.activeTab;
      (btn as HTMLElement).style.background = isActive ? '#1c2128' : '#101317';
      (btn as HTMLElement).style.color = isActive ? '#e58e26' : '#94a3b8';
    });

    if (this.activeTab === 'supplies') {
      const activeCar = this.game.vehicleMgr.activeVehicle;
      const conditionPct = activeCar ? activeCar.health : player.health;
      const needsRepair = activeCar ? activeCar.health < 100 || player.health < 100 : player.health < 100;
      const repairPrice = eco.getRepairCost(conditionPct);
      const pistolPrice = eco.getItemPrice(SHOP_PRICES.pistolAmmoBox);
      const shotgunAmmoPrice = eco.getItemPrice(SHOP_PRICES.shotgunAmmoBox);
      const shotgunPrice = eco.getItemPrice(SHOP_PRICES.shotgunUnlock);
      const medkitPrice = eco.getItemPrice(SHOP_PRICES.medkit);

      const discountNote =
        eco.properties.workshop.owned || eco.getDiscountMultiplier() < 1
          ? `<div style="font-size:11px;color:#34d399;margin-bottom:10px;">Active discounts: ${eco.properties.workshop.owned ? 'Workshop 50% off repairs' : ''}${eco.properties.workshop.owned && eco.getDiscountMultiplier() < 1 ? ' • ' : ''}${eco.getDiscountMultiplier() < 1 ? 'Eastside Crew 10% off supplies' : ''}</div>`
          : '';

      this.bodyEl.innerHTML = `
        ${discountNote}
        ${this.row('First-Aid Kit', 'Restore HP to 100%', `$${medkitPrice}`, 'buy-medkit', player.health >= 100 || player.cash < medkitPrice)}
        ${this.row('9mm Pistol Ammo Box', '+12 reserve rounds', `$${pistolPrice}`, 'buy-pistol-ammo', player.cash < pistolPrice)}
        ${this.row('12G Shotgun Shell Box', '+6 reserve shells', `$${shotgunAmmoPrice}`, 'buy-shotgun-ammo', !player.hasShotgun || player.cash < shotgunAmmoPrice)}
        ${this.row('12G Tactical Shotgun', player.hasShotgun ? 'Already unlocked' : 'Permanent arsenal unlock', player.hasShotgun ? 'OWNED' : `$${shotgunPrice}`, 'buy-shotgun', player.hasShotgun || player.cash < shotgunPrice)}
        ${this.row('Garage Service & Repair', needsRepair ? (activeCar ? `Repair ${activeCar.config.name} (${Math.round(activeCar.health)}%)` : 'Full tune-up & restore stamina/HP') : 'Already at 100% condition', needsRepair ? `$${repairPrice}` : 'MAX', 'buy-repair', !needsRepair || player.cash < repairPrice)}
      `;

      this.bind('buy-medkit', () => {
        const res = eco.trySpend(player.cash, medkitPrice, 'First-Aid Kit');
        if (!res.ok) return this.game.hud.showNotification(res.reason || 'Insufficient funds');
        player.cash = res.newCash;
        player.health = player.maxHealth;
        this.game.audio.playUIClick();
        this.game.hud.showNotification(`FIRST-AID USED (-$${medkitPrice})`);
        this.render();
      });

      this.bind('buy-pistol-ammo', () => {
        const res = eco.trySpend(player.cash, pistolPrice, '9mm Ammo Box (+12)');
        if (!res.ok) return this.game.hud.showNotification(res.reason || 'Insufficient funds');
        player.cash = res.newCash;
        player.ammoReserve += 12;
        this.game.audio.playUIClick();
        this.game.hud.showNotification(`+12 PISTOL AMMO (-$${pistolPrice})`);
        this.render();
      });

      this.bind('buy-shotgun-ammo', () => {
        const res = eco.trySpend(player.cash, shotgunAmmoPrice, '12G Shells (+6)');
        if (!res.ok) return this.game.hud.showNotification(res.reason || 'Insufficient funds');
        player.cash = res.newCash;
        player.shotgunReserve += 6;
        this.game.audio.playUIClick();
        this.game.hud.showNotification(`+6 SHOTGUN SHELLS (-$${shotgunAmmoPrice})`);
        this.render();
      });

      this.bind('buy-shotgun', () => {
        const res = eco.trySpend(player.cash, shotgunPrice, '12G Tactical Shotgun');
        if (!res.ok) return this.game.hud.showNotification(res.reason || 'Insufficient funds');
        player.cash = res.newCash;
        player.hasShotgun = true;
        player.shotgunReserve += 12;
        this.game.audio.playUIClick();
        this.game.hud.showNotification(`12G SHOTGUN UNLOCKED (-$${shotgunPrice})`);
        this.render();
      });

      this.bind('buy-repair', () => {
        const res = eco.trySpend(player.cash, repairPrice, 'Garage Service & Repair');
        if (!res.ok) return this.game.hud.showNotification(res.reason || 'Insufficient funds');
        player.cash = res.newCash;
        player.health = player.maxHealth;
        player.stamina = player.maxStamina;
        if (this.game.vehicleMgr.activeVehicle) {
          this.game.vehicleMgr.activeVehicle.health = this.game.vehicleMgr.activeVehicle.maxHealth;
        }
        this.game.audio.playDoorSlam();
        this.game.hud.showNotification(`GARAGE SERVICE COMPLETE (-$${repairPrice})`);
        this.render();
      });
    } else if (this.activeTab === 'properties') {
      const stored = eco.storedIncome;
      const daily = eco.getTotalDailyIncome();
      const props = Object.values(eco.properties);
      this.bodyEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;background:#15181b;border:1px solid #2e343d;margin-bottom:12px;">
          <div>
            <div style="font-size:11px;color:#94a3b8;letter-spacing:1px;">PASSIVE INCOME BANK ($${PASSIVE_INCOME_CAP.toLocaleString()} CAP)</div>
            <div style="font-size:16px;font-weight:800;color:#fbbf24;margin-top:2px;">$${stored.toLocaleString()} <span style="font-size:11px;color:#64748b;font-weight:500;">(+$${daily}/day)</span></div>
          </div>
          <button id="collect-income-btn" type="button" ${stored <= 0 ? 'disabled' : ''} style="background:${stored > 0 ? '#e58e26' : '#1e232a'};color:${stored > 0 ? '#0b0d0f' : '#64748b'};border:none;padding:8px 14px;font-size:11px;font-weight:800;cursor:${stored > 0 ? 'pointer' : 'not-allowed'};">COLLECT</button>
        </div>
        ${props
          .map(p =>
            this.row(
              p.name,
              `${p.perk} • +$${p.dailyIncome}/day`,
              p.owned ? 'OWNED' : `$${p.cost.toLocaleString()}`,
              `buy-prop-${p.id}`,
              p.owned || player.cash < p.cost
            )
          )
          .join('')}
      `;

      this.bind('collect-income-btn', () => {
        const payout = eco.collectPassiveIncome();
        if (payout > 0) {
          player.cash += payout;
          this.game.audio.playUIClick();
          this.game.hud.showNotification(`COLLECTED PROPERTY INCOME (+$${payout})`);
          this.render();
        }
      });

      (['workshop', 'small_business', 'warehouse'] as PropertyId[]).forEach(id => {
        this.bind(`buy-prop-${id}`, () => {
          const res = eco.buyProperty(id, player.cash);
          if (!res.ok) return this.game.hud.showNotification(res.reason || 'Unavailable');
          player.cash = res.newCash;
          this.game.audio.playUIClick();
          this.game.hud.showNotification(`ACQUIRED ${eco.properties[id].name.toUpperCase()}`);
          this.render();
        });
      });
    } else {
      const ids = Object.keys(eco.reputation) as FactionId[];
      this.bodyEl.innerHTML = ids
        .map(id => {
          const score = eco.reputation[id];
          const standing = eco.getStandingLabel(score);
          const pct = Math.round(((score + 100) / 200) * 100);
          const barCol = standing === 'FRIENDLY' ? '#34d399' : standing === 'HOSTILE' ? '#ef4444' : '#f59e0b';
          return `
            <div style="padding:10px 12px;background:#15181b;border:1px solid #262b33;margin-bottom:8px;">
              <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:6px;">
                <span>${FACTION_LABELS[id]}</span>
                <span style="color:${barCol};">${standing} (${score >= 0 ? '+' : ''}${score})</span>
              </div>
              <div style="height:6px;background:#0b0d0f;border:1px solid #2a2f36;">
                <div style="height:100%;width:${pct}%;background:${barCol};"></div>
              </div>
            </div>
          `;
        })
        .join('');
    }
  }

  private row(title: string, sub: string, price: string, btnId: string, disabled: boolean): string {
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#15181b;border:1px solid #262b33;margin-bottom:8px;">
        <div>
          <div style="font-size:13px;font-weight:700;color:#f1f5f9;">${title}</div>
          <div style="font-size:11px;color:#94a3b8;margin-top:2px;">${sub}</div>
        </div>
        <button id="${btnId}" type="button" ${disabled ? 'disabled' : ''} style="min-width:96px;background:${disabled ? '#1e232a' : '#e58e26'};color:${disabled ? '#64748b' : '#0b0d0f'};border:1px solid ${disabled ? '#30363d' : '#e58e26'};padding:7px 12px;font-size:11px;font-weight:800;cursor:${disabled ? 'not-allowed' : 'pointer'};">${price}</button>
      </div>
    `;
  }

  private bind(id: string, fn: () => void): void {
    const el = this.bodyEl?.querySelector(`#${id}`) as HTMLButtonElement | null;
    if (el && !el.disabled) {
      el.addEventListener('click', fn);
    }
  }
}
