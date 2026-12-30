// The cost screen: one page, one list, nothing folded away. Cost.show(el, version) fills el.
// Numbers come from costs.js (written by financials/versions.py), in thousand SAR. Two scopes: 'build' = the building alone (the main figure), 'full' = with furniture and kitchen.
// a group = { name, sum: [low, likely, high], lines: [key, name, driver, low, likely, high, basis] }
window.Cost = (() => {
const LEVEL = ['الأقل', 'المرجّح', 'الأعلى'], ORDER = ['proposal-4', 'version-2'], CAP = 1000, RESERVE = [5, 10, 15];
const ar = n => n.toLocaleString('ar-SA-u-nu-arab'), sar = k => ar(k * 1000), nameOf = v => 'النسخة ' + ar(ORDER.indexOf(v) + 1), near = (n, to) => ar(Math.round(n / to) * to);
// what drives a line: label, unit, which measured quantities, and what one unit is called when the line is simply quantity x price
const M2 = '\u00a0م²', WHY = { area: ['البناء', M2, ['built'], 'للمتر'], half: ['نصفه ثابت ونصفه مع البناء', M2, ['built']], foot: ['الأرض تحت البناء', M2, ['foot'], 'للمتر'], both: ['البناء والأرض تحته', M2, ['built', 'foot']],
  baths: ['الحمامات', '', ['baths'], 'للحمام'], doors: ['الأبواب', '', ['doors'], 'للباب'], glass: ['مساحتها', M2, ['glass'], 'للمتر'], walls: ['الجدران الخارجية', '\u00a0م', ['walls'], 'للمتر'],
  flights: ['أدوار الدرج', '', ['flights']], beds: ['غرف النوم', '', ['beds'], 'للغرفة'], rooms: ['غرف النوم والجلوس', '', ['beds', 'seats']], yard: ['الحوش', M2, ['yard'], 'للمتر'], skin: ['وجها الجدران', M2, ['skin'], 'للمتر'], coat: ['الجدران والأسقف', M2, ['coat'], 'للمتر'] };
const FIXED = { '': 'مبلغ ثابت', mini: 'مطبخ واحد صغير' };
const SOURCES = [['سعر متر البناء والعمالة', 'https://arblancers.com/tools/building-price-per-meter'], ['أسعار الحديد', 'https://saudimaterialprices.com/prices/rebar-16mm-national/'], ['أسعار الخرسانة', 'https://albiladdaily.com/2026/12/28/تراجع-جماعي-لأسعار-الخرسانة-الجاهزة-خ/'],
  ['أسعار البلك', 'https://gaamor.com/shop/'], ['أسعار الشبابيك في مكة', 'https://qusooralsultan.sa/double-glazing/'], ['أسعار البلاط', 'https://luxuryland.sa/products/fujian-porcelain-6060-mtb-6008'], ['أسعار اللياسة', 'https://alittihad.sa/plastering-price-per-meter-saudi-2025/'], ['أسعار الدهان', 'https://dahanat.com/articles/painting-prices'], ['أسعار الجبس', 'https://dark4decor.com/prices'], ['رسوم رخص البناء', 'https://momah.gov.sa/sites/default/files/2025-11/layht%20rswm%20alkhdmat%20albldyt.pdf#page=9'],
  ['أسعار المصاعد', 'https://liftscompany.com/elevator-prices/', 1], ['صيانة المصاعد', 'https://oriental-design.sa/services/elevator-maintenance/', 1]];
// a contractor's price for the finished building, SAR per built m2: basic and medium finish, with tax, air conditioning, boundary wall and tank (first source above)
const TURNKEY = [2130, 2810];
const AID = [['برنامج الدعم السكني في الصندوق', 'https://redf.gov.sa/product/برنامج-الدعم-السكني'], ['البناء الذاتي في الصندوق', 'https://redf.gov.sa/product/البناء-الذاتي'], ['تمويل بنك ساب المدعوم', 'https://www.sab.com/ar/personal/finance/home-finance-products/ministry-products/government-subsides-product/subsidized-self-construction/'],
  ['جدول الدعم الشهري', 'https://kss.sa/residential-support-matrix/'], ['خبر التغيير في يناير', 'https://alamlsa.com/housing-support-update-2027/'], ['لم يؤكده الصندوق', 'https://www.naseemnews.com/news/ksa-news/4210']];
const CSS = `
.c-root{max-width:900px;margin:0 auto;color:#241c14;font:16px/1.5 'IBM Plex Sans Arabic','Geeza Pro',Tahoma,sans-serif;font-variant-numeric:tabular-nums;direction:rtl;text-align:start}
:where(.c-root *){box-sizing:border-box;min-width:0}:where(.c-root button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}
.c-root :focus-visible{outline:3px solid #a8481f;outline-offset:2px}
.c-page{background:#f6ecda;border-radius:16px;padding:20px 16px 24px}
:where(.c-root :is(h2,h3,p,ul,dl,dd)){margin:0;padding:0}.c-root h2{font-size:22px;line-height:1.3;font-weight:600}.c-root h2~h2{margin:36px 0 4px}.c-soft+.c-r{margin-top:8px}
.c-big{font-size:clamp(38px,11vw,56px);font-weight:600;line-height:1.15;margin-top:4px}.c-big small{font-size:18px;font-weight:500}
.c-soft{color:#5c4b38;font-size:15px}
/* the summary: version 1 is always rust, version 2 always teal; the paler end of a bar is furniture and kitchen */
.c-v0{--v:#a8481f;--w:#d9a07f}.c-v1{--v:#2f5d62;--w:#94b0ae}.c-dot{display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--v);margin-inline-end:7px;vertical-align:-1px}
.c-chart{position:relative;margin-top:14px;padding-top:26px}.c-cap{position:absolute;top:0;bottom:0;width:0;border-inline-start:2px solid #241c14;z-index:1}.c-cap span{position:absolute;top:-3px;inset-inline-end:7px;white-space:nowrap;font-size:14px;font-weight:500}
.c-bar{padding:6px 0 10px}.c-bar p{display:flex;justify-content:space-between;gap:12px}.c-bar p>*{background:#f6ecda;position:relative;z-index:2}.c-bar p strong{font-weight:600}.c-bar p+div{margin-top:4px}
.c-fill{display:flex;gap:2px;height:28px}.c-fill i{display:block;background:var(--v)}.c-fill i+i,.c-fill i:last-child{border-radius:4px 0 0 4px}.c-fill i+i{background:var(--w)}.c-fill i:first-child:not(:last-child){border-radius:0}
.c-tab{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) minmax(0,1fr);margin-top:14px;align-items:baseline}.c-tab>*{padding:8px 0;border-top:1px solid #e2d2b3;line-height:1.35;height:100%}.c-tab>:nth-child(3n+1){color:#5c4b38;font-size:15px;padding-inline-end:10px}.c-tab>:not(:nth-child(3n+1)){text-align:end;font-weight:600}.c-tab>:nth-child(-n+3){border:0;font-size:15px}
.c-pair{display:grid;grid-template-columns:112px 1fr 72px;gap:3px 10px;align-items:center;padding:8px 0;border-top:1px solid #e2d2b3;line-height:1.3}.c-pair b{grid-row:1/3;font-weight:500;font-size:15px}.c-pair i{display:block;height:12px;border-radius:4px 0 0 4px;background:var(--v)}.c-pair span{font-size:14px;text-align:end}
/* one row of the list: name, how it is worked out, low, likely, high. On a phone: name and likely on top, the rest small under them */
.c-r{display:grid;grid-template-columns:1fr auto;gap:0 14px;padding:6px 0;border-top:1px solid #e2d2b3;line-height:1.4}
.c-r b{font-weight:500}.c-lo i{font-style:normal}.c-r small,.c-r .c-lo{font-size:14px;color:#5c4b38}.c-r small{grid-row:2;grid-column:1}.c-r .c-lo{grid-row:2;grid-column:2;white-space:nowrap}.c-r strong{grid-row:1;grid-column:2;font-weight:600;white-space:nowrap;text-align:end}
.c-r em{font-style:normal;color:#a03c14}.c-r.c-ok strong{color:#3f6137}.c-r.c-no strong{color:#a03c14}
.c-g{display:grid;grid-template-columns:1fr auto;gap:0 14px;margin-top:26px;padding-bottom:8px;font-size:18px;font-weight:600}.c-g h3{font:inherit}.c-g h3 small{font-size:15px;font-weight:400;color:#5c4b38}.c-g .c-lo{font-size:14px;font-weight:400;color:#5c4b38;grid-column:2;white-space:nowrap}.c-g strong{font-weight:600;text-align:end}
.c-share{grid-column:1/-1;height:10px;margin-top:6px}.c-share i{display:block;height:100%;border-radius:4px 0 0 4px;background:#a8481f}
.c-sum{margin-top:26px;border-top:2px solid #241c14;padding-top:12px}.c-sum b,.c-sum strong{font-weight:600;font-size:20px}
.c-hd{display:none}
.c-slide{display:grid;grid-template-columns:1fr auto;gap:0 12px;margin-top:12px}.c-slide output{font-weight:600}
.c-slide input{grid-column:1/-1;-webkit-appearance:none;appearance:none;width:100%;height:44px;margin:0;background:none;cursor:pointer;touch-action:pan-y}
.c-slide input::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(to left,#a8481f var(--f),#d3bf9d var(--f))}
.c-slide input::-moz-range-track{height:6px;border-radius:3px;background:#d3bf9d}.c-slide input::-moz-range-progress{height:6px;border-radius:3px;background:#a8481f}
.c-slide input::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:-11px;border:0;border-radius:50%;background:#241c14}.c-slide input::-moz-range-thumb{width:28px;height:28px;border:0;border-radius:50%;background:#241c14}
.c-end{padding-top:12px;border-top:2px solid #241c14}.c-end strong{font-weight:600}
.c-as{padding-inline-start:20px!important}.c-as li{margin-top:8px}.c-root p+p{margin-top:8px}
.c-links{display:flex;flex-wrap:wrap;gap:0 18px;margin-top:4px}.c-links a{display:inline-flex;align-items:center;min-height:44px;color:#8a3816;text-underline-offset:4px}
.c-seg{--n:2;position:relative;isolation:isolate;display:grid;grid-template-columns:repeat(var(--n),1fr);margin:0 0 12px;padding:4px;border-radius:14px;background:rgba(27,23,19,.86);color:#fff}
.c-seg::before{content:'';position:absolute;z-index:-1;top:4px;bottom:4px;right:4px;width:calc((100% - 8px)/var(--n));border-radius:10px;background:#f3e7d2;transform:translateX(calc(var(--i)*-100%));transition:transform .22s cubic-bezier(.3,.8,.3,1)}
.c-root .c-seg button{height:44px;font-weight:500;transition:color .15s}.c-root .c-seg [aria-pressed=true]{color:#241c14}
@media(min-width:760px){.c-page{padding:28px 32px 32px}.c-pair{grid-template-columns:180px 1fr 84px}
.c-list .c-r,.c-list .c-g,.c-hd{grid-template-columns:minmax(0,1fr) minmax(0,1.05fr) 88px 96px 96px;align-items:baseline}
.c-list .c-r small{grid-row:1;grid-column:2}.c-list .c-lo{display:contents}.c-list .c-lo i{display:none}.c-list .c-lo span{grid-row:1;text-align:end;font-size:15px}.c-list .c-lo span:nth-of-type(1){grid-column:3}.c-list .c-lo span:nth-of-type(2){grid-column:5}.c-list strong{grid-row:1;grid-column:4!important}
.c-list .c-g h3{grid-column:1/3}.c-list .c-sum b{grid-column:1/3}
.c-hd{display:grid;gap:0 14px;position:sticky;top:-6px;color:#5c4b38;font-size:14px;margin-top:14px}.c-hd span{text-align:end}.c-hd span:first-child{grid-column:3}}
@media(prefers-reduced-motion:reduce){.c-root *,.c-root ::before{transition:none!important}}`;
let scope = 'build';
// the loan: 20 years. The family expects the first 500 thousand free of profit; no public source confirms such an offer today, so everything is shown with and without it. The rate on the rest is a starting assumption, not an offer. amount null = the whole likely price
const loan = { amount: null, rate: 5.5 }, YEARS = 20, FREE = 500;
const monthly = (a, rate, years) => { const m = rate / 1200, n = years * 12; return m ? a * m / (1 - (1 + m) ** -n) : a / n; };       // equal payments, profit on the remaining balance only
// what the bank costs for a price of p thousand: [monthly payment, profit, everything], free = thousand SAR carrying no profit
function owed(p, free) { const a = Math.min(loan.amount ?? p, p) * 1000, f = Math.min(a, free * 1000), m = monthly(a - f, loan.rate, YEARS), profit = m * YEARS * 12 - (a - f); return [Math.round((m + f / YEARS / 12) / 10) * 10, Math.round(profit / 1000) * 1000, p * 1000 + Math.round(profit / 1000) * 1000]; }
// whole parts that add up to `whole`: round down, then give what is left to the largest remainders
function split(parts, whole) {
  const sum = parts.reduce((a, b) => a + b, 0), x = parts.map(p => p / sum * whole), r = x.map(Math.floor); let left = whole - r.reduce((a, b) => a + b, 0);
  for (const i of x.map((_, i) => i).sort((a, b) => x[b] - r[b] - x[a] + r[a])) if (left-- > 0) r[i]++; return r;
}
const qty = (v, by) => WHY[by][2].map(k => ar(Math.round(COSTS[v].q[k] * (k === 'seats' ? 2 : 1)) / (k === 'seats' ? 2 : 1)) + WHY[by][1]).join(' و');
function why(v, by, likely) {
  if (by === 'lift') return COSTS[v].lift ? `يقف في ${COSTS[v].lift === 2 ? 'دورين' : ar(COSTS[v].lift) + ' أدوار'}` : 'مكان فقط';
  const w = WHY[by]; if (!w) return FIXED[by] ?? by;
  const one = w[3] ? likely * 1000 / COSTS[v].q[w[2][0]] : 0;
  return `${w[0]} ${qty(v, by)}${one ? `، نحو ${near(one, one < 100 ? 1 : 10)} ${w[3]}` : ''}`;
}
const span = x => `<span class="c-lo"><i>من </i><span>${sar(x[0])}</span><i> إلى </i><span>${sar(x[2])}</span></span>`;
const row = (name, small, value, attr = '', cls = '') => `<div class="c-r ${cls}" ${attr}><b>${name}</b>${small ? `<small>${small}</small>` : ''}<strong>${value}</strong></div>`;
const signed = n => n === 0 ? 'لا فرق' : `${n > 0 ? 'أكثر' : 'أقل'} بـ ${sar(Math.abs(n))}`;
// version 2 against version 1, line by line on the likely price, the reserve included, so the list adds up to the whole difference
function differ(sc) {
  const [a, b] = ORDER, get = v => { const m = new Map(); for (const g of COSTS[v][sc].groups) { if (!g.lines.length) m.set('reserve', [g.name, 'reserve', g.sum[1]]); for (const l of g.lines) m.set(l[0], [l[1], l[2], l[4]]); } return m; };
  const A = get(a), B = get(b), out = [];
  for (const k of new Set([...A.keys(), ...B.keys()])) {
    const x = A.get(k), y = B.get(k), d = (y?.[2] ?? 0) - (x?.[2] ?? 0), by = (x || y)[1]; if (!d) continue;
    out.push([(y || x)[0], d, !y ? `موجود في ${nameOf(a)} فقط` : !x ? `موجود في ${nameOf(b)} فقط` : by === 'reserve' ? 'نسبة من بقية البنود' : WHY[by] ? `${WHY[by][0]}: ${qty(b, by)} بدل ${qty(a, by)}` : by ? `${y[1]}، بدل ${x[1]}` : 'اختلاف عدد الأدوار']);
  }
  return out.sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]));
}
function show(el, ver) {
  const home = COSTS[ver], all = ORDER.filter(v => COSTS[v]); if (!home) { el.textContent = ''; return; }
  if (!document.getElementById('c-css')) { const s = document.createElement('style'); s.id = 'c-css'; s.textContent = CSS; document.head.append(s); }
  const d = home[scope], build = scope === 'build', full = home.full, extra = full.total[1] - home.build.total[1], t = d.total, per = Math.round(t[1] * 1000 / home.q.built);
  const save = d.cuts.reduce((a, c) => a + c[2], 0), later = d.keep - d.after;
  // largest group first, the reserve last. Shares and prices per m2 are split so that they add up too
  const G = [...d.groups].sort((a, b) => !a.lines.length - !b.lines.length || b.sum[1] - a.sum[1]), likely = G.map(g => g.sum[1]), share = split(likely, 100), perM = split(likely, per), big = Math.max(...likely);
  const lines = G.flatMap(g => g.lines), add = q => lines.filter(q).reduce((a, l) => a + l[4], 0), known = add(l => l[6]), guess = add(l => !l[6]), reserve = t[1] - known - guess;
  const far = [['البناء فقط', home.build.total[1]], ['مع الأثاث والمطبخ', full.total[1]], ['بعد التوفير الدائم', full.keep], ['المدفوع الآن بعد التوفير والتأجيل', full.after]];
  // the summary compares the versions: one scale for the totals, one for the groups
  const tone = v => 'c-v' + ORDER.indexOf(v), wide = Math.max(CAP * 1.05, ...all.map(v => COSTS[v].full.total[1])), part = (v, g) => COSTS[v][scope].groups.find(x => x.name === g)?.sum[1] ?? 0;
  const names = [...new Set(all.flatMap(v => COSTS[v][scope].groups.map(g => g.name)))].sort((a, b) => Math.max(...all.map(v => part(v, b))) - Math.max(...all.map(v => part(v, a)))), tall = Math.max(...all.flatMap(v => names.map(g => part(v, g))));
  const dif = all.length > 1 ? differ(scope) : [], gap = dif.reduce((a, x) => a + x[1], 0);
  el.innerHTML = `<div class="c-root">
<div class="c-seg" role="group" aria-label="ما الذي يشمله الرقم" style="--i:${build ? 0 : 1}">${[['build', 'البناء فقط'], ['full', 'مع الأثاث والمطبخ']].map(([k, n]) => `<button data-s="${k}" aria-pressed="${k === scope}">${n}</button>`).join('')}</div>
<div class="c-page"><h2>${build ? 'تكلفة البناء' : 'التكلفة مع الأثاث والمطبخ'}، ${nameOf(ver)}</h2><p class="c-big">${sar(t[1])} <small>ريال</small></p>
<p class="c-soft">هذا التقدير المرجّح. يصبح ${sar(t[0])} إذا جاءت كل البنود بأقل سعر، و${sar(t[2])} إذا جاءت كلها بأعلى سعر.</p>
<p class="c-soft">مساحة البناء ${ar(home.q.built)} م²${home.lift ? '، ومعها مصعد' : '، دون مصعد'}. ${build ? `إضافة الأثاث والمطبخ والتصميم الداخلي ومراقب الموقع تزيد نحو ${sar(extra)} ريال.` : `من المبلغ نحو ${sar(extra)} ريال للأثاث والمطبخ والتصميم الداخلي ومراقب الموقع.`}</p>
<h2>الملخص</h2><p class="c-soft">الشريط الغامق للبناء، والفاتح للأثاث والمطبخ.</p>
<div class="c-chart"><div class="c-cap" style="inset-inline-start:${CAP / wide * 100}%"><span>حد المليون</span></div>
${all.map(v => { const b = COSTS[v].build.total[1], f = COSTS[v].full.total[1]; return `<div class="c-bar ${tone(v)}" data-bar="${v}"><p><span>${nameOf(v)}</span><strong>${sar(f)}</strong></p><div class="c-fill" aria-hidden="true"><i style="width:${b / wide * 100}%"></i><i style="width:${(f - b) / wide * 100}%"></i></div><p class="c-soft"><span>البناء ${sar(b)}، والأثاث والمطبخ ${sar(f - b)}</span></p></div>`; }).join('')}</div>
<div class="c-tab" style="${all.length < 2 ? 'grid-template-columns:1fr 1fr' : ''}"><span></span>${all.map(v => `<span class="${tone(v)}"><i class="c-dot"></i>${nameOf(v)}</span>`).join('')}
${[['المساحة', v => ar(COSTS[v].q.built) + '\u00a0م²', 'area'], [build ? 'سعر متر البناء' : 'سعر المتر مع الأثاث', v => ar(Math.round(COSTS[v][scope].total[1] * 1000 / COSTS[v].q.built)), 'per'], ['القسط الشهري دون دعم', null, 'm0'], ['القسط إذا ثبت دعم ٥٠٠ ألف', null, 'm1'], ['المجموع مع أرباح البنك، دون دعم', null, 'a0'], ['المجموع إذا ثبت الدعم', null, 'a1']].map(([n, f, k]) => `<span>${n}</span>${all.map(v => `<span data-t="${k}" data-v2="${v}">${f ? f(v) : ''}</span>`).join('')}`).join('')}</div>
<p class="c-soft">بالريال، على ${ar(YEARS)} سنة. دعم الـ٥٠٠ ألف غير مؤكد، والتفاصيل في قسم التمويل.</p>
<h2>أين يذهب المال؟</h2><p class="c-soft">${all.map(v => `<span class="${tone(v)}"><i class="c-dot"></i>${nameOf(v)}</span>`).join('&emsp;')}</p>
<div style="margin-top:8px">${names.map(g => `<div class="c-pair" data-p><b>${g}</b>${all.map(v => { const x = part(v, g); return `<i class="${tone(v)}" style="width:${x / tall * 100}%"></i><span>${x ? sar(x) : 'لا يوجد'}</span>`; }).join('')}</div>`).join('')}</div>
<h2>كل البنود</h2><p class="c-soft">بالريال. الرقم الكبير هو المرجّح، ومعه الأقل والأعلى. كلمة «افتراض» تعني أن السعر تقدير منا، والباقي يستند جزء منه إلى أسعار منشورة.</p>
<div class="c-list"><div class="c-hd" aria-hidden="true">${LEVEL.map(n => `<span>${n}</span>`).join('')}</div>
${G.map((g, i) => `<div class="c-g" data-g="${g.name}"><h3>${g.name} <small>${ar(share[i])}٪، ${ar(perM[i])} للمتر</small></h3><strong>${sar(g.sum[1])}</strong>${span(g.sum)}<span class="c-share" aria-hidden="true"><i style="width:${g.sum[1] / big * 100}%"></i></span></div>
${g.lines.map(l => `<div class="c-r" data-l="${l[0]}"><b>${l[1]}</b><small>${why(ver, l[2], l[4])}${l[6] ? '' : '، <em>افتراض</em>'}</small><strong>${sar(l[4])}</strong>${span(l.slice(3, 6))}</div>`).join('')}
${g.lines.length ? '' : `<p class="c-soft">لما لا نتوقعه، مثل الصخر أو ارتفاع الأسعار. ${ar(RESERVE[1])}٪ من كل البنود عدا التكييف${build ? '' : ' والمطبخ والأثاث'}، و${ar(RESERVE[0])}٪ في الأقل و${ar(RESERVE[2])}٪ في الأعلى. <em style="font-style:normal;color:#a03c14">افتراض</em></p>`}`).join('')}
<div class="c-r c-sum" data-all><b>المجموع</b><strong>${sar(t[1])}</strong>${span(t)}</div></div>
<h2>كم يبعد عن المليون؟</h2><p class="c-soft">حد المليون يشمل المكيفات والمطبخ والأثاث.</p>
${far.map(([n, x]) => row(`${n}: ${sar(x)}`, '', `${x > CAP ? 'فوق الحد' : 'تحت الحد'} بـ ${sar(Math.abs(x - CAP))}`, 'data-f', x > CAP ? 'c-no' : 'c-ok')).join('')}
<h2>لو نفّذه مقاول تسليم مفتاح؟</h2><p class="c-soft">تقديرنا يفترض أنكم تشترون المواد وتديرون العمال بأنفسكم. هذه أسعار منشورة للبناء مع الضريبة والتكييف والسور والخزان، دون أثاث${home.lift ? ' ودون ذكر المصعد' : ''}.</p>
${[['تشطيب اقتصادي', 0], ['تشطيب متوسط', 1]].map(([n, i]) => row(n, `${ar(TURNKEY[i])} ريال للمتر`, near(TURNKEY[i] * home.q.built, 1000), 'data-m')).join('')}
<h2>التمويل</h2><p class="c-soft">السداد على ${ar(YEARS)} سنة. النسبة افتراض منا وليست عرضًا من بنك، فغيّروها حسب العرض.</p>
${[['amount', 'مبلغ التمويل'], ['rate', 'النسبة السنوية']].map(([k, n]) => `<label class="c-slide"><span>${n}</span><output data-o="${k}"></output><input type="range" data-n="${k}" aria-label="${n}"></label>`).join('')}
<div class="c-tab"><span></span><span>دون دعم</span><span>مع دعم ٥٠٠ ألف</span>${[['month', 'القسط الشهري'], ['profit', 'أرباح البنك'], ['all', 'التكلفة مع الأرباح']].map(([k, n]) => `<span>${n}</span><span data-k="${k}0"></span><span data-k="${k}1"></span>`).join('')}</div><p class="c-soft" data-k="own"></p>
<h2>هل أول ٥٠٠ ألف دون أرباح؟</h2><p>لم نجد ما يؤكده اليوم. لا تعتمدوا عليه قبل موافقة مكتوبة.</p>
<ul class="c-as"><li>صندوق التنمية العقارية يعرض الآن أحد خيارين: منحة ١٠٠ أو ١٥٠ ألف ريال، أو دعمًا شهريًا لا يزيد مجموعه على ٣٢٤ ألفًا. والمبلغ حسب صافي الراتب.</li>
<li>أرباح ٥٠٠ ألف على ${ar(YEARS)} سنة نحو <span data-k="gap"></span> ريال شهريًا. والدعم الشهري في جدول ٢٠٢٣ يبدأ من ١٬٣٥٠ ريالًا لراتب ٣٬٠٠٠، وينزل إلى ٤١٦ لراتب فوق ١٠٬٠٠٠. أي أنه يغطي في الغالب جزءًا من الأرباح فقط.</li>
<li>بنك ساب ما زال يعرض تمويل بناء ذاتي «مدعوم الأرباح» حتى ٥٠٠ ألف لمستفيدي الصندوق. الصفحة لا تقول إن الدعم يغطي الأرباح كلها.</li>
<li>تنشر مواقع عقارية أن الدعم الشهري يتوقف للطلبات الجديدة من ١ يناير ٢٠٢٧، وأن المنحة تنخفض إلى ١٠٠ أو ٥٠ ألفًا ولا تُعطى لتمويل فوق ٩٠٠ ألف. لم نجد إعلانًا من الصندوق يؤكد ذلك.</li>
<li>إن كانت لديكم موافقة موقّعة سابقة فقد تختلف شروطها. رقم الصندوق ١٩٩٠٨٨.</li></ul>
<div class="c-links">${AID.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>
${dif.length ? `<h2>الفرق بين النسختين</h2><p class="c-soft">${build ? 'البناء فقط.' : 'مع الأثاث والمطبخ.'} الفروق في ${nameOf(ORDER[1])} مقارنة بـ${nameOf(ORDER[0])}.</p>
${all.map(v => row(nameOf(v) + (COSTS[v].lift ? '، مع مصعد' : '، دون مصعد'), `من ${sar(COSTS[v][scope].total[0])} إلى ${sar(COSTS[v][scope].total[2])}`, sar(COSTS[v][scope].total[1]), `data-v="${v}"`)).join('')}
${dif.map(x => row(x[0], x[2], signed(x[1]), 'data-d')).join('')}
<div class="c-r c-sum" style="margin-top:0"><b>الفرق كله</b><strong data-gap>${signed(gap)}</strong></div>` : ''}
<h2>كيف يمكن التوفير؟</h2><p class="c-soft">من التقدير المرجّح لهذه النسخة.</p>
${d.cuts.map(c => row(c[0], c[1] === 'later' ? 'يُدفع لاحقًا، وليس توفيرًا نهائيًا' : '', sar(c[2]), 'data-c')).join('')}
<div class="c-r c-sum" style="margin-top:0"><b>التكلفة بعد التوفير كله</b><small>أقل بـ ${sar(save)}${later ? `، منها ${sar(later)} مؤجلة` : ''}</small><strong data-after>${sar(d.after)}</strong></div>
<p class="c-soft">تصغير البيت يخفض أيضًا: كل ١٠ م² أقل في الدور الأول تخفض نحو ${sar(d.per10)} ريال.</p>${home.note ? `<p class="c-soft">${home.note}</p>` : ''}
<h2>ما الذي افترضناه؟</h2>
${[['بنود يستند جزء منها على الأقل إلى سعر منشور أو صرف فعلي في فيلا مشابهة', known], ['بنود سعرها افتراض منا', guess], ['الاحتياطي', reserve]].map(([n, x]) => row(n, '', sar(x), 'data-b')).join('')}
<ul class="c-as"><li>الكميات كلها تقدير من المخطط، حتى يحسبها المهندس.</li>${home.lift ? '<li>سعر المصعد من أسعار منشورة لمصعد أصغر. مصعد يتسع لكرسي متحرك يحتاج إلى عرض من المورّد، وصيانته نحو ٢٬٥٠٠ ريال كل سنة بعد الضمان غير محسوبة.</li>' : ''}${lines.some(l => l[2] === 'mini') ? `<li>المطبخ الصغير في الدور الأول افتراض كامل${build ? '. المحسوب هنا تمديداته فقط، وخزائنه وأجهزته تظهر مع الأثاث والمطبخ' : ''}.</li>` : ''}
<li>لم تُفحص التربة. قد يزيد الصخر أو الردم المبلغ.</li><li>بعض الأسعار المنشورة لا تذكر الضريبة بوضوح، فاطلبوا العروض شاملة الضريبة.</li>
<li>${build ? 'لا يشمل الرقم الأثاث وخزائن المطبخ والأجهزة والدواليب والتصميم الداخلي ومراقب الموقع. ولا' : 'لا'} يشمل ثمن الأرض أو الزراعة أو الجلسات الخارجية.</li><li>هذا تقدير مبكر وليس عرض سعر. الأسعار من بحث في ديسمبر ٢٠٢٦، وهذه أبرز المصادر:</li></ul>
<div class="c-links">${SOURCES.filter(x => home.lift || !x[2]).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div></div></div>`;
  const $ = q => el.querySelector(q), $$ = q => el.querySelectorAll(q);
  // the loan is never more than the price; the slider's end stands for the whole price
  const top = Math.ceil(t[1] / 10) * 10;
  const bank = () => {
    const a = Math.min(loan.amount ?? t[1], t[1]) * 1000, own = t[1] * 1000 - a, sides = [owed(t[1], 0), owed(t[1], FREE)];
    const put = (k, min, max, step, v, text) => { const n = $(`[data-n=${k}]`); n.min = min; n.max = max; n.step = step; n.value = v; n.style.setProperty('--f', (v - min) / (max - min) * 100 + '%'); n.setAttribute('aria-valuetext', text); $(`[data-o=${k}]`).textContent = text; };
    put('amount', 100, top, 10, own ? a / 1000 : top, `${ar(a)} ريال`); put('rate', 2, 10, .25, loan.rate, `${ar(loan.rate)}٪`);
    const out = { gap: near(monthly(FREE * 1000, loan.rate, YEARS) - FREE * 1000 / YEARS / 12, 10), own: own ? `تدفعون ${ar(own)} ريال من مالكم، والباقي من البنك.` : 'المبلغ كله من البنك في هذا المثال. كلما دفعتم أكثر من مالكم قلّت الأرباح.' };
    sides.forEach((x, i) => ['month', 'profit', 'all'].forEach((k, j) => { out[k + i] = ar(x[j]); }));
    for (const v of all) [0, FREE].forEach((f, i) => { const x = owed(COSTS[v][scope].total[1], f); $(`[data-t=m${i}][data-v2=${v}]`).textContent = ar(x[0]); $(`[data-t=a${i}][data-v2=${v}]`).textContent = ar(x[2]); });
    for (const k in out) $$(`[data-k=${k}]`).forEach(x => { x.textContent = out[k]; });
  };
  $$('[data-n]').forEach(n => { n.oninput = () => { const k = n.dataset.n; loan[k] = k === 'amount' && +n.value >= t[1] ? null : +n.value; bank(); }; });
  $$('.c-seg button').forEach(b => { b.onclick = () => { if (b.dataset.s === scope) return; scope = b.dataset.s; show(el, ver); el.querySelector(`[data-s=${scope}]`).focus({ preventScroll: true }); }; });
  bank();
}
return { show };
})();
