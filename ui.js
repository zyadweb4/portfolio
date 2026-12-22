// Shared interface pieces: helpers, gallery modal, self-spinning 3D ring, counters, nav, cursor.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const ease = t => t * t * (3 - 2 * t);
export const isMobile = matchMedia('(max-width: 860px)').matches;
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const mouse = { x: 0, y: 0, sx: 0, sy: 0, px: innerWidth / 2, py: innerHeight / 2 };
addEventListener('pointermove', e => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1;
  mouse.px = e.clientX; mouse.py = e.clientY;
}, { passive: true });

/* ---------------- gallery modal (all sheets of a project, auto-advancing) ---------------- */
let modal, gal = { imgs: [], i: 0, timer: 0 };
function ensureModal() {
  if (modal) return modal;
  modal = document.createElement('div');
  modal.className = 'modal'; modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = `
    <div class="modal-box">
      <button class="modal-x" aria-label="إغلاق">×</button>
      <div class="gal">
        <div class="gal-stage"><img class="gal-img" alt=""></div>
        <button class="gal-nav gal-prev" aria-label="السابق">›</button>
        <button class="gal-nav gal-next" aria-label="التالي">‹</button>
        <div class="gal-count"></div>
      </div>
      <div class="gal-thumbs"></div>
      <div class="modal-body">
        <span class="tag m-tag"></span>
        <h3 class="m-title"></h3>
        <p class="m-desc"></p>
        <code class="m-tools"></code>
        <a class="btn btn-primary m-link" target="_blank" rel="noopener">افتح المشروع</a>
      </div>
    </div>`;
  document.body.appendChild(modal);
  modal.querySelector('.modal-x').onclick = closeModal;
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  modal.querySelector('.gal-prev').onclick = () => showSheet(gal.i - 1, true);
  modal.querySelector('.gal-next').onclick = () => showSheet(gal.i + 1, true);
  addEventListener('keydown', e => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') showSheet(gal.i + 1, true);
    if (e.key === 'ArrowRight') showSheet(gal.i - 1, true);
  });
  return modal;
}
function showSheet(i, user) {
  const n = gal.imgs.length; if (!n) return;
  gal.i = (i + n) % n;
  const img = modal.querySelector('.gal-img');
  img.classList.remove('in'); void img.offsetWidth;
  img.src = gal.imgs[gal.i]; img.classList.add('in');
  modal.querySelector('.gal-count').textContent = n > 1 ? `${gal.i + 1} / ${n}` : '';
  $$('.gal-thumbs img', modal).forEach((t, k) => t.classList.toggle('on', k === gal.i));
  if (user) restartAuto();
}
function restartAuto() {
  clearInterval(gal.timer);
  if (gal.imgs.length > 1) gal.timer = setInterval(() => showSheet(gal.i + 1), 3800);
}
export function openModal(o) {
  ensureModal();
  gal.imgs = o.images && o.images.length ? o.images : (o.img ? [o.img] : []);
  modal.querySelector('.gal').style.display = gal.imgs.length ? '' : 'none';
  const th = modal.querySelector('.gal-thumbs');
  th.innerHTML = gal.imgs.length > 1 ? gal.imgs.map(s => `<img src="${s}" alt="">`).join('') : '';
  $$('img', th).forEach((t, k) => t.onclick = () => showSheet(k, true));
  modal.querySelector('.m-tag').textContent = o.tag || '';
  modal.querySelector('.m-title').textContent = o.t || '';
  modal.querySelector('.m-desc').textContent = o.d || '';
  modal.querySelector('.m-tools').textContent = o.tools || '';
  const a = modal.querySelector('.m-link');
  if (o.link) { a.href = o.link; a.style.display = ''; } else a.style.display = 'none';
  showSheet(0); restartAuto();
  modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
  document.documentElement.classList.add('locked');
}
export function closeModal() {
  if (!modal) return;
  clearInterval(gal.timer);
  modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
  document.documentElement.classList.remove('locked');
}

/* ---------------- self-spinning 3D ring ----------------
   Cards stand on a circle and the circle turns on its own. Hover pauses it,
   dragging turns it by hand, clicking a card opens it. */
