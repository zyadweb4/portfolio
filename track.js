// One script renders all four track pages; the page says which with <body data-track="gis|qa|web|data">.
import { createWorld } from './world.js?v=8';
import { PROJECTS, TRACKS, TRACK_ORDER, sheetUrl, thumbUrl } from './data.js?v=8';
import { $, $$, clamp, isMobile, openModal, makeRing, updateRings, initCounters, initReveal, initTilt, initCursor, updateCursor, initNav, hideLoader } from './ui.js?v=8';

const key = document.body.dataset.track;
const T = TRACKS[key];
const idx = TRACK_ORDER.indexOf(key);
const prev = TRACKS[TRACK_ORDER[(idx + 3) % 4]], next = TRACKS[TRACK_ORDER[(idx + 1) % 4]];
const projects = PROJECTS.filter(p => p.track === key);
const num = s => { const m = String(s).match(/^(\D*)(\d+)(.*)$/); return m && !String(s).includes('.') ? `${m[1]}<span data-count="${m[2]}">0</span>${m[3]}` : s; };
const pinUrl = new URL(`index.html?focus=${key}`, location.href).href;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

$$('.dd-menu a').forEach(a => a.classList.toggle('act', a.getAttribute('href') === T.page));

let html = `
<section class="t-hero">
  <div>
    <div class="crumbs"><a href="index.html">الرئيسية</a> / <span>التخصصات</span> / <b>${T.label}</b></div>
    <nav class="t-switch">${TRACK_ORDER.map(k => `<a href="${TRACKS[k].page}" class="${k === key ? 'on' : ''}">${TRACKS[k].label}</a>`).join('')}</nav>
    <span class="t-period">${T.period}</span>
    <h1>${T.title}</h1>
    <p class="t-sub">${T.sub}</p>
    <div class="t-chips">${T.chips.map(c => `<span>${c}</span>`).join('')}</div>
    <div class="ctas">
      <a class="btn btn-o" href="${T.cv}" target="_blank" rel="noopener">${T.cvLabel} (PDF)</a>
      ${projects.length ? '<a class="btn" href="#work">شوف المشاريع</a>' : ''}
      <a class="btn" href="index.html?focus=${key}">البورتفوليو مثبّت على ${T.short}</a>
    </div>
    <div class="pinlink">لينك التقديم على وظائف ${T.short}: <code>${pinUrl}</code><button type="button" id="copyPin">انسخ</button></div>
    <div class="t-stats">${T.stats.map(s => `<div class="glass"><b>${num(s[0])}</b><small>${s[1]}</small></div>`).join('')}</div>
  </div>
  <div class="t-portrait"><div class="t-big">${T.short}</div><img src="assets/img/zyad-cut.png?v=2" alt="زياد محمد عبد الفتاح" id="portrait"></div>
</section>

<section class="sec">
  <div class="sec-head"><span class="tag-mono">OVERVIEW/</span><h2>نظرة <span class="grad">عامة</span></h2></div>
  <div class="t-grid">
    <div class="glass t-box"><p>${T.overview}</p><h3 style="margin-top:22px">ماذا أعمل</h3><ul class="t-list">${T.doList.map(d => `<li>${d}</li>`).join('')}</ul></div>
    <div class="glass t-box"><h3>الأدوات</h3>${T.toolGroups.map(g => `<h4>${g[0]}</h4><div class="t-tools">${g[1].map(t => `<span>${t}</span>`).join('')}</div>`).join('<div style="height:16px"></div>')}</div>
  </div>
  <div class="wins">${T.wins.map(w => `<div class="glass" data-tilt><b>${w[0]}</b><p>${w[1]}</p></div>`).join('')}</div>
</section>`;

if (T.workflow) html += `
<section class="sec">
  <div class="sec-head"><span class="tag-mono">WORKFLOW/</span><h2>${T.workflowTitle}</h2><p>كل خطوة بتلف لوحدها وتوريك اللي بيحصل فيها.</p></div>
  <div class="flow">${T.workflow.map((s, i) => `<div class="step" style="--i:${i}"><div class="f"><i>${String(i + 1).padStart(2, '0')}</i><h4>${s[0]}</h4></div><div class="b"><i>${String(i + 1).padStart(2, '0')}</i><p>${s[1]}</p></div></div>`).join('')}</div>
</section>`;

if (T.severity) {
  const max = Math.max(...T.severity.map(s => s[1]));
  html += `
<section class="sec">
  <div class="sec-head"><span class="tag-mono">FINDINGS/</span><h2>العيوب <span class="grad">حسب الخطورة</span></h2><p>توزيع 69 مشكلة موثّقة في 7 تقارير (يوليو إلى سبتمبر 2026)، وأمثلة من تقارير حقيقية.</p></div>
  <div class="t-grid">
    <div class="glass t-box sev">${T.severity.map(s => `<div class="sev-row"><span>${s[0]}</span><div class="sev-bar"><i style="--w:${(s[1] / max * 100).toFixed(0)}%"></i></div><b>${s[1]}</b></div>`).join('')}</div>
    <div class="glass t-box"><h3>كيف أكتب تقرير العيب</h3><ul class="t-list"><li>خطوات تكرار واضحة يقدر المطوّر يمشي عليها.</li><li>النتيجة المتوقعة مقابل الفعلية.</li><li>الخطورة والأولوية والوحدة.</li><li>لقطة شاشة موضَّحة لكل مشكلة.</li><li>متابعة على Jira حتى الإغلاق وإعادة الاختبار.</li></ul></div>
  </div>
  <div class="bugs" style="margin-top:22px">${T.bugs.map(b => `<div class="glass bug" data-tilt><div class="meta"><span>${b[0]}</span><span>${b[1]}</span><span class="s">${b[2]}</span></div><h4>${b[3]}</h4><dl><dt>المشكلة</dt><dd>${b[4]}</dd><dt>المتوقع</dt><dd>${b[5]}</dd></dl></div>`).join('')}</div>
</section>`;
}

