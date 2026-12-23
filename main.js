import { createWorld } from './world.js?v=8';
import { LOCS, PROJECTS, CERTS, SKILLS, TRACKS, TRACK_ORDER, CV, sheetUrl, thumbUrl } from './data.js?v=8';
import { $, $$, lerp, clamp, ease, isMobile, reduced, mouse, openModal, makeRing, updateRings, initCounters, initReveal, initTilt, initCursor, updateCursor, initNav, typewriter, hideLoader } from './ui.js?v=8';

/* ================================================================
   FOCUS — a pinned link per job type: index.html?focus=gis | qa | web | data
   ================================================================ */
const focus = TRACKS[new URLSearchParams(location.search).get('focus')] ? new URLSearchParams(location.search).get('focus') : null;
if (focus) {
  const T = TRACKS[focus];
  document.body.dataset.focus = focus;
  $('#pinBadge').hidden = false;
  $('#pinRole').textContent = T.role;
  const cvBtn = $('#cvPrimary');
  cvBtn.href = T.cv; cvBtn.textContent = T.cvLabel;
  $('#trackBtn').href = T.page; $('#trackBtn').textContent = 'صفحة ' + T.label;
  // GIS keeps GeoPilot near the top; other jobs see their own projects first
  if (focus !== 'gis') $('#projects').after($('#geopilot'));
  document.title = `زياد محمد عبد الفتاح | ${T.role}`;
}

/* ================================================================
   WORLD + CAMERA PATH (one keyframe per section id)
   ================================================================ */
const world = createWorld({ canvas: $('#world'), labelsEl: $('#pinLabels'), mobile: isMobile });
const { locPos, V } = world;
const KFMAP = {
  home: { pos: V(40, 230, 470), tgt: V(0, 0, 40) },
  geopilot: { pos: V(-150, 95, -140), tgt: locPos.kafr.clone() },
  projects: { pos: V(150, 85, 330), tgt: locPos.makadi.clone() },
  about: { pos: V(-60, 130, -40), tgt: locPos.oct6.clone() },
  tracks: { pos: V(-260, 150, -60), tgt: V(-160, 0, -200) },
  experience: { pos: V(60, 160, 60), tgt: V(-128, 0, -115) },
  skills: { pos: V(360, 150, 60), tgt: V(160, 10, 250) },
  certificates: { pos: V(290, 110, 150), tgt: locPos.hurghada.clone() },
  contact: { pos: V(0, 560, 60), tgt: V(0, 0, 0) },
};
const sections = $$('[data-cam]');
const KF = sections.map(s => KFMAP[s.id] || KFMAP.home);
const wantPos = V(0, 0, 0), wantTgt = V(0, 0, 0);
let camIndexF = 0, hotLoc = null;
function computeCamIndex() {
  const mid = scrollY + innerHeight * .5;
  let idx = 0;
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i], top = s.offsetTop, h = s.offsetHeight;
    if (mid >= top) idx = i + clamp((mid - top) / h, 0, 1) - .5;
  }
  const maxS = document.documentElement.scrollHeight - innerHeight;
  const tail = clamp((scrollY - (maxS - innerHeight)) / innerHeight, 0, 1);
  idx = lerp(idx, sections.length - 1, ease(tail));
  return clamp(idx, 0, sections.length - 1);
}
const hE = $('#hE'), hN = $('#hN'), hZ = $('#hZ');
function updateWorld(t, dt) {
  camIndexF = computeCamIndex();
  const i0 = Math.floor(camIndexF), i1 = Math.min(i0 + 1, KF.length - 1);
  const f = ease(clamp(camIndexF - i0, 0, 1));
  wantPos.lerpVectors(KF[i0].pos, KF[i1].pos, f);
  wantTgt.lerpVectors(KF[i0].tgt, KF[i1].tgt, f);
  wantPos.x += Math.sin(t * .07) * 18;
  world.update(t, dt, { wantPos, wantTgt, hot: hotLoc, showLabels: camIndexF > .45 });
  hE.textContent = Math.round(590700 + world.camTgt.x * 100).toLocaleString('en');
  hN.textContent = Math.round(2981800 - world.camTgt.z * 100).toLocaleString('en');
  hZ.textContent = Math.round(world.camPos.y * 10).toLocaleString('en');
}