const rings = [];
export function makeRing(host, items, { width = 320, gap = 1.12, speed = 9, tilt = -7 } = {}) {
  const n = items.length;
  const w = isMobile ? Math.min(width, innerWidth * .62) : width;
  const R = Math.max(w * 1.1, (n * w * gap) / (2 * Math.PI));
  host.classList.add('ring3d');
  host.innerHTML = `<div class="ring-spin"></div><div class="ring-floor"></div>`;
  const spin = $('.ring-spin', host);
  const els = items.map((it, i) => {
    const el = document.createElement('figure');
    el.className = 'ring-item';
    el.style.width = w + 'px';
    el.innerHTML = it.html;
    spin.appendChild(el);
    return el;
  });
  const r = { host, spin, els, n, R, w, angle: 0, vel: speed, base: speed, hover: false, drag: false, visible: true, tilt, items, moved: 0 };
  host.addEventListener('pointerenter', () => r.hover = true);
  host.addEventListener('pointerleave', () => { r.hover = false; r.drag = false; });
  let lx = 0;
  host.addEventListener('pointerdown', e => { r.drag = true; r.moved = 0; lx = e.clientX; });
  addEventListener('pointermove', e => { if (!r.drag) return; const dx = e.clientX - lx; lx = e.clientX; r.moved += Math.abs(dx); r.angle -= dx * .25; r.vel = -dx * 6; });
  addEventListener('pointerup', () => { r.drag = false; });
  els.forEach((el, i) => el.addEventListener('click', () => { if (r.moved < 8 && items[i].onClick) items[i].onClick(); }));
  new IntersectionObserver(e => r.visible = e[0].isIntersecting).observe(host);
  rings.push(r);
  return r;
}
export function updateRings(dt) {
  for (const r of rings) {
    if (!r.visible) continue;
    if (!r.drag) r.vel = lerp(r.vel, r.hover ? 0 : (reduced ? 0 : r.base), 1 - Math.pow(.05, dt));
    if (!r.drag) r.angle += r.vel * dt;
    const step = 360 / r.n;
    r.spin.style.transform = `translateZ(${-r.R}px) rotateX(${r.tilt}deg) rotateY(${r.angle}deg)`;
    r.els.forEach((el, i) => {
      const a = ((i * step + r.angle) % 360 + 540) % 360 - 180; // -180..180, 0 = facing us
      const c = Math.cos(a * Math.PI / 180);
      el.style.transform = `rotateY(${i * step}deg) translateZ(${r.R}px)`;
      el.style.opacity = clamp(.15 + c * .95, 0, 1);
      el.style.filter = c > .96 ? 'none' : `grayscale(${(1 - c) * .5}) brightness(${.9 + c * .1})`;
      el.classList.toggle('front', Math.abs(a) < step / 2);
      el.style.pointerEvents = c > 0 ? 'auto' : 'none';
    });
  }
}

