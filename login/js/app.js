{
const app = document.getElementById("app"), detail = document.getElementById("detail"), toast = document.getElementById("toast");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rupees = n => "₹" + n.toLocaleString("en-IN");
const clock = m => `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, "0")} ${m < 720 ? "am" : "pm"}`;
const hourOf = h => `${(h + 11) % 12 + 1} ${h < 12 ? "am" : "pm"}`;
const sum = (list, key) => list.reduce((t, x) => t + x[key], 0);
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  arrow: svg('<path d="M5 12h14M12 5l7 7-7 7"/>'),
  back: svg('<path d="M19 12H5M12 19l-7-7 7-7"/>'),
  user: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>'),
  home: svg('<path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>'),
  customers: svg('<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6"/>'),
  qr: svg('<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3z"/>'),
  alerts: svg('<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0"/>'),
  out: svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>')
};
const TABS = [["home", "Home"], ["customers", "Customers"], ["qr", "My QR"], ["alerts", "Alerts"]];

/* Screens. The address says which one: #yvr is YVR Cafe's sign-in, #yvr-home is its portal. */
function picker() {
  document.title = "AIQR demo client portal";
  app.innerHTML = `<main class="scene pick"><section class="sheet">
    <header><img class="logo" src="img/logo.webp" alt="AIQR"><h1>Choose a demo business</h1>
    <p>Its sign-in details will be filled in for you.</p></header>
    <ul>${BUSINESSES.map(b => `<li><a href="#${b.id}"><b>${esc(b.name)}</b><span>${esc(b.kind)}</span>${ICON.arrow}</a></li>`).join("")}</ul>
  </section></main>`;
}

function signIn(b) {
  document.title = `${b.name} sign in | AIQR demo`;
  app.innerHTML = `<main class="scene"><section class="card">
    <header><img class="logo" src="img/logo.webp" alt="AIQR">
      <p class="badge">${ICON.user}Demo client portal</p>
      <h1>Client sign in</h1><p class="biz">${esc(b.name)}</p></header>
    <form id="signin">
      <label for="user">Client username / email</label>
      <input id="user" value="${esc(b.user)}" readonly autocomplete="off" spellcheck="false">
      <label for="pass">Client password</label>
      <div class="pass"><input id="pass" class="masked" value="${esc(b.pass)}" readonly autocomplete="off" spellcheck="false">
        <button type="button" id="peek" aria-pressed="false" aria-label="Show password">Show</button></div>
      <button class="go" id="enter">Enter client portal ${ICON.arrow}</button>
    </form>
    <p class="note">Demo login, already filled in. The portal shows sample data.</p>
    <a class="other" href="#">Choose another business</a>
  </section></main>`;
  document.getElementById("signin").addEventListener("submit", e => { e.preventDefault(); location.hash = b.id + "-home"; });
  document.getElementById("peek").addEventListener("click", e => {
    const hidden = document.getElementById("pass").classList.toggle("masked");
    e.target.textContent = hidden ? "Show" : "Hide";
    e.target.setAttribute("aria-pressed", !hidden);
    e.target.setAttribute("aria-label", hidden ? "Show password" : "Hide password");
  });
  document.getElementById("enter").focus({ preventScroll: true });
}

function portal(b, tab) {
  const data = sampleFor(b), label = TABS.find(t => t[0] === tab)[1];
  document.title = `${label} | ${b.name} demo portal`;
  app.innerHTML = `<div class="portal">
    <nav aria-label="Portal"><a class="brand" href="#${b.id}-home"><img src="img/logo.webp" alt=""><span>${esc(b.name)}<small>${esc(b.kind)}</small></span></a>
      <div class="tabs">${TABS.map(([k, l]) => `<a href="#${b.id}-${k}"${k === tab ? ' aria-current="page"' : ""}>${ICON[k]}<span>${l}</span></a>`).join("")}</div>
      <a class="out" href="#${b.id}">${ICON.out}<span>Log out</span></a></nav>
    <main><p class="sample"><b>Demo.</b> Every customer and number here is made up. <a href="#">Other businesses</a></p>
      <h1>${tab === "home" ? esc(b.name) : label}</h1>${VIEW[tab](b, data)}</main></div>`;
  if (tab === "customers") wireCustomers(b, data);
  if (tab === "qr") document.getElementById("copy").addEventListener("click", () => copy(SCAN_BASE + b.scan));
}

