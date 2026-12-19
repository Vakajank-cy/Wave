/* Update check for Vakajank-cy's web apps (one file, no libraries).
   Usage, before the end of the body: set window.UPDATE_CHECK = { repo, version, name, file }
   in one script tag, then put this file in the next one (inject.py does both).
   Once a day it asks GitHub for the latest release. When it is newer, a small bar at the
   bottom offers the download: the .html file when the page was opened from a file,
   otherwise the release page (apps, installers). Nothing about the user is sent. */
(function () {
  'use strict';
  var cfg = window.UPDATE_CHECK;
  if (!cfg || !window.fetch) return;
  var KEY = 'updateCheck:' + cfg.repo;
  var lang = (document.documentElement.lang || navigator.language || 'en').slice(0, 2).toLowerCase();
  var T = function (l, e, r) { return lang === 'lt' ? l : lang === 'ru' ? r : e; };

  function newer(a, b) {
    var pa = String(a).replace(/^v/, '').split(/[.-]/), pb = String(b).replace(/^v/, '').split(/[.-]/);
    for (var i = 0; i < 3; i++) {
      var x = parseInt(pa[i], 10) || 0, y = parseInt(pb[i], 10) || 0;
      if (x !== y) return x > y;
    }
    return false;
  }

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }

  function show(rel) {
    var latest = String(rel.tag_name || '').replace(/^v/, '');
    var href = rel.html_url;
    if (location.protocol === 'file:' && cfg.file) {
      (rel.assets || []).forEach(function (a) { if (a.name === cfg.file) href = a.browser_download_url; });
    }
    var bar = document.createElement('div');
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483647;display:flex;gap:12px;align-items:center;' +
      'max-width:calc(100% - 24px);padding:10px 12px 10px 16px;border-radius:14px;background:rgba(28,28,30,.94);color:#fff;' +
      'font:14px/1.3 -apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35);backdrop-filter:blur(12px)';
    var text = document.createElement('span');
    text.textContent = T('Yra nauja ' + cfg.name + ' versija: ' + latest, cfg.name + ' ' + latest + ' is available', 'Доступна новая версия ' + cfg.name + ': ' + latest);
    var go = document.createElement('a');
    go.href = href; go.target = '_blank'; go.rel = 'noopener';
    go.textContent = T('Atsisiųsti', 'Download', 'Скачать');
    go.style.cssText = 'color:#fff;background:#0a84ff;padding:6px 12px;border-radius:9px;text-decoration:none;font-weight:600;white-space:nowrap';
    var x = document.createElement('button');
    x.textContent = '✕';
    x.setAttribute('aria-label', T('Uždaryti', 'Close', 'Закрыть'));
    x.style.cssText = 'background:none;border:0;color:#aaa;font-size:16px;cursor:pointer;padding:4px';
    x.onclick = function () { save({ last: Date.now(), skip: latest }); bar.remove(); };
    bar.appendChild(text); bar.appendChild(go); bar.appendChild(x);
    document.body.appendChild(bar);
  }

  function check() {
    var s = load();
    if (s.last && Date.now() - s.last < 20 * 3600 * 1000 && !cfg.force) {
      if (s.latest && newer(s.latest, cfg.version) && s.skip !== s.latest && s.rel) show(s.rel);
      return;
    }
    fetch('https://api.github.com/repos/' + cfg.repo + '/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rel) {
        if (!rel || !rel.tag_name) return;
        var latest = String(rel.tag_name).replace(/^v/, '');
        var small = { tag_name: rel.tag_name, html_url: rel.html_url, assets: (rel.assets || []).map(function (a) { return { name: a.name, browser_download_url: a.browser_download_url }; }) };
        save({ last: Date.now(), latest: latest, skip: s.skip, rel: small });
        if (newer(latest, cfg.version) && s.skip !== latest) show(small);
      })
      .catch(function () { });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(check, 4000); });
  else setTimeout(check, 4000);
  window.checkForUpdatesNow = function () { cfg.force = true; check(); };
})();