/* ================================================================
   HERO — full name on one wide line, the photo standing in the middle
   ================================================================ */
const pWrap = $('#pWrap'), heroName = $('#heroName'), heroCopy = $('.hero-copy'), heroStats = $('.hero-stats');
function fitName() {
  heroName.style.fontSize = '100px';
  const w = heroName.scrollWidth;
  heroName.style.fontSize = (100 * innerWidth * (isMobile ? .94 : .92) / w) + 'px';
}
document.fonts.ready.then(fitName); addEventListener('resize', fitName); fitName();
const orbitEl = $('#orbit');
const CHIPS = focus === 'qa' ? ['Jira', 'Playwright', 'Xcode', 'Android', 'Regression', 'RTL / i18n', 'API', 'Claude Code']
  : focus === 'web' ? ['WordPress', 'WooCommerce', 'Elementor', 'Flutter', 'HTML', 'CSS', 'SEO', 'SSL']
  : focus === 'data' ? ['Excel', 'SQL', 'Power BI', 'Word', 'SEO', 'WordPress', 'AR / EN', 'Reports']
  : ['ArcPy', 'ArcGIS Pro', 'QGIS', 'Python', 'Civil 3D', 'Playwright', 'Flutter', 'AutoCAD'];
const chips = CHIPS.map(t => { const el = document.createElement('span'); el.className = 'chip'; el.textContent = t; orbitEl.appendChild(el); return el; });

function updateHero(t) {
  const hp = clamp(scrollY / innerHeight, 0, 1.2);
  if (hp > 1.15) return;
  const m = reduced ? 0 : 1;
  const bob = Math.sin(t * .9) * 7 * m, turn = Math.sin(t * .45) * 4 * m;
  pWrap.style.transform = `translateX(-50%) translateY(${bob + hp * 120}px) rotateY(${turn}deg) scale(${1 - hp * .1})`;
  pWrap.style.opacity = 1 - clamp((hp - .5) / .5, 0, 1);
  heroName.style.transform = `translate(-50%, -50%) translateY(${-hp * 120}px)`;
  heroName.style.opacity = 1 - hp * 1.1;
  heroCopy.style.opacity = heroStats.style.opacity = 1 - hp * 1.4;
  const rx = Math.min(innerWidth * .3, 380), ry = 46, n = chips.length;
  chips.forEach((el, i) => {
    const a = t * .2 + i / n * Math.PI * 2;
    const z = Math.cos(a);
    el.style.transform = `translate(-50%,-50%) translate3d(${Math.sin(a) * rx}px, ${z * ry + Math.sin(a * 2 + i) * 22 - hp * 200}px, 0) scale(${.74 + .26 * (z + 1) / 2})`;
    el.style.opacity = (.25 + .75 * (z + 1) / 2) * (1 - hp);
    el.className = 'chip ' + (z > 0 ? 'front' : 'back');
  });
}
typewriter($('#typeRole'), focus ? [TRACKS[focus].role] : ['GIS Developer', 'Python · ArcPy', 'QA Engineer', 'Web Developer', 'Product Manager']);

/* ================================================================
   ARCPY TERMINAL
   ================================================================ */