/* ---------------- counters, reveal, tilt, magnet, cursor, nav ---------------- */
export function initCounters() {
  const io = new IntersectionObserver(ents => ents.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, st = performance.now();
    (function step(n) { const p = clamp((n - st) / 1400, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(st);
    io.unobserve(el);
  }), { threshold: .5 });
  $$('[data-count]').forEach(el => io.observe(el));
}
export function initReveal(sel) {
  const io = new IntersectionObserver(ents => ents.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$(sel).forEach(el => { el.classList.add('rv'); io.observe(el); });
}
export function initTilt() {
  $$('[data-tilt]').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateX(${-py * 6}deg) rotateY(${px * 8}deg) translateZ(4px)`;
      el.style.transition = 'transform .08s';
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; el.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)'; });
  });
  $$('[data-magnet]').forEach(el => {
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .2}px, ${(e.clientY - r.top - r.height / 2) * .25}px)`; });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });
}
let cursorEl, cx = 0, cy = 0;
export function initCursor() {
  cursorEl = document.createElement('div'); cursorEl.className = 'cursor'; document.body.appendChild(cursorEl);
  document.addEventListener('pointerover', e => cursorEl.classList.toggle('big', !!e.target.closest('a,button,.card,.ring-item,.cert')));
}
export function updateCursor() {
  if (!cursorEl) return;
  cx = lerp(cx, mouse.px, .22); cy = lerp(cy, mouse.py, .22);
  cursorEl.style.transform = `translate(${cx}px, ${cy}px)`;
}
export const THEMES = [
  { id: 'orange', name: 'برتقالي', c: '#ff7a2e' },
  { id: 'ocean', name: 'أزرق', c: '#1d6bf3' },
  { id: 'emerald', name: 'أخضر زمردي', c: '#0e9f6e' },
  { id: 'violet', name: 'بنفسجي', c: '#6d4aff' },
  { id: 'crimson', name: 'أحمر', c: '#e11d48' },
];
export const accent = () => getComputedStyle(document.documentElement).getPropertyValue('--o').trim() || '#ff7a2e';
export function applyTheme(id) {
  if (!THEMES.some(t => t.id === id)) id = 'orange';
  if (id === 'orange') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = id;
  try { localStorage.setItem('zyad-theme', id); } catch {}
  $$('.theme-menu button').forEach(b => b.classList.toggle('on', b.dataset.t === id));
  dispatchEvent(new CustomEvent('themechange', { detail: accent() }));
}
(() => { let t = null; try { t = new URLSearchParams(location.search).get('theme') || localStorage.getItem('zyad-theme'); } catch {} if (t && t !== 'orange') document.documentElement.dataset.theme = t; })();
function initThemePicker() {
  const links = $('.links'); if (!links || $('.theme-pick')) return;
  const w = document.createElement('div');
  w.className = 'theme-pick';
  w.innerHTML = `<button type="button" aria-label="غيّر الثيم" title="غيّر الثيم"><i></i></button>
    <div class="theme-menu"><small>لون الثيم</small>${THEMES.map(t => `<button type="button" data-t="${t.id}"><b style="background:${t.c}"></b>${t.name}</button>`).join('')}</div>`;
  $('.nav').insertBefore(w, $('#burger'));
  w.firstElementChild.onclick = e => { e.stopPropagation(); w.classList.toggle('open'); };
  $$('.theme-menu button', w).forEach(b => b.onclick = e => { e.stopPropagation(); applyTheme(b.dataset.t); });
  addEventListener('click', () => w.classList.remove('open'));
  applyTheme(document.documentElement.dataset.theme || 'orange');
}
export function initNav() {
  initThemePicker();
  const b = $('#burger'), l = $('.links');
  if (b) b.onclick = () => l.classList.toggle('open');
  $$('.links a').forEach(a => a.addEventListener('click', () => l.classList.remove('open')));
  const dd = $('.dd');
  if (dd) { $('.dd > button', dd).onclick = e => { e.stopPropagation(); dd.classList.toggle('open'); }; addEventListener('click', () => dd.classList.remove('open')); }
}
export function typewriter(el, list) {
  let i = 0, j = 0, del = false;
  (function tick() {
    const w = list[i];
    el.textContent = w.slice(0, j);
    if (!del && j === w.length) { del = true; return setTimeout(tick, 1700); }
    if (del && j === 0) { del = false; i = (i + 1) % list.length; }
    j += del ? -1 : 1;
    setTimeout(tick, del ? 35 : 70);
  })();
}
export function hideLoader(waitFor) {
  const bar = $('#loader .ld-bar i'), pct = $('#ldPct');
  let p = 0, done = false;
  const iv = setInterval(() => { if (done) return; p = Math.min(p + 6, 92); if (bar) bar.style.width = p + '%'; if (pct) pct.textContent = p; }, 70);
  const finish = () => {
    if (done) return; done = true; clearInterval(iv);
    if (bar) bar.style.width = '100%'; if (pct) pct.textContent = 100;
    setTimeout(() => { $('#loader')?.classList.add('done'); document.body.classList.add('ready'); }, 350);
  };
  Promise.race([waitFor, new Promise(r => setTimeout(r, 6000))]).then(finish, finish);
}
