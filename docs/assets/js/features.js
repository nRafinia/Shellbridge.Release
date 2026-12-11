/* Feature index: category filter + search. Cards are real HTML, so the page works without this script. */
(function () {
  'use strict';
  var cards = Array.prototype.slice.call(document.querySelectorAll('.fcard'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var input = document.getElementById('fsearch');
  var empty = document.querySelector('.empty');
  var count = document.getElementById('fcount');
  var cat = 'all';
  function apply() {
    var q = (input.value || '').trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (c) {
      var ok = (cat === 'all' || c.dataset.cat === cat) && (!q || c.textContent.toLowerCase().indexOf(q) !== -1);
      c.hidden = !ok;
      if (ok) shown++;
    });
    empty.classList.toggle('show', shown === 0);
    count.textContent = shown + (shown === 1 ? ' feature' : ' features');
  }
  chips.forEach(function (ch) {
    ch.addEventListener('click', function () {
      cat = ch.dataset.cat;
      chips.forEach(function (o) { o.setAttribute('aria-pressed', String(o === ch)); });
      apply();
    });
  });
  input.addEventListener('input', apply);
  var h = location.hash.replace('#', '');
  if (h) { var m = chips.filter(function (c) { return c.dataset.cat === h; })[0]; if (m) m.click(); }
  apply();
})();