const VIEW = {
  home(b, { visits, week }) {
    const hours = {}, from = {};
    visits.forEach(v => { const h = Math.floor(v.minute / 60); hours[h] = (hours[h] || 0) + 1; from[v.from] = (from[v.from] || 0) + 1; });
    const busy = +Object.entries(hours).sort((a, z) => z[1] - a[1])[0][0], top = Math.max(...week);
    const sources = Object.entries(from).sort((a, z) => z[1] - a[1]);
    return `<dl class="stats">
        <div><dt>Customer visits today</dt><dd>${visits.length}</dd></div>
        <div><dt>${b.billLabel === "Bill" ? "Total bill today" : esc(b.billLabel) + " today"}</dt><dd>${rupees(sum(visits, "bill"))}</dd></div>
        <div><dt>Offer points</dt><dd>${sum(visits, "offer").toLocaleString("en-IN")}</dd></div>
        <div><dt>Spin points</dt><dd>${sum(visits, "spin")}</dd></div></dl>
      <div class="two"><section><h2>Visits in the last 7 days</h2>
        <ol class="week">${week.map((n, i) => `<li${i === 6 ? ' class="now"' : ""}><b>${n}</b><i style="height:${n / top * 100}%"></i><span>${i === 6 ? "Today" : DAYS[i]}</span></li>`).join("")}</ol>
        <p>${sum(week.map(n => ({ n })), "n")} visits this week. Busiest hour today: ${hourOf(busy)} to ${hourOf(busy + 1)}.</p></section>
      <section><h2>Where today's scans went</h2>
        <ul class="bars">${sources.map(([k, n]) => `<li><span>${k}</span><b>${n}</b><i><u style="width:${n / visits.length * 100}%"></u></i></li>`).join("")}</ul></section></div>
      <section><div class="head"><h2>Latest customers</h2><a href="#${b.id}-customers">View all ${visits.length}</a></div>${table(b, visits.slice(0, 5), false)}</section>`;
  },
  customers: (b, { visits }) => `<label class="find" for="find">Search by name or reward<input id="find" type="search" autocomplete="off"></label>
    <section id="rows">${table(b, visits, true)}</section>`,
  qr: b => `<div class="qr"><img src="../${b.id}.webp" width="864" height="1152" alt="${esc(b.name)} AIQR standee with its QR code">
    <div><h2>Your QR standee</h2><p>Customers scan this at the counter to open the ${esc(b.name)} page.</p>
      <p><a class="go" href="${SCAN_BASE + b.scan}" target="_blank" rel="noopener">Open the scan page ${ICON.arrow}</a></p>
      <button class="plain" id="copy">Copy scan link</button><p class="link">${SCAN_BASE + b.scan}</p></div></div>`,
  alerts: (b, { visits }) => `<section><ul class="feed">${visits.map(v => `<li><b>${v.spin ? "Spin win" : "New scan"}</b>
    <span>${v.spin ? `${esc(v.name)} won: ${esc(v.reward)}` : `${esc(v.name)} scanned and opened ${esc(v.from)}`}</span><time>${clock(v.minute)}</time></li>`).join("")}</ul></section>`
};

const table = (b, rows, open) => rows.length ? `<table><thead><tr><th>Customer</th><th class="wide">Reward</th><th>Time</th><th class="num">${esc(b.billLabel)}</th></tr></thead>
  <tbody>${rows.map(v => `<tr><td>${open ? `<button class="row" data-minute="${v.minute}" data-name="${esc(v.name)}">${esc(v.name)}</button>` : esc(v.name)}</td>
  <td class="wide">${esc(v.reward) || "No spin"}</td><td>${clock(v.minute)}</td><td class="num">${rupees(v.bill)}</td></tr>`).join("")}</tbody></table>`
  : `<p class="none">No customer matches that. Try a first name.</p>`;

function wireCustomers(b, { visits }) {
  const rows = document.getElementById("rows");
  document.getElementById("find").addEventListener("input", e => {
    const q = e.target.value.trim().toLowerCase();
    rows.innerHTML = table(b, visits.filter(v => (v.name + " " + v.reward).toLowerCase().includes(q)), true);
  });
  rows.addEventListener("click", e => {
    const hit = e.target.closest(".row"); if (!hit) return;
    const v = visits.find(x => x.name === hit.dataset.name && x.minute === +hit.dataset.minute);
    const facts = [["Phone", v.phone], ["Time today", clock(v.minute)], [b.billLabel, rupees(v.bill)], ["Offer points", v.offer],
      ["Spin points", v.spin || "None"], ["Reward", v.reward || "None"], ["Opened", v.from], ["Total visits", v.total]];
    detail.innerHTML = `<h2 id="detail-name">${esc(v.name)}</h2><dl>${facts.map(([k, x]) => `<div><dt>${esc(k)}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>
      <form method="dialog"><button class="plain">Close</button></form>`;
    detail.showModal();
  });
}

let timer;
function say(text) { toast.textContent = text; toast.className = "on"; clearTimeout(timer); timer = setTimeout(() => toast.className = "", 2200); }
async function copy(text) {
  try { await navigator.clipboard.writeText(text); say("Scan link copied"); }
  catch { say("Copying is blocked here. Select the link below instead."); }
}

function route() {
  if (detail.open) detail.close();
  const [id, tab] = location.hash.slice(1).split("-"), b = BUSINESSES.find(x => x.id === id);
  if (!b) picker(); else if (TABS.some(t => t[0] === tab)) portal(b, tab); else signIn(b);
  scrollTo(0, 0);
}
detail.addEventListener("click", e => { if (e.target === detail) detail.close(); });
addEventListener("hashchange", route);
route();
}
