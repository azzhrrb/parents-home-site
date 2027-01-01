// The cost tab: one table, all versions side by side, Makkah on top, Riyadh under it, building then bank; and the three sums under each plan. Numbers: costs.js, written by financials/versions.py.
window.Cost = (() => {
const YEARS = 20, FREE = 500, RATE = 6.25;      // loan: years, thousand SAR free of profit, yearly profit on the rest
const ar = n => n.toLocaleString('en-US').replace(/[\d,.]/g, c => c === ',' ? '٬' : c === '.' ? '٫' : '٠١٢٣٤٥٦٧٨٩'[c]), near = (n, to) => Math.round(n / to) * to;
function monthly(total, support = FREE) { const n = YEARS * 12, free = Math.min(total, support * 1000), m = RATE / 1200; return free / n + (total - free) * m / (1 - (1 + m) ** -n); }
function sums(P) { const T = P.total * 1000, month = monthly(T), paid = near(month * YEARS * 12, 1000); return { total: T, month: near(month, 10), plain: near(monthly(T, 0), 10), profit: paid - T, paid }; }
const label = v => PLANS[v].sub ? (PLANS[v].tab === 'السابقة' ? 'نسخة' : 'عزام') + ' ' + PLANS[v].sub : PLANS[v].tab;
function facts(v) { const s = sums(COSTS[v]); return [['سعر البناء', s.total], [`القسط الشهري مع الدعم، ${ar(YEARS)} سنة`, s.month], ['الإجمالي مع البنك والدعم', s.paid]].map(([n, x]) => [n, ar(x)]); }      // under each plan
function show(el) {
  const all = Object.keys(COSTS), cols = all.map(v => ({ v, area: COSTS[v].area, makkah: { ...COSTS[v], ...sums(COSTS[v]) }, riyadh: { ...COSTS[v].riyadh, ...sums(COSTS[v].riyadh) } }));
  const row = (k, name, get, city = 'makkah') => `<tr data-k="${k}"${city === 'riyadh' ? ' data-c="riyadh"' : ''}><th scope="row">${name}</th>${cols.map(c => `<td data-v="${c.v}" data-c="${city}">${ar(get(c))}</td>`).join('')}</tr>`;
  const head = name => `<tr class="part"><th colspan="${cols.length + 1}" scope="colgroup">${name}</th></tr>`, line = (k, name, city) => row(k, name, c => c[city][k], city);
  const bank = city => line('month', `القسط الشهري مع دعم قرض ${ar(FREE)} ألف بدون فوائد`, city) + line('plain', 'القسط الشهري بدون دعم', city) + line('profit', 'ربح البنك، مع الدعم', city) + line('paid', 'المبلغ الإجمالي، مع الدعم', city);
  el.innerHTML = `<table class="cost" style="--n:${cols.length}"><thead><tr><td>بالريال</td>${cols.map(c => `<th scope="col">${label(c.v)}</th>`).join('')}</tr></thead><tbody>${
    head('البناء في مكة') + row('area', 'مساحة البناء، م²', c => c.area.toFixed(1)) + line('skeleton', 'متر العظم', 'makkah') + line('rate', 'متر المفتاح، شامل العظم', 'makkah') + line('total', 'سعر البناء', 'makkah')
    + head(`البنك على ${ar(YEARS)} سنة`) + bank('makkah') + head('الرياض للمقارنة') + line('rate', 'متر المفتاح', 'riyadh') + line('total', 'سعر البناء', 'riyadh') + bank('riyadh')}</tbody></table>`;
}
return { show, facts };
})();
