/* ============================================================
   VIO SCHOOL — bilingual (FR / EN)
   French is the authored text in the HTML (and stays directly
   editable); English lives in each element's data-en attribute.
   ============================================================ */
(function () {
  function applyLang(lang) {
    document.querySelectorAll('[data-en]').forEach(function (el) {
      if (el.__fr === undefined) el.__fr = el.innerHTML;        // cache authored French
      el.innerHTML = (lang === 'en') ? el.getAttribute('data-en') : el.__fr;
    });
    // placeholders
    document.querySelectorAll('[data-en-ph]').forEach(function (el) {
      el.setAttribute('placeholder', lang === 'en'
        ? el.getAttribute('data-en-ph')
        : (el.getAttribute('data-fr-ph') || ''));
    });
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    try { localStorage.setItem('vio_lang', lang); } catch (e) {}
    // sync any language toggles on screen
    document.querySelectorAll('.lang-toggle button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.lang === lang);
    });
    window.VIO_LANG = lang;
  }

  function initLang() {
    var saved = 'fr';
    try { saved = localStorage.getItem('vio_lang') || 'fr'; } catch (e) {}
    applyLang(saved);
    document.querySelectorAll('.lang-toggle').forEach(function (t) {
      t.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-lang]');
        if (btn) applyLang(btn.dataset.lang);
      });
    });
  }

  window.VioI18n = { applyLang: applyLang, initLang: initLang };
})();
