/* ============================================================
   VIO SCHOOL — radial orbital learning map (logic)
   Vanilla port of the radial-orbital-timeline behaviour:
   auto-rotation, click-to-expand, related-node pulse,
   centre-on-node — re-themed for VIO and bilingual.
   ============================================================ */
(function () {
  function lang() { return window.VIO_LANG || 'fr'; }

  var NODES = [
    { id: 1, team: 'viktor', icon: 'Я', status: 'done', energy: 85, related: [2, 4],
      title: { fr: 'Grammaire', en: 'Grammar' }, date: { fr: 'Niveau A1–A2', en: 'Level A1–A2' },
      content: { fr: 'Les cas, les genres et la conjugaison de base avec Viktor.', en: 'Cases, genders and core conjugation with Viktor.' } },
    { id: 2, team: 'sofia', icon: '🔤', status: 'done', energy: 72, related: [1, 3],
      title: { fr: 'Vocabulaire', en: 'Vocabulary' }, date: { fr: '500 mots', en: '500 words' },
      content: { fr: 'Le vocabulaire du quotidien et des voyages avec Sofia.', en: 'Everyday and travel vocabulary with Sofia.' } },
    { id: 3, team: 'sofia', icon: '📖', status: 'prog', energy: 60, related: [2, 5],
      title: { fr: 'Lecture', en: 'Reading' }, date: { fr: 'En cours', en: 'In progress' },
      content: { fr: 'Tes premiers textes authentiques en russe, guidé par Sofia.', en: 'Your first authentic Russian texts, guided by Sofia.' } },
    { id: 4, team: 'max', icon: '🎙', status: 'prog', energy: 58, related: [1, 5],
      title: { fr: 'Speaking', en: 'Speaking' }, date: { fr: 'En cours', en: 'In progress' },
      content: { fr: 'Prononciation et conversation guidée avec Max.', en: 'Pronunciation and guided conversation with Max.' } },
    { id: 5, team: 'max', icon: '🎧', status: 'pend', energy: 30, related: [3, 4, 6],
      title: { fr: 'Écoute', en: 'Listening' }, date: { fr: 'À venir', en: 'Up next' },
      content: { fr: 'Comprends des dialogues russes à vitesse réelle.', en: 'Understand Russian dialogues at natural speed.' } },
    { id: 6, team: 'leo', icon: '🏛', status: 'pend', energy: 15, related: [5],
      title: { fr: 'Culture', en: 'Culture' }, date: { fr: 'À venir', en: 'Up next' },
      content: { fr: 'Histoire, traditions et codes culturels russes avec Leo.', en: 'Russian history, traditions and cultural codes with Leo.' } }
  ];
  var STATUS = {
    done: { fr: 'Terminé', en: 'Complete' },
    prog: { fr: 'En cours', en: 'In progress' },
    pend: { fr: 'Verrouillé', en: 'Locked' }
  };

  var R = 332;                 // orbit radius (px, slide-space)
  var rotation = 0, autoRotate = true, target = null, expandedId = null;
  var stage, els = {}, raf = null, last = 0;

  function byId(id) { return NODES.find(function (n) { return n.id === id; }); }

  function build() {
    stage = document.getElementById('orbitStage');
    if (!stage) return false;
    NODES.forEach(function (n) {
      var w = document.createElement('div');
      w.className = 'orb-node';
      w.setAttribute('data-team', n.team);
      w.setAttribute('data-id', n.id);

      var glow = document.createElement('div');
      glow.className = 'orb-glow';
      var gs = n.energy * 0.7 + 70;
      glow.style.width = gs + 'px'; glow.style.height = gs + 'px';

      var dot = document.createElement('div');
      dot.className = 'orb-dot';
      dot.textContent = n.icon;

      var st = document.createElement('div');
      st.className = 'orb-status ' + n.status;

      var label = document.createElement('div');
      label.className = 'orb-label';

      w.appendChild(glow); w.appendChild(dot); w.appendChild(st); w.appendChild(label);
      stage.appendChild(w);

      dot.addEventListener('click', function (e) { e.stopPropagation(); toggle(n.id); });
      els[n.id] = { w: w, dot: dot, label: label };
    });

    // background click collapses
    var slide = document.getElementById('s-orbit');
    slide.addEventListener('click', function (e) {
      if (e.target.closest('.orb-node')) return;
      collapse();
    });
    return true;
  }

  function collapse() {
    expandedId = null; autoRotate = true; target = null;
    applyState();
  }

  function toggle(id) {
    if (expandedId === id) { collapse(); return; }
    expandedId = id;
    autoRotate = false;
    // centre the node at the top of the orbit
    var idx = NODES.findIndex(function (n) { return n.id === id; });
    target = (270 - (idx / NODES.length) * 360);
    applyState();
  }

  function relatedTo(id) { var n = byId(id); return n ? n.related : []; }

  function applyState() {
    var rel = expandedId ? relatedTo(expandedId) : [];
    NODES.forEach(function (n) {
      var e = els[n.id], w = e.w;
      var isExp = n.id === expandedId;
      var isRel = rel.indexOf(n.id) !== -1;
      w.classList.toggle('expanded', isExp);
      w.classList.toggle('related', isRel);
      w.classList.toggle('pulse', isRel);
      var existing = w.querySelector('.orb-card');
      if (isExp && !existing) w.appendChild(buildCard(n));
      else if (!isExp && existing) existing.remove();
    });
    renderLabels();
  }

  function buildCard(n) {
    var L = lang();
    var card = document.createElement('div');
    card.className = 'orb-card';
    card.addEventListener('click', function (e) { e.stopPropagation(); });
    var links = n.related.map(function (rid) {
      var r = byId(rid);
      return '<button class="orb-link" data-go="' + rid + '">' + r.title[L] + ' →</button>';
    }).join('');
    card.innerHTML =
      '<div class="orb-card-top">' +
        '<span class="orb-badge ' + n.status + '">' + STATUS[n.status][L] + '</span>' +
        '<span class="orb-date">' + n.date[L] + '</span>' +
      '</div>' +
      '<h3>' + n.title[L] + '</h3>' +
      '<p class="orb-content">' + n.content[L] + '</p>' +
      '<div class="orb-energy-row"><span>' + (L === 'en' ? 'Mastery' : 'Maîtrise') + '</span><span class="e-val">' + n.energy + '%</span></div>' +
      '<div class="orb-energy"><span></span></div>' +
      '<div class="orb-links">' +
        '<p class="orb-links-title">' + (L === 'en' ? 'Connected subjects' : 'Matières liées') + '</p>' +
        '<div class="orb-links-row">' + links + '</div>' +
      '</div>';
    // animate energy + wire links
    setTimeout(function () { var bar = card.querySelector('.orb-energy > span'); if (bar) bar.style.width = n.energy + '%'; }, 40);
    card.querySelectorAll('.orb-link').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); toggle(parseInt(b.getAttribute('data-go'), 10)); });
    });
    return card;
  }

  function renderLabels() {
    var L = lang();
    NODES.forEach(function (n) { els[n.id].label.textContent = n.title[L]; });
  }

  function position(idx) {
    var angle = ((idx / NODES.length) * 360 + rotation) % 360;
    var rad = angle * Math.PI / 180;
    var x = R * Math.cos(rad), y = R * Math.sin(rad);
    var z = Math.round(100 + 50 * Math.cos(rad));
    var op = Math.max(0.5, Math.min(1, 0.5 + 0.5 * ((1 + Math.sin(rad)) / 2)));
    return { x: x, y: y, z: z, op: op };
  }

  function frame(t) {
    if (!last) last = t;
    var dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (autoRotate) {
      rotation = (rotation + 7 * dt) % 360;
    } else if (target !== null) {
      var diff = target - rotation;
      while (diff > 180) diff -= 360;
      while (diff < -180) diff += 360;
      if (Math.abs(diff) > 0.1) rotation += diff * Math.min(1, dt * 6);
    }
    NODES.forEach(function (n, i) {
      var p = position(i), e = els[n.id], w = e.w;
      w.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)';
      var isExp = n.id === expandedId;
      w.style.zIndex = isExp ? 300 : p.z;
      w.style.opacity = isExp ? 1 : p.op;
    });
    raf = requestAnimationFrame(frame);
  }

  function boot() {
    if (!build()) return;
    renderLabels();
    // re-render labels + open card when language changes
    document.querySelectorAll('.lang-toggle').forEach(function (tg) {
      tg.addEventListener('click', function () { setTimeout(function () { renderLabels(); if (expandedId) { var w = els[expandedId].w; var c = w.querySelector('.orb-card'); if (c) c.remove(); w.appendChild(buildCard(byId(expandedId))); } }, 40); });
    });
    raf = requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
