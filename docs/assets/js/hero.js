/* Home hero: a photograph with living light (WebGL, three.js self-hosted, loaded after the first paint).
   Without JS, WebGL or with reduced motion the page keeps the photograph with the real app pictures on the screens. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var hero = $('#hero'); if (!hero) return;
  var hm = $('#hm'), img = $('#hi'), canvas = $('#hg'), labels = $('#hl'), zoom = $('#hz'), pauseBtn = $('#hp'), copy = $('.hero-copy', hero);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var gl2 = (function () { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })();
  if (!gl2) return;

  var data = null, ctl = null, paused = false, onScreen = true, started = false, items = [], clipNow = null, lastSel = -1;
  var HOSTS = ['assets/clips/hosts.webp', 'assets/clips/hosts.webm'];

  function objPos() {
    var p = getComputedStyle(img).objectPosition.split(' ');
    return { fx: parseFloat(p[0]) / 100, fy: parseFloat(p[1]) / 100 };
  }
  function relRect(el) { var a = el.getBoundingClientRect(), b = hm.getBoundingClientRect(); return { l: a.left - b.left, t: a.top - b.top, r: a.right - b.left, b: a.bottom - b.top }; }
  function hit(a, b, pad) { return a.l < b.r + pad && a.r > b.l - pad && a.t < b.b + pad && a.b > b.t - pad; }

  var geo = null;
  function layout() {
    if (!ctl) return;
    var W = hm.clientWidth, H = hm.clientHeight, o = objPos();
    ctl.setFrame({ W: W, H: H, sw: W, sh: H, rx: 0, ry: 0, fx: o.fx, fy: o.fy });
    items.forEach(function (it) { it.w = it.li.offsetWidth; it.h = it.li.offsetHeight; });
    geo = { W: W, H: H, copy: copy ? relRect(copy) : null };
    place();
  }
  function bbox(pts) {
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    return { l: Math.min.apply(0, xs), r: Math.max.apply(0, xs), t: Math.min.apply(0, ys), b: Math.max.apply(0, ys) };
  }
  function place() {
    if (!ctl || !geo) return;
    var scr = bbox(data.device.screen.map(function (p) { return ctl.project(p); }));
    zoom.style.left = scr.l + 'px'; zoom.style.top = scr.t + 'px'; zoom.style.width = (scr.r - scr.l) + 'px'; zoom.style.height = (scr.b - scr.t) + 'px';
    var avoid = [scr, bbox(data.device.phone.map(function (p) { return ctl.project(p); }))];
    if (geo.copy) avoid.push(geo.copy);
    var placed = [];
    items.forEach(function (it) {
      var p = ctl.project(it.m.top), x = p.x, y = p.y - 8;
      it.li.style.left = x + 'px'; it.li.style.top = y + 'px';
      var r = { l: x - it.w / 2, r: x + it.w / 2, t: y - it.h, b: y };
      var bad = r.l < 4 || r.r > geo.W - 4 || r.t < 4 || r.b > geo.H - 4 || avoid.some(function (a) { return hit(r, a, 6); }) || placed.some(function (a) { return hit(r, a, 6); });
      it.li.classList.toggle('off', bad);
      if (!bad) placed.push(r);
    });
  }

  function select(i) {
    if (!ctl) return;
    ctl.select(i);
    lastSel = i; clipNow = data.machines[i].screen;
    items.forEach(function (it, k) { it.btn.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
  }

  function openBox() { window.SBBox(clipNow || HOSTS); }

  function applyRun() { if (ctl) { var on = !paused && onScreen && !document.hidden; ctl.run(on); ctl.setStill(!on); } }

  function boot() {
    if (started) return; started = true;
    Promise.all([import('./plate.js'), fetch('assets/hero/d.json').then(function (r) { return r.json(); })]).then(function (res) {
      data = res[1];
      var W = hm.clientWidth, H = hm.clientHeight, o = objPos();
      var narrow = W < 900;
      ctl = res[0].start({ canvas: canvas, W: W, H: H, data: data, plate: 'assets/hero/dp-' + (W * (window.devicePixelRatio || 1) > 1700 && !narrow ? '2560' : '1920') + '.webp',
        depth: 'assets/hero/d-depth.webp', mask: 'assets/hero/d-mask.webp', fg: 'assets/hero/d-fg.webp', phone: ['assets/clips/phone-hosts.webp', 'assets/clips/phone-hosts.webm'], lite: narrow, onFrame: place,
        onLost: function () { canvas.classList.remove('on'); }, onRestored: function () { canvas.classList.add('on'); } });
      ctl.initScreen(HOSTS);
      zoom.hidden = false; pauseBtn.hidden = false; labels.hidden = false;
      data.machines.forEach(function (m, i) {
        var li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button'; b.textContent = m.title; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Show ' + m.title + ' on this server');
        b.addEventListener('click', function () { select(i); });
        li.appendChild(b); labels.appendChild(li); items.push({ m: m, li: li, btn: b });
      });
      layout();
      // The photograph stays until the scene can draw all of it. Some frames are drawn unseen first, to see how fast this computer is.
      return ctl.ready().then(function () {
        canvas.hidden = false; layout();
        var n = 0, times = [], before = 0;
        requestAnimationFrame(function warm(ts) {
          if (n > 4) times.push(ts - before);   // the first frames compile the shaders
          before = ts; ctl.frame();
          if (++n < 20) { requestAnimationFrame(warm); return; }
          times.sort(function (a, b) { return a - b; }); ctl.fit(times[times.length >> 1]); ctl.frame();
          canvas.classList.add('on'); applyRun();
        });
      });
    }).catch(function () { canvas.hidden = true; });
  }

  zoom.addEventListener('click', openBox);
  pauseBtn.addEventListener('click', function () {
    paused = !paused; pauseBtn.setAttribute('aria-pressed', String(paused)); pauseBtn.textContent = paused ? 'Play motion' : 'Pause motion'; applyRun();
    document.dispatchEvent(new CustomEvent('sb-motion', { detail: paused }));
  });
  hero.addEventListener('pointermove', function (e) {
    if (!ctl || paused) return; var r = hm.getBoundingClientRect();
    ctl.pointer(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2, 1);
  });
  hero.addEventListener('pointerleave', function () { if (ctl) ctl.pointer(0, 0, 0); });
  window.addEventListener('resize', function () { layout(); });
  window.addEventListener('scroll', function () {
    if (!ctl) return; var r = hero.getBoundingClientRect();
    ctl.scroll(Math.max(0, Math.min(1, -r.top / Math.max(1, r.height))));
  }, { passive: true });
  document.addEventListener('visibilitychange', applyRun);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; applyRun(); }).observe(hero);

  var go = function () { boot(); };
  if (document.readyState === 'complete') setTimeout(go, 50); else window.addEventListener('load', function () { setTimeout(go, 50); });
})();
