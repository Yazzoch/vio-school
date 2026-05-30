/* ============================================================
   VIO SCHOOL — effects engine
   Confetti, XP pops, sparkles, level-up rings, success pulses.
   All coordinates are resolved into slide-space (1920×1080) so
   they line up regardless of the deck's scale transform.
   ============================================================ */
(function () {
  const PALETTE = ['#9C6A47', '#BE8A4E', '#7C8A5E', '#B07E58', '#C9B68F', '#A8583B'];

  function getLayer(slide) {
    let fx = slide.querySelector(':scope > .fx-layer');
    if (!fx) { fx = document.createElement('div'); fx.className = 'fx-layer'; slide.appendChild(fx); }
    return fx;
  }

  // resolve an element's centre into slide-space coordinates
  function coords(el) {
    const slide = el.closest('.slide');
    if (!slide) return null;
    const sr = slide.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    const scale = sr.width / slide.offsetWidth || 1;
    return {
      slide,
      x: (er.left + er.width / 2 - sr.left) / scale,
      y: (er.top + er.height / 2 - sr.top) / scale
    };
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function confettiBurst(el, opts = {}) {
    const c = coords(el); if (!c) return;
    const fx = getLayer(c.slide);
    const n = opts.count || 80;
    const spread = opts.spread || 520;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('div');
      p.className = 'confetti';
      const col = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      p.style.background = col;
      p.style.left = c.x + 'px';
      p.style.top = c.y + 'px';
      p.style.width = rand(10, 18) + 'px';
      p.style.height = rand(16, 30) + 'px';
      if (Math.random() < 0.4) p.style.borderRadius = '50%';
      p.style.setProperty('--dx', rand(-spread, spread) + 'px');
      p.style.setProperty('--dy', rand(260, 760) + 'px');
      p.style.setProperty('--rz', rand(360, 1080) + 'deg');
      p.style.animationDuration = rand(1.1, 1.9) + 's';
      p.style.animationDelay = rand(0, 0.18) + 's';
      fx.appendChild(p);
      setTimeout(() => p.remove(), 2200);
    }
  }

  function xpPop(el, text, color) {
    const c = coords(el); if (!c) return;
    const fx = getLayer(c.slide);
    const t = document.createElement('div');
    t.className = 'xp-pop';
    t.textContent = text;
    t.style.left = c.x + 'px';
    t.style.top = c.y + 'px';
    if (color) t.style.color = color;
    fx.appendChild(t);
    setTimeout(() => t.remove(), 1500);
  }

  function sparkles(el, color, count) {
    const c = coords(el); if (!c) return;
    const fx = getLayer(c.slide);
    const n = count || 14;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('div');
      s.className = 'sparkle';
      s.style.left = c.x + 'px';
      s.style.top = c.y + 'px';
      s.style.color = color || PALETTE[Math.floor(Math.random() * PALETTE.length)];
      const ang = (i / n) * Math.PI * 2 + rand(-0.3, 0.3);
      const dist = rand(70, 190);
      s.style.setProperty('--sx', Math.cos(ang) * dist + 'px');
      s.style.setProperty('--sy', Math.sin(ang) * dist + 'px');
      s.style.animationDelay = rand(0, 0.15) + 's';
      const sz = rand(16, 30);
      s.style.width = sz + 'px'; s.style.height = sz + 'px';
      fx.appendChild(s);
      setTimeout(() => s.remove(), 1100);
    }
  }

  function ring(el, color) {
    const c = coords(el); if (!c) return;
    const fx = getLayer(c.slide);
    const r = document.createElement('div');
    r.className = 'celebrate-ring';
    r.style.left = c.x + 'px';
    r.style.top = c.y + 'px';
    if (color) r.style.borderColor = color;
    fx.appendChild(r);
    setTimeout(() => r.remove(), 1000);
  }

  // big combined celebration
  function celebrate(el, opts = {}) {
    confettiBurst(el, { count: opts.count || 110, spread: opts.spread || 620 });
    sparkles(el, opts.color, 18);
    ring(el, opts.color);
    if (opts.xp) xpPop(el, opts.xp, opts.color);
  }

  window.VioFX = { confettiBurst, xpPop, sparkles, ring, celebrate, coords };
})();
