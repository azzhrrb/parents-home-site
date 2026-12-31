// The cost tab: one table, all versions side by side, Makkah then Riyadh, building then bank. Numbers: costs.js, written by financials/versions.py.
window.Cost = (() => {
const YEARS = 20, FREE = 500, RATE = 6.25;      // loan: years, thousand SAR free of profit, yearly profit on the rest
const ar = n => n.toLocaleString('en-US').replace(/[\d,.]/g, c => c === ',' ? '٬' : c === '.' ? '٫' : '٠١٢٣٤٥٦٧٨٩'[c]), near = (n, to) => Math.round(n / to) * to;
function monthly(total, support = FREE) { const n = YEARS * 12, free = Math.min(total, support * 1000), m = RATE / 1200; return free / n + (total - free) * m / (1 - (1 + m) ** -n); }
function show(el) {
  const all = Object.keys(COSTS).sort(), cols = ['makkah', 'riyadh'].flatMap(city => all.map(v => {
    const C = COSTS[v], P = city === 'makkah' ? C : C.riyadh, T = P.total * 1000, month = monthly(T), paid = near(month * YEARS * 12, 1000);
    return { v, city, area: C.area, skeleton: P.skeleton, rate: P.rate, total: T, month: near(month, 10), plain: near(monthly(T, 0), 10), profit: paid - T, paid };
  }));
  const row = (k, name, get) => `<tr data-k="${k}"><th scope="row">${name}</th>${cols.map(c => { const x = get(c); return `<td data-v="${c.v}" data-c="${c.city}">${x === undefined ? '—' : ar(x)}</td>`; }).join('')}</tr>`;
  const head = name => `<tr class="part"><th colspan="${cols.length + 1}" scope="colgroup">${name}</th></tr>`;
  el.innerHTML = `<table class="cost" style="--n:${cols.length}"><thead><tr><td></td><th colspan="${all.length}" scope="colgroup">مكة</th><th colspan="${all.length}" scope="colgroup" data-c="riyadh">الرياض للمقارنة</th></tr><tr><td>بالريال</td>${cols.map(c => `<th scope="col" data-c="${c.city}">نسخة ${ar(+c.v.slice(1))}</th>`).join('')}</tr></thead><tbody>${
    head('البناء') + row('area', 'مساحة البناء، م²', c => c.area) + row('skeleton', 'متر العظم', c => c.skeleton) + row('rate', 'متر المفتاح، شامل العظم', c => c.rate) + row('total', 'سعر البناء', c => c.total)
    + head(`البنك على ${ar(YEARS)} سنة`) + row('month', `القسط الشهري مع دعم قرض ${ar(FREE)} ألف بدون فوائد`, c => c.month) + row('plain', 'القسط الشهري بدون دعم', c => c.plain) + row('profit', 'ربح البنك، مع الدعم', c => c.profit) + row('paid', 'المبلغ الإجمالي، مع الدعم', c => c.paid)}</tbody></table>`;
}
return { show };
})();
