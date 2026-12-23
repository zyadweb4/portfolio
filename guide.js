// The talking guide: the hero portrait flies into a corner as you scroll, changes side per section,
// shows the section word on its shoulder, and speaks a line for every section. Click it to chat.
import { VOICES } from './voices.js?v=11';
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
  const LINES = await fetch('guide-lines.json?v=11').then(r => r.json()).catch(() => ({}));
  // English site: the English lines (ids "en-...") take the place of the Arabic ones; they have no
  // recording yet, so they are spoken by the same Gemini voice (api/tts) or typed silently
  const EN = window.LANG === 'en', tr = s => (window.T ? window.T(s) : s);
  if (EN) for (const k of Object.keys(LINES)) if (LINES['en-' + k]) LINES[k] = LINES['en-' + k];
  const vid = id => (EN ? 'en-' : '') + id;                 // file / line id of a section in this language
  const recorded = id => VOICES.has(vid(id));                // a recorded voice file exists (Arabic, or English en-*.mp3)
  const portrait = $('#portrait')?.getAttribute('src') || 'assets/img/zyad-cut.png?v=3';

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

  // Browsers never let a site start sound by itself on a first visit (and a scroll doesn't count as a tap),
  // so when the voice is blocked the visitor gets one big "enter with sound" screen: one tap, and the
  // guide talks for the rest of the visit. On sites the browser already trusts, the voice just starts.
  const gate = document.createElement('div');
  gate.className = 'g-gate'; gate.setAttribute('role', 'dialog'); gate.setAttribute('aria-label', 'ادخل بالصوت');
  gate.innerHTML = `<div class="g-gate-card">
      <img src="${portrait}" alt="" draggable="false">
      <b>أهلًا، أنا زياد</b>
      <small>هفرّجك على شغلي بصوتي وإنت نازل في الصفحة</small>
      <button type="button" class="g-gate-go"><span class="g-gate-ic">🔊</span>ادخل واسمعني</button>
      <button type="button" class="g-gate-quiet">كمّل من غير صوت</button>
    </div>`;
  document.body.appendChild(gate);
  const openGate = () => { gate.classList.add('on'); document.documentElement.classList.add('g-hold'); };
  const closeGate = () => { gate.classList.remove('on'); document.documentElement.classList.remove('g-hold'); setTimeout(() => gate.remove(), 450); };

  const face = $('.g-face', g), word = $('.g-word', g), text = $('.g-text', g), bubble = $('.g-bubble', g);
  const muteBtn = $('.g-mute', g);
  let muted = localStorage.getItem('zyad-guide-mute') === '1';
  const paintMute = () => { muteBtn.textContent = muted ? '🔇' : '🔊'; g.classList.toggle('muted', muted); };
  paintMute();

  /* ---------------- voice and text, kept in step ----------------
     Only one voice ever speaks: the recorded voice-over (assets/voice/*.mp3) and, for chat replies and lines
     without a recording, the same voice from Gemini (api/say, api/tts). Never the browser's built-in voice:
     if the real voice can't play, the text is typed silently instead. */
  let unlocked = false, audio = null, actx = null, analyser = null, talking = 0;
  const said = new Set();       // lines heard (to the end or nearly): not repeated when you scroll back
  // the line on screen: how it is revealed ('type' | 'wait' | 'audio') and how far it got
  const line = { id: null, say: '', mode: 'idle', n: 0, t0: 0, done: true, chat: false };
  let hideT = 0, autoTried = false, waitT = 0;
  const hideBubble = () => {
    if (bubble.matches(':hover') || !line.done) { hideT = setTimeout(hideBubble, 2500); return; }
    bubble.classList.remove('on');
  };
  // how much of the current line has been heard, 0..1
  const heard = () => line.done ? 1 : line.mode === 'audio' && audio?.duration > 0 ? audio.currentTime / audio.duration : 0;
  const stop = () => {
    clearTimeout(waitT);
    if (line.id && !line.chat && heard() > 0.6) said.add(line.id);
    try { audio?.pause(); } catch {}
  };
  const finish = voiced => {
    clearTimeout(waitT);
    if (voiced && line.id && !line.chat) said.add(line.id);   // a line only typed (no voice) can still be spoken later
    line.done = true; line.mode = 'idle'; line.n = line.say.length;
    clearTimeout(hideT); hideT = setTimeout(hideBubble, Math.max(4500, line.say.length * 40));
  };
  const typeOnly = () => { clearTimeout(waitT); line.mode = 'type'; line.t0 = performance.now() - text.textContent.length * 34; };

  function ensureAudio() {
    audio = audio || new Audio();
    audio.crossOrigin = 'anonymous'; audio.preload = 'auto';
    if (!actx && window.AudioContext && navigator.userActivation?.hasBeenActive !== false) {
      actx = new AudioContext(); analyser = actx.createAnalyser(); analyser.fftSize = 256;
      actx.createMediaElementSource(audio).connect(analyser); analyser.connect(actx.destination);
    }
    actx?.resume();
  }
  const ready = new Map();   // id -> blob: URL of a voice file already downloaded
  async function preload(order) {
    for (const id of order) {
      if (!recorded(id) || ready.has(id)) continue;
      try { const b = await fetch('assets/voice/' + vid(id) + '.mp3').then(r => r.ok ? r.blob() : Promise.reject()); ready.set(id, URL.createObjectURL(b)); } catch {}
    }
  }
  const voiceSrc = id => ready.get(id) || (recorded(id) ? 'assets/voice/' + vid(id) + '.mp3' : 'api/tts?id=' + encodeURIComponent(vid(id)));
  // play src as the line `key`; resolves once it is playing, rejects if blocked or broken
  function playVoice(key, src, slowMs) {
    ensureAudio();
    audio.onplaying = () => { if (line.id === key) { clearTimeout(waitT); line.mode = 'audio'; } };
    audio.onended = () => { if (line.id === key) finish(true); };
    audio.onerror = () => { if (line.id === key && !line.done) typeOnly(); };
    audio.src = src;
    // still loading after slowMs: show the words meanwhile, the voice is dropped for this line
    clearTimeout(waitT);
    waitT = setTimeout(() => { if (line.id === key && line.mode === 'wait') { try { audio.pause(); } catch {} typeOnly(); } }, slowMs);
    return audio.play();
  }
  let seq = 0;
  async function say(id) {
    const L = LINES[id]; if (!L) return;
    stop();
    Object.assign(line, { id, say: L.say, mode: 'wait', n: 0, done: false, chat: false });
    text.textContent = ''; bubble.classList.add('on'); clearTimeout(hideT);
    if (muted) return typeOnly();
    // first line: try to speak straight away (browsers allow it for sites the visitor already trusts)
    if (!unlocked) { if (autoTried) return typeOnly(); autoTried = true; }
    try { await playVoice(id, voiceSrc(id), recorded(id) ? 12000 : 20000); if (!unlocked) { unlocked = true; g.classList.add('unlocked'); gate.remove(); } }
    catch (e) {
      if (line.id !== id || line.mode === 'audio' || e?.name === 'AbortError') return;   // AbortError: a newer line took over
      if (!unlocked) { typeOnly(); openGate(); return; }   // blocked: one tap to enter with sound
      typeOnly();
    }
  }
  // a chat reply, in the same voice; the bubble shows it in step with the voice
  async function sayReply(reply, sig) {
    stop();
    const key = 'chat' + (++seq);
    Object.assign(line, { id: key, say: reply, mode: 'wait', n: 0, done: false, chat: true });
    text.textContent = ''; bubble.classList.add('on'); clearTimeout(hideT);
    if (muted || !sig) return typeOnly();
    try { await playVoice(key, 'api/say?t=' + encodeURIComponent(reply) + '&s=' + encodeURIComponent(sig), 20000); }
    catch (e) { if (line.id === key && line.mode !== 'audio' && e?.name !== 'AbortError') typeOnly(); }
  }
  // reveal exactly as much text as has been spoken
  function updateText() {
    let n = line.n;
    if (line.done) n = line.say.length;
    else if (line.mode === 'type') n = reduced ? line.say.length : (performance.now() - line.t0) / 34;
    else if (line.mode === 'audio' && audio?.duration > 0) n = line.say.length * Math.min(1, audio.currentTime / Math.max(0.3, audio.duration - 0.35));
    else if (line.mode === 'wait') n = 0;
    n = Math.min(line.say.length, Math.floor(n));
    if (line.mode === 'type' && n >= line.say.length && !line.done) finish();
    if (n !== text.textContent.length) text.textContent = line.say.slice(0, n);
  }

  const unlock = () => {
    if (unlocked) return; unlocked = true; g.classList.add('unlocked'); closeGate();
    ensureAudio();
    const now = sectionNow();
    if (now && LINES[now] && !muted) { lastShown = now; current = now; show(now); }   // speak the section you are on now
  };
  $('.g-gate-quiet', gate).addEventListener('pointerdown', e => {
    e.stopPropagation(); muted = true; localStorage.setItem('zyad-guide-mute', '1'); paintMute(); unlocked = true; closeGate(); stop(); finish();
  });
  ['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, unlock, { once: true, passive: true }));

  muteBtn.onclick = e => { e.stopPropagation(); muted = !muted; localStorage.setItem('zyad-guide-mute', muted ? '1' : '0'); paintMute(); if (muted) { stop(); finish(); } else { unlocked = true; const now = sectionNow(); if (now) { lastShown = current = now; said.delete(now); show(now); } } };

  /* ---------------- lines per section ---------------- */
  face.addEventListener('mouseenter', () => { if (text.textContent) { bubble.classList.add('on'); clearTimeout(hideT); hideT = setTimeout(hideBubble, 4000); } });
  function show(id, wordOverride) {
    const L = LINES[id]; if (!L) return;
    word.textContent = wordOverride || L.word;
    g.classList.toggle('side-l', L.side === 'l'); g.classList.toggle('side-r', L.side !== 'l');
    if (said.has(id)) { if (!line.chat) { stop(); finish(); } return; }   // heard already: just go quiet
    say(id);
  }

  let current = null, settle = 0, lastShown = null;
  const readyAt = performance.now() + 1500;
  const secEls = (sections || []).map(([id, el]) => [id, typeof el === 'string' ? $(el) : el]).filter(([, el]) => el);
  // download every recorded line in the order you'll meet them, so none has to load when you get there
  setTimeout(() => preload(secEls.map(([id]) => id)), 1200);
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

    // section lines: wait until the loader is gone and the visitor rests on a section for a moment,
    // then talk about THAT section straight away, cutting off whatever was being said about the last one.
    // While the chat is open (or a chat reply is being spoken) scrolling doesn't interrupt.
    const want = (hero || docked) && performance.now() > readyAt ? sectionNow() : null;
    if (want !== current) { current = want; settle = performance.now(); }
    else if (current && current !== lastShown && performance.now() - settle > 500 && chat.hidden && !(line.chat && !line.done)) { lastShown = current; show(current); }
    updateText();
    if (current === 'projects') {
      const live = document.querySelector('.card.live .cat'); if (live) word.textContent = live.textContent.trim();
    }

    // mouth: real loudness from the voice (or a gentle fake if the analyser isn't available)
    let lvl = 0;
    if (analyser && audio && !audio.paused) { const a = new Uint8Array(analyser.frequencyBinCount); analyser.getByteFrequencyData(a); lvl = a.slice(2, 40).reduce((s, v) => s + v, 0) / (38 * 255); }
    else if (audio && !audio.paused && line.mode === 'audio') lvl = 0.25 + 0.25 * Math.abs(Math.sin(performance.now() / 90));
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
  const open = () => { chat.hidden = false; requestAnimationFrame(() => chat.classList.add('open')); if (!log.children.length) add('bot', tr('أهلًا! أنا زياد. اسألني عن شغلي في GIS أو الـ QA أو GeoPilot، أو إزاي تكلمني.')); setTimeout(() => input.focus(), 250); };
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
    let reply, sayText, sig;
    try {
      const r = await fetch('api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-10) }) });
      if (r.ok) ({ reply, say: sayText, sig } = await r.json());
    } catch {}
    if (!reply) { reply = tr(localReply(q)); sig = null; }
    wait.className = 'g-msg bot'; wait.textContent = reply; log.scrollTop = log.scrollHeight;
    history.push({ role: 'model', text: reply });
    // the answer is spoken in the same voice as the voice-over (api/say); if that voice isn't available, no sound at all
    if (!muted) { unlocked = true; g.classList.add('unlocked'); gate.remove(); sayReply(sig ? sayText || reply : reply, sig); }
  };
}
