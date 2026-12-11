/* Home page: typing terminal, starfield, counters, scroll story, horizontal strip, compare tabs. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- typing terminal ---------- */
  var body = $('#term-body');
  if (body) {
    var script = [
      { t: 'p', s: 'deploy@web-01:~$ ' }, { t: 'type', s: 'uptime' },
      { t: 'out', s: ' 14:02:11 up 14 days,  6:12,  2 users,  load average: 0.70, 0.62, 0.55\n' },
      { t: 'p', s: 'deploy@web-01:~$ ' }, { t: 'type', s: 'systemctl is-active nginx postgresql' },
      { t: 'out', s: '<span class="ok">active</span>\n<span class="ok">active</span>\n' },
      { t: 'p', s: 'deploy@web-01:~$ ' }, { t: 'type', s: 'df -h /var | tail -1' },
      { t: 'out', s: '/dev/sda2   233G  128G   94G  58% /\n' },
      { t: 'p', s: 'deploy@web-01:~$ ' }, { t: 'type', s: 'tail -n 2 /var/log/nginx/error.log' },
      { t: 'out', s: '<span class="d">2026/12/11 14:01:58 [notice] 812#812: signal process started</span>\n<span class="w">2026/12/11 14:02:03 [warn] upstream response is buffered to a temporary file</span>\n' },
      { t: 'p', s: 'deploy@web-01:~$ ' }
    ];
    var render = function (htmlParts) { body.innerHTML = htmlParts + '<span class="caret"></span>'; };
    var full = script.map(function (x) {
      if (x.t === 'p') return '<span class="p">' + x.s + '</span>';
      if (x.t === 'type') return '<span class="c">' + x.s + '</span>\n';
      return x.s;
    }).join('');
    if (reduce) { render(full); }
    else {
      var html = '', i = 0, alive = true;
      var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
      var run = async function () {
        while (alive) {
          html = '';
          for (i = 0; i < script.length && alive; i++) {
            var st = script[i];
            if (st.t === 'p') { html += '<span class="p">' + st.s + '</span>'; render(html); await wait(350); }
            else if (st.t === 'type') {
              for (var k = 0; k < st.s.length; k++) {
                render(html + '<span class="c">' + st.s.slice(0, k + 1) + '</span>');
                await wait(30 + Math.random() * 40);
              }
              html += '<span class="c">' + st.s + '</span>\n'; render(html); await wait(420);
            } else { html += st.s; render(html); await wait(650); }
          }
          await wait(4200);
        }
      };
      // pause when scrolled away
      var vis = true;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }, { threshold: 0 }).observe(body);
      }
      var origWait = wait;
      wait = function (ms) { return origWait(ms).then(function () { return vis ? 0 : new Promise(function (r) { var t = setInterval(function () { if (vis) { clearInterval(t); r(); } }, 250); }); }); };
      run();
    }
  }

  /* ---------- counters ---------- */
  var nums = $$('[data-count]');
  var setNum = function (el, v) { el.textContent = Math.round(v); };
  if (reduce || !('IntersectionObserver' in window)) nums.forEach(function (el) { setNum(el, +el.dataset.count); });
  else {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target, to = +el.dataset.count, t0 = performance.now(), dur = 1400;
        (function tick(t) {
          var k = clamp((t - t0) / dur, 0, 1); setNum(el, to * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { el.textContent = '0'; cio.observe(el); });
  }

  /* ---------- scroll story ---------- */
  var story = $('.story');
  if (story && !reduce) {
    var steps = $$('.step', story), layers = $$('.layer', story), chips = $$('.stage-chip span', story), dots = $$('.dots i', story);
    var stage = $('.stage-inner', story), active = -1;
    var setActive = function (i) {
      if (i === active) return; active = i;
      steps.forEach(function (s, n) { s.classList.toggle('active', n === i); });
      layers.forEach(function (l) { l.classList.toggle('on', +l.dataset.i === i); if (+l.dataset.i !== i) l.style.removeProperty('--k'); });
      chips.forEach(function (c, n) { c.classList.toggle('on', n === i); });
      dots.forEach(function (d, n) { d.classList.toggle('on', n === i); });
    };
    setActive(0);
    var vh = function () { return window.innerHeight; };
    var frame = false;
    var update = function () {
      frame = false;
      var r = story.getBoundingClientRect();
      var p = clamp(-r.top / Math.max(1, r.height - vh()), 0, 1);
      stage.style.setProperty('--p', p.toFixed(4));
      var best = 0, bd = 1e9, mid = vh() * (window.innerWidth <= 900 ? 0.62 : 0.5);
      steps.forEach(function (s, n) {
        var b = s.getBoundingClientRect(), c = (b.top + b.bottom) / 2, d = Math.abs(c - mid);
        if (d < bd) { bd = d; best = n; }
      });
      setActive(best);
      var sb = steps[best].getBoundingClientRect();
      var k = clamp((mid - sb.top) / Math.max(1, sb.height), 0, 1);
      layers.forEach(function (l) { if (+l.dataset.i === best) l.style.setProperty('--k', k.toFixed(3)); });
      $$('.stage-phone .layer', story).forEach(function (l) { if (+l.dataset.i === best) l.style.setProperty('--k', k.toFixed(3)); });
    };
    window.addEventListener('scroll', function () { if (!frame) { frame = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- horizontal feature strip ---------- */
  var hs = $('.hstrip');
  if (hs) {
    var track = $('.hstrip-track', hs), pin = $('.hstrip-pin', hs), mq = window.matchMedia('(max-width: 800px)');
    var pinned = false, dist = 0, hframe = false;
    var layout = function () {
      pinned = !reduce && !mq.matches;
      hs.classList.toggle('native', !pinned);
      if (!pinned) { hs.style.height = ''; track.style.transform = ''; return; }
      dist = Math.max(0, track.scrollWidth - window.innerWidth);
      hs.style.height = (dist + window.innerHeight) + 'px';
      hupdate();
    };
    var hupdate = function () {
      hframe = false;
      if (!pinned) return;
      var r = hs.getBoundingClientRect();
      var p = clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
      track.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
      hs.style.setProperty('--hp', p.toFixed(3));
    };
    window.addEventListener('scroll', function () { if (pinned && !hframe) { hframe = true; requestAnimationFrame(hupdate); } }, { passive: true });
    window.addEventListener('resize', layout);
    window.addEventListener('load', layout);
    layout();
  }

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