if (T.capabilities) html += `
<section class="sec">
  <div class="sec-head"><span class="tag-mono">CAPABILITIES/</span><h2>بقدر <span class="grad">أعمل إيه</span></h2></div>
  <div class="caps">${T.capabilities.map(c => `<div class="glass" data-tilt><h4>${c[0]}</h4><p>${c[1]}</p></div>`).join('')}</div>
</section>`;

if (projects.length) html += `
<section class="sec" id="work">
  <div class="sec-head"><span class="tag-mono">WORK/</span><h2>${T.projectsTitle}</h2><p>الكروت بتلف لوحدها. وقّف عليها بالماوس عشان تثبت، واضغط على أي واحد يفتح كل لوحاته وهي بتقلب لوحدها.</p></div>
  <div id="tRing" class="t-ring"></div>
  <div class="track-grid" id="tGrid" style="margin-top:40px"></div>
</section>`;

html += `
<nav class="t-nav">
  <a class="glass" href="${prev.page}"><small>→ التخصص السابق</small><b>${prev.label}</b></a>
  <a class="btn btn-primary" href="index.html">الرئيسية</a>
  <a class="glass next" href="${next.page}"><small>التخصص التالي ←</small><b>${next.label}</b></a>
</nav>`;
$('#tMain').innerHTML = html;

const openP = p => openModal({ images: p.sheets ? p.sheets.map(s => sheetUrl(p, s)) : [thumbUrl(p)], t: p.t, tag: p.tag, d: p.d, tools: p.tools, link: p.link });
if (projects.length) {
  makeRing($('#tRing'), projects.map(p => ({
    html: `<img src="${thumbUrl(p)}" alt="${esc(p.t)}" draggable="false"><figcaption><span>${p.tag}${p.sheets && p.sheets.length > 1 ? ` · ${p.sheets.length} SHEETS` : ''}</span>${p.t}</figcaption>`,
    onClick: () => openP(p),
  })), { width: projects.length > 10 ? 270 : 320, gap: 1.06, speed: projects.length > 10 ? 6 : 8 });
  $('#tGrid').innerHTML = projects.map((p, i) => `<a href="#" class="glass track-card" data-i="${i}" style="min-height:0;padding:0;overflow:hidden">
    <img src="${thumbUrl(p)}" alt="" style="width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top">
    <div style="padding:16px 18px"><span class="tag-mono" style="font-size:10.5px">${p.tag}</span><h3 style="font-size:16px;margin:6px 0 4px">${p.t}</h3><span class="go">اعرض${p.sheets && p.sheets.length > 1 ? ` ${p.sheets.length} لوحات` : ''} ←</span></div></a>`).join('');
  $$('#tGrid a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openP(projects[+a.dataset.i]); }));
}
$('#copyPin').addEventListener('click', async e => {
  try { await navigator.clipboard.writeText(pinUrl); e.target.textContent = 'اتنسخ ✓'; }
  catch { getSelection().selectAllChildren(e.target.previousElementSibling); e.target.textContent = 'حدّده وانسخه'; }
});

// 3D background: the camera circles this track's site and sinks as you scroll
const world = createWorld({ canvas: $('#world'), labelsEl: $('#pinLabels'), mobile: isMobile });
const c = world.locPos[T.loc];
const wantPos = world.V(0, 0, 0), wantTgt = c.clone();
const hE = $('#hE'), hN = $('#hN'), hZ = $('#hZ');
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05); last = now;
  const t = now / 1000;
  const sp = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight), 0, 1);
  const a = t * .04 + sp * 2.2, r = 260 - sp * 70;
  wantPos.set(c.x + Math.cos(a) * r, 190 - sp * 60, c.z + Math.sin(a) * r);
  world.update(t, dt, { wantPos, wantTgt, hot: T.loc, showLabels: true });
  hE.textContent = Math.round(590700 + world.camTgt.x * 100).toLocaleString('en');
  hN.textContent = Math.round(2981800 - world.camTgt.z * 100).toLocaleString('en');
  hZ.textContent = Math.round(world.camPos.y * 10).toLocaleString('en');
  updateRings(dt); updateCursor();
  requestAnimationFrame(frame);
}
addEventListener('scroll', () => { $('#progBar').style.width = (scrollY / (document.documentElement.scrollHeight - innerHeight) * 100) + '%'; }, { passive: true });

initNav(); initCounters(); initTilt(); initCursor();
import('./guide.js?v=14').then(m => m.initGuide({ page: 'track', start: '.t-portrait img', sections: [['t-' + document.body.dataset.track, '.t-hero'], ['t-projects', '#work']] }));
initReveal('.sec-head, .t-grid, .wins, .flow, .bugs, .caps, .t-ring, #tGrid, .t-nav');
const img = $('#portrait');
hideLoader(img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; }));
requestAnimationFrame(frame);
