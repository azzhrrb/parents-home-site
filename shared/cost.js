// The cost screen. Cost.show(el, version) fills el; Cost.pick(version) is called when a version in the comparison is tapped.
// Numbers come from costs.js (written by financials/versions.py), in thousand SAR.
window.Cost = (() => {
const LEVEL = ['الأقل', 'المرجّح', 'الأعلى'], ORDER = ['proposal-4', 'version-2', 'version-3'], CAP = 1000;
const ar = n => n.toLocaleString('ar-SA-u-nu-arab'), sar = k => ar(k * 1000), nameOf = v => 'النسخة ' + ar(ORDER.indexOf(v) + 1);
// what drives a line: label, unit, which measured quantity
const WHY = { area: ['مساحة البناء', '\u00a0م²', 'built'], foot: ['مساحة الأرض تحت البناء', '\u00a0م²', 'foot'], both: ['مساحة البناء', '\u00a0م²', 'built'], baths: ['عدد الحمامات', '', 'baths'], doors: ['عدد الأبواب', '', 'doors'],
  glass: ['مساحة الزجاج والأبواب الخارجية', '\u00a0م²', 'glass'], walls: ['طول الجدران الخارجية', '\u00a0م', 'walls'], flights: ['عدد الأدوار التي يصعدها الدرج', '', 'flights'], beds: ['عدد غرف النوم', '', 'beds'], rooms: ['عدد غرف النوم', '', 'beds'], yard: ['مساحة الحوش', '\u00a0م²', 'yard'] };
const SOURCES = [['أسعار المصاعد', 'https://liftscompany.com/elevator-prices/'], ['سعر متر البناء', 'https://arblancers.com/tools/building-price-per-meter'], ['أسعار الحديد', 'https://saudimaterialprices.com/prices/rebar-16mm-national/'],
  ['أسعار الشبابيك في مكة', 'https://qusooralsultan.sa/double-glazing/'], ['أسعار البلك', 'https://gaamor.com/shop/'], ['رسوم رخص البناء', 'https://momah.gov.sa/sites/default/files/2025-11/layht%20rswm%20alkhdmat%20albldyt.pdf#page=9'], ['صيانة المصاعد', 'https://oriental-design.sa/services/elevator-maintenance/']];
const CSS = `
.c-root{max-width:640px;margin:0 auto;color:#241c14;font:16px/1.55 'IBM Plex Sans Arabic','Geeza Pro',Tahoma,sans-serif;font-variant-numeric:tabular-nums;direction:rtl;text-align:start}
:where(.c-root *){box-sizing:border-box;min-width:0}:where(.c-root button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}
.c-root :focus-visible{outline:3px solid #a8481f;outline-offset:2px}
.c-card{background:#f6ecda;border-radius:16px;padding:18px 16px;margin:0 0 12px}
:where(.c-root :is(h2,p,ul)){margin:0;padding:0}:where(.c-root h2){font-size:20px;line-height:1.3;font-weight:600}
.c-big{font-size:clamp(38px,11vw,56px);font-weight:600;line-height:1.15;margin-top:4px}.c-big small{font-size:18px;font-weight:500}
.c-gap{display:inline-block;margin-top:10px;padding:6px 12px;border-radius:10px;background:#a8481f;color:#fff;font-weight:600}.c-gap.c-ok{background:#3f6137}
.c-soft{color:#5c4b38;font-size:15px}.c-draft{margin-top:10px}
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
.c-seg{position:relative;isolation:isolate;display:grid;grid-template-columns:repeat(3,1fr);max-width:340px;margin:16px auto;padding:4px;border-radius:14px;background:rgba(27,23,19,.86);color:#fff}
.c-seg::before{content:'';position:absolute;z-index:-1;top:4px;bottom:4px;right:4px;width:calc((100% - 8px)/3);border-radius:10px;background:#f3e7d2;transform:translateX(calc(var(--i)*-100%));transition:transform .22s cubic-bezier(.3,.8,.3,1)}
.c-root .c-seg button{height:44px;font-weight:500;transition:color .15s}.c-root .c-seg [aria-pressed=true]{color:#241c14}
.c-list{padding:6px}.c-list>h2,.c-list>p{padding:12px 10px 0}.c-list>p{padding:2px 10px 8px}
.c-grp summary{display:flex;align-items:center;gap:10px;min-height:54px;padding:6px 10px;border-radius:10px;cursor:pointer;list-style:none;font-weight:600}.c-grp summary::-webkit-details-marker{display:none}
.c-grp+.c-grp{border-top:1px solid #dccbad}.c-grp summary span:nth-child(2){margin-inline-start:auto;white-space:nowrap}
.c-grp svg{width:18px;height:18px;flex:none;fill:none;stroke:#5c4b38;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}.c-grp[open] svg{transform:rotate(180deg)}
.c-line{display:grid;grid-template-columns:1fr auto;gap:0 14px;padding:8px 0;margin:0 10px}.c-line:last-child{padding-bottom:16px}
.c-line span:nth-child(2){white-space:nowrap;font-weight:500}.c-line small{grid-column:1/-1;font-size:14px;color:#5c4b38}
.c-sum{display:flex;justify-content:space-between;gap:12px;margin:0 10px;padding:12px 0 10px;border-top:2px solid #241c14;font-weight:600}
.c-list>.c-sum{padding:12px 0 10px}
.c-cuts{list-style:none;margin:10px 0}.c-cuts li{display:flex;justify-content:space-between;gap:14px;padding:9px 0;border-top:1px solid #dccbad}.c-cuts li span:last-child{white-space:nowrap;font-weight:500}
.c-tag{display:inline-block;margin-inline-start:6px;padding:0 8px;border-radius:6px;background:#e6d5b6;font-size:14px}
.c-end{padding-top:12px;border-top:2px solid #241c14}.c-end p+p,.c-notes p+p{margin-top:8px}.c-end strong{font-weight:600}
.c-notes h2{margin-bottom:8px}.c-links{display:flex;flex-wrap:wrap;gap:0 18px;margin-top:4px}.c-links a{display:inline-flex;align-items:center;min-height:44px;color:#8a3816;text-underline-offset:4px}
@media(min-width:600px){.c-card{padding:22px 22px}.c-list{padding:10px}}
@media(prefers-reduced-motion:reduce){.c-root *,.c-root ::before{transition:none!important}}`;
let level = 1; const open = new Set();
function why(d, by, all) {
  if (by === 'lift') return d.lift ? 'المصعد يقف في ' + (d.lift === 2 ? 'دورين' : ar(d.lift) + ' أدوار') + '.' : 'دون شراء المصعد الآن.';
  const w = WHY[by]; if (!w) return 'لا يختلف بين النسخ.';
  const show = v => `${ar(COSTS[v].q[w[2]])}${w[1]}`, mine = all.find(v => COSTS[v] === d);
  return `${w[0]}: ${show(mine)}. ${all.filter(v => v !== mine).map(v => `${nameOf(v)}: ${show(v)}`).join('، ')}.`;
}
function show(el, ver) {
  const d = COSTS[ver], all = ORDER.filter(v => COSTS[v]); if (!d) { el.textContent = ''; return; }
  if (!document.getElementById('c-css')) { const s = document.createElement('style'); s.id = 'c-css'; s.textContent = CSS; document.head.append(s); }
  const t = d.total, over = t[1] - CAP, max = Math.max(...all.map(v => COSTS[v].total[2])) * 1.01, pc = n => n / max * 100 + '%';
  const save = d.cuts.reduce((a, c) => a + c[2], 0), later = d.cuts.reduce((a, c) => a + (c[1] === 'later' ? c[2] : 0), 0), left = d.after - CAP;
  el.innerHTML = `<div class="c-root">
<div role="group" class="c-card"><h2>التكلفة المتوقعة، ${nameOf(ver)}</h2><p class="c-big">${sar(t[1])} <small>ريال</small></p>
<p class="c-soft">قد تتراوح بين ${sar(t[0])} و${sar(t[2])} ريال</p>
<p class="c-gap${over > 0 ? '' : ' c-ok'}">${over > 0 ? `أعلى من المليون بمقدار ${sar(over)} ريال` : over < 0 ? `أقل من المليون بمقدار ${sar(-over)} ريال` : 'مليون ريال تمامًا'}</p>
${d.draft ? '<p class="c-soft c-draft">مخطط هذه النسخة لم يكتمل بعد، وسيتغيّر الرقم مع المقاسات النهائية.</p>' : ''}</div>
<div role="group" class="c-card"><h2>مقارنة النسخ</h2><p class="c-soft">الخط الأسود يبيّن المدى من الأقل إلى الأعلى. اضغط على نسخة لعرض تكلفتها.</p>
<div class="c-chart"><div class="c-plot"><div class="c-cap" style="inset-inline-start:${pc(CAP)}"><span>مليون ريال</span></div></div><div class="c-rows">
${all.map(v => { const x = COSTS[v].total; return `<button class="c-row" data-v="${v}"${v === ver ? ' aria-current="true"' : ''}><b>${nameOf(v)}: <em></em></b><span class="c-track"><span class="c-bar"></span><span class="c-range" style="inset-inline-start:${pc(x[0])};width:${pc(x[2] - x[0])}"></span></span></button>`; }).join('')}
</div></div></div>
<div class="c-seg" role="group" aria-label="مستوى التقدير">${LEVEL.map((n, i) => `<button data-i="${i}">${n}</button>`).join('')}</div>
<div role="group" class="c-card c-list"><h2>أين يذهب المبلغ؟</h2><p class="c-soft c-lead"></p><div>
${d.groups.map((g, i) => `<details class="c-grp" data-g="${i}"${open.has(i) ? ' open' : ''}><summary><span>${g.name}</span><span data-g="${i}"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
${g.lines.length ? g.lines.map((l, j) => `<div class="c-line"><span>${l[0]}</span><span data-l="${i},${j}"></span><small>${why(d, l[1], all)}</small></div>`).join('') : `<div class="c-line"><span>مبلغ لما لا نتوقعه، مثل الصخر أو ارتفاع الأسعار</span><span></span><small class="c-res"></small></div>`}</details>`).join('')}
</div><p class="c-sum"><span>المجموع</span><span class="c-total"></span></p></div>
<div role="group" class="c-card"><h2>كيف يمكن التوفير؟</h2><p class="c-soft">المبالغ محسوبة من التقدير المرجّح لهذه النسخة، ومعها نصيبها من الاحتياطي.</p>
<ul class="c-cuts">${d.cuts.map(c => `<li><span>${c[0]}${c[1] === 'later' ? ' <span class="c-tag">يُدفع لاحقًا</span>' : ''}</span><span>${sar(c[2])}</span></li>`).join('')}</ul>
<div class="c-end"><p>إذا أخذتم بها كلها ينخفض المبلغ ${sar(save)} ريال ويصبح <strong>${sar(d.after)} ريال</strong>.${later ? ` من هذا الانخفاض ${sar(later)} ريال مؤجلة، وليست توفيرًا نهائيًا.` : ''}</p>
<p><strong>${left > 0 ? `لا يكفي ذلك للوصول إلى المليون، ويبقى فرق ${sar(left)} ريال.` : 'بذلك تصل التكلفة إلى المليون أو أقل.'}</strong>${left > 0 ? ` يحتاج سد الفرق إلى تصغير البيت: كل ١٠ م² أقل في الدور الأول تخفض نحو ${sar(d.per10)} ريال.` : ''}</p>${d.note ? `<p>${d.note}</p>` : ''}</div></div>
<div role="group" class="c-card c-notes"><h2>ملاحظات</h2>
<p>هذا تقدير مبكر وليس عرض سعر. تتضح التكلفة بعد فحص التربة وعروض المقاولين.</p>
<p>يشمل التقدير المكيفات والمطبخ والأثاث. لا يشمل ثمن الأرض ولا أرباح التمويل.</p>
<p>${d.lift ? 'صيانة المصعد غير محسوبة هنا: نحو ٢٬٥٠٠ ريال كل سنة بعد انتهاء الضمان. وسعر مصعد يتسع لكرسي متحرك يحتاج إلى عرض من المورّد.' : 'إذا رُكّب المصعد لاحقًا فسيُضاف سعره، ثم صيانة بنحو ٢٬٥٠٠ ريال كل سنة بعد انتهاء الضمان.'}</p>
<p>الأسعار من بحث في ديسمبر ٢٠٢٦، ومن مصروفات فعلية لفيلا بناها صاحبها بنفسه. بعض الأسعار تقديرية. أبرز المصادر:</p>
<div class="c-links">${SOURCES.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div></div></div>`;
  const $ = q => el.querySelector(q), $$ = q => el.querySelectorAll(q);
  const fill = () => {
    $('.c-seg').style.setProperty('--i', level); $$('.c-seg button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === level)));
    $('.c-lead').textContent = `التقدير ${LEVEL[level]} بالريال. اضغط على أي بند لترى تفاصيله.`;
    $$('.c-row').forEach(b => { const x = COSTS[b.dataset.v].total[level]; b.querySelector('em').textContent = sar(x); b.querySelector('.c-bar').style.width = pc(x); });
    $$('summary [data-g]').forEach(s => { s.textContent = sar(d.groups[s.dataset.g].sum[level]); });
    $$('[data-l]').forEach(s => { const [i, j] = s.dataset.l.split(','); s.textContent = sar(d.groups[i].lines[j][2 + level]); });
    $('.c-res').textContent = `${ar([5, 10, 15][level])}٪ من كل البنود عدا التكييف والمطبخ والأثاث.`; $('.c-total').textContent = sar(t[level]);
  };
  $$('.c-seg button').forEach(b => { b.onclick = () => { level = +b.dataset.i; fill(); }; });
  $$('.c-row').forEach(b => { b.onclick = () => { if (b.dataset.v !== ver) window.Cost.pick?.(b.dataset.v); }; });
  $$('.c-grp').forEach(g => { g.ontoggle = () => open[g.open ? 'add' : 'delete'](+g.dataset.g); });
  fill();
}
return { show };
})();
