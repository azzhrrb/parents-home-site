// The cost screen. Cost.show(el, version) fills el. Numbers come from costs.js (written by financials/versions.py), in thousand SAR: [low, likely, high].
// Two scopes: 'build' = the building alone (the main figure), 'full' = with kitchen and furniture. The family's choices live in the address (?c=) and in this browser.
window.Cost = (() => {
const CAP = 1000, ar = n => n.toLocaleString('ar-SA-u-nu-arab', { maximumFractionDigits: 2 }), sar = k => ar(k * 1000), digits = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]), round = x => Math.floor(x + .5);
// the loan: the whole likely price, the first 500 thousand free of profit (the family confirmed this support). The rate on the rest is the middle of two published bank examples (5.71 and 6.78), not an offer
const YEARS = 20, FREE = 500, RATE = 6.25;
// prices per built m2 to compare with. null = our own list of items
const RATES = [[1200, 'سعر سمعتموه في مكة'], [1515, 'تجربة بناء ذاتي حقيقية، ٤٧٠ م²'], [1700, 'فيلا جاهزة في الرياض'], [null, 'تقديرنا بالبنود']];
// the bank's share after each stage, in percent: an assumption until the bank answers
const BANK = [25, 0, 0, 25, 30, 20, 0, 0];
const SOURCES = [['حاسبة أسعار التشطيب والبناء، ديسمبر ٢٠٢٦', 'https://arblancers.com/tools/finishing-calculator'], ['سعر متر البناء، ديسمبر ٢٠٢٦', 'https://arblancers.com/tools/building-price-per-meter'], ['الحديد، نوفمبر ٢٠٢٦', 'https://saudimaterialprices.com/prices/rebar-16mm-national/'], ['الخرسانة، نوفمبر ٢٠٢٦', 'https://albiladdaily.com/2026/12/28/تراجع-جماعي-لأسعار-الخرسانة-الجاهزة-خ/'], ['البلك', 'https://gaamor.com/shop/'], ['الشبابيك في مكة، ديسمبر ٢٠٢٦', 'https://qusooralsultan.sa/double-glazing/'], ['البلاط', 'https://luxuryland.sa/products/fujian-porcelain-6060-mtb-6008'], ['اللياسة', 'https://alittihad.sa/plastering-price-per-meter-saudi-2025/'], ['الدهان', 'https://dahanat.com/articles/painting-prices'], ['الجبس', 'https://dark4decor.com/prices'], ['رسوم الرخصة', 'https://momah.gov.sa/sites/default/files/2025-11/layht%20rswm%20alkhdmat%20albldyt.pdf#page=9'], ['دفعات البناء الذاتي، مايو ٢٠٢٥', 'https://www.aleqt.com/2025/05/25/article_2761708.html'], ['مؤشر تكاليف البناء، الهيئة العامة للإحصاء', 'https://www.stats.gov.sa/']];
const BASIS = { p: 'سعر منشور', s: 'دُفع فعلًا في بناء مشابه', e: 'تقدير' };
const CSS = `
.c-root{max-width:760px;margin:0 auto;color:#241c14;font:16px/1.5 'IBM Plex Sans Arabic','Geeza Pro',Tahoma,sans-serif;font-variant-numeric:tabular-nums;direction:rtl;text-align:start;--in:#2f5d62;--own:#a8481f;--line:#e2d2b3;--soft:#5c4b38}
:where(.c-root *){box-sizing:border-box;min-width:0}:where(.c-root :is(h2,h3,p,ul)){margin:0;padding:0;font-weight:inherit}:where(.c-root button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation;text-align:start}
.c-root :focus-visible{outline:3px solid #a8481f;outline-offset:2px}.c-root strong{font-weight:600}.c-soft{color:var(--soft);font-size:15px}
.c-card{background:#f6ecda;border-radius:16px;padding:20px 16px;margin-bottom:12px}.c-card h2{font-size:21px;line-height:1.3;font-weight:600;margin-bottom:12px}.c-card h3{font-size:15px;color:var(--soft);margin:18px 0 6px}
.c-seg{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:#e5d5b8}.c-seg button{min-height:48px;padding:5px 8px;border-radius:10px;text-align:center;font-weight:500;line-height:1.3}.c-seg button small{display:block;font-size:13px;font-weight:400;color:var(--soft)}.c-seg [aria-pressed=true]{background:#241c14;color:#fff}.c-seg [aria-pressed=true] small{color:#e5d5b8}
.c-top{margin-bottom:12px;background:rgba(27,23,19,.86);color:#fff}.c-root .c-top [aria-pressed=true]{background:#f3e7d2;color:#241c14}
.c-big{font-size:clamp(40px,12vw,60px);font-weight:600;line-height:1.1}.c-big small{font-size:18px;font-weight:500}
.c-tag{display:inline-flex;align-items:center;gap:8px;margin-top:10px;padding:6px 12px;border-radius:10px;font-weight:500;background:#f7dccb}.c-tag::before{content:'▲';font-size:11px;color:#a8481f}.c-tag.c-ok{background:#d5e2dc}.c-tag.c-ok::before{content:'✓';font-size:15px;color:#2f5d62}
/* low to high on one line, the likely price as a mark, the million as a line across */
.c-range{position:relative;height:84px;margin:14px 0 4px}.c-range i{position:absolute;top:44px;height:14px;border-radius:7px;background:#e5d5b8}.c-range .c-r{background:#94b0ae;transition:inset-inline-start .25s,width .25s}.c-range .c-m{width:18px;height:18px;top:42px;margin-inline-start:-9px;border-radius:50%;background:var(--in);box-shadow:0 0 0 2px #f6ecda;transition:inset-inline-start .25s}
.c-range .c-cap{top:22px;height:42px;width:2px;border-radius:0;background:#241c14}.c-range span{position:absolute;font-size:14px;white-space:nowrap}.c-range .c-capt{top:0;font-weight:500;transform:translateX(50%)}.c-range .c-lo,.c-range .c-hi{top:64px;color:var(--soft)}.c-range .c-hi{inset-inline-end:0}.c-range .c-lo{inset-inline-start:0}
.c-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:16px}.c-tiles div{border-top:2px solid #241c14;padding-top:8px}.c-tiles span{display:block;font-size:14px;color:var(--soft);line-height:1.3}.c-tiles strong{font-size:20px}@media(max-width:400px){.c-tiles strong{font-size:18px}}
.c-row{display:grid;grid-template-columns:1fr auto;gap:0 12px;align-items:center;width:100%;min-height:52px;padding:6px 0;border-top:1px solid var(--line);line-height:1.35}
.c-sw{grid-template-columns:44px 1fr auto}.c-sw>i{position:relative;width:44px;height:26px;border-radius:13px;background:#b9a586;transition:background .15s}.c-sw>i::before{content:'';position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:inset-inline-start .15s}.c-sw[aria-checked=true]>i{background:var(--in)}.c-sw[aria-checked=true]>i::before{inset-inline-start:21px}.c-sw span{font-weight:500}.c-sw em{font-style:normal;font-size:15px;color:var(--soft);white-space:nowrap}.c-sw[aria-checked=true] em{color:#241c14;font-weight:600}
.c-step{display:flex;align-items:center;gap:4px}.c-step button{width:44px;height:44px;border-radius:12px;background:#e5d5b8;font-size:22px;text-align:center}.c-step button:disabled{opacity:.4;cursor:default}.c-step output{min-width:58px;text-align:center;font-weight:600;white-space:nowrap}
.c-goal{margin-top:16px;padding:14px;border-radius:12px;background:#241c14;color:#fff}.c-goal strong{white-space:nowrap}.c-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.c-acts button{min-height:44px;padding:0 16px;border-radius:12px;background:#f3e7d2;color:#241c14;font-weight:500}.c-acts .c-main{background:#a8481f;color:#fff}
.c-key{display:flex;flex-wrap:wrap;gap:2px 18px;font-size:14px;color:var(--soft)}.c-key i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-inline-end:7px;vertical-align:-1px;background:var(--in)}.c-key i.c-own{background:var(--own)}
.c-stage{border-top:1px solid var(--line);padding:12px 0 0}.c-stage>p{display:flex;justify-content:space-between;gap:12px}.c-stage>p b{font-weight:500}
.c-bar{position:relative;display:flex;gap:2px;height:16px;margin:6px 0 4px;border-radius:4px;background:#eadcc0;overflow:hidden}.c-bar i{background:var(--in);transition:width .25s}.c-bar i+i{background:var(--own)}
.c-need{font-size:15px;min-height:24px;margin-bottom:10px}.c-need.c-max{display:inline-block;padding:4px 10px;border-radius:8px;background:#f7dccb;font-weight:600}
.c-pay{display:grid;grid-template-columns:1fr auto;align-items:center;gap:0 12px;margin:0 0 12px;padding:4px 4px 4px 0;padding-inline-start:12px;border-inline-start:3px solid var(--in);font-size:15px}.c-pay span b{font-weight:600;margin-inline-start:8px}
/* the bank's shares stay read-only until the family opens them */
.c-root :not(.c-edit)>.c-stage .c-step,.c-root :not(.c-edit)>.c-stage .c-zero{display:none}.c-stage:last-child .c-pay{margin-bottom:0}.c-root .c-open{min-height:44px;margin-top:12px;padding:0 16px;border-radius:12px;background:#e5d5b8;font-weight:500}
.c-g{border-top:1px solid var(--line)}.c-g summary,.c-none{display:grid;grid-template-columns:1fr auto;gap:0 12px;padding:12px 0;min-height:44px;list-style:none;cursor:pointer}.c-none{cursor:default}.c-g summary::-webkit-details-marker{display:none}.c-g b{font-weight:600}.c-g summary b::after{content:'';display:inline-block;width:8px;height:8px;margin-inline-start:9px;border:solid var(--own);border-width:0 2px 2px 0;transform:rotate(45deg);vertical-align:3px}.c-g[open] summary b::after{transform:rotate(225deg);vertical-align:-1px}
.c-w{grid-column:1/-1;position:relative;height:14px;margin-top:6px}.c-w i{position:absolute;inset-inline-start:0;top:0;height:14px;border-radius:4px 0 0 4px;background:var(--in)}.c-w u{position:absolute;top:6px;height:2px;background:#241c14}.c-w u::before,.c-w u::after{content:'';position:absolute;top:-4px;width:2px;height:10px;background:#241c14}.c-w u::before{right:0}.c-w u::after{left:0}
.c-rng{grid-column:1/-1;font-size:14px;color:var(--soft);margin-top:4px}
.c-l{display:grid;grid-template-columns:1fr auto;gap:0 12px;padding:8px 0;padding-inline-start:14px;border-top:1px solid var(--line);line-height:1.4}.c-l small{font-size:14px;color:var(--soft)}.c-l small:last-child{text-align:end}.c-l b{font-weight:500}.c-l strong{text-align:end}.c-l b::before,.c-mk::before{content:'';display:inline-block;width:10px;height:10px;margin-inline-end:8px;border-radius:50%;border:2px solid var(--in);background:var(--in)}.c-root [data-b=s]::before{border-radius:2px;transform:rotate(45deg)}.c-root [data-b=e]::before{background:none}
.c-sum{display:grid;grid-template-columns:1fr auto;padding-top:12px;border-top:2px solid #241c14;font-size:19px;font-weight:600}
.c-slide{display:grid;grid-template-columns:1fr auto;margin-top:10px}.c-slide input{grid-column:1/-1;width:100%;height:44px;margin:0;accent-color:#2f5d62;cursor:pointer}
.c-cmp{display:grid;grid-template-columns:1fr auto;gap:0 12px;padding:10px 0;border-top:1px solid var(--line);line-height:1.35}.c-cmp [data-pay]{text-align:end}.c-cmp [data-pay]>span{font-weight:600;font-size:18px}.c-cmp small{display:block;font-size:14px;color:var(--soft)}
.c-links{display:flex;flex-wrap:wrap;gap:0 18px;margin-top:8px}.c-links a{display:inline-flex;align-items:center;min-height:44px;color:#8a3816;text-underline-offset:4px}
.c-dock{position:sticky;bottom:-20px;z-index:3;display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 12px;padding:9px 16px;border-radius:14px;background:#1b1713;color:#fff}.c-dock span{display:block;font-size:13px;color:#e5d5b8;line-height:1.3}.c-dock strong{font-size:19px}
@media(min-width:760px){.c-card{padding:28px 32px}.c-tiles strong{font-size:24px}.c-two{display:grid;grid-template-columns:1fr 1fr;gap:0 28px}}
@media(prefers-reduced-motion:reduce){.c-root *,.c-root ::before{transition:none!important}}`;

