// Pure calculation logic for Subscription Auditor. No DOM access: unit-tested in Node.

/** Multipliers that convert one billing cycle's price into a monthly cost. */
export const CYCLES = { weekly: 52 / 12, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 };

/** Monthly cost of a price billed every `cycle`. Unknown cycles are treated as monthly. */
export function monthlyCost(price, cycle) {
  const p = Number(price) || 0;
  return p * (CYCLES[cycle] ?? 1);
}

/**
 * Analyze a list of subscriptions.
 * @param {{name:string, price:number, cycle:string, uses:number, cancel:boolean}[]} subs
 * @returns rows ranked worst value first (cost per use, unused first) plus totals.
 */
export function analyze(subs) {
  const rows = (subs || [])
    .filter((s) => (s.name && s.name.trim()) || Number(s.price) > 0)
    .map((s) => {
      const monthly = Math.max(0, monthlyCost(s.price, s.cycle));
      const uses = Math.max(0, Number(s.uses) || 0);
      return {
        name: (s.name || '').trim() || 'Untitled',
        monthly,
        yearly: monthly * 12,
        uses,
        perUse: uses > 0 ? monthly / uses : null, // null = never used
        cancel: !!s.cancel,
      };
    })
    .sort((a, b) => {
      if (a.perUse === null && b.perUse !== null) return -1;
      if (b.perUse === null && a.perUse !== null) return 1;
      if (a.perUse === null && b.perUse === null) return b.monthly - a.monthly;
      return b.perUse - a.perUse;
    });
  const totalMonthly = rows.reduce((t, r) => t + r.monthly, 0);
  const savingsMonthly = rows.filter((r) => r.cancel).reduce((t, r) => t + r.monthly, 0);
  return {
    rows,
    count: rows.length,
    totalMonthly,
    totalYearly: totalMonthly * 12,
    savingsMonthly,
    savingsYearly: savingsMonthly * 12,
    keepYearly: (totalMonthly - savingsMonthly) * 12,
  };
}
