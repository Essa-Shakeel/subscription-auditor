import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monthlyCost, analyze } from '../js/calc.js';

const near = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

test('yearly $120 is $10 per month', () => near(monthlyCost(120, 'yearly'), 10));

test('weekly $10 is $43.33 per month (52 weeks / 12)', () => near(monthlyCost(10, 'weekly'), 43.3333));

test('$15/month used 3 times costs $5 per use', () => {
  const r = analyze([{ name: 'Video', price: 15, cycle: 'monthly', uses: 3 }]);
  near(r.rows[0].perUse, 5);
});

test('unused subscriptions rank first, then highest cost per use', () => {
  const r = analyze([
    { name: 'Cheap', price: 5, cycle: 'monthly', uses: 10 },
    { name: 'Unused', price: 1, cycle: 'monthly', uses: 0 },
    { name: 'Pricey', price: 50, cycle: 'monthly', uses: 2 },
  ]);
  assert.deepEqual(r.rows.map((x) => x.name), ['Unused', 'Pricey', 'Cheap']);
  assert.equal(r.rows[0].perUse, null);
});

test('totals and savings from cancelled items', () => {
  const r = analyze([
    { name: 'Gym', price: 50, cycle: 'monthly', uses: 1, cancel: true },
    { name: 'Cloud', price: 120, cycle: 'yearly', uses: 30, cancel: false },
  ]);
  near(r.totalMonthly, 60);
  near(r.totalYearly, 720);
  near(r.savingsYearly, 600);
  near(r.keepYearly, 120);
});

test('blank rows are ignored and bad numbers never produce NaN', () => {
  const r = analyze([{ name: '', price: 0 }, { name: 'X', price: 'abc', cycle: 'nope', uses: -2 }]);
  assert.equal(r.count, 1);
  assert.equal(r.totalMonthly, 0);
  assert.equal(r.rows[0].perUse, null);
});
