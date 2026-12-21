/* Visit counting (Google Tag Manager) loads only after the visitor accepts. The answer is kept in this browser. */
(function () {
  'use strict';
  var KEY = 'sb-consent', ID = 'GTM-M7FXDGG7', loaded = false, box = null, from = null;

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private window: asked again next time */ } }

  function load() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + ID;
    document.head.appendChild(s);
  }

  function clearCookies() {
    var host = location.hostname, old = '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_g(a|id|at|cl)/.test(name)) return;
      ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) { document.cookie = name + old + d; });
    });
  }

  function close() {
    if (box) { box.remove(); box = null; }
    if (from) { from.focus(); from = null; }
  }

  function answer(yes) {
    save(yes ? 'yes' : 'no');
    close();
    if (yes) { load(); return; }
    clearCookies();
    if (loaded) location.reload(); // the only way to stop a script that already runs
  }

  function ask(opener) {
    if (box) return;
    box = document.createElement('section');
    box.className = 'consent';
    box.setAttribute('aria-label', 'Cookies');
    box.innerHTML = '<p><strong>May we count your visit?</strong> If you accept, Google Tag Manager and Google Analytics load and set cookies. ' +
      'If you decline, nothing from them loads and the site works the same.</p>' +
      '<div class="consent-btns"><button type="button" class="btn btn-sm" data-no>Decline</button><button type="button" class="btn btn-sm" data-yes>Accept</button></div>';
    box.querySelector('[data-yes]').addEventListener('click', function () { answer(true); });
    box.querySelector('[data-no]').addEventListener('click', function () { answer(false); });
    document.body.appendChild(box);
    if (opener) { from = opener; box.querySelector('button').focus(); }
  }

  var link = document.querySelector('[data-consent]');
  if (link) { link.hidden = false; link.addEventListener('click', function () { ask(link); }); }
  var was = read();
  if (was === 'yes') load();
  else if (was !== 'no') ask(null);
})();