// ------------------------------------------------- the family's choices
const fresh = () => ({ full: 0, turn: 0, better: 0, less: 0, off: [], watch: 0, rate: RATE, years: YEARS, bank: [...BANK] });
const pack = s => [s.full && 'full', s.turn && 'turnkey', s.better && 'better', s.watch && 'engineer', ...s.off, s.less && 'less' + s.less, s.rate !== RATE && 'rate' + s.rate * 100, s.years !== YEARS && 'years' + s.years, String(s.bank) !== String(BANK) && 'bank' + s.bank.join('-')].filter(Boolean).join('_');
function unpack(t, cuts) {
  const s = fresh(), num = (x, a, b) => Math.min(b, Math.max(a, +x || 0));
  for (const w of (t || '').split('_')) {
    const m = w.match(/^(less|rate|years|bank)([\d-]+)$/);
    if (w === 'full') s.full = 1; else if (w === 'turnkey') s.turn = 1; else if (w === 'better') s.better = 1; else if (w === 'engineer') s.watch = 1; else if (cuts[w] && !s.off.includes(w)) s.off.push(w);
    else if (m?.[1] === 'less') s.less = round(num(m[2], 0, 200) / 10) * 10; else if (m?.[1] === 'rate') s.rate = num(m[2] / 100, 2, 10); else if (m?.[1] === 'years') s.years = num(m[2], 5, 30); else if (m?.[1] === 'bank') { const b = m[2].split('-'); if (b.length === BANK.length) { const x = b.map(x => num(x, 0, 100)); if (x.reduce((a, b) => a + b, 0) <= 100) s.bank = x; } }
  }
  return s;
}
let S, kept = null;
try { kept = localStorage.getItem('home-cost'); } catch {}
function keep() {
  const c = pack(S), u = new URL(location.href); if (c) u.searchParams.set('c', c); else u.searchParams.delete('c');
  if (u.href !== location.href) history.replaceState(history.state, '', u); try { if (c) localStorage.setItem('home-cost', c); else localStorage.removeItem('home-cost'); } catch {}
}