const SCRIPTS = [
  { title: 'hydrology.py — Makadi.aprx', code:
`# GeoPilot · Hydrology & floods package
from arcpy.sa import *
filled = Fill("DEM_30m")
fdir = FlowDirection(filled)
facc = FlowAccumulation(fdir)
streams = Con(facc > 5000, 1)
StreamToFeature(StreamOrder(streams, fdir),
                fdir, "streams")`,
    log: ['Fill sinks', 'Flow direction (D8)', 'Flow accumulation', 'Stream threshold > 5000', 'Stream order (Strahler)', 'Symbolize + legend'] },
  { title: 'survey_toolkit/geometry.py', code:
`def polygon_area(poly):
    """Shoelace method, as used for land parcels."""
    pts = _closed(poly)
    s = 0.0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += x1 * y2 - x2 * y1
    return abs(s) / 2   # m² → feddan / 4200.83`,
    log: ['Read 1,284 total-station points', 'UTM 36N → WGS 84 (pyproj)', 'Parcel area: 3.41 feddan', 'Export GeoJSON + KML', 'pytest: 7 passed'] },
  { title: 'utility_qa.py — ArcGIS Pro', code:
`import arcpy
nets = ["Water", "Sewer", "Power", "Gas", "Telecom"]
for net in nets:
    fc = f"Makadi.gdb/{net}_Lines"
    arcpy.management.CheckGeometry(fc, f"qa_{net}")
    dangles = count_dangles(fc, tolerance=0.5)
    print(net, "dangles:", dangles)`,
    log: ['Water   dangles: 0', 'Sewer   dangles: 2 → flagged', 'Power   dangles: 0', 'Gas     dangles: 0', 'Telecom dangles: 1 → flagged', 'QA report written'] },
];
function hl(src) {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return src.replace(/(#[^\n]*)|("""[\s\S]*?(?:"""|$)|"[^"\n]*"?|f"[^"\n]*"?)|\b(from|import|def|for|in|return|print)\b|\b(\d+(?:\.\d+)?)\b|(\w+)(?=\()|([\s\S])/g,
    (m, c, s, k, n, f, o) => c ? `<span class="c">${esc(c)}</span>` : s ? `<span class="s">${esc(s)}</span>` : k ? `<span class="k">${k}</span>` : n ? `<span class="n">${n}</span>` : f ? `<span class="f">${f}</span>` : esc(o));
}
(function terminal() {
  const codeEl = $('#termCode'), logEl = $('#termLog'), titleEl = $('#termTitle');
  let started = false;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function run() {
    for (let si = 0; ; si = (si + 1) % SCRIPTS.length) {
      const s = SCRIPTS[si];
      titleEl.textContent = s.title; logEl.innerHTML = ''; codeEl.innerHTML = '';
      for (let i = 1; i <= s.code.length; i++) {
        codeEl.innerHTML = hl(s.code.slice(0, i)) + '<span class="caret"></span>';
        await sleep(s.code[i - 1] === '\n' ? 90 : 14);
      }
      codeEl.innerHTML = hl(s.code);
      logEl.innerHTML = '<div>&gt;&gt;&gt; running…</div>';
      for (const l of s.log) { await sleep(380); logEl.insertAdjacentHTML('beforeend', `<div class="ok">✓ ${l}</div>`); }
      await sleep(2600);
    }
  }
  new IntersectionObserver(e => { if (e[0].isIntersecting && !started) { started = true; run(); } }, { threshold: .3 }).observe(codeEl);
})();


/* ================================================================
   GEOPILOT — screenshots on a ring that turns by itself
   ================================================================ */
const GP = [['geopilot-project-data', 'المشروع والبيانات'], ['geopilot-flood-risk', 'حزمة مخاطر السيول'], ['geopilot-subdivision', 'التقسيم الذكي للأراضي'], ['geopilot-survey-import', 'استيراد أجهزة المساحة'], ['geopilot-water-network', 'تصميم شبكات المياه'], ['geopilot-copilot', 'المساعد الذكي (Copilot)']];
const gpImgs = GP.map(g => `assets/img/${g[0]}.webp`);
makeRing($('#gpRing'), GP.map((g, i) => ({
  html: `<img src="assets/img/${g[0]}.webp" alt="GeoPilot: ${g[1]}" draggable="false"><figcaption>${g[1]}</figcaption>`,
  onClick: () => openModal({ images: [...gpImgs.slice(i), ...gpImgs.slice(0, i)], t: 'GeoPilot · ' + g[1], tag: 'ARCGIS PRO ADD-IN', d: 'لقطات حقيقية من لوحة GeoPilot داخل ArcGIS Pro.' }),
})), { width: 430, gap: 1.05, speed: 10 });

/* ================================================================
   PROJECTS — cards fall into place one after another as you scroll
   ================================================================ */
const projSec = $('#projects'), track = $('#track'), carCount = $('#carCount'), projBar = $('#projBar'), projCat = $('#projCat');
const rank = p => focus ? (p.track === focus ? 0 : 1) : 0;
const list = PROJECTS.filter(p => p.home).map((p, i) => [p, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(x => x[0]);
let cPos = 0;
projSec.style.setProperty('--n', list.length);
const openProject = p => openModal({ images: p.sheets ? p.sheets.map(s => sheetUrl(p, s)) : [thumbUrl(p)], t: p.t, tag: p.tag, d: p.d, tools: p.tools, link: p.link });
const cards = list.map((p, i) => {
  const el = document.createElement('article');
  el.className = 'card';
  const imgs = p.sheets ? p.sheets.map(s => sheetUrl(p, s)) : [thumbUrl(p)];
  const n = imgs.length;
  el.innerHTML = `
    <div class="visual">
      <div class="sheet-stack">${imgs.slice(0, 4).map((u, k) => `<img src="${k ? u : thumbUrl(p)}" data-full="${u}" alt="" loading="lazy" class="sh" style="--k:${k}">`).join('')}</div>
      ${n > 1 ? `<span class="sheets"><b>${n}</b> لوحات</span>` : ''}
      <span class="cat">${p.c}</span>
    </div>
    <div class="body">
      <span class="num">${String(i + 1).padStart(2, '0')}</span>
      <div class="pills"><span class="tag">${p.tag}</span>${p.b ? `<span class="badge">${p.b}</span>` : ''}</div>
      <h3>${p.t}</h3>
      <p>${p.d}</p>
      <div class="tools">${p.tools.split(' · ').map(t => `<span>${t}</span>`).join('')}</div>
      <div class="foot">${p.loc ? `<span class="where">● ${LOCS[p.loc].name}</span>` : '<span></span>'}<span class="open">${n > 1 ? `افتح ${n} لوحات` : 'افتح المشروع'} ←</span></div>
    </div>
    <i class="bar"></i>`;
  el.addEventListener('click', () => openProject(p));
  track.appendChild(el);
  return el;
});
// the card in front shuffles its own sheets, so every board is seen without clicking
let liveIdx = -1;
setInterval(() => {
  const el = cards[liveIdx]; if (!el) return;
  const sh = $$('.sh', el); if (sh.length < 2) return;
  sh.forEach(img => { const k = (+img.style.getPropertyValue('--k') + sh.length - 1) % sh.length; img.style.setProperty('--k', k); });
}, 2600);
const CAT = { gis: 'GIS', qa: 'QA', web: 'WEB' };
function updateProjects(dt) {
  const top = projSec.offsetTop, span = projSec.offsetHeight - innerHeight;
  const prog = clamp((scrollY - top) / span, 0, 1);
  const want = prog * (list.length - 1);
  cPos = lerp(cPos, want, 1 - Math.pow(.0005, dt));
  if (Math.abs(cPos - want) < .001) cPos = want;
  const vh = innerHeight;
  cards.forEach((el, i) => {
    const d = i - cPos;
    if (d > 5 || d < -1.2) { el.style.visibility = 'hidden'; return; }
    el.style.visibility = 'visible';
    let y, z, rx, s, o, b;
    if (d >= 0) { y = -d * 26; z = -d * 140; rx = 0; s = 1 - d * .045; o = d > 3 ? 4 - d : 1; b = 1 - Math.min(d, 3) * .05; }
    else { y = d * vh * .9; z = -d * 80; rx = d * 18; s = 1 - d * .04; o = 1 + d * 1.6; b = 1; }
    el.style.transform = `translate3d(-50%, ${y}px, ${z}px) rotateX(${rx}deg) scale(${s})`;
    el.style.opacity = clamp(o, 0, 1);
    el.style.filter = b < 1 ? `brightness(${b})` : 'none';
    el.style.zIndex = d >= 0 ? 500 - Math.round(d * 10) : 600;
  });
  const active = clamp(Math.round(cPos), 0, list.length - 1);
  if (active !== liveIdx) { cards[liveIdx]?.classList.remove('live'); liveIdx = active; cards[active].classList.add('live'); }
  const p = list[active];
  carCount.textContent = `${String(active + 1).padStart(2, '0')} / ${list.length}`;
  projBar.style.width = (prog * 100) + '%';
  projCat.textContent = CAT[p.track];
  const inProjects = sections[Math.round(camIndexF)] === projSec;
  hotLoc = inProjects && p.loc ? p.loc : (inProjects ? null : nearestLoc());
  if (p.loc) { const lp = locPos[p.loc]; KFMAP.projects.tgt.copy(lp); KFMAP.projects.pos.set(lp.x - 70, lp.y + 95, lp.z + 110); }
}
function nearestLoc() {
  let best = null, bd = 140;
  for (const k in locPos) { const d = Math.hypot(locPos[k].x - world.camTgt.x, locPos[k].z - world.camTgt.z); if (d < bd) { bd = d; best = k; } }
  return best;
}

/* ================================================================
   TRACKS — one card per specialization, each opens its own page
   ================================================================ */
const order = focus ? [focus, ...TRACK_ORDER.filter(k => k !== focus)] : TRACK_ORDER;
$('#trackCards').innerHTML = order.map(k => {
  const T = TRACKS[k];
  return `<a class="track-card glass${k === focus ? ' pinned' : ''}" data-tilt href="${T.page}">
    ${k === focus ? '<span class="pin-tag">مثبّت</span>' : ''}
    <i>${String(TRACK_ORDER.indexOf(k) + 1).padStart(2, '0')}</i><h3>${T.label}</h3><p>${T.sub}</p>
    <div class="tc-stats">${T.stats.slice(0, 3).map(s => `<span><b>${s[0]}</b>${s[1]}</span>`).join('')}</div>
    <span class="go">افتح صفحة التخصص ←</span></a>`;
}).join('');

/* ================================================================
   CERTIFICATES — a second self-turning ring
   ================================================================ */
const certGrid = $('#certGrid');
certGrid.innerHTML = CERTS.map((c, i) => {
  const [issuer, ...rest] = c.s.split(' · ');
  return `<article class="cert-card${i === 0 ? ' hero-cert' : ''}" data-tilt style="--d:${i}">
    <div class="cc-frame">${c.img ? `<img src="assets/img/${c.img}.webp" alt="${c.t}" loading="lazy">` : '<div class="claude-cert">Claude 101</div>'}<i class="glare"></i></div>
    <div class="cc-body">
      <div class="cc-top"><span class="issuer">${issuer}</span>${c.n ? '<span class="new">NEW</span>' : ''}<span class="cc-num">${String(i + 1).padStart(2, '0')}</span></div>
      <h3>${c.t}</h3>
      <small>${rest.join(' · ')}</small>
    </div>
  </article>`;
}).join('');
$$('.cert-card', certGrid).forEach((el, i) => el.addEventListener('click', () => {
  const c = CERTS[i]; if (c.img) openModal({ images: [`assets/img/${c.img}.webp`], t: c.t, tag: 'CERTIFICATE', d: c.s });
}));
// a light sweep runs across the certificates one after another, on its own
let shine = 0;
setInterval(() => {
  const cs = $$('.cert-card', certGrid);
  cs.forEach(c => c.classList.remove('shine'));
  void certGrid.offsetWidth;
  cs[shine % cs.length].classList.add('shine'); shine++;
}, 1400);

/* ================================================================
   SKILL SPHERE
   ================================================================ */
const sphereEl = $('#sphere');
const sItems = SKILLS.map((s, i) => {
  const el = document.createElement('span'); el.textContent = s; sphereEl.appendChild(el);
  const y = 1 - (i / (SKILLS.length - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * Math.PI * (3 - Math.sqrt(5));
  return { el, x: Math.cos(th) * r, y, z: Math.sin(th) * r, c: ['var(--o)', 'var(--oD)', '#2b2520'][i % 3] };
});
let sax = .0025, say = .004, sDrag = false, slx = 0, sly = 0;
sphereEl.addEventListener('pointerdown', e => { sDrag = true; slx = e.clientX; sly = e.clientY; sphereEl.setPointerCapture(e.pointerId); });
sphereEl.addEventListener('pointermove', e => { if (!sDrag) return; say = (e.clientX - slx) * .0009; sax = -(e.clientY - sly) * .0009; slx = e.clientX; sly = e.clientY; });
sphereEl.addEventListener('pointerup', () => sDrag = false);
let sphereVisible = false;
new IntersectionObserver(e => sphereVisible = e[0].isIntersecting).observe(sphereEl);
function updateSphere() {
  if (!sphereVisible) return;
  if (!sDrag) { sax = lerp(sax, .0012, .02); say = lerp(say, .0035, .02); }
  const R = Math.min(sphereEl.clientWidth, sphereEl.clientHeight) * .42;
  const cx = Math.cos(sax), sx = Math.sin(sax), cy = Math.cos(say), sy = Math.sin(say);
  for (const it of sItems) {
    let { x, y, z } = it;
    let y1 = y * cx - z * sx, z1 = y * sx + z * cx;
    let x2 = x * cy + z1 * sy, z2 = -x * sy + z1 * cy;
    it.x = x2; it.y = y1; it.z = z2;
    const s = 1.6 / (2.4 - z2);
    it.el.style.transform = `translate(-50%,-50%) translate3d(${x2 * R}px, ${y1 * R}px, 0) scale(${s})`;
    it.el.style.opacity = .2 + .8 * (z2 + 1) / 2;
    it.el.style.zIndex = Math.round((z2 + 1) * 50);
    it.el.style.color = it.c;
    it.el.style.fontSize = '17px';
  }
}



/* ================================================================
   LOOP, HUD, LOADER
   ================================================================ */
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05); last = now;
  const t = now / 1000;
  mouse.sx = lerp(mouse.sx, mouse.x, .06); mouse.sy = lerp(mouse.sy, mouse.y, .06);
  updateWorld(t, dt);
  updateHero(t);
  updateProjects(dt);
  updateRings(dt);
  updateSphere();
  updateCursor();
  requestAnimationFrame(frame);
}
const progBar = $('#progBar'), hudSec = $('#hudSection');
let lastHudI = -1;
addEventListener('scroll', () => { progBar.style.width = (scrollY / (document.documentElement.scrollHeight - innerHeight) * 100) + '%'; }, { passive: true });
setInterval(() => {
  const i = Math.round(camIndexF);
  if (i === lastHudI) return; lastHudI = i;
  hudSec.textContent = `${String(i).padStart(2, '0')} / ${sections[i].id.toUpperCase()}`;
  $$('.links a').forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + sections[i].id));
}, 150);

initNav(); initCounters(); initTilt(); initCursor();
import('./guide.js?v=15').then(m => m.initGuide({ page: 'home', start: '#pWrap', sections: ['home','geopilot','projects','about','tracks','experience','skills','certificates','contact'].map(id => [id, '#' + id]) }));
initReveal('.sec-head, .gp-grid, .gp-stats, .about-grid, .track-card, .tl-item, .skills-wrap, .contact-card, .ring3d, .cert-card');
const img = $('#portrait');
hideLoader(img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; }));
requestAnimationFrame(frame);
