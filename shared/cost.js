// The cost screen. Cost.show(el, version) fills el; Cost.pick(version) is called when a version in the comparison is tapped.
// Numbers come from costs.js (written by financials/versions.py), in thousand SAR. Two scopes: 'build' = the building alone (the main figure), 'full' = with furniture and kitchen.
window.Cost = (() => {
const LEVEL = ['الأقل', 'المرجّح', 'الأعلى'], ORDER = ['proposal-4', 'version-2', 'version-3'], CAP = 1000;
const ar = n => n.toLocaleString('ar-SA-u-nu-arab'), sar = k => ar(k * 1000), nameOf = v => 'النسخة ' + ar(ORDER.indexOf(v) + 1), near = (n, to) => ar(Math.round(n / to) * to);
// what drives a line: label, unit, which measured quantity
const WHY = { area: ['مساحة البناء', '\u00a0م²', 'built'], foot: ['مساحة الأرض تحت البناء', '\u00a0م²', 'foot'], both: ['مساحة البناء، ثم الأرض تحته', '\u00a0م²', 'built', 'foot'], baths: ['عدد الحمامات', '', 'baths'], doors: ['عدد الأبواب', '', 'doors'],
  glass: ['مساحة الزجاج والأبواب الخارجية', '\u00a0م²', 'glass'], walls: ['طول الجدران الخارجية', '\u00a0م', 'walls'], flights: ['عدد الأدوار التي يصعدها الدرج', '', 'flights'], beds: ['عدد غرف النوم', '', 'beds'], rooms: ['عدد غرف النوم، ثم المجالس وغرف الجلوس والطعام', '', 'beds', 'seats'], yard: ['مساحة الحوش', '\u00a0م²', 'yard'] };
const SOURCES = [['أسعار المصاعد', 'https://liftscompany.com/elevator-prices/'], ['سعر متر البناء', 'https://arblancers.com/tools/building-price-per-meter'], ['أسعار الحديد', 'https://saudimaterialprices.com/prices/rebar-16mm-national/'],
  ['أسعار الشبابيك في مكة', 'https://qusooralsultan.sa/double-glazing/'], ['أسعار البلك', 'https://gaamor.com/shop/'], ['رسوم رخص البناء', 'https://momah.gov.sa/sites/default/files/2025-11/layht%20rswm%20alkhdmat%20albldyt.pdf#page=9'], ['صيانة المصاعد', 'https://oriental-design.sa/services/elevator-maintenance/']];
const CSS = `
.c-root{max-width:640px;margin:0 auto;color:#241c14;font:16px/1.55 'IBM Plex Sans Arabic','Geeza Pro',Tahoma,sans-serif;font-variant-numeric:tabular-nums;direction:rtl;text-align:start}
:where(.c-root *){box-sizing:border-box;min-width:0}:where(.c-root button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}
.c-root :focus-visible{outline:3px solid #a8481f;outline-offset:2px}
.c-card{background:#f6ecda;border-radius:16px;padding:18px 16px;margin:0 0 12px}
:where(.c-root :is(h2,p,ul,dl,dd)){margin:0;padding:0}:where(.c-root h2){font-size:20px;line-height:1.3;font-weight:600}
.c-big{font-size:clamp(38px,11vw,56px);font-weight:600;line-height:1.15;margin-top:4px}.c-big small{font-size:18px;font-weight:500}
.c-gap{display:inline-block;margin-top:10px;padding:6px 12px;border-radius:10px;background:#a8481f;color:#fff;font-weight:600}.c-gap.c-ok{background:#3f6137}
.c-soft{color:#5c4b38;font-size:15px}.c-draft{margin-top:10px}
.c-root dt{color:#5c4b38;font-size:15px}.c-root dd{font-weight:600}
.c-key{display:grid;grid-template-columns:auto auto;justify-content:space-between;gap:10px 16px;margin:16px 0 12px;padding-top:14px;border-top:1px solid #dccbad}.c-key dd{font-size:20px;line-height:1.4}.c-key div:last-child{grid-column:1/-1}
.c-slide{display:grid;grid-template-columns:1fr auto;gap:0 12px;margin-top:12px}.c-slide output{font-weight:600}
.c-slide input{grid-column:1/-1;-webkit-appearance:none;appearance:none;width:100%;height:44px;margin:0;background:none;cursor:pointer;touch-action:pan-y}
.c-slide input::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(to left,#a8481f var(--f),#d3bf9d var(--f))}
.c-slide input::-moz-range-track{height:6px;border-radius:3px;background:#d3bf9d}.c-slide input::-moz-range-progress{height:6px;border-radius:3px;background:#a8481f}
.c-slide input::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:-11px;border:0;border-radius:50%;background:#241c14}.c-slide input::-moz-range-thumb{width:28px;height:28px;border:0;border-radius:50%;background:#241c14}
.c-pay{margin:8px 0}.c-pay div{display:flex;justify-content:space-between;gap:14px;padding:9px 0;border-top:1px solid #dccbad}.c-pay dd{white-space:nowrap}
.c-chart{position:relative;margin-top:12px}
.c-plot{position:absolute;inset:0;pointer-events:none}.c-cap{position:absolute;top:0;bottom:0;border-inline-start:2px dashed #241c14}
.c-cap span{position:absolute;top:-4px;inset-inline-start:8px;white-space:nowrap;font-size:14px;font-weight:500}
.c-rows{padding-top:26px}
.c-root .c-row{position:relative;display:block;width:100%;min-height:72px;padding:6px 0;text-align:start}
.c-row b{display:inline-block;position:relative;background:#f6ecda;padding-inline-end:6px;font-weight:500}.c-row[aria-current] b{font-weight:600}
.c-row em{font-style:normal;font-weight:600}
.c-track{display:block;position:relative;height:24px;margin-top:4px}
.c-bar{position:absolute;inset-block:0;inset-inline-start:0;border-radius:4px 0 0 4px;background:#dfb596;transition:width .25s}.c-row[aria-current] .c-bar{background:#a8481f}
.c-range{position:absolute;top:50%;height:2px;margin-top:-1px;background:#241c14}.c-range::before,.c-range::after{content:'';position:absolute;top:-5px;width:2px;height:12px;background:#241c14}.c-range::before{right:0}.c-range::after{left:0}
.c-row[aria-current] .c-range,.c-row[aria-current] .c-range::before,.c-row[aria-current] .c-range::after{box-shadow:0 0 0 1px #f6ecda}
@media(hover:hover){.c-row:not([aria-current]):hover .c-bar{background:#cf9870}.c-grp summary:hover{background:#efe1c8}}
.c-seg{--n:3;position:relative;isolation:isolate;display:grid;grid-template-columns:repeat(var(--n),1fr);max-width:340px;margin:16px auto;padding:4px;border-radius:14px;background:rgba(27,23,19,.86);color:#fff}
.c-seg::before{content:'';position:absolute;z-index:-1;top:4px;bottom:4px;right:4px;width:calc((100% - 8px)/var(--n));border-radius:10px;background:#f3e7d2;transform:translateX(calc(var(--i)*-100%));transition:transform .22s cubic-bezier(.3,.8,.3,1)}
.c-seg.c-two{--n:2;max-width:none;margin:0 0 12px}
.c-root .c-seg button{height:44px;font-weight:500;transition:color .15s}.c-root .c-seg [aria-pressed=true]{color:#241c14}
.c-list{padding:6px}.c-list>h2,.c-list>p{padding:12px 10px 0}.c-list>p{padding:2px 10px 8px}
.c-grp summary{display:flex;align-items:center;gap:10px;min-height:54px;padding:6px 10px;border-radius:10px;cursor:pointer;list-style:none;font-weight:600}.c-grp summary::-webkit-details-marker{display:none}
.c-grp+.c-grp{border-top:1px solid #dccbad}.c-grp summary span:nth-child(2){margin-inline-start:auto;white-space:nowrap}
.c-grp svg{width:18px;height:18px;flex:none;fill:none;stroke:#5c4b38;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}.c-grp[open] svg{transform:rotate(180deg)}
.c-line{display:grid;grid-template-columns:1fr auto;gap:0 14px;padding:8px 0;margin:0 10px}.c-line:last-child{padding-bottom:16px}
.c-line span:nth-child(2){white-space:nowrap;font-weight:500}.c-line small{grid-column:1/-1;font-size:14px;color:#5c4b38}
.c-sum{display:flex;justify-content:space-between;gap:12px;margin:0 10px;border-top:2px solid #241c14;font-weight:600}
.c-list>.c-sum{padding:12px 0 10px}
.c-cuts{list-style:none;margin:10px 0}.c-cuts li{display:flex;justify-content:space-between;gap:14px;padding:9px 0;border-top:1px solid #dccbad}.c-cuts li span:last-child{white-space:nowrap;font-weight:500}
.c-tag{display:inline-block;margin-inline-start:6px;padding:0 8px;border-radius:6px;background:#e6d5b6;font-size:14px}
.c-end{padding-top:12px;border-top:2px solid #241c14}.c-end p+p,.c-notes p+p{margin-top:8px}.c-end strong{font-weight:600}
.c-notes h2{margin-bottom:8px}.c-links{display:flex;flex-wrap:wrap;gap:0 18px;margin-top:4px}.c-links a{display:inline-flex;align-items:center;min-height:44px;color:#8a3816;text-underline-offset:4px}
@media(min-width:600px){.c-card{padding:22px 22px}.c-list{padding:10px}.c-key{grid-template-columns:repeat(3,auto)}.c-key div:last-child{grid-column:auto}}
@media(prefers-reduced-motion:reduce){.c-root *,.c-root ::before{transition:none!important}}`;
let level = 1, scope = 'build'; const open = new Set();
// the loan: 20 years, the first 500 thousand supported and free of profit (the family's terms). The rate on the rest is a starting assumption, not an offer. amount null = the whole likely price
const loan = { amount: null, rate: 5.5 }, YEARS = 20, FREE = 500;
const monthly = (a, rate, years) => { const m = rate / 1200, n = years * 12; return m ? a * m / (1 - (1 + m) ** -n) : a / n; };       // equal payments, profit on the remaining balance only
function why(home, by, all) {
  if (by === 'lift') return home.lift ? 'المصعد يقف في ' + (home.lift === 2 ? 'دورين' : ar(home.lift) + ' أدوار') + '.' : 'دون شراء المصعد الآن.';
  const w = WHY[by]; if (!w) return 'لا يختلف بين النسخ.';
  const one = (v, k) => ar(Math.round(COSTS[v].q[k])) + w[1], show = v => one(v, w[2]) + (w[3] ? ' و' + one(v, w[3]) : ''), mine = all.find(v => COSTS[v] === home);
  return `${w[0]}: ${show(mine)}. ${all.filter(v => v !== mine).map(v => `${nameOf(v)}: ${show(v)}`).join('، ')}.`;
}
function show(el, ver) {
  const home = COSTS[ver], all = ORDER.filter(v => COSTS[v]); if (!home) { el.textContent = ''; return; }
  if (!document.getElementById('c-css')) { const s = document.createElement('style'); s.id = 'c-css'; s.textContent = CSS; document.head.append(s); }
  const d = home[scope], build = scope === 'build', of = v => COSTS[v][scope].total, extra = home.full.total[1] - home.build.total[1];
  const t = d.total, over = home.full.total[1] - CAP, max = Math.max(...all.map(v => of(v)[2])) * 1.01, pc = n => n / max * 100 + '%';
  const save = d.cuts.reduce((a, c) => a + c[2], 0), later = d.cuts.reduce((a, c) => a + (c[1] === 'later' ? c[2] : 0), 0), left = d.after - CAP;
  el.innerHTML = `<div class="c-root">
<div class="c-seg c-two" role="group" aria-label="ما الذي يشمله الرقم" style="--i:${build ? 0 : 1}">${[['build', 'البناء فقط'], ['full', 'مع الأثاث والمطبخ']].map(([k, n]) => `<button data-s="${k}" aria-pressed="${k === scope}">${n}</button>`).join('')}</div>
<div role="group" class="c-card"><h2>${build ? 'تكلفة البناء' : 'التكلفة مع الأثاث والمطبخ'}، ${nameOf(ver)}</h2><p class="c-big">${sar(t[1])} <small>ريال</small></p>
<p class="c-soft">هذا التقدير المرجّح. يصبح ${sar(t[0])} إذا جاءت كل البنود بأقل سعر، و${sar(t[2])} إذا جاءت كلها بأعلى سعر.</p>
<p class="c-gap${over > 0 ? '' : ' c-ok'}">${build ? 'مع الأثاث والمطبخ: ' : ''}${over > 0 ? `أعلى من المليون بمقدار ${sar(over)} ريال` : over < 0 ? `أقل من المليون بمقدار ${sar(-over)} ريال` : 'مليون ريال تمامًا'}</p>
<dl class="c-key"><div><dt>سعر المتر</dt><dd>${near(t[1] * 1000 / home.q.built, 10)} ريال</dd></div><div><dt>القسط الشهري، ${ar(YEARS)} سنة</dt><dd data-k="month"></dd></div><div><dt>المجموع مع أرباح البنك</dt><dd data-k="all"></dd></div></dl>
<p class="c-soft">${build ? `يشمل ${home.lift ? 'المصعد' : 'مكان المصعد'} والمكيفات وتبليط الحوش. إضافة الأثاث والمطبخ والتصميم الداخلي ومراقب الموقع تزيد نحو ${sar(extra)} ريال، وحد المليون يشملها.${home.lift ? '' : ` وتركيب المصعد الآن يزيد نحو ${sar(home.lift_add)} ريال.`}` : `منها نحو ${sar(extra)} ريال للأثاث والمطبخ والتصميم الداخلي ومراقب الموقع.`}</p>
${home.draft ? '<p class="c-soft c-draft">مخطط هذه النسخة لم يكتمل بعد، وسيتغيّر الرقم مع المقاسات النهائية.</p>' : ''}</div>
<div role="group" class="c-card"><h2>مع أرباح التمويل</h2><p class="c-soft">السداد على ${ar(YEARS)} سنة، وأول ${sar(FREE)} ريال تمويل مدعوم دون أرباح. نسبة الباقي افتراض منا وليست عرضًا من بنك، فغيّروها حسب العرض.</p>
${[['amount', 'مبلغ التمويل'], ['rate', 'النسبة السنوية على الباقي']].map(([k, n]) => `<label class="c-slide"><span>${n}</span><output data-o="${k}"></output><input type="range" data-n="${k}" aria-label="${n}"></label>`).join('')}
<dl class="c-pay"><div><dt>قسط الجزء المدعوم</dt><dd data-k="free"></dd></div><div><dt>قسط الباقي</dt><dd data-k="rest"></dd></div><div><dt>القسط الشهري كاملًا</dt><dd data-k="month"></dd></div><div><dt>أرباح البنك</dt><dd data-k="profit"></dd></div><div><dt>التكلفة مع أرباح البنك</dt><dd data-k="all"></dd></div></dl><p class="c-soft" data-k="own"></p></div>
<div role="group" class="c-card"><h2>مقارنة النسخ</h2><p class="c-soft">${build ? 'البناء فقط، دون أثاث ومطبخ.' : 'مع الأثاث والمطبخ.'} الخط الأسود يبيّن المدى من الأقل إلى الأعلى. اضغط على نسخة لعرض تكلفتها.</p>
<div class="c-chart"><div class="c-plot"><div class="c-cap" style="inset-inline-start:${pc(CAP)}"><span>مليون ريال</span></div></div><div class="c-rows">
${all.map(v => { const x = of(v); return `<button class="c-row" data-v="${v}"${v === ver ? ' aria-current="true"' : ''}><b>${nameOf(v)}${COSTS[v].lift ? '' : ' (دون مصعد)'}: <em></em></b><span class="c-track"><span class="c-bar"></span><span class="c-range" style="inset-inline-start:${pc(x[0])};width:${pc(x[2] - x[0])}"></span></span></button>`; }).join('')}
</div></div></div>
<div class="c-seg c-lvl" role="group" aria-label="مستوى التقدير">${LEVEL.map((n, i) => `<button data-i="${i}">${n}</button>`).join('')}</div>
<div role="group" class="c-card c-list"><h2>أين يذهب المبلغ؟</h2><p class="c-soft c-lead"></p><div>
${d.groups.map((g, i) => `<details class="c-grp" data-g="${i}"${open.has(i) ? ' open' : ''}><summary><span>${g.name}</span><span data-g="${i}"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
${g.lines.length ? g.lines.map((l, j) => `<div class="c-line"><span>${l[0]}</span><span data-l="${i},${j}"></span><small>${why(home, l[1], all)}</small></div>`).join('') : `<div class="c-line"><span>مبلغ لما لا نتوقعه، مثل الصخر أو ارتفاع الأسعار</span><span></span><small class="c-res"></small></div>`}</details>`).join('')}
</div><p class="c-sum"><span>المجموع</span><span class="c-total"></span></p></div>
<div role="group" class="c-card"><h2>كيف يمكن التوفير؟</h2><p class="c-soft">المبالغ محسوبة من التقدير المرجّح لهذه النسخة، ومعها نصيبها من الاحتياطي.</p>
<ul class="c-cuts">${d.cuts.map(c => `<li><span>${c[0]}${c[1] === 'later' ? ' <span class="c-tag">يُدفع لاحقًا</span>' : ''}</span><span>${sar(c[2])}</span></li>`).join('')}</ul>
<div class="c-end"><p>إذا أخذتم بها كلها ينخفض المبلغ ${sar(save)} ريال ويصبح <strong>${sar(d.after)} ريال</strong>.${later ? ` من هذا الانخفاض ${sar(later)} ريال مؤجلة، وليست توفيرًا نهائيًا.` : ''}</p>
<p><strong>${left > 0 ? `لا يكفي ذلك للوصول إلى المليون، ويبقى فرق ${sar(left)} ريال.` : build ? 'بذلك يكون البناء وحده ضمن المليون، دون الأثاث والمطبخ.' : 'بذلك تكون التكلفة ضمن المليون.'}</strong>${left > 0 ? ` يحتاج سد الفرق إلى تصغير البيت: كل ١٠ م² أقل في الدور الأول تخفض نحو ${sar(d.per10)} ريال.` : ''}</p>${home.note ? `<p>${home.note}</p>` : ''}</div></div>
<div role="group" class="c-card c-notes"><h2>ملاحظات</h2>
<p>هذا تقدير مبكر وليس عرض سعر. تتضح التكلفة بعد فحص التربة وعروض المقاولين.</p>
<p>${build ? 'لا يشمل الرقم الأثاث والمطبخ والأجهزة والدواليب والتصميم الداخلي ومراقب الموقع.' : 'يشمل الرقم المكيفات والمطبخ والأثاث.'} ولا يشمل ثمن الأرض أو الزراعة أو الجلسات الخارجية. أرباح البنك محسوبة وحدها في بطاقة التمويل.</p>
<p>${home.lift ? 'صيانة المصعد غير محسوبة هنا: نحو ٢٬٥٠٠ ريال كل سنة بعد انتهاء الضمان. وسعر مصعد يتسع لكرسي متحرك يحتاج إلى عرض من المورّد.' : 'إذا رُكّب المصعد لاحقًا فسيُضاف سعره، ثم صيانة بنحو ٢٬٥٠٠ ريال كل سنة بعد انتهاء الضمان.'}</p>
<p>الأسعار من بحث في ديسمبر ٢٠٢٦، ومن مصروفات فعلية لفيلا بناها صاحبها بنفسه. بعض الأسعار تقديرية. أبرز المصادر:</p>
<div class="c-links">${SOURCES.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div></div></div>`;
  const $ = q => el.querySelector(q), $$ = q => el.querySelectorAll(q);
  const fill = () => {
    $('.c-lvl').style.setProperty('--i', level); $$('.c-lvl button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === level)));
    $('.c-lead').textContent = `التقدير ${LEVEL[level]} بالريال. اضغط على أي بند لترى تفاصيله.`;
    $$('.c-row').forEach(b => { const x = of(b.dataset.v)[level]; b.querySelector('em').textContent = sar(x); b.querySelector('.c-bar').style.width = pc(x); });
    $$('summary [data-g]').forEach(s => { s.textContent = sar(d.groups[s.dataset.g].sum[level]); });
    $$('[data-l]').forEach(s => { const [i, j] = s.dataset.l.split(','); s.textContent = sar(d.groups[i].lines[j][2 + level]); });
    $('.c-res').textContent = `${ar([5, 10, 15][level])}٪ من كل البنود عدا ${build ? 'التكييف' : 'التكييف والمطبخ والأثاث'}.`; $('.c-total').textContent = sar(t[level]);
  };
  // the loan is never more than the price; the slider's end stands for the whole price
  const top = Math.ceil(t[1] / 10) * 10;
  const bank = () => {
    const a = Math.min(loan.amount ?? t[1], t[1]) * 1000, free = Math.min(a, FREE * 1000), m0 = monthly(free, 0, YEARS), m1 = monthly(a - free, loan.rate, YEARS), profit = m1 * YEARS * 12 - (a - free), own = t[1] * 1000 - a;
    const put = (k, min, max, step, v, text) => { const n = $(`[data-n=${k}]`); n.min = min; n.max = max; n.step = step; n.value = v; n.style.setProperty('--f', (v - min) / (max - min) * 100 + '%'); n.setAttribute('aria-valuetext', text); $(`[data-o=${k}]`).textContent = text; };
    put('amount', 100, top, 10, own ? a / 1000 : top, `${ar(a)} ريال`); put('rate', 2, 10, .25, loan.rate, `${ar(loan.rate)}٪`);
    const out = { free: `${near(m0, 10)} ريال`, rest: `${near(m1, 10)} ريال`, month: `${near(m0 + m1, 10)} ريال`, profit: `${near(profit, 1000)} ريال`, all: `${near(t[1] * 1000 + profit, 1000)} ريال`, own: own ? `تدفعون ${ar(own)} ريال من مالكم، والباقي من البنك.` : 'المبلغ كله من البنك في هذا المثال. كلما دفعتم أكثر من مالكم قلّت الأرباح.' };
    for (const k in out) $$(`[data-k=${k}]`).forEach(x => { x.textContent = out[k]; });
  };
  $$('[data-n]').forEach(n => { n.oninput = () => { const k = n.dataset.n; loan[k] = k === 'amount' && +n.value >= t[1] ? null : +n.value; bank(); }; });
  $$('.c-two button').forEach(b => { b.onclick = () => { if (b.dataset.s === scope) return; scope = b.dataset.s; show(el, ver); el.querySelector(`[data-s=${scope}]`).focus({ preventScroll: true }); }; });
  $$('.c-lvl button').forEach(b => { b.onclick = () => { level = +b.dataset.i; fill(); }; });
  $$('.c-row').forEach(b => { b.onclick = () => { if (b.dataset.v !== ver) window.Cost.pick?.(b.dataset.v); }; });
  $$('.c-grp').forEach(g => { g.ontoggle = () => open[g.open ? 'add' : 'delete'](+g.dataset.g); });
  fill(); bank();
}
return { show };
})();
