// Pure math for Life Insurance Needs. No DOM: unit-tested in Node.
// Percent inputs (4 = 4%) are divided by 100 here.

const n0 = (x) => Math.max(0, Number(x) || 0);
const pct = (x) => n0(x) / 100;

/**
 * Present value of a payment p1 at the end of year 1 that grows by g each year,
 * discounted at r, for n years: p1 x (1 - ((1 + g) / (1 + r))^n) / (r - g).
 * When r = g every payment is p1 / (1 + r), so the sum is n x p1 / (1 + r).
 */
export function pvGrowing(p1, g, r, n) {
  if (n <= 0) return 0;
  if (Math.abs(r - g) < 1e-12) return (p1 * n) / (1 + r);
  return (p1 * (1 - ((1 + g) / (1 + r)) ** n)) / (r - g);
}

/**
 * Two ways to size life insurance, each in dollars.
 * DIME: debts + income x years + mortgage + education.
 * Needs-based: PV of income replacement (growing with inflation, discounted at the return rate)
 * + debts + mortgage + education + final expenses.
 * Both then subtract savings and existing coverage to give the coverage still to buy.
 * Term: years until the youngest child is independent or the mortgage is paid, whichever comes first.
 */
export function lifeNeeds(i = {}) {
  const income = n0(i.income);
  const years = n0(i.years);
  const debts = n0(i.debts);
  const mortgage = n0(i.mortgage);
  const education = n0(i.education);
  const finalExp = n0(i.finalExp);
  const offsets = n0(i.savings) + n0(i.coverage);

  const dime = { debts, income: income * years, mortgage, education, finalExp: 0 };
  const incomeNeeds = pvGrowing(income * pct(i.replacePct), pct(i.inflation), pct(i.returnRate), years);
  const needs = { debts, income: incomeNeeds, mortgage, education, finalExp };

  const total = (x) => x.debts + x.income + x.mortgage + x.education + x.finalExp;
  const dimeGross = total(dime);
  const needsGross = total(needs);
  const dimeCover = Math.max(0, dimeGross - offsets);
  const needsCover = Math.max(0, needsGross - offsets);

  return {
    dime: { ...dime, gross: dimeGross, coverage: dimeCover },
    needs: { ...needs, gross: needsGross, coverage: needsCover },
    offsets,
    gap: dimeCover - needsCover,
    termYears: Math.max(0, Math.min(n0(i.independenceAge) - n0(i.youngestAge), n0(i.mortgageYears))),
  };
}
