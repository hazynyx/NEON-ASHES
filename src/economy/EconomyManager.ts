export type FactionId =
  | 'marrow_syndicate'
  | 'police'
  | 'eastside_crew'
  | 'vss'
  | 'civilians';

export type PropertyId = 'workshop' | 'small_business' | 'warehouse';

export interface PropertyDef {
  id: PropertyId;
  name: string;
  cost: number;
  dailyIncome: number;
  perk: string;
  owned: boolean;
}

export interface TransactionRecord {
  label: string;
  amount: number;
  timestamp: number;
}

export const PASSIVE_INCOME_CAP = 5000;

export const SHOP_PRICES = {
  pistolAmmoBox: 30,    // PROGRESSION_ECONOMY.md §21: $20–$40
  shotgunAmmoBox: 45,   // PROGRESSION_ECONOMY.md §21: $30–$60
  shotgunUnlock: 2500,  // PROGRESSION_ECONOMY.md §20: $2,000–$4,500
  medkit: 120,
  repairMinor: 150,     // PROGRESSION_ECONOMY.md §34: $50–$200
  repairModerate: 450,  // PROGRESSION_ECONOMY.md §34: $200–$700
  repairSevere: 1100    // PROGRESSION_ECONOMY.md §34: $700–$2,000
} as const;

export const FACTION_LABELS: Record<FactionId, string> = {
  marrow_syndicate: 'Marrow Syndicate',
  police: 'VCPD Police',
  eastside_crew: 'Eastside Crew',
  vss: 'VSS Security',
  civilians: 'Independent Civilians'
};

export class EconomyManager {
  public properties: Record<PropertyId, PropertyDef> = {
    workshop: {
      id: 'workshop',
      name: "Adrian's Auto Workshop",
      cost: 6500,
      dailyIncome: 200, // §39: +$200/day
      perk: '50% off vehicle repairs',
      owned: false
    },
    small_business: {
      id: 'small_business',
      name: 'Southside Diner Stake',
      cost: 9000,
      dailyIncome: 350, // §39: +$350/day
      perk: 'Steady Eastline income',
      owned: false
    },
    warehouse: {
      id: 'warehouse',
      name: 'Harbor Warehouse 19',
      cost: 14000,
      dailyIncome: 500, // §39: +$500/day
      perk: 'High-yield dock storage',
      owned: false
    }
  };

  public storedIncome: number = 0;
  public transactions: TransactionRecord[] = [];

  // §48: -100 (hostile) to +100 (friendly)
  public reputation: Record<FactionId, number> = {
    marrow_syndicate: -20,
    police: 0,
    eastside_crew: 15,
    vss: -10,
    civilians: 10
  };

  public getDiscountMultiplier(): number {
    // §49: Friendly standing with Eastside Crew grants a modest 10% discount
    return this.reputation.eastside_crew >= 40 ? 0.9 : 1.0;
  }

  public getRepairCost(healthPercent: number): number {
    const base =
      healthPercent >= 70
        ? SHOP_PRICES.repairMinor
        : healthPercent >= 35
        ? SHOP_PRICES.repairModerate
        : SHOP_PRICES.repairSevere;
    const workshopMult = this.properties.workshop.owned ? 0.5 : 1.0; // §38 perk
    return Math.round(base * workshopMult * this.getDiscountMultiplier());
  }

  public getItemPrice(base: number): number {
    return Math.round(base * this.getDiscountMultiplier());
  }

  public trySpend(
    cash: number,
    cost: number,
    label: string
  ): { ok: boolean; newCash: number; reason?: string } {
    if (cost < 0) return { ok: false, newCash: cash, reason: 'Invalid price' };
    if (cash < cost) {
      return { ok: false, newCash: cash, reason: `Need $${cost} (have $${cash})` };
    }
    const newCash = cash - cost;
    this.transactions.unshift({ label, amount: -cost, timestamp: Date.now() });
    if (this.transactions.length > 25) this.transactions.pop();
    return { ok: true, newCash };
  }

  public buyProperty(
    id: PropertyId,
    cash: number
  ): { ok: boolean; newCash: number; reason?: string } {
    const prop = this.properties[id];
    if (prop.owned) {
      return { ok: false, newCash: cash, reason: 'Already owned' };
    }
    const tx = this.trySpend(cash, prop.cost, `Purchased ${prop.name}`);
    if (tx.ok) {
      prop.owned = true;
      this.adjustReputation('civilians', 10);
    }
    return tx;
  }

  public getTotalDailyIncome(): number {
    return Object.values(this.properties)
      .filter(p => p.owned)
      .reduce((sum, p) => sum + p.dailyIncome, 0);
  }

  public advanceGameDay(): number {
    const daily = this.getTotalDailyIncome();
    if (daily <= 0) return 0;
    const next = Math.min(PASSIVE_INCOME_CAP, this.storedIncome + daily);
    const added = next - this.storedIncome;
    this.storedIncome = next;
    return added;
  }

  public collectPassiveIncome(): number {
    const payout = this.storedIncome;
    if (payout <= 0) return 0;
    this.storedIncome = 0;
    this.transactions.unshift({ label: 'Property Income Payout', amount: payout, timestamp: Date.now() });
    if (this.transactions.length > 25) this.transactions.pop();
    return payout;
  }

  public adjustReputation(faction: FactionId, delta: number): number {
    const next = Math.max(-100, Math.min(100, this.reputation[faction] + delta));
    this.reputation[faction] = next;
    return next;
  }

  public getStandingLabel(score: number): 'HOSTILE' | 'NEUTRAL' | 'FRIENDLY' {
    if (score <= -30) return 'HOSTILE';
    if (score >= 30) return 'FRIENDLY';
    return 'NEUTRAL';
  }
}
