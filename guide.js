// The talking guide: the hero portrait flies into a corner as you scroll, changes side per section,
// shows the section word on its shoulder, and speaks a line for every section. Click it to chat.
import { VOICES } from './voices.js?v=10';
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const mobile = () => innerWidth <= 860;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const FALLBACK = [
  [/gis|arc|خرائط|مساح|جغراف/i, 'شغلي في GIS: ArcGIS Pro وArcPy وQGIS وCivil 3D، وبابني GeoPilot. صفحة gis.html فيها كل المشاريع بلوحاتها.'],
  [/qa|test|اختبار|جودة|bug|باج/i, 'في اختبار الجودة وثّقت 174 مشكلة في 13 تقرير في Findo Group، وعندي اختبارات Playwright. شوف qa.html.'],
  [/web|wordpress|موقع|مواقع|flutter/i, 'عملت متاجر ووردبريس ومواقع شركات وتطبيقات Flutter. التفاصيل في web.html.'],
  [/cv|سيرة|resume/i, 'السيرة الذاتية موجودة في كل صفحة تخصص: GIS وQA وإدخال البيانات، بزرار تحميل.'],
  [/contact|تواصل|رقم|واتس|email|ايميل|إيميل/i, 'كلّمني على واتساب 01025370757 أو الإيميل z7887008@gmail.com.'],
  [/geofusion|product|منتج/i, 'من نوفمبر 2026 أنا مدير منتج للدبلومات في GeoFusion.'],
];
const localReply = q => (FALLBACK.find(([r]) => r.test(q)) || [0, 'أنا زياد: GIS Developer وQA Engineer ومدير منتج في GeoFusion. اسألني عن مشاريعي أو كلّمني على واتساب 01025370757.'])[1];

