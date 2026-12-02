import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pvGrowing, lifeNeeds } from '../js/calc.js';

const near = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

test('DIME: debts 10000 + 60000 x 10 years + mortgage 300000 + education 80000 = 990000', () => {
  const r = lifeNeeds({ income: 60000, years: 10, debts: 10000, mortgage: 300000, education: 80000 });
  near(r.dime.gross, 990000, 0.5);
});

test('one payment of 1000 at 5% discount, no growth: 1000 / 1.05 = 952.38', () => {
  near(pvGrowing(1000, 0, 0.05, 1), 1000 / 1.05, 0.01);
});

test('two payments of 100 growing 2% and discounted at 4%: 100/1.04 + 102/1.04^2 = 190.46', () => {
  near(pvGrowing(100, 0.02, 0.04, 2), 100 / 1.04 + 102 / 1.04 ** 2, 0.001);
});

test('zero rates: two years of 42000 is 84000; growth equal to the discount rate: 3 x 100 / 1.04 = 288.46', () => {
  near(pvGrowing(42000, 0, 0, 2), 84000, 1e-9);
  near(pvGrowing(100, 0.04, 0.04, 3), 300 / 1.04, 1e-9);
});

test('needs-based with 70% replacement, 2 years, 0% growth and return: 84000 + 10000 + 300000 + 80000 + 15000 = 489000', () => {
  const r = lifeNeeds({
    income: 60000, replacePct: 70, years: 2, inflation: 0, returnRate: 0,
    debts: 10000, mortgage: 300000, education: 80000, finalExp: 15000,
  });
  near(r.needs.income, 84000, 1e-9);
  near(r.needs.gross, 489000, 0.5);
});

test('savings 40000 and coverage 50000 come off the DIME figure: 990000 - 90000 = 900000 still to buy', () => {
  const r = lifeNeeds({
    income: 60000, years: 10, debts: 10000, mortgage: 300000, education: 80000, savings: 40000, coverage: 50000,
  });
  near(r.offsets, 90000, 1e-9);
  near(r.dime.coverage, 900000, 0.5);
});

test('term is the earlier of youngest child independent (21 - 3 = 18 years) or mortgage paid (10 years)', () => {
  assert.equal(lifeNeeds({ youngestAge: 3, independenceAge: 21, mortgageYears: 25 }).termYears, 18);
  assert.equal(lifeNeeds({ youngestAge: 3, independenceAge: 21, mortgageYears: 10 }).termYears, 10);
});

test('empty input gives zeros, never NaN', () => {
  const r = lifeNeeds({});
  assert.equal(r.dime.gross, 0);
  assert.equal(r.needs.gross, 0);
  assert.equal(r.termYears, 0);
  assert.equal(pvGrowing(1000, 0.02, 0.04, 0), 0);
});
