// UI wiring for Subscription Auditor.
import { $, money, num, kpis, table, rowEditor, store, ready, toCSV, download } from './ui.js';
import { barChart } from './chart.js';
import { analyze } from './calc.js';

const saved = store('subscription-auditor');
const DEFAULTS = [
  { name: 'Netflix Standard', price: 18.99, cycle: 'monthly', uses: 9, cancel: false },
  { name: 'Spotify Premium', price: 12.99, cycle: 'monthly', uses: 26, cancel: false },
  { name: 'Crave', price: 22, cycle: 'monthly', uses: 1, cancel: true },
  { name: 'Gym', price: 59.98, cycle: 'monthly', uses: 3, cancel: false },
  { name: 'iCloud+ 200 GB', price: 3.99, cycle: 'monthly', uses: 30, cancel: false },
  { name: 'Amazon Prime', price: 99, cycle: 'yearly', uses: 4, cancel: false },
  { name: 'Disney+', price: 11.99, cycle: 'monthly', uses: 0, cancel: true },
  { name: 'Meal kit', price: 71.96, cycle: 'weekly', uses: 3, cancel: false },
];

const editor = rowEditor($('#subs'), {
  columns: [
    { key: 'name', label: 'Subscription', type: 'text', placeholder: 'e.g. Streaming' },
    { key: 'price', label: 'Price ($)', type: 'number', min: 0 },
    { key: 'cycle', label: 'Billed', type: 'select', options: [['weekly', 'Weekly'], ['monthly', 'Monthly'], ['quarterly', 'Quarterly'], ['yearly', 'Yearly']] },
    { key: 'uses', label: 'Uses / month', type: 'number', min: 0 },
    { key: 'cancel', label: 'Cancel?', type: 'checkbox' },
  ],
  rows: saved.get(DEFAULTS),
  blank: { name: '', price: 0, cycle: 'monthly', uses: 1, cancel: false },
  addLabel: '+ Add subscription',
  onChange: () => render(),
});

function render() {
  const subs = editor.get();
  saved.set(subs);
  const r = analyze(subs);

  kpis($('#kpis'), [
    { label: 'You pay per month', value: money(r.totalMonthly), tone: 'main' },
    { label: 'You pay per year', value: money(r.totalYearly) },
    { label: 'Saved per year by cancelling', value: money(r.savingsYearly), tone: r.savingsYearly > 0 ? 'good' : '' },
    { label: 'Subscriptions', value: num(r.count) },
  ]);

  const worst = r.rows[0];
  $('#verdict').textContent = !worst
    ? 'Add your subscriptions to see which ones give the worst value.'
    : worst.perUse === null
      ? `"${worst.name}" costs ${money(worst.yearly)} a year and you never use it. Start there.`
      : `Worst value: "${worst.name}" at ${money(worst.perUse)} per use (${money(worst.yearly)} a year).`;

  table($('#rank'), ['Subscription', 'Per month', 'Per year', 'Uses / mo', 'Cost per use', 'Plan'],
    r.rows.map((x) => [x.name, money(x.monthly), money(x.yearly), num(x.uses), x.perUse === null ? 'never used' : money(x.perUse), x.cancel ? 'Cancel' : 'Keep']),
    { num: [1, 2, 3, 4], highlight: r.rows.map((x, i) => (x.cancel ? i : -1)).filter((i) => i >= 0) });

  barChart($('#chart'), {
    labels: r.rows.map((x) => x.name),
    series: [{ name: 'Yearly cost', data: r.rows.map((x) => x.yearly) }],
    y: (v) => money(v, 0),
  });
}

$('#export').addEventListener('click', () => {
  const r = analyze(editor.get());
  download('subscriptions.csv', toCSV([
    ['Subscription', 'Monthly', 'Yearly', 'Uses per month', 'Cost per use', 'Plan'],
    ...r.rows.map((x) => [x.name, x.monthly.toFixed(2), x.yearly.toFixed(2), x.uses, x.perUse === null ? '' : x.perUse.toFixed(2), x.cancel ? 'Cancel' : 'Keep']),
  ]));
});
$('#reset').addEventListener('click', () => { saved.clear(); editor.set(DEFAULTS); });

render();
ready();
