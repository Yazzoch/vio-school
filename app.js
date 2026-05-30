/* ============================================================
   VIO SCHOOL — interaction engine
   ============================================================ */
(function () {
  var FX = window.VioFX;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { return window.VIO_LANG || 'fr'; }

  /* ---------- variation toggles (Hero / Dashboard A·B) ---------- */
  function initVarToggles() {
    $$('.var-toggle').forEach(function (tg) {
      var group = tg.dataset.vargroup;
      tg.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-var]');
        if (!btn) return;
        var v = btn.dataset.var;
        $$('button[data-var]', tg).forEach(function (b) { b.classList.toggle('on', b === btn); });
        var slide = tg.closest('.slide');
        $$('[data-var]', slide).forEach(function (el) {
          if (el.classList.contains('var-hero') || el.classList.contains('var-dash')) {
            el.classList.toggle('hidden', el.dataset.var !== v);
          }
        });
        animateSlide(slide);
      });
    });
  }

  /* ---------- 3D tilt / parallax ---------- */
  function initTilt() {
    // cards lift + tilt toward pointer (avatars stay flat & minimal)
    $$('[data-tilt]').forEach(function (card) {
      card.addEventListener('mouseenter', function () { card.classList.add('lift'); });
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        card.style.setProperty('--ry', (dx * 10) + 'deg');
        card.style.setProperty('--rx', (-dy * 10) + 'deg');
      });
      card.addEventListener('mouseleave', function () {
        card.classList.remove('lift');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---------- progress bars animate when a slide opens ---------- */
  function animateSlide(slide) {
    $$('.progress > span[data-w]', slide).forEach(function (sp) {
      sp.style.width = '0';
      requestAnimationFrame(function () {
        setTimeout(function () { sp.style.width = sp.dataset.w + '%'; }, 60);
      });
    });
  }

  /* ---------- SECTION 4 — chat ---------- */
  var chatReplies = [
    { ru: 'Молодец! Твой русский становится лучше.', fr: 'Bravo ! Ton russe s\u2019améliore.', en: 'Well done! Your Russian is getting better.' },
    { ru: 'Интересно! А что было потом?', fr: 'Intéressant ! Et après, qu\u2019est-ce qui s\u2019est passé ?', en: 'Interesting! And what happened next?' },
    { ru: 'Хорошо. Попробуй сказать это в прошедшем времени.', fr: 'Bien. Essaie de le dire au passé.', en: 'Good. Try saying it in the past tense.' },
    { ru: 'Отлично сказано! Продолжаем.', fr: 'Très bien dit ! On continue.', en: 'Nicely said! Let\u2019s keep going.' }
  ];
  var chatIdx = 0;
  function initChat() {
    var log = $('#chatLog'), input = $('#chatInput'), send = $('#chatSend');
    if (!log) return;
    function scroll() { log.scrollTop = log.scrollHeight; }
    function add(cls, ru, tr, en) {
      var b = document.createElement('div');
      b.className = 'bubble ' + cls;
      var h = '<p class="ru">' + ru + '</p>';
      if (tr) { h += '<p class="tr" data-en="' + (en || '') + '">' + tr + '</p>'; }
      b.innerHTML = h;
      log.appendChild(b);
      if (tr && lang() === 'en') { var t = b.querySelector('.tr'); t.__fr = tr; t.innerHTML = en; }
      scroll();
      return b;
    }
    function typing() {
      var b = document.createElement('div');
      b.className = 'bubble bot typing';
      b.innerHTML = '<p class="ru">···</p>';
      log.appendChild(b); scroll();
      return b;
    }
    function sendMsg() {
      var v = input.value.trim();
      if (!v) return;
      add('me', v, '');
      input.value = '';
      var t = typing();
      setTimeout(function () {
        t.remove();
        var r = chatReplies[chatIdx % chatReplies.length]; chatIdx++;
        var bub = add('bot', r.ru, r.fr, r.en);
        FX.sparkles($('.chat-head .avatar') || bub, '#9C6A47', 8);
      }, 900);
    }
    send.addEventListener('click', sendMsg);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') sendMsg(); });
    // vocab audio shimmer
    $$('.audio-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        btn.classList.add('playing');
        FX.sparkles(btn, '#9C6A47', 6);
        setTimeout(function () { btn.classList.remove('playing'); }, 700);
      });
    });
  }

  /* ---------- SECTION 5 — Viktor's lesson ---------- */
  function initLesson() {
    var opts = $('#exOptions'), validate = $('#exValidate'), fb = $('#exFeedback'), speech = $('#viktorSpeech');
    if (!opts) return;
    var selected = null, solved = false;
    $$('.ex-opt', opts).forEach(function (o) {
      o.addEventListener('click', function () {
        if (solved) return;
        $$('.ex-opt', opts).forEach(function (x) { x.classList.remove('sel'); });
        o.classList.add('sel'); selected = o;
      });
    });
    validate.addEventListener('click', function () {
      if (solved || !selected) {
        if (!selected) { fb.textContent = lang() === 'en' ? 'Pick an answer first.' : 'Choisis une réponse d\u2019abord.'; fb.className = 'ex-feedback no'; }
        return;
      }
      if (selected.dataset.correct) {
        solved = true;
        selected.classList.remove('sel'); selected.classList.add('correct');
        fb.textContent = lang() === 'en' ? 'Correct! +30 XP' : 'Correct ! +30 XP';
        fb.className = 'ex-feedback ok';
        speech.__fr = lang() === 'fr' ? 'Parfait. La règle est claire.' : speech.__fr;
        speech.innerHTML = lang() === 'en' ? 'Perfect. The rule is clear.' : 'Parfait. La règle est claire.';
        FX.celebrate($('.lesson-card'), { xp: '+30 XP', color: '#7C8A5E', count: 120 });
        validate.classList.add('pulse-green');
      } else {
        selected.classList.add('wrong');
        fb.textContent = lang() === 'en' ? 'Not quite — try again.' : 'Pas tout à fait — réessaie.';
        fb.className = 'ex-feedback no';
        $('.lesson-card').classList.add('shake');
        setTimeout(function () { $('.lesson-card').classList.remove('shake'); selected.classList.remove('wrong'); }, 500);
      }
    });
  }

  /* ---------- SECTION 6 — Max's speaking ---------- */
  function initSpeaking() {
    var wave = $('#wave'), mic = $('#micBtn'), micLabel = $('#micLabel');
    var srFill = $('#srFill'), scoreNum = $('#scoreNum'), maxSpeech = $('#maxSpeech');
    if (!wave) return;
    // build bars
    var BARS = 48, bars = [];
    for (var i = 0; i < BARS; i++) { var b = document.createElement('i'); wave.appendChild(b); bars.push(b); }
    function idle() { bars.forEach(function (b) { b.style.height = '14px'; b.style.opacity = '.5'; }); }
    idle();
    var raf = null, recording = false;
    function loop() {
      bars.forEach(function (b, i) {
        var h = 18 + Math.abs(Math.sin(Date.now() / 180 + i * 0.5)) * (40 + Math.random() * 90);
        b.style.height = h + 'px'; b.style.opacity = '1';
      });
      raf = requestAnimationFrame(loop);
    }
    function setScore(p) {
      var C = 327;
      srFill.style.strokeDashoffset = (C - C * p / 100).toFixed(1);
      var n = 0; var iv = setInterval(function () {
        n += 3; if (n >= p) { n = p; clearInterval(iv); }
        scoreNum.textContent = n + '%';
      }, 24);
    }
    mic.addEventListener('click', function () {
      if (!recording) {
        recording = true;
        mic.classList.add('recording');
        micLabel.innerHTML = lang() === 'en' ? 'Listening…' : 'J\u2019écoute…';
        loop();
        setTimeout(function () { if (recording) mic.click(); }, 2600); // auto-stop
      } else {
        recording = false;
        cancelAnimationFrame(raf); idle();
        mic.classList.remove('recording');
        micLabel.innerHTML = lang() === 'en' ? 'Press to speak' : 'Appuyer pour parler';
        var score = 82 + Math.floor(Math.random() * 12);
        setScore(score);
        maxSpeech.innerHTML = lang() === 'en' ? 'Awesome! 🔥' : 'Excellent ! 🔥';
        FX.celebrate($('.score-ring'), { xp: '+' + score + ' XP', color: '#7C8A5E', count: 130, spread: 700 });
      }
    });
  }

  /* ---------- SECTION 7 — progression charts ---------- */
  var SKILLS = {
    fr: ['Grammaire', 'Vocab', 'Speaking', 'Lecture', 'Écoute'],
    en: ['Grammar', 'Vocab', 'Speaking', 'Reading', 'Listening']
  };
  var SKILL_VALS = [65, 72, 58, 80, 68];
  function renderRadar() {
    var svg = $('#radar'); if (!svg) return;
    var cx = 130, cy = 116, R = 90, N = 5;
    var labels = SKILLS[lang()] || SKILLS.fr;
    function pt(i, r) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / N;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    }
    var g = '';
    // rings
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var pts = [];
      for (var i = 0; i < N; i++) { var p = pt(i, R * f); pts.push(p[0].toFixed(1) + ',' + p[1].toFixed(1)); }
      g += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#ECEAF5" stroke-width="1.5"/>';
    });
    // axes
    for (var i = 0; i < N; i++) { var p = pt(i, R); g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="#ECEAF5" stroke-width="1.5"/>'; }
    // data
    var dpts = [];
    for (var j = 0; j < N; j++) { var pp = pt(j, R * SKILL_VALS[j] / 100); dpts.push(pp[0].toFixed(1) + ',' + pp[1].toFixed(1)); }
    g += '<polygon points="' + dpts.join(' ') + '" fill="rgba(156,106,71,.20)" stroke="#9C6A47" stroke-width="3" stroke-linejoin="round"/>';
    for (var k = 0; k < N; k++) { var d = pt(k, R * SKILL_VALS[k] / 100); g += '<circle cx="' + d[0].toFixed(1) + '" cy="' + d[1].toFixed(1) + '" r="5" fill="#9C6A47"/>'; }
    // labels
    for (var m = 0; m < N; m++) {
      var lp = pt(m, R + 22);
      var anchor = lp[0] < cx - 5 ? 'end' : (lp[0] > cx + 5 ? 'start' : 'middle');
      g += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 4).toFixed(1) + '" font-size="13" font-weight="800" fill="#5A5A6E" text-anchor="' + anchor + '">' + labels[m] + ' ' + SKILL_VALS[m] + '</text>';
    }
    svg.innerHTML = g;
  }
  function renderXpLine() {
    var svg = $('#xpline'); if (!svg) return;
    var data = [20, 45, 30, 70, 55, 90, 80], W = 300, H = 120, pad = 12;
    var max = 100, step = (W - pad * 2) / (data.length - 1);
    var pts = data.map(function (v, i) { return [pad + i * step, H - pad - (v / max) * (H - pad * 2)]; });
    var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var area = line + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (H - pad) + ' L' + pad + ' ' + (H - pad) + ' Z';
    var g = '<defs><linearGradient id="xpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(156,106,71,.28)"/><stop offset="1" stop-color="rgba(156,106,71,0)"/></linearGradient></defs>';
    g += '<path d="' + area + '" fill="url(#xpg)"/>';
    g += '<path d="' + line + '" fill="none" stroke="#9C6A47" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    pts.forEach(function (p) { g += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4" fill="#fff" stroke="#9C6A47" stroke-width="3"/>'; });
    svg.innerHTML = g;
  }
  function renderHeat() {
    var el = $('#heat'); if (!el || el.childElementCount) return;
    var levels = [2, 1, 3, 0, 2, 3, 1];
    levels.forEach(function (l) {
      var c = document.createElement('i');
      if (l) c.className = 'h' + l;
      el.appendChild(c);
    });
  }
  function animateRoad() {
    var f = $('.road-fill'); if (f) { f.style.width = '0'; setTimeout(function () { f.style.width = '35%'; }, 120); }
    $$('#s-prog .sr-fill').forEach(function () {});
  }

  /* ---------- per-slide entrance ---------- */
  function onSlide(slide) {
    if (!slide) return;
    animateSlide(slide);
    if (slide.id === 's-prog') { renderRadar(); renderXpLine(); renderHeat(); animateRoad(); }
  }

  /* ---------- boot ---------- */
  function boot() {
    window.VioI18n.initLang();
    initVarToggles();
    initTilt();
    initChat();
    initLesson();
    initSpeaking();
    // re-render charts + dynamic strings on language change
    $$('.lang-toggle').forEach(function (t) {
      t.addEventListener('click', function () { setTimeout(function () { renderRadar(); }, 30); });
    });
    var stage = $('deck-stage');
    if (stage) {
      stage.addEventListener('slidechange', function (e) { onSlide(e.detail.slide); });
    }
    // animate the first slide once laid out
    setTimeout(function () { onSlide($('#s-hero')); }, 300);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