// ------------------------------------------------- the sums
// whole parts that add up to `whole`: round down, then give what is left to the largest remainders
function split(parts, whole) {
  const sum = parts.reduce((a, b) => a + b, 0) || 1, x = parts.map(p => p / sum * whole), r = x.map(Math.floor); let left = whole - r.reduce((a, b) => a + b, 0);
  for (const i of x.map((_, i) => i).sort((a, b) => x[b] - r[b] - x[a] + r[a])) if (left-- > 0) r[i]++; return r;
}
// the whole price for a set of choices: groups, total and likely cost of each stage. Every line is a whole thousand, so everything adds up
function model(C, s) {
  const { more, cuts, rules } = C, add = (a, b) => a.map((x, i) => x + b[i]), off = s.off.filter(k => s.full || cuts[k].scope === 'build'), work = C.stages.map(() => 0), all = C.stages.map(() => 0), groups = []; let held = [0, 0, 0], works = [0, 0, 0];
  for (const g of C[s.full ? 'full' : 'build'].groups) {
    if (!g.lines.length) continue;
    const own = rules.open.includes(g.name), lines = [];
    for (const l of g.lines) {
      const m = more[l[0]]; if (s.turn && l[0] === 'site') continue;      // the contractor brings his own site equipment
      let f = m.area ? 1 - s.less / C.q.built : 1; for (const k of off) f *= 1 - (cuts[k].f[l[0]] ?? 0);
      const v = (s.better && m.better || l.slice(3, 6)).map(x => round(x * f)); if (v[2]) lines.push({ key: l[0], name: l[1], qty: f === 1 ? l[2] : '', basis: l[6], v, stage: m.stage });
    }
    if (g.name === rules.paper && s.watch) lines.push({ key: 'watch', name: 'مهندس مقيم بأجر', qty: '', basis: 'e', v: rules.monitor, stage: [0, .2, .2, .2, .2, .2, 0, 0] });
    const sum = lines.reduce((a, l) => add(a, l.v), [0, 0, 0]); if (!sum[2]) continue; groups.push({ name: g.name, sum, lines });
    for (const l of lines) l.stage.forEach((p, i) => { all[i] += p * l.v[1]; if (!own) work[i] += p * l.v[1]; });
    if (!own) { held = add(held, sum); if (g.name !== rules.paper) works = add(works, sum); }
  }
  if (s.turn) { const v = works.map((x, i) => round(x * rules.turnkey.share[i])); groups.push({ name: 'المقاول', sum: v, lines: [{ key: 'contractor', name: 'إشرافه وربحه والضريبة', qty: '', basis: 'p', v }] }); held = add(held, v); }
  const pct = s.turn ? rules.turnkey.reserve : rules.reserve; groups.push({ name: 'احتياطي', sum: held.map((x, i) => round(x * pct[i])), lines: [] });
  const total = groups.reduce((a, g) => add(a, g.sum), [0, 0, 0]), rest = total[1] - all.reduce((a, b) => a + b, 0), w = work.reduce((a, b) => a + b, 0) || 1;
  return { groups, total, stages: split(all.map((x, i) => x + rest * work[i] / w), total[1]).slice(0, s.full ? 8 : 7) };
}
// what the bank costs for a price of p thousand: [monthly payment, everything]. Equal payments, profit on the remaining balance only
function owed(p, rate = S.rate, years = S.years) { const n = years * 12, r = rate / 1200, f = Math.min(p, FREE) * 1000, a = p * 1000 - f, m = a * r / (1 - (1 + r) ** -n); return [Math.round((m + f / n) / 10) * 10, p * 1000 + Math.round((m * n - a) / 1000) * 1000]; }
// the bank pays after a stage is done, so a stage is paid from what was released before it, then from the family's pocket
function cash(stages, total, bank) {
  const paid = split([...bank.slice(0, stages.length), Math.max(0, 100 - bank.slice(0, stages.length).reduce((a, b) => a + b, 0))], total); let spent = 0, got = 0;
  return stages.map((c, i) => { spent += c; const r = { cost: c, spent, before: got, own: Math.max(0, spent - got), pay: bank[i] ? paid[i] : 0 }; got += r.pay; return r; });
}
// everything that can wait or be saved, then how many m2 less until the likely price is under the million
function reach(C, s) {
  const t = { ...s, turn: 0, better: 0, watch: 0, less: 0, off: Object.keys(C.cuts).filter(k => s.full || C.cuts[k].scope === 'build') }, most = model(C, t).total[1];
  while (model(C, t).total[1] > CAP && t.less < 200) t.less += 10; return { most, less: t.less, off: t.off, ok: model(C, t).total[1] <= CAP };
}