export async function initGuide({ start, sections, page = 'home' } = {}) {
  const LINES = await fetch('guide-lines.json?v=10').then(r => r.json()).catch(() => ({}));
  const portrait = $('#portrait')?.getAttribute('src') || 'assets/img/zyad-cut.png?v=2';

  const g = document.createElement('div');
  g.className = 'guide side-r';
  g.innerHTML = `
    <div class="g-word" aria-hidden="true"></div>
    <div class="g-bubble" role="status" aria-live="polite">
      <p class="g-text"></p>
      <div class="g-row">
        <button type="button" class="g-btn g-ask">اسألني</button>
        <button type="button" class="g-btn g-mute" aria-label="الصوت"></button>
        <span class="g-hint">🔊 المس الصفحة عشان تسمعني</span>
      </div>
    </div>
    <button type="button" class="g-face" aria-label="كلّم زياد">
      <span class="g-ring"></span><span class="g-ring g-ring2"></span>
      <img src="${portrait}" alt="" draggable="false">
      <span class="g-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
    </button>`;
  document.body.appendChild(g);

  const chat = document.createElement('div');
  chat.className = 'g-chat'; chat.hidden = true;
  chat.innerHTML = `
    <header><img src="${portrait}" alt=""><div><b>زياد محمد</b><small>مساعد بالذكاء الاصطناعي بيرد بالنيابة عني</small></div><button type="button" class="g-x" aria-label="إغلاق">×</button></header>
    <div class="g-log"></div>
    <div class="g-chips"><button>بتشتغل في إيه دلوقتي؟</button><button>إيه هو GeoPilot؟</button><button>خبرتك في الـ QA</button><button>أكلمك إزاي؟</button></div>
    <form><input maxlength="500" placeholder="اسأل زياد أي حاجة…" aria-label="سؤالك"><button type="submit">إرسال</button></form>`;
  document.body.appendChild(chat);

  const gate = document.createElement('button');
  gate.type = 'button'; gate.className = 'g-gate';
  gate.innerHTML = '<span class="g-gate-ic">🔊</span><span><b>اسمع زياد بيعرّفك بنفسه</b><small>دوسة واحدة في أي حتة وهيبدأ يتكلم</small></span>';
  document.body.appendChild(gate);
  addEventListener('scroll', () => { if (scrollY > innerHeight * 1.4) gate.classList.remove('on'); }, { passive: true });

  const face = $('.g-face', g), word = $('.g-word', g), text = $('.g-text', g), bubble = $('.g-bubble', g);
  const muteBtn = $('.g-mute', g);
  let muted = localStorage.getItem('zyad-guide-mute') === '1';
  const paintMute = () => { muteBtn.textContent = muted ? '🔇' : '🔊'; g.classList.toggle('muted', muted); };
  paintMute();

  /* ---------------- voice and text, kept in step ---------------- */
  let unlocked = false, audio = null, actx = null, analyser = null, talking = 0, fakeTalk = false;
  const said = new Set();
  const voices = () => window.speechSynthesis?.getVoices?.() || [];
  const arVoice = () => { const v = voices(); return v.find(x => /ar[-_]EG/i.test(x.lang)) || v.find(x => /^ar/i.test(x.lang)); };
  // the line on screen: how it is revealed ('type' | 'wait' | 'audio' | 'browser') and how far it got
  const line = { id: null, say: '', mode: 'idle', n: 0, t0: 0, bound: false, done: true };
  let typing = 0, hideT = 0, autoTried = false;
  const hideBubble = () => {
    if (bubble.matches(':hover') || !line.done) { hideT = setTimeout(hideBubble, 2500); return; }
    bubble.classList.remove('on');
  };
  const stop = () => { try { audio?.pause(); } catch {} try { speechSynthesis.cancel(); } catch {} fakeTalk = false; };
  const finish = () => {
    line.done = true; line.mode = 'idle'; line.n = line.say.length; fakeTalk = false;
    clearTimeout(hideT); hideT = setTimeout(hideBubble, Math.max(4500, line.say.length * 40));
  };
  const typeOnly = () => { line.mode = 'type'; line.t0 = performance.now(); };

  function speakBrowser() {
    const v = arVoice(); if (!v || !window.speechSynthesis) return false;
    const id = line.id, u = new SpeechSynthesisUtterance(line.say);
    u.voice = v; u.lang = v.lang; u.rate = 1;
    u.onstart = () => { if (line.id === id) { fakeTalk = true; line.mode = 'browser'; line.t0 = performance.now(); } };
    u.onboundary = e => { if (line.id === id) { line.bound = true; line.n = Math.max(line.n, e.charIndex + (e.charLength || 1)); } };
    // a refused voice ends at once without ever starting: treat that like an error
    u.onend = () => { if (line.id !== id) return; if (fakeTalk) finish(); else u.onerror(); };
    // voice refused or broke off: keep typing from where it stopped
    u.onerror = () => { if (line.id === id && !line.done) { fakeTalk = false; line.mode = 'type'; line.t0 = performance.now() - text.textContent.length * 34; } };
    speechSynthesis.cancel(); speechSynthesis.speak(u);
    return true;
  }
  async function speakAudio(id) {
    audio = audio || new Audio();
    audio.crossOrigin = 'anonymous'; audio.preload = 'auto';
    if (!actx && window.AudioContext && navigator.userActivation?.hasBeenActive !== false) {
      actx = new AudioContext(); analyser = actx.createAnalyser(); analyser.fftSize = 256;
      actx.createMediaElementSource(audio).connect(analyser); analyser.connect(actx.destination);
    }
    actx?.resume();
    audio.onplaying = () => { if (line.id === id) line.mode = 'audio'; };
    audio.onended = () => { if (line.id === id) finish(); };
    audio.src = VOICES.has(id) ? 'assets/voice/' + id + '.mp3' : 'api/tts?id=' + encodeURIComponent(id);
    // a voice that has not started within 7 s is dropped for the browser voice
    await Promise.race([audio.play(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 7000))]);
  }
  async function say(id) {
    const L = LINES[id]; if (!L) return;
    stop(); ++typing;
    Object.assign(line, { id, say: L.say, mode: 'wait', n: 0, bound: false, done: false });
    text.textContent = ''; bubble.classList.add('on'); clearTimeout(hideT);
    if (muted) return typeOnly();
    // first line: try to speak straight away (browsers allow it for sites the visitor already trusts)
    if (!unlocked) { if (autoTried) return typeOnly(); autoTried = true; }
    try { await speakAudio(id); if (!unlocked) { unlocked = true; g.classList.add('unlocked'); gate.remove(); } }
    catch {
      if (line.id !== id || line.mode === 'audio') return;
      try { audio.pause(); } catch {}
      if (!unlocked) { typeOnly(); gate.classList.add('on'); return; }   // blocked: invite one tap
      if (!speakBrowser()) typeOnly();
    }
  }
  // reveal exactly as much text as has been spoken
  function updateText() {
    let n = line.n;
    if (line.done) n = line.say.length;
    else if (line.mode === 'type') n = reduced ? line.say.length : (performance.now() - line.t0) / 34;
    else if (line.mode === 'audio' && audio?.duration > 0) n = line.say.length * Math.min(1, audio.currentTime / Math.max(0.3, audio.duration - 0.35));
    else if (line.mode === 'browser' && !line.bound) n = (performance.now() - line.t0) / 1000 * 11; // voice without word timings
    else if (line.mode === 'wait') n = 0;
    n = Math.min(line.say.length, Math.floor(n));
    if (line.mode === 'type' && n >= line.say.length && !line.done) finish();
    if (n !== text.textContent.length) text.textContent = line.say.slice(0, n);
  }

  const unlock = () => {
    if (unlocked) return; unlocked = true; g.classList.add('unlocked'); gate.classList.remove('on'); setTimeout(() => gate.remove(), 400);
    if (line.id && !muted) say(line.id);           // replay what is on screen, now with the voice
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, unlock, { once: true, passive: true }));

  muteBtn.onclick = e => { e.stopPropagation(); muted = !muted; localStorage.setItem('zyad-guide-mute', muted ? '1' : '0'); paintMute(); if (muted) { stop(); finish(); } };

  /* ---------------- lines per section ---------------- */
  face.addEventListener('mouseenter', () => { if (text.textContent) { bubble.classList.add('on'); clearTimeout(hideT); hideT = setTimeout(hideBubble, 4000); } });
  function show(id, wordOverride) {
    const L = LINES[id]; if (!L) return;
    word.textContent = wordOverride || L.word;
    g.classList.toggle('side-l', L.side === 'l'); g.classList.toggle('side-r', L.side !== 'l');
    if (said.has(id)) return;
    said.add(id);
    say(id);
  }

  let current = null, settle = 0, lastShown = null;
  const readyAt = performance.now() + 1500;
  const secEls = (sections || []).map(([id, el]) => [id, typeof el === 'string' ? $(el) : el]).filter(([, el]) => el);
  function sectionNow() {
    const mid = innerHeight * 0.45; let best = secEls[0]?.[0];
    for (const [id, el] of secEls) { const r = el.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid * 0.4) best = id; }
    return best;
  }

  /* ---------------- flight ---------------- */
  const startEl = start ? $(start) : null;
  let startRect = null;
  const measure = () => {
    if (!startEl || mobile() && page !== 'home') { startRect = null; return; }
    const r = startEl.getBoundingClientRect();
    startRect = r.width ? { x: r.left, y: r.top + scrollY, w: r.width, h: r.height } : null;
  };
  measure(); addEventListener('resize', measure);
  addEventListener('load', measure);

  const cur = { x: 0, y: 0, w: 0, h: 0, init: false };
  function dock() {
    const s = mobile() ? 108 : 176, m = mobile() ? 10 : 22;
    const left = g.classList.contains('side-l');
    return { x: left ? m : innerWidth - s - m, y: innerHeight - s - m, w: s, h: s };
  }
  function frame() {
    const p = startRect ? smooth(clamp(scrollY / (innerHeight * 0.8), 0, 1)) : clamp(scrollY / (innerHeight * 0.35), 0, 1);
    const D = dock();
    let T = D;
    if (startRect) {
      const S = { x: startRect.x, y: startRect.y - scrollY, w: startRect.w, h: startRect.h };
      T = { x: lerp(S.x, D.x, p), y: lerp(S.y, D.y, p), w: lerp(S.w, D.w, p), h: lerp(S.h, D.h, p) };
    }
    const k = cur.init && p >= 1 ? 0.12 : 1; // glide between sides once docked
    for (const key of ['x', 'y', 'w', 'h']) cur[key] = cur.init ? lerp(cur[key], T[key], k) : T[key];
    cur.init = true;
    g.style.setProperty('--gx', cur.x.toFixed(1) + 'px'); g.style.setProperty('--gy', cur.y.toFixed(1) + 'px');
    g.style.setProperty('--gs', cur.w.toFixed(1) + 'px');
    const hero = !!startRect && p < 0.02, docked = !startRect || p >= 0.995;
    g.classList.add('on');
    g.classList.toggle('g-hero', hero);
    g.classList.toggle('docked', docked);
    document.body.classList.toggle('guide-flying', !!startRect && !hero);

    // section lines: wait until the loader is gone and the visitor rests on a section
    const want = (hero || docked) && performance.now() > readyAt ? sectionNow() : null;
    if (want !== current) { current = want; settle = performance.now(); }
    else if (current && current !== lastShown && performance.now() - settle > 650 && (line.done || said.has(current))) { lastShown = current; show(current); }
    updateText();
    if (current === 'projects') {
      const live = document.querySelector('.card.live .cat'); if (live) word.textContent = live.textContent.trim();
    }

    // mouth: real loudness from the audio, or a gentle fake while the browser voice speaks
    let lvl = 0;
    if (analyser && audio && !audio.paused) { const a = new Uint8Array(analyser.frequencyBinCount); analyser.getByteFrequencyData(a); lvl = a.slice(2, 40).reduce((s, v) => s + v, 0) / (38 * 255); }
    else if (fakeTalk || (audio && !audio.paused && line.mode === 'audio')) lvl = 0.25 + 0.25 * Math.abs(Math.sin(performance.now() / 90));
    talking = lerp(talking, lvl, 0.35);
    g.style.setProperty('--talk', talking.toFixed(3)); document.documentElement.style.setProperty('--talk', talking.toFixed(3));
    g.classList.toggle('talking', talking > 0.04);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);


  /* ---------------- chat ---------------- */
  const log = $('.g-log', chat), form = $('form', chat), input = $('input', chat);
  const history = [];
  const add = (who, s) => { const d = document.createElement('div'); d.className = 'g-msg ' + who; d.textContent = s; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  const open = () => { chat.hidden = false; requestAnimationFrame(() => chat.classList.add('open')); if (!log.children.length) add('bot', 'أهلًا! أنا زياد. اسألني عن شغلي في GIS أو الـ QA أو GeoPilot، أو إزاي تكلمني.'); setTimeout(() => input.focus(), 250); };
  const close = () => { chat.classList.remove('open'); setTimeout(() => (chat.hidden = true), 250); };
  face.onclick = open; $('.g-ask', g).onclick = e => { e.stopPropagation(); open(); };
  $('.g-x', chat).onclick = close;
  addEventListener('keydown', e => { if (e.key === 'Escape' && !chat.hidden) close(); });
  $('.g-chips', chat).onclick = e => { if (e.target.tagName === 'BUTTON') { input.value = e.target.textContent; form.requestSubmit(); } };

  form.onsubmit = async e => {
    e.preventDefault();
    const q = input.value.trim(); if (!q) return;
    input.value = ''; add('me', q); history.push({ role: 'user', text: q });
    const wait = add('bot typing', '…');
    let reply;
    try {
      const r = await fetch('api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-10) }) });
      reply = r.ok ? (await r.json()).reply : null;
    } catch {}
    reply = reply || localReply(q);
    wait.className = 'g-msg bot'; wait.textContent = reply; log.scrollTop = log.scrollHeight;
    history.push({ role: 'model', text: reply });
    if (!muted && unlocked && line.done) { const v = arVoice(); if (v && /[\u0600-\u06FF]/.test(reply)) { const u = new SpeechSynthesisUtterance(reply); u.voice = v; u.lang = v.lang; u.onstart = () => (fakeTalk = true); u.onend = u.onerror = () => (fakeTalk = false); speechSynthesis.cancel(); speechSynthesis.speak(u); } }
  };
}
