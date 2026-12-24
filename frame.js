// Shows a storage bins app full screen and remembers this phone's sign-in.
(function () {
  var app = document.documentElement.dataset.app, key = 'bins-' + app, base = '', idOf = /^[\w-]{20,200}$/;
  var box = document.getElementById('box');
  var good = function (t) { return /^[a-f0-9]{64}$/.test(t || ''); };
  function note(t) { box.innerHTML = '<p></p><button>Try again</button>'; box.firstChild.textContent = t; box.lastChild.onclick = function () { location.reload(); }; }
  function saved() { try { return localStorage.getItem(key) || ''; } catch (e) { return ''; } }
  function show(t) {
    var f = document.createElement('iframe');
    f.title = document.title;
    f.allow = 'clipboard-write';
    f.src = base + '?f=1' + (good(t) ? '&t=' + t : '');
    box.innerHTML = '';
    box.appendChild(f);
  }
  addEventListener('message', function (e) {
    if (!/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(e.origin) || !e.data || e.data.storageBins !== 1) return;
    try { if (good(e.data.token)) localStorage.setItem(key, e.data.token); else localStorage.removeItem(key); } catch (x) {}
  });
  // The shared page: the link itself says whose app to open, so nothing about anyone is stored on this site.
  if (app === 'my') {
    addEventListener('hashchange', function () { location.reload(); });
    var id = location.hash.slice(1);
    if (!idOf.test(id)) {
      box.innerHTML = '<form><p>Paste your phone link or web app link.</p><input aria-label="Link" required><button>Open</button></form>';
      box.firstChild.onsubmit = function (e) {
        e.preventDefault();
        var v = this.querySelector('input').value.trim(), m = v.match(/\/s\/([\w-]+)\/exec/) || v.match(/#([\w-]+)$/);
        if (m && idOf.test(m[1])) location.hash = m[1]; else this.firstChild.textContent = 'That link does not look right. Copy the whole thing.';
      };
      return;
    }
    key = 'bins-' + id;
    base = 'https://script.google.com/macros/s/' + id + '/exec';
    return show(saved());
  }
  var s = document.createElement('script');
  s.src = '../settings.js?' + Date.now();
  s.onerror = function () { note('No connection. Check your signal.'); };
  s.onload = function () {
    base = ((window.BIN_APPS || {})[app] || '').trim();
    if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(base)) return note('This app has not been connected yet.');
    show(saved());
  };
  document.head.appendChild(s);
})();
