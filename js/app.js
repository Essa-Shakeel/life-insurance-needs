// UI wiring for Life Insurance Needs.
import { $, money, num, kpis, table, onInput, readForm, ready } from './ui.js';
import { barChart } from './chart.js';
import { lifeNeeds } from './calc.js';

function render() {
  const f = readForm($('#inputs'));
  const r = lifeNeeds(f);
  const { dime: d, needs: n } = r;

  kpis($('#kpis'), [
    { label: 'DIME: cover to buy', value: money(d.coverage, 0), tone: 'main' },
    { label: 'Needs-based: cover to buy', value: money(n.coverage, 0), tone: 'main' },
    { label: 'Difference between methods', value: money(Math.abs(r.gap), 0) },
    { label: 'Suggested term', value: `${num(r.termYears)} years` },
  ]);

  $('#verdict').textContent = `The needs-based method points to ${money(n.coverage, 0)} of new cover, and DIME to ${money(d.coverage, 0)}. `
    + (r.termYears
      ? `A ${num(r.termYears)}-year term covers the years until the youngest child is independent or the mortgage is paid.`
      : 'Enter the youngest child\'s age, the independence age and the mortgage years to suggest a term.');

  const rows = [
    ['Debts', d.debts, n.debts],
    ['Income replacement', d.income, n.income],
    ['Mortgage', d.mortgage, n.mortgage],
    ['Education', d.education, n.education],
    ['Final expenses', d.finalExp, n.finalExp],
    ['Gross need', d.gross, n.gross],
    ['Less savings and investments', 0 - f.savings, 0 - f.savings],
    ['Less life cover through work', 0 - f.coverage, 0 - f.coverage],
    ['Cover to buy', d.coverage, n.coverage],
  ];
  table($('#table'), ['Component', 'DIME', 'Needs-based'], rows.map(([label, a, b]) => [label, money(a, 0), money(b, 0)]), { num: [1, 2], highlight: [5, 8] });

  barChart($('#chart'), {
    labels: ['DIME', 'Needs-based'],
    stacked: true,
    series: [
      { name: 'Debts', data: [d.debts, n.debts] },
      { name: 'Income replacement', data: [d.income, n.income] },
      { name: 'Mortgage', data: [d.mortgage, n.mortgage] },
      { name: 'Education', data: [d.education, n.education] },
      { name: 'Final expenses', data: [d.finalExp, n.finalExp] },
    ],
    y: (v) => money(v, 0),
  });
}

onInput($('#inputs'), render);
render(); ready();
