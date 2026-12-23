// Arabic / English. The site is written in Arabic; in English mode every Arabic text on the page
// (static and drawn later by the scripts) is swapped for its English version from i18n-dict.js.
// Pick the language with ?lang=en / ?lang=ar or the EN / ع button in the header (remembered).
(function () {
  const q = new URLSearchParams(location.search).get('lang');
  let lang = q === 'en' || q === 'ar' ? q : localStorage.getItem('zyad-lang') || 'ar';
  if (q) localStorage.setItem('zyad-lang', lang);
  const root = document.documentElement;
  root.lang = lang; root.dir = lang === 'en' ? 'ltr' : 'rtl';
  root.classList.add('lang-' + lang);
  window.LANG = lang;

  const AR = /[\u0600-\u06FF]/;
  const norm = s => s.replace(/[\u200e\u200f]/g, '').replace(/\s+/g, ' ').trim();
  const D = () => window.I18N_DICT || {};
  const pats = () => (window.I18N_PATTERNS || []).map(([a, e]) => {
    const [pre, post] = a.split('{x}');
    const esc = s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
    return [new RegExp('^' + esc(pre) + (post === undefined ? '' : '(.+?)' + esc(post)) + '$'), e];
  });
  let P = null;
  // Arabic text -> English, or the text unchanged when there is no translation
  function T(s) {
    if (lang !== 'en' || !s || !AR.test(s)) return s;
    const k = norm(s), d = D();
    if (d[k] !== undefined) return d[k];
    P = P || pats();
    for (const [re, e] of P) { const m = k.match(re); if (m) return e.replace('{x}', m[1] !== undefined ? T(m[1]) : ''); }
    return s;
  }
  window.T = T;
  // translate every string inside an object/array in place (used for the data in data.js)
  window.T_DEEP = function deep(o) {
    if (lang !== 'en' || !o || typeof o !== 'object') return o;
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (typeof v === 'string') o[k] = T(v);
      else if (v && typeof v === 'object') deep(v);
    }
    return o;
  };
  if (lang !== 'en') return;

  const SKIP = 'script,style,textarea,.g-log,.g-text,[data-no-i18n]';
  const ATTRS = ['alt', 'placeholder', 'aria-label', 'title'];
  function textNode(n) {
    const v = n.nodeValue;
    if (!v || !AR.test(v)) return;
    const p = n.parentElement; if (p && p.closest(SKIP)) return;
    const t = T(v);
    if (t !== v) {
      const lead = v.match(/^\s*/)[0], tail = v.match(/\s*$/)[0];
      n.nodeValue = lead + t + tail;
    }
  }
  function element(el) {
    if (el.closest && el.closest(SKIP)) return;
    for (const a of ATTRS) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v && AR.test(v)) { const t = T(v); if (t !== v) el.setAttribute(a, t); }   // only on a real change, or the observer loops
    }
  }
  function walk(node) {
    if (node.nodeType === 3) return textNode(node);
    if (node.nodeType !== 1) return;
    element(node);
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n; while ((n = w.nextNode())) n.nodeType === 3 ? textNode(n) : element(n);
  }
  function all() {
    walk(document.documentElement);
    const m = document.querySelector('meta[name="description"]'); if (m && AR.test(m.content) && T(m.content) !== m.content) m.content = T(m.content);
  }
  new MutationObserver(list => {
    for (const r of list) {
      if (r.type === 'characterData') textNode(r.target);
      else if (r.type === 'attributes') element(r.target);
      else r.addedNodes.forEach(walk);
    }
  }).observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
})();

// the EN / ع switch, next to the theme button
addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('header.nav'); if (!nav) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'lang-btn'; b.setAttribute('data-no-i18n', '');
  const en = window.LANG === 'en';
  // globe icon + the other language: switches the text AND the guide's voice
  b.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18"/></svg><span>' + (en ? 'ع' : 'EN') + '</span>';
  b.title = en ? 'اعرض الموقع واسمع المرشد بالعربي' : 'View the site and hear the guide in English';
  b.setAttribute('aria-label', b.title);
  b.onclick = () => {
    const next = en ? 'ar' : 'en';
    localStorage.setItem('zyad-lang', next);
    const u = new URL(location.href); u.searchParams.delete('lang');
    location.href = u.pathname + u.search + u.hash;
  };
  const burger = nav.querySelector('.burger');
  nav.insertBefore(b, burger || null);
});
