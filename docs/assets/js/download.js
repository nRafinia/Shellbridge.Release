/* Direct downloads: reads the latest GitHub release once (cached for the session) and points each
   download button at the asset's browser_download_url. Without JS or when the API fails, the static
   links to the releases page stay in place. */
(function () {
  'use strict';
  var API = 'https://api.github.com/repos/nRafinia/Shellbridge.Release/releases/latest';
  var KEY = 'sb-latest-release';
  // Every file a button can point at. `shellbridge-agent-` is the
  // server agent, not the app: findFile() skips it, so a regex only has to describe the wanted file.
  var FILES = {
    'win-setup': { label: 'Windows setup', re: /-setup-x64\.exe$/i },
    'win-zip': { label: 'Windows zip', re: /-windows-x64\./i },
    'mac-arm64-dmg': { label: 'macOS (Apple Silicon) disk image', re: /-mac-arm64\.dmg$/i },
    'mac-x64-dmg': { label: 'macOS (Intel) disk image', re: /-mac-x64\.dmg$/i },
    'mac-arm64-zip': { label: 'macOS (Apple Silicon) zip', re: /-macos-arm64\./i },
    'mac-x64-zip': { label: 'macOS (Intel) zip', re: /-macos-x64\./i },
    'linux-x64-deb': { label: 'Debian and Ubuntu package', re: /_amd64\.deb$/i },
    'linux-x64-rpm': { label: 'Fedora, RHEL and openSUSE package', re: /\.x86_64\.rpm$/i },
    'linux-x64-tgz': { label: 'Linux (x64) archive', re: /-linux-x64\./i },
    'linux-arm64-deb': { label: 'Debian and Ubuntu package', re: /_arm64\.deb$/i },
    'linux-arm64-rpm': { label: 'Fedora, RHEL and openSUSE package', re: /\.aarch64\.rpm$/i },
    'linux-arm64-tgz': { label: 'Linux (ARM64) archive', re: /-linux-arm64\./i },
    'android': { label: 'Android', re: /-android(-unsigned)?\.apk$/i }
  };
  // Per platform card: the installers (main buttons) and the archive. The first of `any` that exists
  // is what the home page's "Download for ..." button uses.
  var PLATFORMS = {
    'windows-x64': { label: 'Windows', any: ['win-setup', 'win-zip'] },
    'macos-arm64': { label: 'macOS (Apple Silicon)', any: ['mac-arm64-dmg', 'mac-arm64-zip'] },
    'macos-x64': { label: 'macOS (Intel)', any: ['mac-x64-dmg', 'mac-x64-zip'] },
    'linux-x64': { label: 'Linux (x64)', any: ['linux-x64-deb', 'linux-x64-rpm', 'linux-x64-tgz'] },
    'linux-arm64': { label: 'Linux (ARM64)', any: ['linux-arm64-deb', 'linux-arm64-rpm', 'linux-arm64-tgz'] },
    'android': { label: 'Android', any: ['android'] }
  };
  var INSTALLERS = /(setup-x64\.exe|\.dmg|\.deb|\.rpm)$/i;

  function detect() {
    var ua = navigator.userAgent || '', p = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    var s = (p + ' ' + ua).toLowerCase();
    if (/android/.test(s)) return 'android';
    if (/iphone|ipad|ipod/.test(s)) return null;
    if (/mac/.test(s)) return 'macos-arm64'; // the browser cannot tell Apple Silicon from Intel; refined below when possible
    if (/win/.test(s)) return 'windows-x64';
    if (/linux|x11|cros/.test(s)) return /aarch64|arm/.test(s) ? 'linux-arm64' : 'linux-x64';
    return null;
  }

  function refineMac(key, cb) {
    if (key !== 'macos-arm64' || !navigator.userAgentData || !navigator.userAgentData.getHighEntropyValues) return cb(key);
    navigator.userAgentData.getHighEntropyValues(['architecture']).then(function (v) {
      cb(v.architecture === 'x86' ? 'macos-x64' : key);
    }, function () { cb(key); });
  }

  function findFile(assets, id) {
    for (var i = 0; i < assets.length; i++) if (!/^shellbridge-agent-/i.test(assets[i].name) && FILES[id].re.test(assets[i].name)) return assets[i];
    return null;
  }
  function find(assets, key) {
    var any = PLATFORMS[key].any;
    for (var i = 0; i < any.length; i++) { var a = findFile(assets, any[i]); if (a) return a; }
    return null;
  }
  function byName(assets, name) {
    for (var i = 0; i < assets.length; i++) if (assets[i].name === name) return assets[i];
    return null;
  }
  function size(b) { return b >= 1048576 ? (b / 1048576).toFixed(b >= 10485760 ? 0 : 1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }

  function load() {
    try {
      var c = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if (c && c.assets && c.at && Date.now() - c.at < 600000) return Promise.resolve(c); // re-check every 10 minutes
    } catch (e) { /* storage blocked or bad cache */ }
    return fetch(API, { headers: { Accept: 'application/vnd.github+json' } }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      var rel = { at: Date.now(), tag: j.tag_name, url: j.html_url, assets: (j.assets || []).map(function (a) { return { name: a.name, size: a.size, url: a.browser_download_url }; }) };
      try { sessionStorage.setItem(KEY, JSON.stringify(rel)); } catch (e) { /* storage blocked */ }
      return rel;
    });
  }

  function apply(rel, mine) {
    var ver = rel.tag ? rel.tag.replace(/^v/i, '') : '';
    var sums = null;
    rel.assets.forEach(function (a) { if (/^SHA256SUMS/i.test(a.name)) sums = a; });

    document.querySelectorAll('[data-platform]').forEach(function (card) {
      var key = card.getAttribute('data-platform'), sha = card.querySelector('[data-sha]'), meta = card.querySelector('[data-meta]');
      var shown = [], names = [];
      card.querySelectorAll('[data-dl]').forEach(function (btn) {
        var id = btn.getAttribute('data-dl'), a = FILES[id] && findFile(rel.assets, id);
        if (!a) { btn.hidden = true; return; }
        btn.hidden = false; btn.href = a.url; btn.removeAttribute('target');
        btn.title = a.name + ' \u00b7 ' + size(a.size);
        var sz = btn.querySelector('[data-size]'); if (sz) sz.textContent = size(a.size);
        shown.push(btn); names.push(a.name + ' (' + size(a.size) + ')');
      });
      // The archive is the main button only when the release has no installer for this card.
      var hasInstaller = shown.some(function (b) { return INSTALLERS.test(b.href); });
      shown.forEach(function (b) { b.classList.toggle('btn-primary', !hasInstaller || INSTALLERS.test(b.href)); });
      var actions = card.querySelector('.dl-actions');
      if (shown.length) {
        if (meta) meta.textContent = 'v' + ver + ' \u00b7 ' + names.join(' \u00b7 ');
        if (sha && sums) { sha.href = sums.url; sha.hidden = false; }
        if (key === mine) card.classList.add('main');
      } else {
        var off = document.createElement('span');
        off.className = 'btn'; off.setAttribute('aria-disabled', 'true'); off.textContent = 'Coming soon';
        off.style.opacity = '.6'; off.style.cursor = 'not-allowed';
        if (actions) actions.appendChild(off);
        if (meta) meta.textContent = 'Not in the latest release yet';
        if (sha) sha.hidden = true;
      }
    });

    document.querySelectorAll('[data-script]').forEach(function (el) {
      el.hidden = !byName(rel.assets, el.getAttribute('data-script'));
    });

    var hit = mine && find(rel.assets, mine);
    document.querySelectorAll('[data-dl-primary]').forEach(function (b) {
      if (hit) { b.href = hit.url; b.textContent = 'Download for ' + PLATFORMS[mine].label + (ver ? ' \u00b7 v' + ver : ''); }
      else { b.href = (b.getAttribute('data-all') || 'features/download.html'); b.textContent = 'See all downloads' + (ver ? ' \u00b7 v' + ver : ''); }
    });

    var st = document.getElementById('dl-status');
    if (st) st.textContent = 'Latest release' + (ver ? ': v' + ver : '') + '. Each button downloads the file directly.';

    var has = {
      'windows-x64': !!find(rel.assets, 'windows-x64'), 'android': !!find(rel.assets, 'android'),
      'macos': !!(find(rel.assets, 'macos-arm64') || find(rel.assets, 'macos-x64')),
      'linux': !!(find(rel.assets, 'linux-x64') || find(rel.assets, 'linux-arm64'))
    };
    var names = { 'windows-x64': 'Windows', 'android': 'Android', 'macos': 'macOS', 'linux': 'Linux' };
    document.querySelectorAll('[data-badge]').forEach(function (b) {
      var k = b.getAttribute('data-badge');
      b.classList.toggle('soon', !has[k]);
      b.querySelector('span').textContent = names[k] + (has[k] ? '' : ': coming soon');
    });
  }

  var mineKey = detect();
  refineMac(mineKey, function (mine) {
    load().then(function (rel) { apply(rel, mine); }).catch(function () { /* keep the static releases-page links */ });
  });
})();
