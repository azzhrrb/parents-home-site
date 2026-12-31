// The cost tab: one short list. Numbers: costs.js, written by financials/versions.py.
window.Cost = (() => {
const YEARS = 20, FREE = 500, RATE = 6.25;      // loan: years, thousand SAR free of profit, yearly profit on the rest
const sar = n => Math.round(n).toLocaleString('en-US').replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/,/g, '٬'), ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace('.', '٫');
function monthly(total) { const n = YEARS * 12, free = Math.min(total, FREE * 1000), m = RATE / 1200; return free / n + (total - free) * m / (1 - (1 + m) ** -n); }
function show(el, ver) {
  const C = COSTS[ver], T = C.total * 1000, row = (k, name, value, unit = 'ريال') => `<div data-k="${k}"><dt>${name}</dt><dd><b>${value}</b> ${unit}</dd></div>`;
  el.innerHTML = `<dl class="cost">${row('area', 'مساحة البناء', ar(C.area), 'م²')}${row('rate', 'سعر المتر في مكة، تسليم مفتاح', sar(C.rate))}${C.parts.map(([n, v]) => row('part', n, sar(v * 1000))).join('')}${row('total', 'الإجمالي', sar(T))}${row('month', `القسط الشهري، ${ar(YEARS)} سنة`, sar(Math.round(monthly(T) / 10) * 10))}${row('riyadh', `للمقارنة: الرياض، ${sar(C.riyadh.rate)} للمتر`, sar(C.riyadh.total * 1000))}</dl>`;
}
return { show };
})();
