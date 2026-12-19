/* Install App button: Android, tablets, desktop Chrome/Edge, and iPhone/iPad.
   Add to every page, just before </body>:
   <script src="/install.js" defer></script>
*/
(function () {
  var APP_NAME = document.querySelector('meta[name="application-name"]')?.content || document.title || 'this app';

  // Already opened from the home screen: show nothing.
  var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone) return;

  // Offline support and the Android install check both need the service worker.
  if ('serviceWorker' in navigator) {
    addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }

  var ua = navigator.userAgent;
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/.test(ua);
  var deferred = null;

  var css = document.createElement('style');
  css.textContent =
    '.ia-btn{position:fixed;z-index:2147483000;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));display:none;align-items:center;gap:10px;' +
    'padding:14px 20px;border:0;border-radius:999px;background:#111;color:#fff;font:600 16px/1 system-ui,-apple-system,sans-serif;' +
    'box-shadow:0 8px 24px rgba(0,0,0,.25);cursor:pointer}.ia-btn svg{width:20px;height:20px}' +
    '.ia-btn.show{display:inline-flex}.ia-x{margin-left:6px;opacity:.7;font-size:20px;line-height:1;padding:0 2px}' +
    '.ia-sheet{position:fixed;inset:0;z-index:2147483001;display:none;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45)}' +
    '.ia-sheet.show{display:flex}.ia-card{width:min(480px,100%);background:#fff;color:#111;border-radius:20px 20px 0 0;' +
    'padding:24px 22px calc(24px + env(safe-area-inset-bottom));font:16px/1.5 system-ui,-apple-system,sans-serif}' +
    '.ia-card h2{margin:0 0 12px;font-size:20px}.ia-card ol{margin:0 0 18px;padding-left:22px}.ia-card li{margin:8px 0}' +
    '.ia-card b{white-space:nowrap}.ia-ok{width:100%;padding:14px;border:0;border-radius:12px;background:#111;color:#fff;font:600 16px system-ui,sans-serif}' +
    '@media(min-width:700px){.ia-sheet{align-items:center}.ia-card{border-radius:20px}}' +
    '@media(prefers-color-scheme:dark){.ia-card{background:#1c1c1e;color:#fff}.ia-ok,.ia-btn{background:#fff;color:#111}}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.className = 'ia-btn';
  btn.type = 'button';
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14"/></svg>' +
    '<span>Install app</span><span class="ia-x" aria-label="Hide" role="button">&times;</span>';

  var sheet = document.createElement('div');
  sheet.className = 'ia-sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');

  var shareIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linecap="round" style="vertical-align:-3px"><path d="M12 3v13M7 8l5-5 5 5M5 12v8h14v-8"/></svg>';
  var steps = isIOS
    ? '<h2>Add ' + esc(APP_NAME) + ' to your Home Screen</h2><ol>' +
      '<li>Tap the <b>Share</b> button ' + shareIcon + ' (bottom of the screen on iPhone, top on iPad).</li>' +
      '<li>Scroll down and tap <b>Add to Home Screen</b>.</li>' +
      '<li>Tap <b>Add</b>. The app icon appears on your Home Screen.</li></ol>'
    : '<h2>Install ' + esc(APP_NAME) + '</h2><ol>' +
      '<li>Tap the browser menu <b>&#8942;</b> (top right) or <b>&#9776;</b> (bottom).</li>' +
      '<li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li>' +
      '<li>Tap <b>Install</b>. The app icon appears on your home screen.</li></ol>';
  sheet.innerHTML = '<div class="ia-card">' + steps + '<button class="ia-ok" type="button">Got it</button></div>';

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function show() { if (!sessionStorage.getItem('ia-hidden')) btn.classList.add('show'); }
  function hide() { btn.classList.remove('show'); }

  btn.addEventListener('click', function (e) {
    if (e.target.classList.contains('ia-x')) { sessionStorage.setItem('ia-hidden', '1'); hide(); return; }
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.finally(function () { deferred = null; hide(); });
    } else {
      sheet.classList.add('show');
    }
  });
  sheet.addEventListener('click', function (e) {
    if (e.target === sheet || e.target.classList.contains('ia-ok')) sheet.classList.remove('show');
  });

  // Chrome, Edge, Samsung Internet on Android, tablets and computers: one-tap install.
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; show(); });
  addEventListener('appinstalled', hide);

  function mount() {
    document.body.appendChild(btn);
    document.body.appendChild(sheet);
    // iPhone and iPad: Apple allows no install prompt, so the button opens the steps.
    if (isIOS) show();
    // Android browsers without a prompt (Firefox, Opera, etc.): show steps after a moment.
    else if (isAndroid) setTimeout(function () { if (!deferred) show(); }, 3000);
  }
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);
})();