// ------------------------------------------------- the screen
const effect = n => n === 0 ? 'لا فرق' : `${n > 0 ? 'يزيد' : 'يوفّر'} ${sar(Math.abs(n))}`, from = x => `من ${sar(x[0])} إلى ${sar(x[2])}`;
const sw = (k, name) => `<button class="c-row c-sw" role="switch" data-k="${k}"><i></i><span>${name}</span><em></em></button>`;
const seg = (k, a, b) => `<div class="c-seg" role="group">${[a, b].map((n, i) => `<button data-o="${k}" data-i="${i}">${n}<small></small></button>`).join('')}</div>`;
function show(el, ver) {
  const C = COSTS[ver], ALL = Object.keys(COSTS), $ = q => el.querySelector(q), $$ = q => [...el.querySelectorAll(q)], cuts = Object.entries(C.cuts), list = kind => cuts.filter(x => x[1].kind === kind).map(([k, c]) => sw(k, c.name)).join('');
  if (!document.getElementById('c-css')) { const s = document.createElement('style'); s.id = 'c-css'; s.textContent = CSS; document.head.append(s); }
  S ??= unpack(new URLSearchParams(location.search).get('c') ?? kept, C.cuts);
  el.innerHTML = `<div class="c-root">
<div class="c-seg c-top" role="group" aria-label="ما الذي يشمله الرقم"><button data-s="build">البناء فقط</button><button data-s="full">مع المطبخ والأثاث</button></div>
<div class="c-card" data-x="answer"></div>
<div class="c-card"><h2>جرّبوا الخيارات</h2>
<h3 style="margin-top:0">من يبني؟</h3>${seg('turn', 'بإشرافكم', 'مقاول تسليم مفتاح')}
<h3>التشطيب</h3>${seg('better', 'عادي', 'أفضل')}
<h3>يؤجَّل إلى وقت لاحق</h3>${list('later')}<h3>يُستغنى عنه</h3>${list('save')}
<div class="c-row"><span><b style="font-weight:500">تصغير البيت</b><small class="c-soft" style="display:block" data-x="less"></small></span><div class="c-step"><button data-less="-10" aria-label="تصغير أقل">−</button><output data-x="m2"></output><button data-less="10" aria-label="تصغير أكثر">+</button></div></div>
<h3>يُضاف</h3>${sw('watch', 'مهندس مقيم بأجر، سنة')}
<div class="c-goal"><p data-x="goal"></p><div class="c-acts"><button class="c-main" data-go="cap">طبّقوها</button><button data-go="reset">ابدؤوا من جديد</button></div></div></div>
<div class="c-card"><h2>متى يُدفع المال؟</h2><p data-x="gap"></p><p class="c-key" style="margin:8px 0 14px"><span><i></i>يغطيه البنك</span><span><i class="c-own"></i>من جيبكم قبل الدفعة التالية</span></p><div data-x="stages">${C.stages.map((n, i) => `<div class="c-stage" data-st="${i}"><p><b>${ar(i + 1)}. ${n}</b><strong></strong></p><div class="c-bar" aria-hidden="true"><i></i><i></i></div><p class="c-need"></p><div class="c-pay"><span>دفعة البنك بعدها<b></b></span><div class="c-step"><button data-bank="-5" aria-label="دفعة أقل">−</button><output></output><button data-bank="5" aria-label="دفعة أكثر">+</button></div></div></div>`).join('')}</div><button class="c-open" data-edit aria-expanded="false">عدّلوا دفعات البنك</button><p class="c-soft" data-x="bank" style="margin-top:8px"></p></div>
<div class="c-card"><h2>أين يذهب المال؟</h2><p class="c-key" style="margin-bottom:10px">${Object.entries(BASIS).map(([k, n]) => `<span class="c-mk" data-b="${k}">${n}</span>`).join('')}</p><div data-x="groups"></div></div>
<div class="c-card"><h2>القرض</h2><div class="c-tiles" data-x="loan" style="margin-top:0"></div>
<div class="c-two"><label class="c-slide"><span>نسبة الربح السنوية</span><strong data-x="rate"></strong><input type="range" min="3" max="9" step="0.25" data-r="rate"></label><label class="c-slide"><span>المدة</span><strong data-x="years"></strong><input type="range" min="10" max="30" step="1" data-r="years"></label></div>
<p class="c-soft">أول ${sar(FREE)} دون ربح، والنسبة على الباقي افتراض</p>
<h3 style="margin-top:24px">القسط الشهري لو كان سعر المتر</h3><div data-x="compare"></div></div>
<div class="c-card"><h2>المصادر</h2><p class="c-soft">أسعار ديسمبر ٢٠٢٦، والكميات من المخطط. الحديد والخرسانة مقترح إنشائي للمراجعة.</p><div class="c-links">${SOURCES.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div></div>
<div class="c-dock" aria-live="polite"><div><span>التكلفة المتوقعة</span><strong data-x="dock"></strong></div><div><span>القسط الشهري</span><strong data-x="dockm"></strong></div></div></div>`;
  const X = Object.fromEntries($$('[data-x]').map(n => [n.dataset.x, n]));

  function paint() {
    const M = model(C, S), t = M.total, now = t[1], [month, paid] = owed(now), over = now - CAP, diff = o => model(C, { ...S, ...o }).total[1] - now, area = C.q.built - S.less;
    $$('[data-s]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.s === 'full') === !!S.full)));
    // the answer
    const lo = 600, hi = Math.max(2000, t[2] + 40), x = k => Math.max(0, (k - lo) / (hi - lo) * 100), later = model(C, { ...S, off: S.off.filter(k => C.cuts[k].kind !== 'later') }).total[1] - now;
    X.answer.innerHTML = `<h2 style="margin-bottom:4px">${S.full ? 'تكلفة البناء مع المطبخ والأثاث' : 'تكلفة البناء المتوقعة'}</h2><p class="c-big">${sar(now)} <small>ريال</small></p>
<p class="c-tag${over <= 0 ? ' c-ok' : ''}">${over > 0 ? `فوق المليون بـ ${sar(over)}` : over ? `تحت المليون بـ ${sar(-over)}` : 'مليون تمامًا'}</p>${later > 0 ? `<p class="c-soft" style="margin-top:8px">ومؤجّل لوقت لاحق ${sar(later)}</p>` : ''}
<div class="c-range" role="img" aria-label="${from(t)}، المرجّح ${sar(now)}"><i style="inset-inline:0"></i><i class="c-r" style="inset-inline-start:${x(t[0])}%;width:${x(t[2]) - x(t[0])}%"></i><i class="c-cap" style="inset-inline-start:${x(CAP)}%"></i><i class="c-m" style="inset-inline-start:${x(now)}%"></i><span class="c-capt" style="inset-inline-start:${x(CAP)}%">المليون</span><span class="c-lo">الأقل ${sar(t[0])}</span><span class="c-hi">الأعلى ${sar(t[2])}</span></div>
<div class="c-tiles"><div><span>القسط الشهري</span>${ALL.map(v => `<strong data-t="m" data-v2="${v}"${v === ver ? '' : ' hidden'}>${ar(owed(v === ver ? now : model(COSTS[v], S).total[1])[0])}</strong>`).join('')}</div><div><span>مع ربح البنك</span>${ALL.map(v => `<strong data-t="a" data-v2="${v}"${v === ver ? '' : ' hidden'}>${ar(owed(v === ver ? now : model(COSTS[v], S).total[1])[1])}</strong>`).join('')}</div><div><span>سعر المتر</span><strong>${ar(Math.round(now * 1000 / area))}</strong></div></div>`;
    X.dock.textContent = sar(now); X.dockm.textContent = ar(month);
    // the choices: what each one changes from here
    $$('[data-o]').forEach(b => { const on = S[b.dataset.o] === +b.dataset.i; b.setAttribute('aria-pressed', String(on)); b.lastChild.textContent = on ? 'المختار' : effect(diff({ [b.dataset.o]: +b.dataset.i })); });
    $$('[data-k]').forEach(b => {
      const k = b.dataset.k, on = k === 'watch' ? !!S.watch : S.off.includes(k), d = k === 'watch' ? model(C, { ...S, watch: 1 }).total[1] - model(C, { ...S, watch: 0 }).total[1] : model(C, { ...S, off: [...new Set([...S.off, k])] }).total[1] - model(C, { ...S, off: S.off.filter(y => y !== k) }).total[1];
      b.hidden = !S.full && C.cuts[k]?.scope === 'full'; b.style.display = b.hidden ? 'none' : ''; b.setAttribute('aria-checked', String(on)); b.lastChild.textContent = C.cuts[k]?.kind === 'later' && d < 0 ? `يؤجّل ${sar(-d)}` : effect(d);
    });
    X.m2.textContent = S.less ? `${ar(S.less)} م²` : 'لا'; X.less.textContent = `كل ١٠ م² في المتوسط ${effect(Math.round(diff({ less: S.less + 50 }) / 5))}، ويحتاج تعديل المخطط`; $$('[data-less]').forEach(b => { b.disabled = +b.dataset.less < 0 ? !S.less : S.less >= 200; });
    const R = reach(C, S); X.goal.innerHTML = R.less ? `بكل التأجيل والتوفير تصل إلى <strong>${sar(R.most)}</strong>${R.ok ? `، والمليون يحتاج معها تصغير البيت <strong>${ar(R.less)} م²</strong>` : '، ولا تصل إلى المليون'}` : `بكل التأجيل والتوفير تصل إلى <strong>${sar(R.most)}</strong>، تحت المليون`;
    // money over time
    const flow = cash(M.stages, now, S.bank), worst = Math.max(...flow.map(f => f.own)), peak = flow.findIndex(f => f.own === worst), given = S.bank.reduce((a, b) => a + b, 0);
    X.gap.innerHTML = worst ? `أكبر مبلغ تحتاجونه من جيبكم <strong>${sar(worst)}</strong>` : 'دفعات البنك تسبق المصروف دائمًا';
    $$('[data-st]').forEach((n, i) => {
      const f = flow[i]; n.hidden = !f; if (!f) return; const bar = n.querySelectorAll('.c-bar i'), need = n.querySelector('.c-need'), ctl = n.querySelectorAll('[data-bank]');
      n.querySelector('p strong').textContent = sar(f.cost); bar[0].style.width = Math.min(f.spent, f.before) / now * 100 + '%'; bar[1].style.width = f.own / now * 100 + '%';
      need.textContent = f.own ? `من جيبكم حتى نهايتها ${sar(f.own)}` : 'يغطيها البنك'; need.classList.toggle('c-max', !!worst && i === peak);
      n.querySelector('.c-pay').classList.toggle('c-zero', !f.pay); n.querySelector('.c-pay b').textContent = f.pay ? sar(f.pay) : 'لا شيء'; n.querySelector('output').textContent = ar(S.bank[i]) + '٪'; ctl[0].disabled = !S.bank[i]; ctl[1].disabled = given >= 100;
    });
    X.bank.innerHTML = given === 100 ? 'نسب البنك افتراض، عدّلوها بعد سؤاله' : `<strong>مجموع الدفعات ${ar(given)}٪، بقي ${ar(100 - given)}٪</strong>`;
    // where the money goes: largest group first, the reserve last
    const open = new Set($$('.c-g[open]').map(d => d.dataset.n)), G = [...M.groups].sort((a, b) => !a.lines.length - !b.lines.length || b.sum[1] - a.sum[1]), wide = Math.max(...G.map(g => g.sum[2])), w = k => k / wide * 100;
    const head = g => `<b>${g.name}</b><strong>${sar(g.sum[1])}</strong><span class="c-w" aria-hidden="true"><i style="width:${w(g.sum[1])}%"></i><u style="inset-inline-start:${w(g.sum[0])}%;width:${w(g.sum[2] - g.sum[0])}%"></u></span><span class="c-rng">${from(g.sum)}</span>`;
    X.groups.innerHTML = G.map(g => g.lines.length ? `<details class="c-g" data-n="${g.name}"${open.has(g.name) ? ' open' : ''}><summary data-g="${g.name}">${head(g)}</summary>${[...g.lines].sort((a, b) => b.v[1] - a.v[1]).map(l => `<div class="c-l" data-l="${l.key}"><b data-b="${l.basis}">${l.name}</b><strong>${sar(l.v[1])}</strong><small>${/^1 /.test(l.qty) ? '' : digits(l.qty)}</small><small>${from(l.v)}</small></div>`).join('')}</details>` : `<div class="c-g"><div class="c-none" data-g="${g.name}">${head(g)}</div></div>`).join('') + `<p class="c-sum" data-all><span>المجموع</span><strong>${sar(now)}</strong></p>`;
    // the loan
    X.loan.innerHTML = [['القسط الشهري', month], ['ربح البنك كله', paid - now * 1000], ['ما تدفعونه كله', paid]].map(([n, v]) => `<div><span>${n}</span><strong>${ar(v)}</strong></div>`).join('');
    X.rate.textContent = ar(S.rate) + '٪'; X.years.textContent = ar(S.years) + ' سنة'; $$('[data-r]').forEach(i => { i.value = S[i.dataset.r]; });
    const fit = v => S.full ? model(COSTS[v], { ...S, full: 1 }).total[1] - model(COSTS[v], { ...S, full: 0 }).total[1] : 0;
    X.compare.innerHTML = RATES.map(([m, n], i) => `<div class="c-cmp"><span>${n}<small>${ar(m || Math.round(now * 1000 / area))} للمتر</small></span><div>${ALL.map(v => { const p = m ? round(m * (COSTS[v].q.built - S.less) / 1000) + fit(v) : model(COSTS[v], S).total[1]; return `<div data-pay="${i}" data-v2="${v}"${v === ver ? '' : ' hidden'}><span>${ar(owed(p)[0])}</span><small>من ${sar(p)}</small></div>`; }).join('')}</div></div>`).join('');
  }
  const set = o => { Object.assign(S, o); keep(); paint(); };
  el.firstChild.onclick = e => {
    const b = e.target.closest('button'), d = b?.dataset; if (!b || b.disabled) return;
    if ('edit' in d) { const on = X.stages.classList.toggle('c-edit'); b.setAttribute('aria-expanded', String(on)); b.textContent = on ? 'تم' : 'عدّلوا دفعات البنك'; return; }
    if (d.s) { const bank = [...S.bank]; if (d.s === 'build') { bank[6] += bank[7]; bank[7] = 0; } set({ full: d.s === 'full' ? 1 : 0, bank }); } else if (d.o) set({ [d.o]: +d.i }); else if (d.k === 'watch') set({ watch: S.watch ? 0 : 1 }); else if (d.k) set({ off: S.off.includes(d.k) ? S.off.filter(k => k !== d.k) : [...S.off, d.k] });
    else if (d.less) set({ less: Math.min(200, Math.max(0, S.less + +d.less)) }); else if (d.bank) { const i = +b.closest('[data-st]').dataset.st, bank = [...S.bank]; bank[i] = Math.min(100, Math.max(0, bank[i] + +d.bank)); set({ bank }); }
    else if (d.go === 'cap') { const R = reach(C, S); set({ turn: 0, better: 0, watch: 0, less: R.less, off: R.off }); } else if (d.go === 'reset') set({ ...fresh(), full: S.full });
  };
  el.firstChild.oninput = e => { const r = e.target.dataset.r; if (r) set({ [r]: +e.target.value }); };
  paint();
}
return { show, model, cash, owed, fresh };
})();
