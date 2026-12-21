/* Two read-only tools for AI agents in browsers that support WebMCP (document.modelContext). Nothing happens in other browsers. */
(function () {
  'use strict';
  var ctx = document.modelContext || navigator.modelContext;
  if (!ctx || typeof ctx.registerTool !== 'function') return;
  var features = null;

  function load() {
    features = features || fetch('/features.json').then(function (r) {
      if (!r.ok) throw new Error('The feature list could not be read.');
      return r.json();
    }).then(function (d) { return d.features; }).catch(function (e) { features = null; throw e; });
    return features;
  }

  function register(tool) {
    try { Promise.resolve(ctx.registerTool(tool)).catch(function () { /* not allowed on this page */ }); } catch (e) { /* older draft of the API */ }
  }

  register({
    name: 'search_features',
    description: 'Search what Shellbridge, an SSH client for Windows, macOS, Linux and Android, can do. Returns matching features with a description and the page that explains them.',
    inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'Words to look for, for example "port forwarding"' } }, required: ['query'] },
    annotations: { readOnlyHint: true },
    execute: function (input) {
      var words = String(input && input.query || '').toLowerCase().split(/\s+/).filter(Boolean);
      return load().then(function (list) {
        var found = list.filter(function (f) {
          var text = (f.name + ' ' + f.area + ' ' + f.description).toLowerCase();
          return words.length > 0 && words.every(function (w) { return text.indexOf(w) >= 0; });
        });
        return JSON.stringify({ total: found.length, features: found.slice(0, 10) });
      });
    }
  });

  register({
    name: 'get_download_page',
    description: 'Get the address where Shellbridge can be downloaded for a system, and where the checksums are.',
    inputSchema: { type: 'object', properties: { system: { type: 'string', enum: ['windows', 'macos', 'linux', 'android'] } }, required: ['system'] },
    annotations: { readOnlyHint: true },
    execute: function (input) {
      return Promise.resolve(JSON.stringify({
        system: input && input.system,
        page: 'https://shellbridge.site/features/download.html',
        releasesAndChecksums: 'https://github.com/nRafinia/Shellbridge.Release/releases/latest'
      }));
    }
  });
})();
