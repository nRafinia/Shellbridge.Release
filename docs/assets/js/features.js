/* Feature index: category filter, sync server filter and search. Cards are real HTML, so the page works without this script.
   The sync server filter is shareable: ?server=none (works without a server) or ?server=needs; the category stays in the hash. */
(function () {
  'use strict';
  var cards = Array.prototype.slice.call(document.querySelectorAll('.fcard'));
  var catChips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-cat]'));
  var srvGroup = document.querySelector('.srv-filter');
  var srvChips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-srv]'));
  var input = document.getElementById('fsearch');
  var empty = document.querySelector('.empty');
  var count = document.getElementById('fcount');
  var cat = 'all';
  var srv = 'all';
  function apply() {
    var q = (input.value || '').trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (c) {
      var ok = (cat === 'all' || c.dataset.cat === cat) &&
        (srv === 'all' || (srv === 'needs' ? c.dataset.server === 'needs' : c.dataset.server !== 'needs')) &&
        (!q || c.textContent.toLowerCase().indexOf(q) !== -1);
      c.hidden = !ok;
      if (ok) shown++;
    });
    empty.classList.toggle('show', shown === 0);
    count.textContent = shown + (shown === 1 ? ' feature' : ' features');
  }
  function press(chips, value, key) {
    chips.forEach(function (o) { o.setAttribute('aria-pressed', String(o.dataset[key] === value)); });
  }
  function remember() {
    // Keeps the address in step with the filters so that it can be copied and shared. Nothing is stored.
    var url = location.pathname + (srv === 'all' ? '' : '?server=' + srv) + (cat === 'all' ? '' : '#' + cat);
    try { history.replaceState(null, '', url); } catch (e) { /* a sandboxed frame may refuse; the filter still works */ }
  }
  catChips.forEach(function (ch) {
    ch.addEventListener('click', function () {
      cat = ch.dataset.cat;
      press(catChips, cat, 'cat');
      apply();
      remember();
    });
  });
  srvChips.forEach(function (ch) {
    ch.addEventListener('click', function () {
      srv = ch.dataset.srv;
      press(srvChips, srv, 'srv');
      apply();
      remember();
    });
  });
  input.addEventListener('input', apply);
  if (srvGroup) srvGroup.hidden = false;
  var wanted = new URLSearchParams(location.search).get('server');
  if (wanted === 'none' || wanted === 'needs') { srv = wanted; press(srvChips, srv, 'srv'); }
  var h = location.hash.replace('#', '');
  if (h) { var m = catChips.filter(function (c) { return c.dataset.cat === h; })[0]; if (m) { cat = h; press(catChips, cat, 'cat'); } }
  apply();
})();
