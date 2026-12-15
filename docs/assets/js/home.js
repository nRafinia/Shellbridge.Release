/* Home page: the light that follows the scroll, the recordings along it, the larger view and the compare tabs. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- larger view of a recording; hero.js uses it too. src: [picture, clip] ---------- */
  window.SBBox = function (src, film) {
    var box = document.createElement('div'), prev = document.activeElement, m;
    box.className = 'lb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Shellbridge recording');
    if (film) {
      // Someone asked for it, so it plays with sound, from the start and once.
      m = document.createElement('video'); m.src = src[1]; m.poster = src[0]; m.autoplay = true; m.playsInline = true; m.controls = true;
      var t = document.createElement('track'); t.kind = 'captions'; t.srclang = 'en'; t.label = 'English'; t.src = film; t.default = true; m.appendChild(t);
      box.setAttribute('aria-label', 'Shellbridge introduction');
    }
    else if (src[1] && !still.matches) { m = document.createElement('video'); m.src = src[1]; m.poster = src[0]; m.muted = true; m.loop = true; m.autoplay = true; m.playsInline = true; m.controls = true; }
    else { m = document.createElement('img'); m.src = src[2] || src[0]; m.alt = 'Shellbridge'; }
    var close = document.createElement('button'); close.type = 'button'; close.textContent = 'Close';
    function done() { document.removeEventListener('keydown', key); box.remove(); if (prev && prev.focus) prev.focus({ preventScroll: true }); }
    function key(e) { if (e.key === 'Escape') done(); if (e.key === 'Tab' && !m.controls) { e.preventDefault(); close.focus(); } }
    close.addEventListener('click', done); box.addEventListener('click', function (e) { if (e.target === box) done(); });
    document.addEventListener('keydown', key);
    box.appendChild(close); box.appendChild(m); document.body.appendChild(box); close.focus();
  };

  /* ---------- the introduction film; without this script the link opens the file ---------- */
  $$('[data-film]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); window.SBBox([a.dataset.poster, a.href], a.dataset.captions);
    });
  });

  /* ---------- recordings ---------- */
  $$('.rec').forEach(function (b) {
    var v = $('video', b);
    b.addEventListener('click', function () { window.SBBox([v.poster, v.currentSrc || $('source', v).src, b.dataset.end]); });
    // Without motion the last frame says more than the first one.
    if (still.matches && b.dataset.end) v.poster = b.dataset.end;
  });

  /* ---------- the light ---------- */
  var road = $('#story'), hero = $('#hero'), beam = null, btn = $('#road-pause'), paused = false;
  if (road && window.SBBeam) {
    beam = window.SBBeam.mount(road);
    // It leaves the photograph under the laptop and runs to the left edge of the story. On a phone the story simply starts with it.
    var enter = function () {
      if (window.innerWidth <= 900) { beam.entry(null); return; }
      var r = hero.getBoundingClientRect();
      // The bend needs height: it ends just above the heading.
      beam.entry(r.left + r.width * 0.46, r.bottom + window.scrollY - 70, parseFloat(getComputedStyle(road).paddingTop) - 30);
    };
    enter();
    var w = window.innerWidth;
    window.addEventListener('resize', function () { if (window.innerWidth !== w) { w = window.innerWidth; enter(); } });
    window.addEventListener('load', enter);
  }
  var setPaused = function (p) {
    paused = p; if (beam) beam[p ? 'pause' : 'resume']();
    if (btn) { btn.textContent = p ? 'Play motion' : 'Pause motion'; btn.setAttribute('aria-pressed', String(p)); }
  };
  if (btn) { if (still.matches) btn.hidden = true; btn.addEventListener('click', function () { setPaused(!paused); }); }
  document.addEventListener('sb-motion', function (e) { setPaused(e.detail); });

  /* ---------- compare tabs ---------- */
  var tabs = $$('.tabs button');
  tabs.forEach(function (t, idx) {
    t.addEventListener('click', function () {
      tabs.forEach(function (o) { o.setAttribute('aria-selected', String(o === t)); o.tabIndex = o === t ? 0 : -1; });
      $$('.cmp-panel').forEach(function (p) { p.hidden = p.id !== t.getAttribute('aria-controls'); });
    });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? idx + 1 : e.key === 'ArrowLeft' ? idx - 1 : null;
      if (n === null) return;
      var nt = tabs[(n + tabs.length) % tabs.length]; nt.focus(); nt.click();
    });
  });
})();
