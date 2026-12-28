/* Feature list: search, sync server filter, and the area in view marked in the side menu. The list is real HTML, so the page works
   without this script. The filter is shareable: ?server=none (works without a server) or ?server=needs. Areas are plain #anchors. */
(function () {
  'use strict';
  var all = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var rows = all('.frow');
  var srvGroup = document.querySelector('.srv-filter');
  var srvChips = all('.chip[data-srv]');
  var input = document.getElementById('fsearch');
  var empty = document.querySelector('.empty');
  var count = document.getElementById('fcount');
  var menu = document.querySelector('.findex-menu details');
  var jumps = all('[data-jump]');
  var srv = 'all';
  function apply() {
    var words = (input.value || '').trim().toLowerCase().split(/\s+/);
    var shown = 0;
    rows.forEach(function (r) {
      var text = r.textContent.toLowerCase();
      var area = r.parentNode.previousElementSibling.textContent.toLowerCase();
      var ok = (srv === 'all' || (srv === 'needs' ? r.dataset.server === 'needs' : r.dataset.server !== 'needs')) &&
        words.every(function (w) { return text.indexOf(w) !== -1 || area.indexOf(w) !== -1; });
      r.hidden = !ok;
      if (ok) shown++;
    });
    all('.fcat').forEach(function (c) { c.hidden = !c.querySelector('.frow:not([hidden])'); });
    all('.fgroup').forEach(function (g) { g.hidden = !g.querySelector('.fcat:not([hidden])'); });
    empty.classList.toggle('show', shown === 0);
    count.textContent = shown + (shown === 1 ? ' feature' : ' features');
  }
  function press() { srvChips.forEach(function (o) { o.setAttribute('aria-pressed', String(o.dataset.srv === srv)); }); }
  // Keeps the address in step with the filter so that it can be copied. Nothing is stored.
  function remember() {
    try { history.replaceState(null, '', location.pathname + (srv === 'all' ? '' : '?server=' + srv) + location.hash); } catch (e) { /* a sandboxed frame may refuse */ }
  }
  srvChips.forEach(function (ch) {
    ch.addEventListener('click', function () {
      srv = ch.dataset.srv;
      press();
      apply();
      remember();
    });
  });
  input.addEventListener('input', apply);
  // A jump to an area must find it, also while a search hides it.
  jumps.forEach(function (a) {
    a.addEventListener('click', function () { if (input.value || srv !== 'all') { input.value = ''; srv = 'all'; press(); apply(); remember(); } });
  });
  if (menu && window.matchMedia('(max-width: 900px)').matches) menu.open = false;
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) jumps.forEach(function (a) { a.classList.toggle('on', a.dataset.jump === en.target.id); });
      });
    }, { rootMargin: '-25% 0px -70% 0px' });
    all('.fcat').forEach(function (c) { seen.observe(c); });
  }
  if (srvGroup) srvGroup.hidden = false;
  var wanted = new URLSearchParams(location.search).get('server');
  if (wanted === 'none' || wanted === 'needs') { srv = wanted; press(); }
  apply();
})();
