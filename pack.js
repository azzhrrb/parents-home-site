// The contractor's package and the stages. Sheets and documents: files.js (written by ./home build), stages and quantities: work.js (written by tools/boq.py).
window.Pack = (() => {
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace('.', '٫');
const WARN = '<p class="warn">للمراجعة والتسعير فقط. لا يبدأ التنفيذ قبل اعتماد مكتب هندسي مرخّص، وفحص التربة، ورخصة البناء.</p>';
const ALL = FILES.sets.flatMap(s => s.sheets); let at = 0;
const once = f => el => { if (!el.firstChild) f(el); };

const build = once(el => {
  el.innerHTML = `<h1>ملف المقاول</h1>${WARN}
<div class="docs">${FILES.docs.map(d => `<a href="files/${d.file}" ${d.file.endsWith('.pdf') ? 'target="_blank" rel="noopener"' : 'download'}><span>${d.name}<small>${d.note}</small></span><span>${d.kind}</span></a>`).join('')}</div>
${FILES.sets.map(s => `<h2>${s.name}</h2><div class="sheets">${s.sheets.map(x => `<button data-n="${ALL.indexOf(x)}"><img loading="lazy" src="files/img/${x.jpg}" alt=""><b>${x.no}</b> ${x.title}</button>`).join('')}</div>`).join('')}
<h2>أهم الكميات</h2><div class="qty">${WORK.main.map(q => `<p><span>${q[0]}</span><b>${ar(q[1])} ${q[2]}</b></p>`).join('')}</div>`;
  el.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) zoom(+b.dataset.n); });
});

// one sheet, full screen: tap to enlarge, drag to move, arrows for the next
function zoom(n) {
  let d = document.getElementById('zoom');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'zoom';
    d.innerHTML = '<header><button data-go="-1" aria-label="السابق">›</button><button data-go="1" aria-label="التالي">‹</button><p></p><button data-x aria-label="إغلاق">×</button></header><div class="pan"><img alt=""></div>'; document.body.append(d);
    d.onclick = e => {
      const b = e.target.closest('button');
      if (b?.dataset.go) set(at + +b.dataset.go); else if (b) d.close();
      else if (e.target.tagName === 'IMG') { const r = e.target.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, p = d.querySelector('.pan'); d.classList.toggle('big'); p.scrollTo(x * p.scrollWidth - p.clientWidth / 2 - (getComputedStyle(p).direction === 'rtl' ? p.scrollWidth - p.clientWidth : 0), y * p.scrollHeight - p.clientHeight / 2); }
    };
    d.onkeydown = e => { if (e.key === 'ArrowLeft') set(at + 1); if (e.key === 'ArrowRight') set(at - 1); };
  }
  const set = i => { at = (i + ALL.length) % ALL.length; const s = ALL[at]; d.classList.remove('big'); d.querySelector('p').textContent = `${s.no} ${s.title}`; d.querySelector('img').src = 'files/img/' + s.jpg; d.querySelector('.pan').scrollTo(0, 0); };
  set(n); d.showModal();
}

// stages: ticks stay in this browser only
const KEY = 'home-steps', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const steps = once(el => {
  const on = read(), list = (t, a, f) => a?.length ? `<h3>${t}</h3><ul>${a.map(f || (x => `<li>${x}</li>`)).join('')}</ul>` : '';
  el.innerHTML = `<h1>مراحل التنفيذ</h1>${WARN}
<h2>قبل أن نبدأ</h2><div class="step"><div style="padding-inline-start:0"><ul>${WORK.before.map((x, i) => `<li><label><input type="checkbox" data-k="b${i}">${x}</label></li>`).join('')}</ul></div></div>
<h2>خطوة بخطوة</h2>${WORK.stages.map((s, i) => `<details class="step" data-i="${i}"><summary><i>${ar(i + 1)}</i><b>${s.name}</b><small></small></summary><div><p class="soft">${s.time ? 'المدة التقريبية: ' + s.time : ''}${s.pay ? '، الدفعة: ' + s.pay : ''}</p>
${list('يجهز قبلها', s.ready)}${list('العمل', s.do)}${s.stop ? `<p class="warn"><b>نقطة توقف:</b> ممنوع ${s.stop} قبل توقيع المهندس</p>` : ''}${list('يفحص المهندس ويوقّع', s.check, (x, j) => `<li><label><input type="checkbox" data-k="${i}-${j}">${x}</label></li>`)}${list('صور تُحفظ', s.photos)}${list('أخطاء شائعة', s.mistakes)}</div></details>`).join('')}`;
  const count = () => el.querySelectorAll('.step[data-i]').forEach(d => { const c = [...d.querySelectorAll('input')], n = c.filter(x => x.checked).length; d.classList.toggle('done', c.length > 0 && n === c.length); d.querySelector('summary small').textContent = c.length ? `${ar(n)} من ${ar(c.length)}` : ''; });
  el.querySelectorAll('input').forEach(c => { c.checked = !!on[c.dataset.k]; c.onchange = () => { const s = read(); s[c.dataset.k] = c.checked; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} count(); }; }); count();
});
return { build, steps };
})();
