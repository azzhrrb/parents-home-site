// The cost screen: one page, one list, nothing folded away. Cost.show(el, version) fills el.
// Numbers come from costs.js (written by financials/versions.py), in thousand SAR. Two scopes: 'build' = the building alone (the main figure), 'full' = with furniture and kitchen.
// a group = { name, sum: [low, likely, high], lines: [key, name, driver, low, likely, high, basis] }
window.Cost = (() => {
const LEVEL = ['الأقل', 'المرجّح', 'الأعلى'], ORDER = ['proposal-4', 'version-2', 'version-3'], CAP = 1000;
const ar = n => n.toLocaleString('ar-SA-u-nu-arab'), sar = k => ar(k * 1000), nameOf = v => 'النسخة ' + ar(ORDER.indexOf(v) + 1);
const SOURCES = [['سعر متر البناء والعمالة', 'https://arblancers.com/tools/building-price-per-meter'], ['أسعار الحديد', 'https://saudimaterialprices.com/prices/rebar-16mm-national/'], ['أسعار الخرسانة', 'https://albiladdaily.com/2026/12/28/تراجع-جماعي-لأسعار-الخرسانة-الجاهزة-خ/'],
  ['أسعار البلك', 'https://gaamor.com/shop/'], ['أسعار الشبابيك في مكة', 'https://qusooralsultan.sa/double-glazing/'], ['أسعار البلاط', 'https://luxuryland.sa/products/fujian-porcelain-6060-mtb-6008'], ['أسعار اللياسة', 'https://alittihad.sa/plastering-price-per-meter-saudi-2025/'], ['أسعار الدهان', 'https://dahanat.com/articles/painting-prices'], ['أسعار الجبس', 'https://dark4decor.com/prices'], ['رسوم رخص البناء', 'https://momah.gov.sa/sites/default/files/2025-11/layht%20rswm%20alkhdmat%20albldyt.pdf#page=9'],
  ['أسعار المصاعد', 'https://liftscompany.com/elevator-prices/', 1], ['صيانة المصاعد', 'https://oriental-design.sa/services/elevator-maintenance/', 1]];
const CSS = `
.c-root{max-width:900px;margin:0 auto;color:#241c14;font:16px/1.5 'IBM Plex Sans Arabic','Geeza Pro',Tahoma,sans-serif;font-variant-numeric:tabular-nums;direction:rtl;text-align:start}
:where(.c-root *){box-sizing:border-box;min-width:0}:where(.c-root button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}
.c-root :focus-visible{outline:3px solid #a8481f;outline-offset:2px}
.c-page{background:#f6ecda;border-radius:16px;padding:20px 16px 24px}
:where(.c-root :is(h2,h3,p,ul,dl,dd)){margin:0;padding:0}.c-root h2{font-size:22px;line-height:1.3;font-weight:600}.c-root h2~h2{margin:36px 0 4px}.c-soft+.c-r{margin-top:8px}
.c-big{font-size:clamp(38px,11vw,56px);font-weight:600;line-height:1.15;margin-top:4px}.c-big small{font-size:18px;font-weight:500}
.c-soft{color:#5c4b38;font-size:15px}
/* the summary: version 1 is always rust, version 2 teal, version 3 ochre; the paler end of a bar is furniture and kitchen */
.c-v0{--v:#a8481f;--w:#d9a07f}.c-v1{--v:#2f5d62;--w:#94b0ae}.c-v2{--v:#b07d12;--w:#dfc488}.c-v3{--v:#6b4a86;--w:#b9a6c9}.c-dot{display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--v);margin-inline-end:7px;vertical-align:-1px}
.c-chart{position:relative;margin-top:14px;padding-top:26px}.c-cap{position:absolute;top:0;bottom:0;width:0;border-inline-start:2px solid #241c14;z-index:1}.c-cap span{position:absolute;top:-3px;inset-inline-end:7px;white-space:nowrap;font-size:14px;font-weight:500}
.c-bar{padding:6px 0 10px}.c-bar p{display:flex;justify-content:space-between;gap:12px}.c-bar p>*{background:#f6ecda;position:relative;z-index:2}.c-bar p strong{font-weight:600}.c-bar p+div{margin-top:4px}
.c-fill{display:flex;gap:2px;height:28px}.c-fill i{display:block;background:var(--v)}.c-fill i+i,.c-fill i:last-child{border-radius:4px 0 0 4px}.c-fill i+i{background:var(--w)}.c-fill i:first-child:not(:last-child){border-radius:0}
.c-tab{display:grid;grid-template-columns:minmax(0,1.25fr) repeat(var(--c),minmax(0,1fr));margin-top:14px;align-items:stretch}.c-tab>*{padding:8px 0;border-top:1px solid #e2d2b3;line-height:1.35;height:100%}.c-tab>.c-k{color:#5c4b38;font-size:15px;padding-inline-end:10px}.c-tab>:not(.c-k){text-align:end;font-weight:600}.c-tab>.c-h{border:0;font-size:15px}@media(max-width:480px){.c-tab>:not(.c-k){font-size:14px}.c-tab>.c-h .c-dot{margin-inline-end:4px}}
.c-tab small{display:block;font-size:13px;font-weight:400;color:#5c4b38}.c-pay>:not(.c-k):not(.c-h){font-size:19px}
.c-pair{display:grid;grid-template-columns:112px 1fr 72px;gap:3px 10px;align-items:center;padding:8px 0;border-top:1px solid #e2d2b3;line-height:1.3}.c-pair b{grid-row:1/span var(--c);font-weight:500;font-size:15px}.c-pair i{display:block;height:12px;border-radius:4px 0 0 4px;background:var(--v)}.c-pair span{font-size:14px;text-align:end}
/* one row of the list: name, low, likely, high. On a phone: name and likely on top, the rest small under them */
.c-r{display:grid;grid-template-columns:1fr auto;gap:0 14px;padding:6px 0;border-top:1px solid #e2d2b3;line-height:1.4}
.c-r b{font-weight:500}.c-lo i{font-style:normal}.c-r .c-lo{font-size:14px;color:#5c4b38}.c-r .c-lo{grid-row:2;grid-column:2;white-space:nowrap}.c-r strong{grid-row:1;grid-column:2;font-weight:600;white-space:nowrap;text-align:end}
.c-g{display:grid;grid-template-columns:1fr auto;gap:0 14px;margin-top:26px;padding-bottom:8px;font-size:18px;font-weight:600}.c-g h3{font:inherit}.c-g h3 small{font-size:15px;font-weight:400;color:#5c4b38}.c-g .c-lo{font-size:14px;font-weight:400;color:#5c4b38;grid-column:2;white-space:nowrap}.c-g strong{font-weight:600;text-align:end}
.c-share{grid-column:1/-1;height:10px;margin-top:6px}.c-share i{display:block;height:100%;border-radius:4px 0 0 4px;background:#a8481f}
.c-sum{margin-top:26px;border-top:2px solid #241c14;padding-top:12px}.c-sum b,.c-sum strong{font-weight:600;font-size:20px}
.c-hd{display:none}
.c-links{display:flex;flex-wrap:wrap;gap:0 18px;margin-top:4px}.c-links a{display:inline-flex;align-items:center;min-height:44px;color:#8a3816;text-underline-offset:4px}
.c-seg{--n:2;position:relative;isolation:isolate;display:grid;grid-template-columns:repeat(var(--n),1fr);margin:0 0 12px;padding:4px;border-radius:14px;background:rgba(27,23,19,.86);color:#fff}
.c-seg::before{content:'';position:absolute;z-index:-1;top:4px;bottom:4px;right:4px;width:calc((100% - 8px)/var(--n));border-radius:10px;background:#f3e7d2;transform:translateX(calc(var(--i)*-100%));transition:transform .22s cubic-bezier(.3,.8,.3,1)}
.c-root .c-seg button{height:44px;font-weight:500;transition:color .15s}.c-root .c-seg [aria-pressed=true]{color:#241c14}
@media(min-width:760px){.c-page{padding:28px 32px 32px}.c-pair{grid-template-columns:180px 1fr 84px}
.c-list .c-r,.c-list .c-g,.c-hd{grid-template-columns:minmax(0,1fr) 96px 104px 104px;align-items:baseline}
.c-list .c-lo{display:contents}.c-list .c-lo i{display:none}.c-list .c-lo span{grid-row:1;text-align:end;font-size:15px}.c-list .c-lo span:nth-of-type(1){grid-column:2}.c-list .c-lo span:nth-of-type(2){grid-column:4}.c-list strong{grid-row:1;grid-column:3!important}
.c-hd{display:grid;gap:0 14px;position:sticky;top:-6px;color:#5c4b38;font-size:14px;margin-top:14px}.c-hd span{text-align:end}.c-hd span:first-child{grid-column:2}}
@media(prefers-reduced-motion:reduce){.c-root *,.c-root ::before{transition:none!important}}`;
let scope = 'build';
// the loan: the whole likely price over 20 years, the first 500 thousand free of profit (the family confirmed this support on 30 Dec 2026). The rate on the rest is the middle of two published bank examples (5.71 and 6.78), not an offer
const YEARS = 20, FREE = 500, RATE = 6.25;
// the family's own turnkey prices per built m2: quoted in Makkah, and what a finished 470 m2 villa in Riyadh cost. null = our own list of items. The full scope adds our furniture and kitchen
const RATES = [[1200, 'سعر مكة'], [1700, 'مثل فيلا الرياض'], [null, 'تقديرنا بالبنود']];
const price = (v, sc, m) => m ? Math.round(m * COSTS[v].q.built / 1000) + (sc === 'full' ? COSTS[v].full.total[1] - COSTS[v].build.total[1] : 0) : COSTS[v][sc].total[1];
// what the bank costs for a price of p thousand: [monthly payment, everything]. Equal payments, profit on the remaining balance only
function owed(p) { const n = YEARS * 12, r = RATE / 1200, f = Math.min(p, FREE) * 1000, a = p * 1000 - f, m = a * r / (1 - (1 + r) ** -n); return [Math.round((m + f / n) / 10) * 10, p * 1000 + Math.round((m * n - a) / 1000) * 1000]; }
// whole parts that add up to `whole`: round down, then give what is left to the largest remainders
function split(parts, whole) {
  const sum = parts.reduce((a, b) => a + b, 0), x = parts.map(p => p / sum * whole), r = x.map(Math.floor); let left = whole - r.reduce((a, b) => a + b, 0);
  for (const i of x.map((_, i) => i).sort((a, b) => x[b] - r[b] - x[a] + r[a])) if (left-- > 0) r[i]++; return r;
}
const span = x => `<span class="c-lo"><i>من </i><span>${sar(x[0])}</span><i> إلى </i><span>${sar(x[2])}</span></span>`;
const row = (name, value, attr = '', cls = '') => `<div class="c-r ${cls}" ${attr}><b>${name}</b><strong>${value}</strong></div>`;
const signed = n => n === 0 ? 'لا فرق' : `${n > 0 ? 'أكثر' : 'أقل'} بـ ${sar(Math.abs(n))}`;
// a version against the one before it (version 1 against version 2), line by line on the likely price, the reserve included, so the list adds up to the whole difference
function differ(sc, a, b) {
  const get = v => new Map(COSTS[v][sc].groups.flatMap(g => g.lines.length ? g.lines.map(l => [l[0], [l[1], l[4]]]) : [['reserve', [g.name, g.sum[1]]]]));
  const A = get(a), B = get(b), out = [];
  for (const k of new Set([...A.keys(), ...B.keys()])) { const x = A.get(k), y = B.get(k), d = (y?.[1] ?? 0) - (x?.[1] ?? 0); if (d) out.push([(y || x)[0], d]); }
  return out.sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]));
}
function show(el, ver) {
  const home = COSTS[ver], all = ORDER.filter(v => COSTS[v]); if (!home) { el.textContent = ''; return; }
  if (!document.getElementById('c-css')) { const s = document.createElement('style'); s.id = 'c-css'; s.textContent = CSS; document.head.append(s); }
  const d = home[scope], build = scope === 'build', t = d.total, per = Math.round(t[1] * 1000 / home.q.built);
  // largest group first, the reserve last. Shares and prices per m2 are split so that they add up too
  const G = [...d.groups].sort((a, b) => !a.lines.length - !b.lines.length || b.sum[1] - a.sum[1]), likely = G.map(g => g.sum[1]), share = split(likely, 100), perM = split(likely, per), big = Math.max(...likely);
  // the summary compares the versions: one scale for the totals, one for the groups
  const tone = v => 'c-v' + ORDER.indexOf(v), wide = Math.max(CAP * 1.05, ...all.map(v => COSTS[v].full.total[1])), part = (v, g) => COSTS[v][scope].groups.find(x => x.name === g)?.sum[1] ?? 0;
  const names = [...new Set(all.flatMap(v => COSTS[v][scope].groups.map(g => g.name)))].sort((a, b) => Math.max(...all.map(v => part(v, b))) - Math.max(...all.map(v => part(v, a)))), tall = Math.max(...all.flatMap(v => names.map(g => part(v, g))));
  const at = Math.max(1, all.indexOf(ver)), two = all.slice(at-1, at+1), dif = two.length > 1 ? differ(scope, ...two) : [], gap = dif.reduce((a, x) => a + x[1], 0);
  el.innerHTML = `<div class="c-root">
<div class="c-seg" role="group" aria-label="ما الذي يشمله الرقم" style="--i:${build ? 0 : 1}">${[['build', 'البناء فقط'], ['full', 'مع الأثاث والمطبخ']].map(([k, n]) => `<button data-s="${k}" aria-pressed="${k === scope}">${n}</button>`).join('')}</div>
<div class="c-page"><h2>القسط الشهري${build ? '' : ' مع الأثاث والمطبخ'}</h2><p class="c-soft">${ar(YEARS)} سنة، أول ${sar(FREE)} مدعوم، والباقي بنسبة ${ar(RATE)}٪</p>
<div class="c-tab c-pay" style="--c:${all.length}"><span class="c-k c-h"></span>${all.map(v => `<span class="c-h ${tone(v)}"><i class="c-dot"></i>${nameOf(v)}</span>`).join('')}
${RATES.map(([m, n], i) => `<span class="c-k">${n}<small>${m ? ar(m) + ' للمتر' : 'كل البنود'}</small></span>${all.map(v => { const p = price(v, scope, m); return `<span data-pay="${i}" data-v2="${v}"><span>${ar(owed(p)[0])}</span><small>من ${sar(p)}</small></span>`; }).join('')}`).join('')}</div>
<h2>${build ? 'التكلفة التقديرية للبناء' : 'التكلفة التقديرية مع الأثاث والمطبخ'}، ${nameOf(ver)}</h2><p class="c-big">${sar(t[1])} <small>ريال</small></p>

<h2>الملخص</h2>
<div class="c-chart"><div class="c-cap" style="inset-inline-start:${CAP / wide * 100}%"><span>حد المليون</span></div>
${all.map(v => { const b = COSTS[v].build.total[1], f = COSTS[v].full.total[1]; return `<div class="c-bar ${tone(v)}" data-bar="${v}"><p><span>${nameOf(v)}</span><strong>${sar(f)}</strong></p><div class="c-fill" aria-hidden="true"><i style="width:${b / wide * 100}%"></i><i style="width:${(f - b) / wide * 100}%"></i></div><p class="c-soft"><span>البناء ${sar(b)}، والأثاث والمطبخ ${sar(f - b)}</span></p></div>`; }).join('')}</div>
<div class="c-tab" style="--c:${all.length}"><span class="c-k c-h"></span>${all.map(v => `<span class="c-h ${tone(v)}"><i class="c-dot"></i>${nameOf(v)}</span>`).join('')}
${[['المساحة', v => ar(COSTS[v].q.built) + '\u00a0م²', 'area'], [build ? 'سعر متر البناء' : 'سعر المتر مع الأثاث', v => ar(Math.round(COSTS[v][scope].total[1] * 1000 / COSTS[v].q.built)), 'per'], [`القسط الشهري، ${ar(YEARS)} سنة`, v => ar(owed(COSTS[v][scope].total[1])[0]), 'm'], ['المجموع مع أرباح البنك', v => ar(owed(COSTS[v][scope].total[1])[1]), 'a']].map(([n, f, k]) => `<span class="c-k">${n}</span>${all.map(v => `<span data-t="${k}" data-v2="${v}">${f(v)}</span>`).join('')}`).join('')}</div>
<h2>أين يذهب المال؟</h2><p class="c-soft">${all.map(v => `<span class="${tone(v)}"><i class="c-dot"></i>${nameOf(v)}</span>`).join('&emsp;')}</p>
<div style="margin-top:8px;--c:${all.length}">${names.map(g => `<div class="c-pair" data-p><b>${g}</b>${all.map(v => { const x = part(v, g); return `<i class="${tone(v)}" style="width:${x / tall * 100}%"></i><span>${x ? sar(x) : 'لا يوجد'}</span>`; }).join('')}</div>`).join('')}</div>
<h2>كل البنود</h2>
<div class="c-list"><div class="c-hd" aria-hidden="true">${LEVEL.map(n => `<span>${n}</span>`).join('')}</div>
${G.map((g, i) => `<div class="c-g" data-g="${g.name}"><h3>${g.name} <small>${ar(share[i])}٪، ${ar(perM[i])} للمتر</small></h3><strong>${sar(g.sum[1])}</strong>${span(g.sum)}<span class="c-share" aria-hidden="true"><i style="width:${g.sum[1] / big * 100}%"></i></span></div>
${g.lines.map(l => `<div class="c-r" data-l="${l[0]}"><b>${l[1]}</b><strong>${sar(l[4])}</strong>${span(l.slice(3, 6))}</div>`).join('')}`).join('')}
<div class="c-r c-sum" data-all><b>المجموع</b><strong>${sar(t[1])}</strong>${span(t)}</div></div>
${dif.length ? `<h2>الفرق بين ${nameOf(two[0])} و${nameOf(two[1])}</h2>
${two.map(v => row(nameOf(v) + (COSTS[v].lift ? '، مع مصعد' : '، دون مصعد'), sar(COSTS[v][scope].total[1]), `data-v="${v}"`)).join('')}
${dif.map(x => row(x[0], signed(x[1]), 'data-d')).join('')}
<div class="c-r c-sum" style="margin-top:0"><b>الفرق كله</b><strong data-gap>${signed(gap)}</strong></div>` : ''}
<h2>كيف يمكن التوفير؟</h2>
${d.cuts.map(c => row(c[0], sar(c[2]), 'data-c')).join('')}
<div class="c-r c-sum" style="margin-top:0"><b>التكلفة بعد التوفير كله</b><strong data-after>${sar(d.after)}</strong></div>
<h2>مصادر الأسعار</h2>
<div class="c-links">${SOURCES.filter(x => home.lift || !x[2]).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div></div></div>`;
  el.querySelectorAll('.c-seg button').forEach(b => { b.onclick = () => { if (b.dataset.s === scope) return; scope = b.dataset.s; show(el, ver); el.querySelector(`[data-s=${scope}]`).focus({ preventScroll: true }); }; });
}
return { show };
})();
