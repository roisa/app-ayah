/* Mo Factory – LocalizationManager.
   Text lives in js/data/text.js as MF.TEXT.<lang>. English is the fallback for a missing key.
   To add a language: add MF.TEXT.xx, add names to products/levels, and list it in LANGS.
   The chosen language is shared with the other Mo games ("moLang"). */
(function () {
  const MF = window.MF;
  MF.TEXT = MF.TEXT || {};
  const LANGS = ['en', 'id'];
  let lang = 'en';
  try { const s = localStorage.getItem('moLang'); if (LANGS.includes(s)) lang = s; else if ((navigator.language || '').toLowerCase().startsWith('id')) lang = 'id'; } catch (e) {}

  const i18n = {
    LANGS,
    get lang() { return lang; },
    t(key, vars) {
      let s = (MF.TEXT[lang] || {})[key]; if (s == null) s = (MF.TEXT.en || {})[key]; if (s == null) return key;
      return typeof s === 'string' && vars ? s.replace(/\{(\w+)\}/g, (_, x) => (vars[x] == null ? '' : vars[x])) : s;
    },
    set(l) {
      if (!LANGS.includes(l)) return; lang = l;
      try { localStorage.setItem('moLang', l); } catch (e) {}
      this.apply(); MF.emit('lang', l);
    },
    /* Fill every element that has data-t="key". */
    apply(root) {
      document.documentElement.lang = lang;
      MF.$$('[data-t]', root).forEach((el) => { el.textContent = this.t(el.dataset.t); });
    },
  };
  MF.i18n = i18n;
})();
