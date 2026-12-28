/* Shared behaviour: theme, nav, reveal, magnetic buttons, cursor glow, progress, copy buttons. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  // theme toggle (stored locally only)
  var saved = null;
  try { saved = localStorage.getItem('sb-theme'); } catch (e) { /* storage blocked */ }
  if (saved) root.setAttribute('data-theme', saved);
  var tbtn = document.querySelector('[data-theme-toggle]');
  if (tbtn) tbtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('sb-theme', next); } catch (e) { /* storage blocked */ }
  });

  // mobile nav
  var burger = document.querySelector('.burger');
  var links = document.getElementById('nav-links');
  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('open')) {
        links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.focus();
      }
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
    });
  }


  // Features mega-menu: click/Enter toggles, hover opens on desktop pointers, Esc closes, focus leaving closes
  var mega = document.querySelector('.has-mega');
  if (mega) {
    var mbtn = mega.querySelector('.mega-btn'), hoverT = null;
    var setOpen = function (o) { mega.classList.toggle('open', o); mbtn.setAttribute('aria-expanded', String(o)); };
    var desktop = function () { return window.matchMedia('(min-width: 1101px) and (hover: hover)').matches; };
    // A mouse click on desktop keeps the hover-opened menu open; Enter/Space (detail 0) and touch toggle it.
    mbtn.addEventListener('click', function (e) {
      if (e.detail > 0 && desktop()) setOpen(true); else setOpen(!mega.classList.contains('open'));
    });
    mega.addEventListener('mouseenter', function () { if (desktop()) { clearTimeout(hoverT); setOpen(true); } });
    mega.addEventListener('mouseleave', function () { if (desktop()) { hoverT = setTimeout(function () { setOpen(false); }, 160); } });
    mega.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mega.classList.contains('open')) { setOpen(false); mbtn.focus(); e.stopPropagation(); }
      if (e.key === 'ArrowDown' && document.activeElement === mbtn) { setOpen(true); var f = mega.querySelector('.mega-item'); if (f) { f.focus(); e.preventDefault(); } }
    });
    mega.addEventListener('focusout', function (e) { if (!mega.contains(e.relatedTarget)) setOpen(false); });
    document.addEventListener('click', function (e) { if (!mega.contains(e.target)) setOpen(false); });
  }

  // header border + top progress bar (one rAF-throttled scroll handler)
  var header = document.querySelector('.site-header');
  var bar = document.querySelector('.progress');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (bar) {
      var h = root.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // magnetic buttons
  if (fine && !reduce) {
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px');
        el.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1) + 'px');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px');
      });
    });

  }

  // copy buttons on code blocks
  document.querySelectorAll('pre.code').forEach(function (pre) {
    var b = document.createElement('button');
    b.className = 'copy'; b.type = 'button'; b.textContent = 'Copy';
    b.addEventListener('click', function () {
      var text = pre.querySelector('code') ? pre.querySelector('code').innerText : pre.innerText;
      var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { b.textContent = 'Press Ctrl+C'; });
      else b.textContent = 'Press Ctrl+C';
    });
    pre.appendChild(b);
  });

  // an old link to a section that has moved to another feature page
  var id = location.hash.slice(1), at = location.pathname.lastIndexOf('/features/');
  if (id && at !== -1 && !document.getElementById(id) && window.fetch) {
    var base = location.pathname.slice(0, at + 10);
    fetch(base + 'anchors.json').then(function (r) { return r.json(); }).then(function (m) {
      if (Object.prototype.hasOwnProperty.call(m, id)) location.replace(base + m[id]);
    }).catch(function () { /* the page itself is still right */ });
  }

  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
