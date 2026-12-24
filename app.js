/* DAILY.exe — a retro personal life tracker. All data stays in this device's localStorage. */
(() => {
"use strict";

/* ---------- storage ---------- */
const KEY = "questlog.v1";
const blank = () => ({ name: "", notes: [], debts: [], salary: { amount: 0, payday: 1, expenses: [] }, events: [], trips: [], games: {} });
let S;
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { S = blank(); }
S.salary = Object.assign(blank().salary, S.salary || {});
const save = () => { localStorage.setItem(KEY, JSON.stringify(S)); if (!save.q) { save.q = 1; queueMicrotask(() => { save.q = 0; checkAch(); }); } };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let CUR = "MAD";
const fmt = (n) => `${Math.round(n)} ${CUR}`;
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso(new Date());
const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
const toDate = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) : new Date(s);
const shortDate = (s) => { const d = toDate(s); return `${pad(d.getDate())} ${MONTHS[d.getMonth()]}`; };
const num = (v) => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : 0; };

const SW = window.SWEET;
function toast(msg, pri, cat) {
  if (!pri && toast._pri > Date.now()) return;
  if (pri) toast._pri = Date.now() + 2400;
  cat = cat || (/^LEVEL UP/.test(msg) ? "level" : /^UNLOCKED/.test(msg) ? "badge" : /^PERFECT/.test(msg) ? "perfect" : /^GOAL REACHED/.test(msg) ? "goal" : "");
  const nice = cat ? SW.say(cat) : "";
  if (!msg && !nice) return;
  if (msg) try { /^(ENTER|PICK|BAD|WRONG|CAN|NAME|ADD PEOPLE|PAID AN)/.test(msg) ? SFX.err() : /LEVEL UP|UNLOCKED|PERFECT|REACHED/.test(msg) ? SFX.win() : /DELETED|ERASED|REMOVED/.test(msg) ? SFX.del() : /^\+/.test(msg) ? SFX.coin() : SFX.ok(); } catch {}
  const t = $("#toast"); t.textContent = msg; if (nice) { const n = document.createElement("span"); n.className = msg ? "nice sub" : "nice"; n.textContent = nice; t.append(n); } t.classList.add("on");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("on"), pri || nice ? 2400 : 1600);
}

/* ---------- pixel sprites (drawn as SVG from tiny grids) ---------- */
const PAL = { k: "#000000", w: "#FFFFFF", m: "#5BD38A", g: "#2E8B57", p: "#FF6B6B", d: "#B23A3A", s: "#3D7BFF", y: "#FFB020", o: "#C47A00" };
function sprite(rows) {
  const h = rows.length, w = rows[0].length; let r = "";
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (PAL[c]) r += `<rect x="${x}" y="${y}" width="1.02" height="1.02" class="px-${c}" fill="${PAL[c]}"/>`; }));
  return `<svg class="sprite" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}
const SPR = {
  notes: sprite([
    "..kkkkkkkk..",
    "..kwwwwwwkk.",
    "..kwsssswkwk",
    "..kwwwwwwkkk",
    "..kwsssssswk",
    "..kwwwwwwwwk",
    "..kwssssswwk",
    "..kwwwwwwwwk",
    "..kwsssswwwk",
    "..kwwwwwwwwk",
    "..kkkkkkkkkk",
    "............"]),
  owed: sprite([
    "....kkkk....",
    "...kyyyyk...",
    "..kyyooyyk..",
    ".kyyokkoyyk.",
    ".kyyokyyyyk.",
    ".kyyyokkyyk.",
    ".kyyyyykoyk.",
    ".kyyokkooyk.",
    "..kyyooyyk..",
    "...kyyyyk...",
    "....kkkk....",
    "............"]),
  salary: sprite([
    "............",
    ".kkkkkkkkkk.",
    ".kggggggggk.",
    ".kgmmmmmmgk.",
    ".kgmkkkkmgk.",
    ".kgmkmmkmgk.",
    ".kgmkkkkmgk.",
    ".kgmmmmmmgk.",
    ".kggggggggk.",
    ".kkkkkkkkkk.",
    "............",
    "............"]),
  trips: sprite([
    "....kkkk....",
    "...k....k...",
    ".kkkkkkkkkk.",
    "kyyyyyyyyyyk",
    "kyykyyyykyyk",
    "kyykyyyykyyk",
    "kooooooooook",
    "kyykyyyykyyk",
    "kyykyyyykyyk",
    "kyyyyyyyyyyk",
    ".kkkkkkkkkk.",
    "..k......k.."]),
  calendar: sprite([
    "..k.....k...",
    ".kkkkkkkkkk.",
    ".kppppppppk.",
    ".kppppppppk.",
    ".kkkkkkkkkk.",
    ".kwwkwwkwwk.",
    ".kwwkwwkmmk.",
    ".kkkkkkkkkk.",
    ".kwwkmmkwwk.",
    ".kwwkwwkwwk.",
    ".kkkkkkkkkk.",
    "............"]),
};

/* ---------- modal ---------- */
function openModal(html, onMount, focusSel) {
  $("#sheet").innerHTML = html; $("#modal").classList.add("on"); $("#modal").setAttribute("aria-hidden", "false");
  onMount && onMount($("#sheet"));
  if (focusSel) { const f = $(focusSel); if (f) f.focus(); return; }
  const f = $("#sheet input, #sheet textarea"); if (f && !matchMedia("(pointer:coarse)").matches) f.focus();
}
function closeModal() { $("#modal").classList.remove("on"); $("#modal").setAttribute("aria-hidden", "true"); $("#sheet").innerHTML = ""; }
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
function confirmBox(msg, yes) {
  openModal(`<h3>ARE YOU SURE?</h3><p>${esc(msg)}</p><div class="actions"><button class="btn ghost" data-x>NO</button><button class="btn danger" data-y>YES</button></div>`, (s) => {
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-y]").onclick = () => { closeModal(); yes(); };
  });
}

/* ---------- drawer ---------- */
const drawer = $("#drawer"), scrim = $("#scrim");
const setDrawer = (on) => { drawer.classList.toggle("open", on); scrim.classList.toggle("on", on); drawer.setAttribute("aria-hidden", String(!on)); };
$("#menuBtn").onclick = () => setDrawer(true);
$("#closeDrawer").onclick = () => setDrawer(false);
scrim.onclick = () => setDrawer(false);
drawer.addEventListener("click", (e) => { if (e.target.tagName === "A") setDrawer(false); });

/* ---------- computed ---------- */
function debtTotals(dir) {
  const by = {};
  S.debts.filter((d) => d.dir === dir).forEach((d) => { by[d.person] = (by[d.person] || 0) + d.amount; });
  const people = Object.entries(by).filter(([, v]) => Math.abs(v) > 0.001).sort((a, b) => b[1] - a[1]);
  return { people, total: people.reduce((a, [, v]) => a + v, 0) };
}
function cycle() {
  const pd = Math.min(Math.max(parseInt(S.salary.payday) || 1, 1), 28);
  const now = new Date(); now.setHours(0, 0, 0, 0);
  let start = new Date(now.getFullYear(), now.getMonth(), pd);
  if (start > now) start = new Date(now.getFullYear(), now.getMonth() - 1, pd);
  const next = new Date(start.getFullYear(), start.getMonth() + 1, pd);
  const spent = S.salary.expenses.filter((e) => e.date >= iso(start)).reduce((a, e) => a + e.amount, 0);
  const days = Math.round((next - now) / 864e5);
  return { start, next, spent, left: S.salary.amount - spent, days };
}

/* ---------- views ---------- */
const views = {};
const HOUSE = `<svg viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M4 1h2v1h1v1h1v1h1v1H8v4H6V6H4v3H2V5H1V4h1V3h1V2h1z"/></svg>`;
const head = (title, extra = "") => `<div class="phead"><a class="hbtn" href="#/" aria-label="Home">${HOUSE}</a><h1>${title}</h1>${extra}</div>`;

views.home = () => {
  const inn = debtTotals("in").total, out = debtTotals("out").total;
  const c = cycle(), lv = lvl();
  const up = S.events.filter((e) => e.date >= today()).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")))[0];
  const open = S.lists.reduce((a, l) => a + l.items.filter((i) => !i.done).length, 0);
  const saved = S.goals.reduce((a, g) => a + gSaved(g), 0);
  const tile = (href, spr, title, sub) => `<a class="tile" href="${href}">${spr}<h2>${title}</h2><small>${sub}</small></a>`;
  return `
    <section class="hero">${SW.hello() ? `<p class="press">${SW.icon().repeat(3)}</p>
    <h1 class="hello nice">${SW.hello()}</h1>` : `<p class="press blink">PRESS START</p>
    <h1 class="hello">HI, ${esc((S.name || "PLAYER").toUpperCase())}</h1>`}
    <a class="lvbar" href="#/quests"><b>LV ${lv.L}</b><span class="hp"><i style="width:${lv.pct}%"></i></span><span>${lv.into}/${lv.need} XP</span></a></section>
    <div class="grid">
      ${tile("#/notes", SPR.notes, "NOTES", open ? `${open} TO DO` : plural(S.notes.length, "NOTE"))}
      ${tile("#/owed", SPR.owed, "OWED", inn && out ? `+${Math.round(inn)} / -${Math.round(out)}` : inn ? `+${fmt(inn)}` : out ? `-${fmt(out)}` : "ALL CLEAR")}
      ${tile("#/salary", SPR.salary, "SALARY", S.salary.amount ? `${fmt(c.left)} LEFT` : S.goals.length ? `${fmt(saved)} SAVED` : "SET UP")}
      ${tile("#/trips", SPR.trips, "TRIPS", (S.trips || []).length ? plural(S.trips.length, "TRIP") : "SPLIT COSTS")}
      ${tile("#/calendar", SPR.calendar, "CALENDAR", up ? `${shortDate(up.date)} · ${esc(up.title)}` : "NO EVENTS")}
      ${tile("#/games", GSPR.pad, "GAMES", "6 GAMES")}
    </div>`;
};

/* NOTES */
views.notes = () => {
  const list = [...S.notes].sort((a, b) => b.updated - a.updated);
  return `<section class="panel">${head("NOTES")}
    <div class="row spread"><span class="label">${list.length} NOTE${list.length === 1 ? "" : "S"}</span><button class="btn small" data-act="newNote">+ NEW NOTE</button></div>
    ${list.length ? `<div class="notes">${list.map((n) => `
      <button class="note" data-act="editNote" data-id="${n.id}">${SPR.notes}
        <h4>${esc(n.title || "UNTITLED")}</h4><p>${esc(n.body)}</p><time>${shortDate(n.updated)}</time></button>`).join("")}</div>`
      : `<div class="empty mt"><b>NO NOTES YET</b>Write down ideas, to-dos, anything.</div>`}
  </section>`;
};
function noteEditor(id) {
  const n = S.notes.find((x) => x.id === id) || { title: "", body: "" };
  openModal(`<h3>${id ? "EDIT NOTE" : "NEW NOTE"}</h3>
    <div class="field"><span class="label">Title</span><input id="nt" value="${esc(n.title)}" maxlength="80"></div>
    <div class="field"><span class="label">Note</span><textarea id="nb">${esc(n.body)}</textarea></div>
    <div class="actions">${id ? `<button class="btn danger" data-del>DELETE</button>` : `<button class="btn ghost" data-x>CANCEL</button>`}<button class="btn" data-ok>SAVE</button></div>`, (s) => {
    s.querySelector("[data-x]")?.addEventListener("click", closeModal);
    s.querySelector("[data-del]")?.addEventListener("click", () => confirmBox("Delete this note?", () => { S.notes = S.notes.filter((x) => x.id !== id); save(); render(); toast("NOTE DELETED"); }));
    s.querySelector("[data-ok]").onclick = () => {
      const title = $("#nt").value.trim(), body = $("#nb").value.trim();
      if (!title && !body) return closeModal();
      if (id) Object.assign(n, { title, body, updated: Date.now() });
      else S.notes.push({ id: uid(), title, body, updated: Date.now() });
      save(); closeModal(); render(); toast("SAVED", false, id ? "noteEdit" : "noteNew");
    };
  });
}

/* OWED */
let owedTab = "in";
views.owed = (person) => {
  if (person) return owedPerson(decodeURIComponent(person));
  const { people, total } = debtTotals(owedTab);
  const isIn = owedTab === "in";
  return `<section class="panel">${head("OWED")}
    <div class="tabs ${isIn ? "" : "neg"}"><button class="${isIn ? "on" : ""}" data-act="tab" data-tab="in">THEY OWE ME</button><button class="${isIn ? "" : "on"}" data-act="tab" data-tab="out">I OWE</button></div>
    <div class="row spread"><div><div class="big ${isIn ? "" : "neg"}">${fmt(total)}</div>
      <div class="label">${people.length} ${isIn ? (people.length === 1 ? "PERSON OWES YOU" : "PEOPLE OWE YOU") : (people.length === 1 ? "PERSON TO PAY" : "PEOPLE TO PAY")}</div></div>
      <button class="btn small ${isIn ? "" : "pink"}" data-act="addDebt">+ ADD</button></div>
    ${people.length ? `<div class="list">${people.map(([p, v]) => `
      <a class="item" href="#/owed/${encodeURIComponent(p)}"><span class="name">${esc(p)}</span><span class="amt ${isIn ? "" : "neg"}">${fmt(v)}</span><span class="chev">›</span></a>`).join("")}</div>`
      : `<div class="empty mt"><b>${isIn ? "NOBODY OWES YOU" : "YOU OWE NOTHING"}</b>Tap + ADD to log money lent or borrowed.</div>`}
  </section>`;
};
function owedPerson(p) {
  const rows = S.debts.filter((d) => d.person === p).sort((a, b) => b.date.localeCompare(a.date) || b.ts - a.ts);
  const bal = (dir) => rows.filter((r) => r.dir === dir).reduce((a, r) => a + r.amount, 0);
  const inn = bal("in"), out = bal("out");
  return `<section class="panel">${head(esc(p.toUpperCase()), `<a class="btn small ghost" href="#/owed">BACK</a>`)}
    <div class="row spread">
      <div><div class="label">Owes you</div><div class="big">${fmt(inn)}</div></div>
      <div style="text-align:right"><div class="label">You owe</div><div class="big neg">${fmt(out)}</div></div></div>
    <div class="actions"><button class="btn small" data-act="addDebt" data-person="${esc(p)}">+ ADD</button>
      <button class="btn small ghost" data-act="payBack" data-person="${esc(p)}">PAID BACK</button></div>
    <div class="label mt">History</div>
    <div class="list">${rows.map((r) => `
      <div class="item"><div style="flex:1"><div class="name">${r.amount < 0 ? "REPAID" : r.dir === "in" ? "LENT" : "BORROWED"}${r.note ? " · " + esc(r.note) : ""}</div>
        <div class="meta">${shortDate(r.date)} · ${r.dir === "in" ? "they owe me" : "I owe"}</div></div>
        <span class="amt ${r.dir === "out" ? "neg" : ""}">${r.amount < 0 ? "-" : "+"}${fmt(Math.abs(r.amount))}</span>
        <button class="x" data-act="delDebt" data-id="${r.id}" aria-label="Delete">×</button></div>`).join("") || `<div class="empty">No history.</div>`}</div>
  </section>`;
}
function debtForm(person = "", repay = false) {
  const known = [...new Set(S.debts.map((d) => d.person))];
  const dir = owedTab;
  openModal(`<h3>${repay ? "PAID BACK" : "ADD MONEY"}</h3>
    <div class="tabs" id="dirTabs"><button data-d="in" class="${dir === "in" ? "on" : ""}">${repay ? "THEY PAID ME" : "THEY OWE ME"}</button><button data-d="out" class="${dir === "out" ? "on" : ""}">${repay ? "I PAID THEM" : "I OWE"}</button></div>
    <div class="field"><span class="label">Person</span><input id="dp" value="${esc(person)}" maxlength="30" placeholder="New name or pick below"></div>
    ${known.length ? `<div class="chips quick" id="dpc">${known.map((k) => `<button type="button" class="opt ${k === person ? "on" : ""}" data-p="${esc(k)}">${esc(k)}</button>`).join("")}</div>` : ""}
    <div class="field mt"><span class="label">Amount (${CUR})</span><input id="da" class="amount" inputmode="decimal" placeholder="0"></div>
    ${cashPad()}
    <div class="field mt"><span class="label">Note (optional)</span><input id="dn" maxlength="60"></div>
    <div class="field"><span class="label">Date</span><input id="dd" type="date" value="${today()}"></div>
    <div class="sfoot"><div><span class="label">TOTAL</span><b id="dtot">0 ${CUR}</b></div><button class="btn ghost" data-x>CANCEL</button><button class="btn" data-ok>SAVE</button></div>`, (s) => {
    let d = dir;
    s.querySelectorAll("#dpc [data-p]").forEach((b) => (b.onclick = () => { $("#dp").value = b.dataset.p; s.querySelectorAll("#dpc [data-p]").forEach((x) => x.classList.toggle("on", x === b)); }));
    const tot = () => { $("#dtot").textContent = fmt(num($("#da").value)); };
    $("#da").addEventListener("input", tot); wireCash(s, $("#da"), tot);
    s.querySelectorAll("#dirTabs button").forEach((b) => (b.onclick = () => { d = b.dataset.d; s.querySelectorAll("#dirTabs button").forEach((x) => x.classList.toggle("on", x === b)); }));
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-ok]").onclick = () => {
      const p = $("#dp").value.trim(), a = num($("#da").value);
      if (!p || a <= 0) return toast("NAME + AMOUNT");
      S.debts.push({ id: uid(), person: p, dir: d, amount: repay ? -a : a, note: $("#dn").value.trim(), date: $("#dd").value || today(), ts: Date.now() });
      save(); closeModal(); render(); toast("SAVED", false, repay ? "back" : d === "out" ? "iowe" : "owed");
    };
  });
}

/* ---------- CASH PAD: pixel dirham bills & coins, tap to add ---------- */
const MONEY = (() => {
  const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  const T = (x, y, s, f, t, a = "middle") => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="${a}" font-family="'Press Start 2P',monospace">${t}</text>`;
  const BC = {
    20: { light: "#EBDFF6", mid: "#B994D9", band: "#6B40A1", soft: "#CDAEE8", feat: "#9CCBE0", ink: "#3A1F5C", face: "#E4D4F1" },
    50: { light: "#DFF1DF", mid: "#8FCB8F", band: "#3F8F5A", soft: "#AEDFAE", feat: "#EBDA8C", ink: "#0F4A2E", face: "#D2ECD2" },
    100: { light: "#FBF0E3", mid: "#C98F7F", band: "#9C5A4C", soft: "#DEB2A2", feat: "#F2C230", ink: "#4A1E16", face: "#F1D6C8" },
    200: { light: "#E3EFFB", mid: "#8DB8E8", band: "#3E7CCB", soft: "#ADCDF1", feat: "#F2C230", ink: "#123A7A", face: "#D2E2F6" },
  };
  const bill = (v) => {
    const c = BC[v]; let s = "";
    s += R(1, 0, 62, 28, "#000") + R(0, 1, 64, 26, "#000") + R(1, 1, 62, 26, c.mid) + R(1, 1, 15, 26, c.light);
    s += R(16, 1, 46, 2, c.band) + R(16, 25, 46, 2, c.band);
    for (let y = 4; y < 24; y += 3) s += R(17, y, 2, 2, y % 2 ? "#F2C230" : c.ink);
    s += R(22, 7, 13, 18, c.soft) + R(24, 5, 9, 2, c.soft) + R(25, 10, 7, 15, c.feat);
    s += R(37, 6, 11, 3, c.ink) + R(37, 9, 11, 8, c.face) + R(37, 9, 1, 8, c.ink) + R(47, 9, 1, 8, c.ink) + R(38, 17, 9, 1, c.ink);
    s += R(40, 12, 1, 1, c.ink) + R(44, 12, 1, 1, c.ink) + R(41, 15, 3, 1, c.ink) + R(40, 18, 5, 1, c.face);
    s += R(34, 19, 17, 6, c.ink) + R(40, 19, 5, 2, "#FFFFFF") + R(42, 19, 1, 6, c.band);
    s += R(55, 6, 6, 3, "#F2C230") + R(55, 4, 1, 2, "#F2C230") + R(57, 3, 2, 3, "#F2C230") + R(60, 4, 1, 2, "#F2C230");
    s += R(51, 19, 11, 6, c.ink) + T(56.5, 24, 4, c.light, v);
    s += R(2, 21, 5, 1, c.ink) + R(2, 23, 6, 1, c.ink) + R(3, 19, 4, 1, c.ink);
    s += T(8.5, v > 99 ? 10 : 11, v > 99 ? 4.3 : 6, c.ink, v);
    return `<svg class="money" viewBox="0 0 64 28" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
  };
  const CC = {
    1: { rim: "#C9CED6", mid: "#B3B9C2", ink: "#454B54", txt: "#F4F6F9" },
    5: { rim: "#AEB4BD", mid: "#E3B23C", ink: "#6B4A00", txt: "#FFE69A" },
    10: { rim: "#E9B63B", mid: "#C6CAD1", ink: "#3E434A", txt: "#F4F6F9" },
  };
  const coin = (v) => {
    const c = CC[v]; let s = "";
    for (let y = 0; y < 24; y++) {
      let run = null, x0 = 0;
      const flush = (x) => { if (run) s += R(x0, y, x - x0, 1, run); };
      for (let x = 0; x <= 24; x++) {
        const d = Math.hypot(x - 11.5, y - 11.5);
        const col = x === 24 || d > 11.6 ? null : d > 10.5 ? "#000" : d > 7.6 ? c.rim : d > 7 ? c.ink : c.mid;
        if (col !== run) { flush(x); run = col; x0 = x; }
      }
    }
    s += R(5, 5, 2, 1, "#fff") + R(4, 6, 1, 2, "#fff");
    s += T(12.5, 15.5, v === 10 ? 6 : 8, c.ink, v) + T(12, 15, v === 10 ? 6 : 8, c.txt, v);
    return `<svg class="money" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
  };
  const img = (f, w, h) => `<img class="money" src="img/${f}.png" width="${w}" height="${h}" alt="" draggable="false">`;
  const m = {}; [20, 50, 100, 200].forEach((v) => (m[v] = img("b" + v, 360, 176))); [1, 5, 10].forEach((v) => (m[v] = img("c" + v, 220, 227)));
  return m;
})();
const cashOK = () => /^(MAD|DH)$/.test(CUR);
function cashPad() {
  if (!cashOK()) return "";
  return `<div class="cash">
    <div class="row spread"><span class="label acc">+ BILLS & COINS</span><span class="row" style="gap:6px"><button type="button" class="btn small ghost" data-cash="undo">UNDO</button><button type="button" class="btn small ghost" data-cash="clear">CLEAR</button></span></div>
    <div class="bills">${[20, 50, 100, 200].map((v) => `<button type="button" class="cbtn" data-v="${v}" aria-label="${v} ${CUR}">${MONEY[v]}<i></i></button>`).join("")}</div>
    <div class="coins">${[1, 5, 10].map((v) => `<button type="button" class="cbtn" data-v="${v}" aria-label="${v} ${CUR}">${MONEY[v]}<i></i></button>`).join("")}</div>
  </div>`;
}
function wireCash(root, input, onChange) {
  const pad = root.querySelector(".cash"); if (!pad) return;
  const hist = [], counts = {};
  const paint = () => { pad.querySelectorAll("[data-v]").forEach((x) => { const n = counts[x.dataset.v]; x.querySelector("i").textContent = n ? `x${n}` : ""; }); onChange && onChange(); };
  pad.addEventListener("click", (e) => {
    const b = e.target.closest("[data-v],[data-cash]"); if (!b) return;
    const cur = num(input.value);
    if (b.dataset.v) {
      const v = +b.dataset.v; hist.push(v); counts[v] = (counts[v] || 0) + 1; input.value = Math.round((cur + v) * 100) / 100;
      SFX.coin(); b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit");
      const r = b.getBoundingClientRect(), f = document.createElement("span"); f.className = "xpf"; f.textContent = `+${v}`;
      f.style.left = r.left + r.width / 2 + "px"; f.style.top = r.top + 10 + "px"; document.body.appendChild(f); setTimeout(() => f.remove(), 900);
    } else if (b.dataset.cash === "undo") { const v = hist.pop(); if (v == null) return; counts[v]--; input.value = Math.max(0, cur - v) || ""; }
    else { hist.length = 0; Object.keys(counts).forEach((k) => (counts[k] = 0)); input.value = ""; }
    paint();
  });
  input.addEventListener("input", () => { hist.length = 0; Object.keys(counts).forEach((k) => (counts[k] = 0)); paint(); });
}

/* SALARY */
views.salary = () => {
  const c = cycle(), sal = S.salary;
  if (!sal.amount) return `<section class="panel">${head("SALARY")}
    <div class="empty"><b>NO SALARY SET</b>Set your monthly salary and payday to track what's left.<br><br><button class="btn" data-act="setSalary">SET UP</button></div></section>`;
  const pct = Math.max(0, Math.min(100, (c.left / sal.amount) * 100));
  const ex = sal.expenses.filter((e) => e.date >= iso(c.start)).sort((a, b) => b.date.localeCompare(a.date) || b.ts - a.ts);
  return `<section class="panel">${head("SALARY", `<button class="btn small ghost" data-act="setSalary">EDIT</button>`)}
    ${iso(c.start) === today() && SW.mode() !== "off" ? `<p class="nice payday">${SW.icon()}${SW.say("payday")}${SW.icon()}</p>` : ""}
    <div class="label">Left until payday</div>
    <div class="big ${c.left < 0 ? "neg" : ""}">${fmt(c.left)}</div>
    <div class="hp ${pct < 25 ? "low" : ""}"><i style="width:${pct}%"></i></div>
    <div class="row spread"><span class="label">Spent ${fmt(c.spent)} / ${fmt(sal.amount)}</span><span class="label">Payday in ${c.days}d</span></div>
    <div class="row spread mt"><span class="label">This cycle · since ${shortDate(iso(c.start))}</span><button class="btn small danger" data-act="addExpense">+ EXPENSE</button></div>
    ${ex.length ? `<div class="list">${ex.map((e) => `
      <div class="item"><div style="flex:1"><div class="name">${esc(e.label)}</div><div class="meta">${shortDate(e.date)}</div></div>
      <span class="amt neg">-${fmt(e.amount)}</span><button class="x" data-act="delExpense" data-id="${e.id}" aria-label="Delete">×</button></div>`).join("")}</div>`
      : `<div class="empty mt">No expenses this cycle. Nice!</div>`}
  </section>`;
};
function salaryForm() {
  openModal(`<h3>SALARY</h3>
    <div class="field"><span class="label">Monthly salary (${CUR})</span><input id="sa" inputmode="decimal" value="${S.salary.amount || ""}"></div>
    <div class="field"><span class="label">Payday (day of month, 1–28)</span><input id="sp" inputmode="numeric" value="${S.salary.payday || 1}"></div>
    <div class="actions"><button class="btn ghost" data-x>CANCEL</button><button class="btn" data-ok>SAVE</button></div>`, (s) => {
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-ok]").onclick = () => {
      S.salary.amount = num($("#sa").value);
      S.salary.payday = Math.min(Math.max(parseInt($("#sp").value) || 1, 1), 28);
      save(); closeModal(); render(); toast("SAVED", false, "saved");
    };
  });
}
function expenseForm() {
  openModal(`<h3>NEW EXPENSE</h3>
    <div class="field"><span class="label">What</span><input id="el" placeholder="Groceries, fuel…" maxlength="50"></div>
    <div class="field"><span class="label">Amount (${CUR})</span><input id="ea" inputmode="decimal" placeholder="0"></div>
    <div class="field"><span class="label">Date</span><input id="ed" type="date" value="${today()}"></div>
    <div class="actions"><button class="btn ghost" data-x>CANCEL</button><button class="btn danger" data-ok>ADD</button></div>`, (s) => {
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-ok]").onclick = () => {
      const a = num($("#ea").value); if (a <= 0) return toast("ENTER AMOUNT");
      S.salary.expenses.push({ id: uid(), label: $("#el").value.trim() || "EXPENSE", amount: a, date: $("#ed").value || today(), ts: Date.now() });
      save(); closeModal(); render(); toast("ADDED", false, "expense");
    };
  });
}

/* CALENDAR */
let calMonth = new Date(); calMonth.setDate(1);
let calSel = today();
views.calendar = () => {
  const y = calMonth.getFullYear(), m = calMonth.getMonth();
  const first = new Date(y, m, 1), offset = (first.getDay() + 6) % 7; // Monday first
  const start = new Date(y, m, 1 - offset);
  const has = new Set(S.events.map((e) => e.date));
  let cells = "";
  for (let i = 0; i < 42; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), k = iso(d);
    cells += `<button data-act="pick" data-d="${k}" class="${d.getMonth() !== m ? "out" : ""} ${k === today() ? "today" : ""} ${k === calSel ? "sel" : ""} ${has.has(k) ? "has" : ""}">${d.getDate()}</button>`;
  }
  const ev = S.events.filter((e) => e.date === calSel).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  return `<section class="panel">${head("CALENDAR")}
    <div class="row spread"><button class="btn small ghost" data-act="mon" data-m="-1">◀</button>
      <span class="month">${MONTHS[m]} ${y}</span>
      <button class="btn small ghost" data-act="mon" data-m="1">▶</button></div>
    <div class="cal">${["MO","TU","WE","TH","FR","SA","SU"].map((d) => `<div class="dow">${d}</div>`).join("")}${cells}</div>
    <div class="row spread mt"><span class="label">${shortDate(calSel)}</span><button class="btn small" data-act="addEvent">+ EVENT</button></div>
    ${ev.length ? `<div class="list">${ev.map((e) => `
      <div class="item"><div style="flex:1"><div class="name">${esc(e.title)}</div><div class="meta">${e.time || "all day"}</div></div>
      <button class="x" data-act="delEvent" data-id="${e.id}" aria-label="Delete">×</button></div>`).join("")}</div>`
      : `<div class="empty mt">Nothing planned.</div>`}
  </section>`;
};
function eventForm() {
  openModal(`<h3>NEW EVENT · ${shortDate(calSel)}</h3>
    <div class="field"><span class="label">Title</span><input id="et" maxlength="60"></div>
    <div class="field"><span class="label">Time (optional)</span><input id="eti" type="time"></div>
    <div class="actions"><button class="btn ghost" data-x>CANCEL</button><button class="btn" data-ok>ADD</button></div>`, (s) => {
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-ok]").onclick = () => {
      const t = $("#et").value.trim(); if (!t) return toast("ENTER TITLE");
      S.events.push({ id: uid(), date: calSel, title: t, time: $("#eti").value });
      save(); closeModal(); render(); toast("ADDED", false, "saved");
    };
  });
}

/* TRIPS — shared travel budget: people, money put in, expenses, fair split, who pays whom */
const fmt2 = (n) => { const v = Math.round(n * 100) / 100; return `${Number.isInteger(v) ? v : v.toFixed(2)} ${CUR}`; };
const cents = (n) => Math.round(num(n) * 100);
const getTrip = (id) => (S.trips || []).find((t) => t.id === id);
const mName = (t, id) => (id === "pot" ? "POT" : (t.members.find((m) => m.id === id) || { name: "?" }).name);

/* All maths in cents so totals always add up exactly. */
function tripCalc(t) {
  const ids = t.members.map((m) => m.id);
  const z = () => Object.fromEntries(ids.map((i) => [i, 0]));
  const gave = z(), paid = z(), share = z();
  t.contribs.forEach((c) => { if (c.member in gave) gave[c.member] += cents(c.amount); });
  let potIn = 0, potOut = 0, spent = 0;
  t.contribs.forEach((c) => { if (c.member in gave) potIn += cents(c.amount); });
  t.expenses.forEach((e, k) => {
    const c = cents(e.amount); spent += c;
    if (e.paidBy === "pot") potOut += c; else if (e.paidBy in paid) paid[e.paidBy] += c;
    let who = (e.split && e.split.length ? e.split : ids).filter((i) => ids.includes(i));
    if (!who.length) who = ids;
    if (!who.length) return;
    const base = Math.floor(c / who.length); let rem = c - base * who.length;
    who.forEach((i, j) => { share[i] += base + (((j + k) % who.length) < rem ? 1 : 0); });
  });
  const potLeft = potIn - potOut;
  const net = Object.fromEntries(ids.map((i) => [i, gave[i] + paid[i] - share[i]]));
  // Settlement graph: people + the pot (unless someone holds the pot cash).
  const nodes = ids.map((i) => ({ id: i, bal: net[i] }));
  if (t.holder && ids.includes(t.holder)) nodes.find((n) => n.id === t.holder).bal -= potLeft;
  else if (potLeft !== 0) nodes.push({ id: "pot", bal: -potLeft });
  const cred = nodes.filter((n) => n.bal > 0).map((n) => ({ ...n })).sort((a, b) => b.bal - a.bal);
  const debt = nodes.filter((n) => n.bal < 0).map((n) => ({ ...n, bal: -n.bal })).sort((a, b) => b.bal - a.bal);
  const moves = []; let i = 0, j = 0;
  while (i < debt.length && j < cred.length) {
    const a = Math.min(debt[i].bal, cred[j].bal);
    if (a > 0) moves.push({ from: debt[i].id, to: cred[j].id, amount: a });
    debt[i].bal -= a; cred[j].bal -= a;
    if (debt[i].bal === 0) i++; if (cred[j].bal === 0) j++;
  }
  const c2 = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v / 100]));
  return { gave: c2(gave), paid: c2(paid), share: c2(share), net: c2(net), potIn: potIn / 100, potOut: potOut / 100, potLeft: potLeft / 100, spent: spent / 100,
    moves: moves.map((m) => ({ ...m, amount: m.amount / 100 })) };
}

views.trips = (id) => {
  if (id) return tripView(id);
  const list = [...(S.trips || [])].sort((a, b) => b.created - a.created);
  return `<section class="panel">${head("TRIPS")}
    <div class="row spread"><span class="label">${list.length} TRIP${list.length === 1 ? "" : "S"}</span><button class="btn small" data-act="t:new">+ NEW TRIP</button></div>
    ${list.length ? `<div class="list">${list.map((t) => { const r = tripCalc(t); return `
      <a class="item" href="#/trips/${t.id}"><div style="flex:1;min-width:0"><div class="name">${esc(t.name)}</div>
        <div class="meta">${t.members.length} PEOPLE · SPENT ${fmt2(r.spent)}</div></div><span class="chev">›</span></a>`; }).join("")}</div>`
      : `<div class="empty mt"><b>NO TRIPS YET</b>Add the people, the money each one put in and what you spent. DAILY.exe tells everyone who pays whom.</div>`}
  </section>`;
};

function tripView(id) {
  const t = getTrip(id);
  if (!t) return `<section class="panel">${head("TRIP")}<div class="empty">Trip not found.</div></section>`;
  const r = tripCalc(t);
  const n = t.members.length, hasEx = t.expenses.length > 0;
  const bal = (m) => r.net[m.id] - (t.holder === m.id ? r.potLeft : 0);
  const status = (v) => !hasEx ? "" : v > 0.004 ? `<span class="pill">GETS BACK ${fmt2(v)}</span>` : v < -0.004 ? `<span class="pill neg">MUST ADD ${fmt2(-v)}</span>` : `<span class="pill ok">SQUARE</span>`;
  const step = !n ? 1 : !t.contribs.length && !hasEx ? 2 : !hasEx ? 3 : 0;
  const guide = step ? `<div class="guide">
      <div class="${step === 1 ? "on" : "done"}">1 · ADD PEOPLE</div>
      <div class="${step === 2 ? "on" : step > 2 ? "done" : ""}">2 · MONEY EACH ONE GAVE</div>
      <div class="${step === 3 ? "on" : ""}">3 · WHAT YOU SPENT</div></div>` : "";
  const ex = [...t.expenses].sort((a, b) => b.date.localeCompare(a.date) || b.ts - a.ts);
  return `<section class="panel">${head(esc(t.name.toUpperCase()), `<a class="btn small ghost" href="#/trips">BACK</a>`)}
    <div class="stats three">
      <div><span class="label">In</span><b>${fmt2(r.potIn)}</b></div>
      <div><span class="label">Spent</span><b class="neg">${fmt2(r.spent)}</b></div>
      <div><span class="label">Left</span><b class="${r.potLeft < 0 ? "neg" : ""}">${fmt2(r.potLeft)}</b></div>
    </div>
    ${hasEx && n ? `<p class="hint center">${fmt2(r.spent / n)} PER PERSON</p>` : ""}
    ${guide}
    <div class="bigbtns">
      <button class="btn" data-act="t:money">+ MONEY IN</button>
      <button class="btn danger" data-act="t:expense">- EXPENSE</button>
    </div>
    ${r.potLeft < -0.004 ? `<p class="warn">The pot spent ${fmt2(-r.potLeft)} more than it got. If someone paid from their pocket, set "Paid by" to them.</p>` : ""}

    <div class="sec"><span class="label">People (${n})</span><button class="btn small ghost" data-act="t:person">+ PERSON</button></div>
    ${n ? `<div class="list">${t.members.map((m) => `
      <div class="item person">
        <button class="pmain" data-act="t:member" data-m="${m.id}">
          <span class="name">${esc(m.name)}${t.holder === m.id ? ` <span class="tag">POT</span>` : ""}</span>
          <span class="meta">GAVE ${fmt2(r.gave[m.id])}${r.paid[m.id] ? ` · PAID ${fmt2(r.paid[m.id])}` : ""}${hasEx ? ` · SHARE ${fmt2(r.share[m.id])}` : ""}</span>
          ${status(bal(m))}
        </button>
        <button class="plus" data-act="t:money" data-m="${m.id}" aria-label="Add money from ${esc(m.name)}">+</button>
      </div>`).join("")}</div>`
      : `<div class="empty">Tap <b style="display:inline">+ PERSON</b> to add who is on the trip.</div>`}

    ${hasEx ? `<div class="sec"><span class="label">Who pays whom</span><button class="btn small" data-act="t:share">SHARE</button></div>
      ${r.moves.length ? `<div class="list">${r.moves.map((mv) => `
        <div class="item"><div class="name">${esc(mName(t, mv.from))} <span class="arrow">→</span> ${esc(mName(t, mv.to))}</div><span class="amt">${fmt2(mv.amount)}</span></div>`).join("")}</div>
        <p class="hint">${t.holder ? `${esc(mName(t, t.holder))} keeps the pot cash.` : `POT → name = give back from the cash left in the pot.`}</p>`
        : `<div class="empty"><b>ALL SQUARE</b>Nobody owes anything.</div>`}` : ""}

    ${hasEx ? `<div class="sec"><span class="label">Expenses (${ex.length})</span></div>
      <div class="list">${ex.map((e) => {
        const who = e.split && e.split.length && e.split.length < n ? e.split.map((i) => mName(t, i)).join(", ") : "everyone";
        return `<div class="item"><div style="flex:1;min-width:0"><div class="name">${esc(e.label)}</div>
          <div class="meta">${shortDate(e.date)} · ${e.paidBy === "pot" ? "from pot" : "paid by " + esc(mName(t, e.paidBy))} · for ${esc(who)}</div></div>
          <span class="amt neg">${fmt2(e.amount)}</span><button class="x" data-act="t:delExpense" data-id="${e.id}" aria-label="Delete">×</button></div>`; }).join("")}</div>` : ""}

    <div class="foot">
      ${n ? `<button class="btn small ghost" data-act="t:holder">POT HOLDER</button>` : ""}
      <button class="btn small ghost" data-act="t:rename">RENAME</button>
      <button class="btn small danger" data-act="t:delete">DELETE</button>
    </div>
  </section>`;
}

/* chip pickers for people */
const chips = (opts, sel, multi) => `<div class="chips" data-multi="${multi ? 1 : 0}">${opts.map(([v, l]) => `<button type="button" class="opt ${sel.includes(v) ? "on" : ""}" data-v="${v}">${esc(l)}</button>`).join("")}</div>`;
function wireChips(box) {
  box.querySelectorAll(".chips").forEach((c) => c.addEventListener("click", (e) => {
    const b = e.target.closest(".opt"); if (!b) return;
    if (c.dataset.multi === "1") b.classList.toggle("on");
    else c.querySelectorAll(".opt").forEach((x) => x.classList.toggle("on", x === b));
  }));
}
const chipVals = (el) => [...el.querySelectorAll(".opt.on")].map((b) => b.dataset.v);

function tripForm(t) {
  openModal(`<h3>${t ? "RENAME TRIP" : "NEW TRIP"}</h3>
    <div class="field"><span class="label">Trip name</span><input id="tn" maxlength="40" placeholder="Trip name" value="${esc(t ? t.name : "")}"></div>
    ${t ? "" : `<div class="field"><span class="label">People (one name per line)</span><textarea id="tm" style="min-height:140px" placeholder="Person 1&#10;Person 2&#10;Person 3"></textarea></div>`}
    <div class="actions"><button class="btn ghost" data-x>CANCEL</button><button class="btn" data-ok>${t ? "SAVE" : "CREATE"}</button></div>`, (s) => {
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-ok]").onclick = () => {
      const name = $("#tn").value.trim(); if (!name) return toast("ENTER A NAME");
      if (t) { t.name = name; save(); closeModal(); render(); return; }
      const names = [...new Set($("#tm").value.split(/\n|,/).map((x) => x.trim()).filter(Boolean))];
      const nt = { id: uid(), name, created: Date.now(), holder: "", members: names.map((nm) => ({ id: uid(), name: nm })), contribs: [], expenses: [] };
      (S.trips = S.trips || []).push(nt); save(); closeModal(); location.hash = `#/trips/${nt.id}`;
    };
  });
}
function personForm(t, m) {
  openModal(`<h3>${m ? "EDIT PERSON" : "ADD PERSON"}</h3>
    <div class="field"><span class="label">Name</span><input id="pn" maxlength="20" value="${esc(m ? m.name : "")}"></div>
    ${m ? `<div class="label">Money given</div><div class="list" style="margin-top:8px">${t.contribs.filter((c) => c.member === m.id).map((c) => `
      <div class="item"><div style="flex:1"><div class="name">${c.note ? esc(c.note) : "PAYMENT"}</div><div class="meta">${shortDate(c.date)}</div></div>
      <span class="amt">${fmt2(c.amount)}</span><button class="x" data-delc="${c.id}" aria-label="Delete">×</button></div>`).join("") || `<div class="empty">Nothing given yet.</div>`}</div>` : ""}
    <div class="actions">${m ? `<button class="btn danger" data-del>REMOVE</button>` : `<button class="btn ghost" data-x>CANCEL</button>`}<button class="btn" data-ok>SAVE</button></div>`, (s) => {
    s.querySelector("[data-x]")?.addEventListener("click", closeModal);
    s.querySelectorAll("[data-delc]").forEach((b) => (b.onclick = () => { t.contribs = t.contribs.filter((c) => c.id !== b.dataset.delc); save(); render(); personForm(t, m); toast("DELETED"); }));
    s.querySelector("[data-del]")?.addEventListener("click", () => {
      if (t.expenses.some((e) => e.paidBy === m.id)) return toast("PAID AN EXPENSE: DELETE IT FIRST");
      confirmBox(`Remove ${m.name} and the money they gave?`, () => {
        t.members = t.members.filter((x) => x.id !== m.id);
        t.contribs = t.contribs.filter((c) => c.member !== m.id);
        t.expenses.forEach((e) => { if (e.split) e.split = e.split.filter((i) => i !== m.id); });
        if (t.holder === m.id) t.holder = "";
        save(); render(); toast("REMOVED");
      });
    });
    s.querySelector("[data-ok]").onclick = () => {
      const nm = $("#pn").value.trim(); if (!nm) return toast("ENTER A NAME");
      if (m) m.name = nm; else t.members.push({ id: uid(), name: nm });
      save(); closeModal(); render();
    };
  });
}
function moneyForm(t, pre) {
  if (!t.members.length) return toast("ADD PEOPLE FIRST");
  const who0 = pre && t.members.some((m) => m.id === pre) ? pre : t.members[0].id;
  openModal(`<h3>+ MONEY IN</h3>
    <div class="field"><span class="label">How much (${CUR})</span><input id="ca" class="amount" inputmode="decimal" placeholder="0"></div>
    <div class="field"><span class="label">Who gave it</span>${chips(t.members.map((m) => [m.id, m.name]), [who0], false)}</div>
    <div class="field"><span class="label">Date</span><input id="cd" type="date" value="${today()}"></div>
    <div class="actions"><button class="btn ghost" data-x>CANCEL</button><button class="btn" data-ok>ADD</button></div>`, (s) => {
    wireChips(s); s.querySelector("[data-x]").onclick = closeModal;
    const go = () => {
      const who = chipVals(s.querySelector(".chips"))[0], a = num($("#ca").value);
      if (!who || a <= 0) return toast("ENTER AN AMOUNT");
      t.contribs.push({ id: uid(), member: who, amount: a, note: "", date: $("#cd").value || today(), ts: Date.now() });
      save(); closeModal(); render(); toast(`+${fmt2(a)} ${mName(t, who)}`);
    };
    s.querySelector("[data-ok]").onclick = go;
    $("#ca").addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
  }, "#ca");
}
function expenseTripForm(t) {
  if (!t.members.length) return toast("ADD PEOPLE FIRST");
  const all = t.members.map((m) => [m.id, m.name]);
  const QUICK = ["HOTEL", "FOOD", "FUEL", "TRANSPORT", "ACTIVITY", "OTHER", "TOTAL"];
  openModal(`<h3>- EXPENSE</h3>
    <div class="field"><span class="label">How much (${CUR})</span><input id="xa" class="amount" inputmode="decimal" placeholder="0"></div>
    <div class="field"><span class="label">For what</span><div class="chips quick">${QUICK.map((q) => `<button type="button" class="opt" data-q="${q}">${q}</button>`).join("")}</div>
      <input id="xl" maxlength="40" placeholder="or type it"></div>
    <div class="field"><span class="label">Paid by</span>${chips([["pot", "POT"], ...all], ["pot"], false)}</div>
    <div class="field"><span class="label">For who <small class="tip">tap to remove someone</small></span>${chips(all, all.map(([v]) => v), true)}</div>
    <div class="field"><span class="label">Date</span><input id="xd" type="date" value="${today()}"></div>
    <div class="actions"><button class="btn ghost" data-x>CANCEL</button><button class="btn danger" data-ok>ADD</button></div>`, (s) => {
    s.querySelector(".quick").addEventListener("click", (e) => {
      const b = e.target.closest("[data-q]"); if (!b) return;
      s.querySelectorAll(".quick .opt").forEach((x) => x.classList.toggle("on", x === b));
      $("#xl").value = b.dataset.q;
    });
    $("#xl").addEventListener("input", () => s.querySelectorAll(".quick .opt").forEach((x) => x.classList.toggle("on", x.dataset.q === $("#xl").value.trim().toUpperCase())));
    s.querySelectorAll(".chips:not(.quick)").forEach((c) => c.addEventListener("click", (e) => {
      const b = e.target.closest(".opt"); if (!b) return;
      if (c.dataset.multi === "1") b.classList.toggle("on"); else c.querySelectorAll(".opt").forEach((x) => x.classList.toggle("on", x === b));
    }));
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-ok]").onclick = () => {
      const [payBox, splitBox] = s.querySelectorAll(".chips:not(.quick)");
      const a = num($("#xa").value), split = chipVals(splitBox);
      if (a <= 0) return toast("ENTER AN AMOUNT");
      if (!split.length) return toast("PICK WHO IT IS FOR");
      t.expenses.push({ id: uid(), label: $("#xl").value.trim() || "EXPENSE", amount: a, paidBy: chipVals(payBox)[0] || "pot",
        split: split.length === t.members.length ? [] : split, date: $("#xd").value || today(), ts: Date.now() });
      save(); closeModal(); render(); toast(`-${fmt2(a)}`);
    };
  }, "#xa");
}
function holderForm(t) {
  openModal(`<h3>WHO HOLDS THE POT?</h3><p>If one person keeps the shared cash, pick them. Transfers then go between people only.</p>
    ${chips([["", "NOBODY"], ...t.members.map((m) => [m.id, m.name])], [t.holder || ""], false)}
    <div class="actions"><button class="btn ghost" data-x>CANCEL</button><button class="btn" data-ok>SAVE</button></div>`, (s) => {
    wireChips(s); s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-ok]").onclick = () => { t.holder = chipVals(s.querySelector(".chips"))[0] || ""; save(); closeModal(); render(); };
  });
}
async function shareTrip(t) {
  const r = tripCalc(t), L = [`${t.name.toUpperCase()} · DAILY.exe`, ``,
    `Money in: ${fmt2(r.potIn)}`, `Spent: ${fmt2(r.spent)}`, `Pot left: ${fmt2(r.potLeft)}`, ``];
  t.members.forEach((m) => { const v = r.net[m.id] - (t.holder === m.id ? r.potLeft : 0); L.push(`${m.name}: gave ${fmt2(r.gave[m.id])}, share ${fmt2(r.share[m.id])} → ${v > 0.004 ? "gets back " + fmt2(v) : v < -0.004 ? "must add " + fmt2(-v) : "square"}`); });
  if (r.moves.length) { L.push("", "Who pays whom:"); r.moves.forEach((mv) => L.push(`${mName(t, mv.from)} → ${mName(t, mv.to)}: ${fmt2(mv.amount)}`)); }
  const text = L.join("\n");
  try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast("COPIED"); } }
  catch (e) { if (e && e.name !== "AbortError") { try { await navigator.clipboard.writeText(text); toast("COPIED"); } catch { toast("CAN'T SHARE"); } } }
}

$("#app").addEventListener("click", (e) => {
  const el = e.target.closest("[data-act^='t:']"); if (!el) return;
  const [, route, id] = (location.hash || "").split("/");
  const t = route === "trips" ? getTrip(id) : null;
  switch (el.dataset.act) {
    case "t:new": return tripForm();
    case "t:person": return personForm(t);
    case "t:member": return personForm(t, t.members.find((m) => m.id === el.dataset.m));
    case "t:money": return moneyForm(t, el.dataset.m);
    case "t:expense": return expenseTripForm(t);
    case "t:delExpense": return confirmBox("Delete this expense?", () => { t.expenses = t.expenses.filter((x) => x.id !== el.dataset.id); save(); render(); });
    case "t:holder": return holderForm(t);
    case "t:share": return shareTrip(t);
    case "t:rename": return tripForm(t);
    case "t:delete": return confirmBox(`Delete the trip "${t.name}" and all its money?`, () => { S.trips = S.trips.filter((x) => x.id !== t.id); save(); location.hash = "#/trips"; toast("DELETED"); });
  }
});

/* GAMES — road-trip arcade: Snake, XO, Chooser, Memory, Reflex Duel, Hot Potato */
let stopGame = null;
const cssv = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const rnd = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const G = () => (S.games = Object.assign({ snakeBest: 0, memoryBest: 0, reflexBest: 0, chooser: [] }, S.games || {}));
const gHead = (title) => `<div class="phead"><a class="btn small back" href="#/games"><i class="tri"></i>GAMES</a><h1>${title}</h1></div>`;
const after = (fn) => setTimeout(fn, 0);

const GSPR = {
  pad: sprite([
    "............",
    "............",
    ".kkkkkkkkkk.",
    "kssssssssssk",
    "kswsssssspsk",
    "kwwwsssspspk",
    "kswssssssssk",
    "ksssskkssssk",
    "kssskssksssk",
    ".kkk....kkk.",
    "............",
    "............"]),
  snake: sprite([
    "............",
    "....kkkkk...",
    "...kmmmmmk..",
    "...kmkmkmk..",
    "...kmmmmmk..",
    "....kkkmmk..",
    "......kmmk..",
    ".kkkkkkmmk..",
    "kmmmmmmmmk..",
    "kmmkkkkkk...",
    "kpk.........",
    ".k.........."]),
  xo: sprite([
    "kk..kk.kkkk.",
    "kyk.ky.k..k.",
    ".kyky..k..k.",
    "..ky...kkkk.",
    ".kyky.......",
    "kyk.ky.kkkk.",
    "kk..kk.k..k.",
    ".......k..k.",
    "kpppp..kkkk.",
    "kpkkp.......",
    "kpppp.......",
    "kkkkk......."]),
  chooser: sprite([
    ".....kk.....",
    "....kppk....",
    "...kkkkkk...",
    "..kyyyyyyk..",
    ".kyykyykyyk.",
    ".kyyyyyyyyk.",
    ".kykyykyyyk.",
    ".kyyyyyykyk.",
    "..kyyyyyyk..",
    "...kkkkkk...",
    "............",
    "............"]),
  memory: sprite([
    ".kkkkk.kkkkk",
    ".kssskkwwwwk",
    ".kswskkwppwk",
    ".kssskkwppwk",
    ".kswskkwwwwk",
    ".kssskkwwwwk",
    ".kkkkk.kkkkk",
    "............",
    ".kkkkk.kkkkk",
    ".kssskkssssk",
    ".kswskkswssk",
    ".kkkkk.kkkkk"]),
  reflex: sprite([
    "......kk....",
    ".....kyk....",
    "....kyyk....",
    "...kyyk.....",
    "..kyyykkkk..",
    ".kyyyyyyyk..",
    ".kkkkyyyk...",
    "....kyyk....",
    "...kyyk.....",
    "...kyk......",
    "...kk.......",
    "............"]),
  potato: sprite([
    ".......kyk..",
    "......k.k...",
    ".....k......",
    "...kkkkk....",
    "..kkkkkkk...",
    ".kkwkkkkkk..",
    ".kwkkkkkkk..",
    ".kkkkkkkkk..",
    ".kkkkkkkkk..",
    "..kkkkkkk...",
    "...kkkkk....",
    "............"]),
  heart: sprite([
    "............",
    "..kkk..kkk..",
    ".kpppkkpppk.",
    "kppwpppppppk",
    "kpwppppppppk",
    "kppppppppppk",
    ".kppppppppk.",
    "..kppppppk..",
    "...kppppk...",
    "....kppk....",
    ".....kk.....",
    "............"]),
  star: sprite([
    ".....kk.....",
    ".....kyk....",
    "....kyyk....",
    "kkkkkyyykkkk",
    "kyyyyyyyyyyk",
    ".kyyyyyyyyk.",
    "..kyyyyyyk..",
    "..kyyyyyyk..",
    ".kyyykkyyyk.",
    ".kyk....kyk.",
    ".kk......kk.",
    "............"]),
};

const GAMES = [
  ["snake", "SNAKE", "Eat, grow, don't crash"],
  ["xo", "XO", "2 players or vs CPU"],
  ["chooser", "CHOOSER", "Let luck decide"],
  ["memory", "MEMORY", "Find the pairs"],
  ["reflex", "REFLEX DUEL", "Fastest finger wins"],
  ["potato", "HOT POTATO", "Pass it before BOOM"],
];

views.games = (g) => {
  const page = { snake: snakeView, xo: xoView, chooser: chooserView, memory: memoryView, reflex: reflexView, potato: potatoView }[g];
  if (page) return page();
  return `<section class="panel">${head("GAMES")}
    <p class="hint" style="margin:0 0 14px">Quick games for the road. Pass the phone around.</p>
    <div class="ggrid">${GAMES.map(([k, n, d]) => `<a class="gtile" href="#/games/${k}">${GSPR[k]}<h2>${n}</h2><small>${d}</small></a>`).join("")}</div>
  </section>`;
};

/* ---------------- SNAKE ---------------- */
function snakeView() {
  after(snakeStart);
  return `<section class="panel">${gHead("SNAKE")}
    <div class="row spread"><span class="label">SCORE <b id="snS" class="gnum">0</b></span><span class="label">BEST <b class="gnum">${G().snakeBest}</b></span></div>
    <div class="snakebox"><canvas id="snC"></canvas><div class="gover" id="snO"><b>SNAKE</b><small>Swipe or use the arrows</small><button class="btn" id="snGo">PRESS START</button></div></div>
    <div class="dpad"><span></span><button data-d="0,-1">▲</button><span></span><button data-d="-1,0">◀</button><span></span><button data-d="1,0">▶</button><span></span><button data-d="0,1">▼</button><span></span></div>
  </section>`;
}
function snakeStart() {
  const cv = $("#snC"); if (!cv) return;
  const N = 17, box = cv.parentElement, ctx = cv.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const cell = Math.floor(Math.min(box.clientWidth, 380) / N);
  cv.width = cv.height = cell * N * dpr; cv.style.width = cv.style.height = cell * N + "px";
  ctx.scale(dpr, dpr);
  let snake, dir, queue, food, score, alive = false, timer = null, speed;
  const C = () => ({ bg: cssv("--page"), dot: cssv("--grid"), body: cssv("--ink"), head: cssv("--accent"), food: cssv("--danger"), line: cssv("--line") });
  const place = () => { let f; do { f = { x: rnd(N), y: rnd(N) }; } while (snake.some((s) => s.x === f.x && s.y === f.y)); return f; };
  function draw() {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, N * cell, N * cell);
    ctx.fillStyle = c.dot; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) ctx.fillRect(x * cell + cell / 2 - 1, y * cell + cell / 2 - 1, 2, 2);
    if (food) { ctx.fillStyle = c.food; const p = Math.max(2, cell / 6); ctx.fillRect(food.x * cell + p, food.y * cell + p, cell - 2 * p, cell - 2 * p); }
    snake && snake.forEach((s, i) => {
      ctx.fillStyle = i ? c.body : c.head; ctx.fillRect(s.x * cell + 1, s.y * cell + 1, cell - 2, cell - 2);
      if (!i) { ctx.fillStyle = c.bg; const e = Math.max(2, cell / 6); ctx.fillRect(s.x * cell + cell / 2 - e + dir.x * e, s.y * cell + cell / 2 - e + dir.y * e, e, e); }
    });
  }
  function reset() { snake = [{ x: 6, y: 8 }, { x: 5, y: 8 }, { x: 4, y: 8 }]; dir = { x: 1, y: 0 }; queue = []; score = 0; speed = 150; food = place(); $("#snS").textContent = "0"; }
  function turn(x, y) {
    const last = queue.length ? queue[queue.length - 1] : dir;
    if ((x === -last.x && y === -last.y) || (x === last.x && y === last.y) || queue.length > 2) return;
    queue.push({ x, y });
  }
  function step() {
    if (queue.length) dir = queue.shift();
    const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || snake.some((s) => s.x === h.x && s.y === h.y)) return over();
    snake.unshift(h);
    if (h.x === food.x && h.y === food.y) { score++; $("#snS").textContent = score; food = place(); speed = Math.max(65, speed - 4); SFX.coin(); }
    else snake.pop();
    draw(); timer = setTimeout(step, speed);
  }
  function over() {
    alive = false; SFX.del();
    const best = score > G().snakeBest; if (best) { S.games.snakeBest = score; save(); }
    const o = $("#snO"); o.innerHTML = `<b>GAME OVER</b><small>SCORE ${score}${best ? " · NEW BEST!" : ""}</small>${SW.mode() === "off" ? "" : `<small class="nice">${SW.say(best ? "win" : "lose")}</small>`}<button class="btn" id="snGo">PLAY AGAIN</button>`;
    o.hidden = false; $("#snGo").onclick = go; cv.classList.add("shake"); setTimeout(() => cv.classList.remove("shake"), 300);
  }
  function go() { reset(); draw(); $("#snO").hidden = true; alive = true; clearTimeout(timer); timer = setTimeout(step, 300); }
  reset(); draw(); $("#snGo").onclick = go;
  document.querySelector(".dpad").addEventListener("click", (e) => { const b = e.target.closest("[data-d]"); if (!b || !alive) return; const [x, y] = b.dataset.d.split(",").map(Number); turn(x, y); });
  let sx = 0, sy = 0;
  cv.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  cv.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
  cv.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18 || !alive) return;
    Math.abs(dx) > Math.abs(dy) ? turn(Math.sign(dx), 0) : turn(0, Math.sign(dy));
  });
  const key = (e) => { const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }[e.key]; if (m && alive) { e.preventDefault(); turn(...m); } };
  addEventListener("keydown", key);
  stopGame = () => { clearTimeout(timer); removeEventListener("keydown", key); };
}

/* ---------------- XO ---------------- */
const XO = { mode: "cpu", level: "hard", board: Array(9).fill(""), turn: "X", score: { X: 0, O: 0, D: 0 }, done: false, first: "X" };
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const winner = (b) => { for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { p: b[l[0]], l }; return b.every(Boolean) ? { p: "D", l: [] } : null; };
function minimax(b, p) {
  const w = winner(b); if (w) return { s: w.p === "O" ? 10 : w.p === "X" ? -10 : 0 };
  let best = { s: p === "O" ? -99 : 99, i: -1 };
  b.forEach((v, i) => { if (v) return; b[i] = p; const r = minimax(b, p === "O" ? "X" : "O"); b[i] = "";
    if (p === "O" ? r.s > best.s : r.s < best.s) best = { s: r.s, i }; });
  return best;
}
function xoView() {
  after(xoPaint);
  return `<section class="panel">${gHead("XO")}
    <div class="tabs"><button class="${XO.mode === "cpu" ? "on" : ""}" data-xo="mode:cpu">VS CPU</button><button class="${XO.mode === "2p" ? "on" : ""}" data-xo="mode:2p">2 PLAYERS</button></div>
    ${XO.mode === "cpu" ? `<div class="chips center" style="margin-bottom:14px"><button class="opt ${XO.level === "easy" ? "on" : ""}" data-xo="level:easy">EASY</button><button class="opt ${XO.level === "hard" ? "on" : ""}" data-xo="level:hard">IMPOSSIBLE</button></div>` : ""}
    <div class="xoscore"><span class="sx">X <b id="xoX">0</b></span><span>DRAW <b id="xoD">0</b></span><span class="so">O <b id="xoO">0</b></span></div>
    <p class="gmsg" id="xoM"></p>
    <div class="xoboard" id="xoB">${XO.board.map((_, i) => `<button data-c="${i}"></button>`).join("")}</div>
    <div class="actions"><button class="btn ghost" data-xo="reset">RESET SCORE</button><button class="btn" data-xo="new">NEW ROUND</button></div>
  </section>`;
}
function xoPaint() {
  const B = $("#xoB"); if (!B) return;
  const w = winner(XO.board);
  B.querySelectorAll("button").forEach((b, i) => { b.textContent = XO.board[i]; b.className = (XO.board[i] ? "c" + XO.board[i].toLowerCase() : "") + (w && w.l.includes(i) ? " win" : ""); b.disabled = !!XO.board[i] || XO.done; });
  $("#xoX").textContent = XO.score.X; $("#xoO").textContent = XO.score.O; $("#xoD").textContent = XO.score.D;
  const you = XO.mode === "cpu";
  $("#xoM").textContent = w ? (w.p === "D" ? "DRAW!" : you ? (w.p === "X" ? "YOU WIN!" : "CPU WINS!") : `${w.p} WINS!`) : you ? (XO.turn === "X" ? "YOUR TURN (X)" : "CPU IS THINKING…") : `${XO.turn} TO PLAY`;
}
function xoPlay(i) {
  if (XO.done || XO.board[i]) return;
  XO.board[i] = XO.turn; SFX.tap();
  const w = winner(XO.board);
  if (w) { XO.done = true; XO.score[w.p]++; w.p === "D" ? SFX.err() : (XO.mode === "cpu" && w.p === "O" ? SFX.del() : SFX.ok()); if (XO.mode === "cpu" && w.p !== "D") toast("", false, w.p === "X" ? "win" : "lose"); return xoPaint(); }
  XO.turn = XO.turn === "X" ? "O" : "X"; xoPaint();
  if (XO.mode === "cpu" && XO.turn === "O") setTimeout(() => {
    if (!$("#xoB") || XO.done) return;
    const free = XO.board.map((v, k) => (v ? -1 : k)).filter((k) => k >= 0);
    const smart = XO.level === "hard" || rnd(100) < 35;
    xoPlay(smart ? minimax([...XO.board], "O").i : free[rnd(free.length)]);
  }, 420);
}
function xoNew() {
  XO.board = Array(9).fill(""); XO.done = false;
  XO.first = XO.first === "X" ? "O" : "X"; XO.turn = XO.mode === "cpu" ? XO.first : XO.first;
  xoPaint();
  if (XO.mode === "cpu" && XO.turn === "O") { XO.turn = "O"; setTimeout(() => xoPlay(XO.level === "hard" ? [0, 2, 4, 6, 8][rnd(5)] : rnd(9)), 400); }
}

/* ---------------- CHOOSER ---------------- */
let chMode = "one", chTeams = 2;
function chooserView() {
  const items = G().chooser;
  return `<section class="panel">${gHead("CHOOSER")}
    <div class="row" style="gap:8px"><div class="field" style="flex:1;margin:0"><input id="chIn" maxlength="30" placeholder="Add a name or idea"></div><button class="btn" data-ch="add" style="min-height:52px;flex:none">ADD</button></div>
    <div class="chips mt" id="chList">${items.map((t, i) => `<span class="opt on chitem">${esc(t)}<button data-ch="del" data-i="${i}" aria-label="Remove">×</button></span>`).join("") || `<p class="hint" style="margin:0">Add at least 2 things: people, places, activities, food…</p>`}</div>
    ${items.length ? `<div class="row spread mt"><span class="label">${items.length} ITEMS</span><button class="btn small ghost" data-ch="clear">CLEAR ALL</button></div>` : ""}
    <div class="tabs three mt"><button class="${chMode === "one" ? "on" : ""}" data-ch="mode:one">PICK ONE</button><button class="${chMode === "order" ? "on" : ""}" data-ch="mode:order">ORDER</button><button class="${chMode === "teams" ? "on" : ""}" data-ch="mode:teams">TEAMS</button></div>
    ${chMode === "teams" ? `<div class="chips center" style="margin-bottom:14px">${[2, 3, 4].map((n) => `<button class="opt ${chTeams === n ? "on" : ""}" data-ch="teams:${n}">${n} TEAMS</button>`).join("")}</div>` : ""}
    <div class="slot" id="chSlot"><span>?</span></div>
    <div id="chRes"></div>
    <button class="btn block mt btn-xl" data-ch="go">${chMode === "one" ? "SPIN!" : chMode === "order" ? "SHUFFLE!" : "MAKE TEAMS!"}</button>
  </section>`;
}
function chooserGo() {
  const items = G().chooser; if (items.length < 2) return toast("ADD 2 OR MORE");
  const slot = $("#chSlot"), res = $("#chRes"); res.innerHTML = "";
  const btn = document.querySelector('[data-ch="go"]'); btn.disabled = true;
  const final = shuffle(items);
  let n = 0, delay = 40; const total = 22;
  const spin = () => {
    if (!$("#chSlot")) return;
    slot.innerHTML = `<span>${esc(items[rnd(items.length)])}</span>`; tone([[500 + n * 25, 0.03, "square", 0.03]]);
    if (++n < total) { delay *= 1.12; setTimeout(spin, delay); return; }
    btn.disabled = false; SFX.ok(); slot.classList.add("hit"); setTimeout(() => slot.classList.remove("hit"), 600);
    if (chMode === "one") slot.innerHTML = `<span class="win">${esc(final[0])}</span>`;
    else if (chMode === "order") { slot.innerHTML = `<span class="win">${esc(final[0])}</span>`; res.innerHTML = `<ol class="order">${final.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>`; }
    else {
      const k = Math.min(chTeams, final.length), teams = Array.from({ length: k }, () => []);
      final.forEach((t, i) => teams[i % k].push(t));
      slot.innerHTML = `<span class="win">${k} TEAMS</span>`;
      res.innerHTML = `<div class="teams">${teams.map((tm, i) => `<div><b>TEAM ${i + 1}</b>${tm.map((t) => `<span>${esc(t)}</span>`).join("")}</div>`).join("")}</div>`;
    }
  };
  spin();
}

/* ---------------- MEMORY ---------------- */
let memPlayers = 1;
function memoryView() {
  after(memStart);
  return `<section class="panel">${gHead("MEMORY")}
    <div class="tabs"><button class="${memPlayers === 1 ? "on" : ""}" data-mem="1">SOLO</button><button class="${memPlayers === 2 ? "on" : ""}" data-mem="2">2 PLAYERS</button></div>
    <div class="row spread" id="memTop"></div>
    <div class="memgrid" id="memG"></div>
    <button class="btn block mt" data-mem="new">NEW GAME</button>
  </section>`;
}
function memStart() {
  const g = $("#memG"); if (!g) return;
  const icons = [SPR.notes, SPR.owed, SPR.trips, SPR.salary, SPR.calendar, GSPR.heart, GSPR.star, GSPR.snake];
  const deck = shuffle([...icons.keys(), ...icons.keys()]);
  let open = [], found = 0, moves = 0, turn = 0, pts = [0, 0], lock = false;
  const top = () => { $("#memTop").innerHTML = memPlayers === 1
    ? `<span class="label">MOVES <b class="gnum">${moves}</b></span><span class="label">BEST <b class="gnum">${G().memoryBest || "-"}</b></span>`
    : `<span class="label ${turn === 0 ? "turn" : ""}">P1 <b class="gnum">${pts[0]}</b></span><span class="label ${turn === 1 ? "turn" : ""}">P2 <b class="gnum">${pts[1]}</b></span>`; };
  g.innerHTML = deck.map((k, i) => `<button class="card" data-i="${i}"><span class="back">?</span><span class="face">${icons[k]}</span></button>`).join("");
  top();
  g.onclick = (e) => {
    const c = e.target.closest(".card"); if (!c || lock || c.classList.contains("up")) return;
    c.classList.add("up"); open.push(c);
    if (open.length < 2) return;
    moves++; lock = true;
    const [a, b] = open, same = deck[a.dataset.i] === deck[b.dataset.i];
    setTimeout(() => {
      if (same) { a.classList.add("done"); b.classList.add("done"); found++; pts[turn]++; SFX.coin(); }
      else { a.classList.remove("up"); b.classList.remove("up"); turn = memPlayers === 2 ? 1 - turn : 0; }
      open = []; lock = false; top();
      if (found === 8) {
        let msg;
        if (memPlayers === 1) { const best = !G().memoryBest || moves < G().memoryBest; if (best) { S.games.memoryBest = moves; save(); } msg = `${moves} MOVES${best ? " · NEW BEST!" : ""}`; }
        else msg = pts[0] === pts[1] ? "DRAW!" : `PLAYER ${pts[0] > pts[1] ? 1 : 2} WINS!`;
        SFX.ok(); toast(msg, false, msg === "DRAW!" ? "" : "win"); top();
      }
    }, same ? 250 : 750);
  };
}

/* ---------------- REFLEX DUEL ---------------- */
let rxMode = "duel";
function reflexView() {
  after(rxStart);
  return `<section class="panel">${gHead("REFLEX")}
    <div class="tabs"><button class="${rxMode === "solo" ? "on" : ""}" data-rx="solo">SOLO</button><button class="${rxMode === "duel" ? "on" : ""}" data-rx="duel">DUEL</button></div>
    ${rxMode === "duel" ? `<p class="hint" style="margin:0 0 10px">Put the phone between you. Tap your side when it turns green. Too early = you lose.</p>
      <div class="duel" id="rx"><button class="side top" data-p="1"><span>PLAYER 2</span></button><div class="mid" id="rxM">TAP START</div><button class="side" data-p="0"><span>PLAYER 1</span></button></div>
      <div class="row spread mt"><span class="label">P1 <b class="gnum" id="rx0">0</b></span><button class="btn" id="rxGo">START</button><span class="label">P2 <b class="gnum" id="rx1">0</b></span></div>`
    : `<p class="hint" style="margin:0 0 10px">Tap the box as soon as it turns green.</p>
      <button class="solo" id="rx"><span id="rxM">TAP TO START</span></button>
      <div class="row spread mt"><span class="label">LAST <b class="gnum" id="rxL">-</b></span><span class="label">BEST <b class="gnum">${G().reflexBest ? G().reflexBest + " MS" : "-"}</b></span></div>`}
  </section>`;
}
function rxStart() {
  const box = $("#rx"); if (!box) return;
  let state = "idle", t0 = 0, timer = null; const pts = [0, 0];
  const setM = (t) => { $("#rxM").textContent = t; };
  const arm = () => { state = "wait"; box.className = box.className.replace(/ ?(go|wait|early)/g, "") + " wait"; setM("WAIT…"); timer = setTimeout(() => { state = "go"; t0 = performance.now(); box.className = box.className.replace(/ ?wait/g, "") + " go"; setM("TAP!"); tone([[1200, 0.08]]); }, 1500 + rnd(3500)); };
  const end = (cls, msg) => { clearTimeout(timer); state = "idle"; box.className = box.className.replace(/ ?(go|wait)/g, "") + (cls ? " " + cls : ""); setM(msg); };
  if (rxMode === "solo") {
    box.onclick = () => {
      if (state === "idle") return arm();
      if (state === "wait") { SFX.err(); return end("early", "TOO EARLY! TAP TO RETRY"); }
      const ms = Math.round(performance.now() - t0); $("#rxL").textContent = ms + " MS";
      const best = !G().reflexBest || ms < G().reflexBest; if (best) { S.games.reflexBest = ms; save(); }
      SFX.coin(); end("", `${ms} MS${best ? " · NEW BEST!" : ""} · TAP AGAIN`);
    };
  } else {
    $("#rxGo").onclick = () => { if (state === "idle") arm(); };
    box.addEventListener("pointerdown", (e) => {
      const s = e.target.closest(".side"); if (!s || state === "idle") return;
      const p = +s.dataset.p;
      if (state === "wait") { pts[1 - p]++; SFX.err(); end("early", `P${p + 1} TOO EARLY · P${2 - p} SCORES`); }
      else { pts[p]++; SFX.ok(); end("", `P${p + 1} WINS · ${Math.round(performance.now() - t0)} MS`); s.classList.add("hit"); setTimeout(() => s.classList.remove("hit"), 500); }
      $("#rx0").textContent = pts[0]; $("#rx1").textContent = pts[1];
    });
  }
  stopGame = () => clearTimeout(timer);
}

/* ---------------- HOT POTATO ---------------- */
const CATS = ["A city in Morocco", "A football player", "A country", "A food or dish", "A car brand", "An animal", "A singer", "A movie or series", "Something in a kitchen", "A fruit or vegetable", "A job", "A sport", "A brand", "Something you take on a trip", "A word in French", "A color", "A body part", "Something at the beach", "A famous person", "Something in a car"];
const LETTERS = "ABCDEFGHIJKLMNOPRSTW".split("");
function potatoView() {
  after(potStart);
  return `<section class="panel">${gHead("HOT POTATO")}
    <div class="potato" id="pot">
      <div class="pcat" id="potC">READY?</div>
      <div class="pbig" id="potB">${GSPR.potato}</div>
      <p class="hint center" id="potH">Say a word that fits, then pass the phone. Whoever holds it at BOOM loses!</p>
    </div>
    <div class="actions"><button class="btn ghost" id="potNew">NEW CARD</button><button class="btn danger" id="potGo">START</button></div>
  </section>`;
}
function potStart() {
  if (!$("#pot")) return;
  let running = false, tick = null, boom = null, start = 0, len = 0;
  const card = () => { const c = CATS[rnd(CATS.length)]; const L = rnd(2) ? ` · STARTS WITH ${LETTERS[rnd(LETTERS.length)]}` : ""; $("#potC").textContent = (c + L).toUpperCase(); };
  const stop = () => { running = false; clearTimeout(tick); clearTimeout(boom); };
  const ticker = () => {
    if (!running) return;
    const left = 1 - (performance.now() - start) / len;
    tone([[left > 0.3 ? 700 : 1000, 0.04, "square", 0.04]]);
    $("#pot").classList.toggle("pulse");
    tick = setTimeout(ticker, Math.max(110, 650 * left));
  };
  $("#potNew").onclick = () => { if (!running) card(); };
  $("#potGo").onclick = () => {
    if (running) return;
    card(); running = true; start = performance.now(); len = 15000 + rnd(30000);
    $("#pot").className = "potato live"; $("#potH").textContent = "Say a word, then PASS!"; $("#potGo").textContent = "…"; ticker();
    boom = setTimeout(() => {
      stop(); $("#pot").className = "potato boom"; $("#potC").textContent = "BOOM!"; $("#potH").textContent = "Whoever is holding the phone loses this round.";
      tone([[120, 0.4, "sawtooth", 0.09], [70, 0.5, "sawtooth", 0.08]]); if (navigator.vibrate) navigator.vibrate([300, 100, 300]);
      $("#potGo").textContent = "PLAY AGAIN";
    }, len);
  };
  stopGame = stop;
}

/* game controls (delegated) */
$("#app").addEventListener("click", (e) => {
  const x = e.target.closest("[data-xo]"), c = e.target.closest("[data-c]"), ch = e.target.closest("[data-ch]"), m = e.target.closest("[data-mem]"), rx = e.target.closest("[data-rx]");
  if (c && c.closest("#xoB")) return xoPlay(+c.dataset.c);
  if (x) {
    const [k, v] = x.dataset.xo.split(":");
    if (k === "mode") { XO.mode = v; XO.score = { X: 0, O: 0, D: 0 }; XO.first = "O"; render(); return xoNew(); }
    if (k === "level") { XO.level = v; render(); return; }
    if (k === "reset") { XO.score = { X: 0, O: 0, D: 0 }; return xoPaint(); }
    if (k === "new") return xoNew();
  }
  if (ch) {
    const [k, v] = ch.dataset.ch.split(":");
    if (k === "add") { const val = $("#chIn").value.trim(); if (!val) return; G().chooser.push(val); save(); render(); return after(() => $("#chIn") && $("#chIn").focus()); }
    if (k === "del") { G().chooser.splice(+ch.dataset.i, 1); save(); return render(); }
    if (k === "clear") return confirmBox("Clear the list?", () => { G().chooser = []; S.games.chooser = []; save(); render(); });
    if (k === "mode") { chMode = v; return render(); }
    if (k === "teams") { chTeams = +v; return render(); }
    if (k === "go") return chooserGo();
  }
  if (m) { if (m.dataset.mem === "new") return memStart(); memPlayers = +m.dataset.mem; return render(); }
  if (rx) { rxMode = rx.dataset.rx; return render(); }
});
$("#app").addEventListener("keydown", (e) => { if (e.target.id === "chIn" && e.key === "Enter") document.querySelector('[data-ch="add"]').click(); });

/* SETTINGS — theme, background, sound, name, PIN lock, currency, backup */
const PR = window.QL.prefs;
const savePrefs = () => { window.QL.save(); CUR = PR.currency || "MAD"; };
CUR = PR.currency || "MAD";

/* 8-bit sound effects (Web Audio, no files) */
let actx = null;
function tone(seq) {
  if (!PR.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    let t = actx.currentTime;
    seq.forEach(([f, d, type = "square", vol = 0.05]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + 0.02); t += d * 0.9;
    });
  } catch {}
}
const SFX = {
  tap: () => tone([[880, 0.03, "square", 0.025]]),
  ok: () => tone([[660, 0.06], [880, 0.06], [1320, 0.1]]),
  coin: () => tone([[988, 0.07], [1319, 0.16]]),
  del: () => tone([[300, 0.08, "square", 0.05], [180, 0.14, "square", 0.05]]),
  err: () => tone([[160, 0.12, "sawtooth", 0.04]]),
};
document.addEventListener("click", (e) => { if (e.target.closest("button, a, .opt, label.btn")) SFX.tap(); }, true);

/* pixel icons for settings */
const ICON = {
  theme: sprite([
    "..kkkkkkk...",
    ".kooooooook.",
    "kooppossoook",
    "koooooyyoook",
    "kommoooooook",
    "kommooookkk.",
    "koooooook...",
    "kooooooook..",
    ".kooooooook.",
    "..kkkkkkkkk.",
    "............",
    "............"]),
  bg: sprite([
    "kkkkkkkkkkkk",
    "ksssssssssyk",
    "kssssssssyyk",
    "ksssssssssk.",
    "ksssssgsssk.",
    "ksssgggggssk",
    "kssggggggggk",
    "kggggggggggk",
    "kggggggggggk",
    "kkkkkkkkkkkk",
    "............",
    "............"]),
};
const svgI = (d) => `<svg class="ri" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
const RI = {
  sound: svgI("M1 3h2V2h1V1h1v8H4V8H3V7H1zM7 3h1v4H7zM9 2h1v6H9z"),
  user: svgI("M4 1h2v1h1v3H6v1H4V5H3V2h1zM2 7h6v1h1v2H1V8h1z"),
  lock: svgI("M3 1h4v1h1v2h1v6H1V4h1V2h1zm1 1v2h2V2zM4 6v2h2V6z"),
  coin: svgI("M3 1h4v1h1v1h1v4H8v1H7v1H3V8H2V7H1V3h1V2h1zm1 2v4h2V3z"),
  disk: svgI("M1 1h7l1 1v7H1zm2 1v2h4V2zM3 6v2h4V6z"),
  bomb: svgI("M7 0h2v1H8v1H7zM4 2h3v1h1v1h1v4H8v1H7v1H3V9H2V8H1V4h1V3h2z"),
  lang: svgI("M1 1h8v6H6v1H5v1H4V7H1zm2 2v1h4V3zm0 2v1h3V5z"),
  heart: svgI("M1 2h3v1h2V2h3v1h1v2H9v1H8v1H7v1H6v1H4V8H3V7H2V6H1V5H0V3h1z"),
  app: svgI("M1 1h8v8H1zm1 1v6h6V2zm2 1h2v1h1v2H6v1H4V6H3V4h1z"),
  info: svgI("M4 1h2v2H4zM3 4h3v4h1v1H3V8h1V5H3z"),
};
const row = (act, icon, title, sub, right = `<span class="chev">›</span>`, cls = "") =>
  cls === "static" ? `<div class="srow static">${icon}<span class="st"><b>${title}</b><small>${sub}</small></span>${right}</div>`
  : `<button class="srow ${cls}" ${act ? `data-act="${act}"` : ""}>${icon}<span class="st"><b>${title}</b><small>${sub}</small></span>${right}</button>`;
const backHead = (title) => `<div class="phead"><a class="btn small back" href="#/settings"><i class="tri"></i>SETTINGS</a><h1>${title}</h1></div>`;

views.settings = (sub) => {
  if (sub === "theme") return themePage();
  if (sub === "background") return bgPage();
  const th = window.QL.THEMES[PR.theme];
  return `<section class="panel">${head("SETTINGS")}
    <div class="scards">
      <a class="scard" href="#/settings/theme">${ICON.theme}<h2>THEME</h2><small>${th.name}</small></a>
      <a class="scard" href="#/settings/background">${ICON.bg}<h2>BACKGROUND</h2><small>${PR.bg.toUpperCase()}</small></a>
    </div>
    <div class="slist">
      ${row("", RI.sound, "SOUND", "8-bit beeps on this device", `<span class="toggle" role="group"><button class="${PR.sound ? "on" : ""}" data-act="s:sound" data-v="1">ON</button><button class="${PR.sound ? "" : "on"}" data-act="s:sound" data-v="0">OFF</button></span>`, "static")}
      ${row("s:name", RI.user, "USERNAME", esc(S.name || "PLAYER"))}
      ${row("s:pin", RI.lock, "PIN LOCK", PR.pin ? "On · asks for your PIN" : "Off · hide the app behind a PIN")}
      ${row("s:lang", RI.lang, "LANGUAGE", PR.lang === "darija" ? "DARIJA" : "ENGLISH")}
      ${row("s:sweet", RI.heart, "SWEET WORDS", { off: "OFF", royal: "PRINCESS", soft: "SWEETIE" }[SW.mode()])}
      ${row("s:cur", RI.coin, "CURRENCY", CUR)}
      ${row("s:icon", RI.app, "APP ICON", "Gold, hot pink or soft pink")}
      ${row("s:backup", RI.disk, "BACKUP", "Save or restore your data")}
      ${row("s:erase", RI.bomb, "ERASE EVERYTHING", "Start a new game", `<span class="chev">›</span>`, "danger")}
    </div>
    <p class="ver">DAILY.exe v2 · your data stays on this phone</p>
  </section>`;
};
function themePage() {
  const T = window.QL.THEMES;
  return `<section class="panel">${backHead("THEME")}
    <div class="themes">${Object.entries(T).map(([k, t]) => {
      const v = t.v, sw = [v.panel, v.accent, v.danger, v.warning, v.muted];
      return `<button class="tcard ${PR.theme === k ? "sel" : ""}" data-act="s:theme" data-v="${k}" style="background:${v.page};border-color:${v.line};color:${v.ink}">
        <b>${PR.theme === k ? `<i class="tri r" style="border-left-color:${v.ink}"></i>` : ""}${t.name}</b>
        <span class="sw">${sw.map((c) => `<i style="background:${c};border-color:${v.line}"></i>`).join("")}</span></button>`; }).join("")}</div>
  </section>`;
}
function bgPage() {
  return `<section class="panel">${backHead("BACKGROUND")}
    <div class="bgs">${window.QL.BGS.map((b) => `
      <button class="bgcard ${PR.bg === b ? "sel" : ""}" data-act="s:bg" data-v="${b}">
        <span class="bgp" data-bg="${b}"></span><b>${PR.bg === b ? `<i class="tri r"></i>` : ""}${b.toUpperCase()}</b></button>`).join("")}</div>
  </section>`;
}

/* PIN: stored only as a salted SHA-256 hash. It's a privacy screen, not encryption. */
const SWEET_KEY = "6433aa7f7283982d93c1116d17ad347d3ee04c41760cc42ee51a211e7c5d128f";
async function hashPin(p) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("questlog:" + p));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function keypad(title, sub, onDone, extra = "") {
  let code = "";
  const html = `<div class="pin"><h3>${title}</h3><p>${sub}</p>
    <div class="dots">${[0, 1, 2, 3].map(() => "<i></i>").join("")}</div>
    <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((k) => k === "" ? "<span></span>" : `<button data-k="${k}">${k === "⌫" ? "DEL" : k}</button>`).join("")}</div>${extra}</div>`;
  return { html, wire(root) {
    const dots = root.querySelectorAll(".dots i");
    const paint = () => dots.forEach((d, i) => d.classList.toggle("on", i < code.length));
    root.querySelector(".keys").addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]"); if (!b) return;
      if (b.dataset.k === "⌫") code = code.slice(0, -1); else if (code.length < 4) code += b.dataset.k;
      paint();
      if (code.length === 4) { const c = code; setTimeout(() => { code = ""; paint(); onDone(c, root); }, 120); }
    });
  } };
}
function shake(el) { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); SFX.err(); }
function pinSetup() {
  if (PR.pin) {
    return confirmBox("Turn off the PIN lock?", () => { PR.pin = ""; savePrefs(); render(); toast("PIN OFF"); });
  }
  let first = "";
  const step = (title, sub) => {
    const k = keypad(title, sub, async (c, root) => {
      if (!first) { first = c; step("CONFIRM PIN", "Type it again"); return; }
      if (c !== first) { first = ""; shake(root); return setTimeout(() => step("NEW PIN", "Didn't match. Try again"), 350); }
      PR.pin = await hashPin(c); savePrefs(); closeModal(); render(); toast("PIN ON");
    }, `<div class="actions"><button class="btn ghost" data-x>CANCEL</button></div>`);
    openModal(k.html, (s) => { k.wire(s); s.querySelector("[data-x]").onclick = closeModal; });
  };
  step("NEW PIN", "Pick 4 numbers");
}
function lockScreen() {
  if (!PR.pin || $("#lock")) return;
  const el = document.createElement("div"); el.id = "lock";
  const k = keypad("DAILY.exe", "ENTER PIN", async (c, root) => {
    if (await hashPin(c) === PR.pin) { el.remove(); SFX.ok(); } else shake(root);
  }, `<button class="forgot" data-forgot>FORGOT PIN?</button>`);
  el.innerHTML = `<div class="lockbox">${k.html}</div>`;
  document.body.appendChild(el); k.wire(el);
  el.querySelector("[data-forgot]").onclick = () => {
    if (!confirm("Without the PIN the only way in is to erase all data on this device. Erase everything?")) return;
    localStorage.removeItem("questlog.v1"); PR.pin = ""; savePrefs(); location.reload();
  };
}
let hiddenAt = 0;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) hiddenAt = Date.now();
  else if (PR.pin && hiddenAt && Date.now() - hiddenAt > 60000) lockScreen();
});

function nameForm() {
  openModal(`<h3>USERNAME</h3><div class="field"><input id="sn" maxlength="16" value="${esc(S.name)}"></div>
    <div class="actions"><button class="btn ghost" data-x>CANCEL</button><button class="btn" data-ok>SAVE</button></div>`, (s) => {
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-ok]").onclick = () => { S.name = $("#sn").value.trim() || "PLAYER"; save(); paintUser(); closeModal(); render(); toast("SAVED"); };
  }, "#sn");
}
function currencyForm() {
  const list = ["MAD", "DH", "EUR", "USD", "GBP", "CAD"];
  openModal(`<h3>CURRENCY</h3><p>Only changes the label shown next to amounts.</p>
    <div class="chips">${list.map((c) => `<button type="button" class="opt ${CUR === c ? "on" : ""}" data-c="${c}">${c}</button>`).join("")}</div>
    <div class="actions"><button class="btn ghost" data-x>CLOSE</button></div>`, (s) => {
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector(".chips").onclick = (e) => { const b = e.target.closest("[data-c]"); if (!b) return; PR.currency = b.dataset.c; savePrefs(); closeModal(); render(); toast(`CURRENCY ${b.dataset.c}`); };
  });
}
function backupForm() {
  openModal(`<h3>BACKUP</h3><p>Everything lives only on this phone. Save a backup file now and then (in Files or iCloud Drive). To move to a new phone, restore it there.</p>
    <div class="actions"><button class="btn" data-exp>SAVE FILE</button><label class="btn ghost">RESTORE<input type="file" id="imp" accept="application/json,.json" hidden></label></div>
    <div class="actions"><button class="btn ghost block" data-x>CLOSE</button></div>`, (s) => {
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-exp]").onclick = () => {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
      const u = URL.createObjectURL(blob), l = document.createElement("a");
      l.href = u; l.download = `daily-backup-${today()}.json`; document.body.appendChild(l); l.click(); l.remove();
      setTimeout(() => URL.revokeObjectURL(u), 2000); toast("SAVED");
    };
    s.querySelector("#imp").onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try { const d = JSON.parse(r.result); if (typeof d !== "object" || !d) throw 0; S = Object.assign(blank(), d); S.salary = Object.assign(blank().salary, d.salary || {}); save(); paintUser(); closeModal(); render(); toast("RESTORED"); }
        catch { toast("BAD FILE"); }
      };
      r.readAsText(f);
    };
  });
}

/* user menu (chip at top right) */
const umenu = document.createElement("div"); umenu.className = "umenu"; umenu.hidden = true;
document.body.appendChild(umenu);
function paintMenu() {
  umenu.innerHTML = `<a href="#/settings" data-um>SETTINGS</a><button data-um="reload">RELOAD APP</button>${PR.pin ? `<button class="red" data-um="lock">LOCK</button>` : ""}`;
}
function setMenu(open) {
  if (open) paintMenu();
  umenu.hidden = !open; $("#userChip").classList.toggle("open", open); $("#userChip").setAttribute("aria-expanded", String(open));
}
$("#userChip").onclick = (e) => { e.stopPropagation(); setMenu(umenu.hidden); };
document.addEventListener("click", (e) => { if (!umenu.hidden && !e.target.closest(".umenu")) setMenu(false); });
umenu.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-um]"); if (!b) return;
  setMenu(false);
  if (b.dataset.um === "reload") {
    toast("UPDATING…");
    try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); } catch {}
    location.reload();
  }
  if (b.dataset.um === "lock") lockScreen();
});

$("#app").addEventListener("click", (e) => {
  const el = e.target.closest("[data-act^='s:']"); if (!el) return;
  switch (el.dataset.act) {
    case "s:sound": PR.sound = el.dataset.v === "1"; savePrefs(); render(); if (PR.sound) SFX.coin(); return;
    case "s:theme": PR.theme = el.dataset.v; savePrefs(); render(); return SFX.ok();
    case "s:bg": PR.bg = el.dataset.v; savePrefs(); render(); return SFX.ok();
    case "s:name": return nameForm();
    case "s:pin": return pinSetup();
    case "s:lang": return openModal(`<h3>LANGUAGE</h3>
      <div class="tabs" id="lgT"><button data-l="en" class="${PR.lang === "darija" ? "" : "on"}">ENGLISH</button><button data-l="darija" class="${PR.lang === "darija" ? "on" : ""}">DARIJA</button></div>
      <div class="actions"><button class="btn ghost" data-x>CLOSE</button></div>`, (m) => {
      m.querySelector("[data-x]").onclick = closeModal;
      m.querySelectorAll("[data-l]").forEach((b) => (b.onclick = () => { if ((PR.lang || "en") === b.dataset.l) return closeModal(); PR.lang = b.dataset.l; savePrefs(); location.reload(); }));
    });
    case "s:icon": {
      if (!(navigator.standalone || matchMedia("(display-mode: standalone)").matches)) { const k = localStorage.getItem("questlog.icon"); location.href = k === "pink" || k === "rose" ? `install-${k}.html` : "install.html"; return; }
      const url = new URL("install.html", location.href).href;
      return openModal(`<h3>APP ICON</h3>
        <ol class="steps"><li>Make a backup in Settings</li><li>Open the link in Safari or Chrome</li><li>Choose an icon and add it to your home screen</li><li>Open the new app and restore your backup</li><li>Delete the old app last</li></ol>
        <div class="field"><input id="icu" readonly value="${esc(url)}"></div>
        <div class="actions"><button class="btn ghost" data-x>CLOSE</button><button class="btn" data-ok>COPY LINK</button></div>`, (m) => {
        m.querySelector("[data-x]").onclick = closeModal;
        m.querySelector("[data-ok]").onclick = async () => { try { await navigator.clipboard.writeText(url); toast("LINK COPIED"); } catch (e) { const i = m.querySelector("#icu"); i.focus(); i.select(); } };
      });
    }
    case "s:sweet": return openModal(`<h3>SWEET WORDS</h3>
      <div class="tabs" style="grid-template-columns:repeat(3,1fr)">${[["off", "OFF"], ["royal", "PRINCESS"], ["soft", "SWEETIE"]].map(([k, n]) => `<button data-w="${k}" class="${SW.mode() === k ? "on" : ""}">${n}</button>`).join("")}</div>
      <form id="swF" hidden><div class="field mt"><span class="label">Password</span><input id="swP" type="password" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
        <button class="btn block" type="submit">UNLOCK</button></form>
      <div class="actions"><button class="btn ghost" data-x>CLOSE</button></div>`, (m) => {
      const f = m.querySelector("#swF"), p = m.querySelector("#swP"); let want = "";
      const set = (v) => { PR.sweetOn = v === "off" ? "" : v; savePrefs(); closeModal(); render(); toast("SAVED", false, "saved"); };
      m.querySelector("[data-x]").onclick = closeModal;
      m.querySelectorAll("[data-w]").forEach((b) => (b.onclick = () => {
        // Turning it on needs the password; turning it off or changing the mood does not.
        if (b.dataset.w === "off" || SW.mode() !== "off") return set(b.dataset.w);
        want = b.dataset.w; f.hidden = false; p.focus();
        m.querySelectorAll("[data-w]").forEach((x) => x.classList.toggle("on", x === b));
      }));
      f.onsubmit = async (e) => {
        e.preventDefault();
        if (await hashPin(p.value.trim().toLowerCase()) === SWEET_KEY) return set(want);
        p.value = ""; toast("WRONG PASSWORD");
      };
    });
    case "s:cur": return currencyForm();
    case "s:backup": return backupForm();
    case "s:erase": return confirmBox("This erases all notes, money, trips, salary and events on this device. It can't be undone.", () => { S = blank(); save(); paintUser(); location.hash = "#/"; render(); SFX.del(); toast("ERASED"); });
  }
});

/* ---------- actions (event delegation) ---------- */
const app = $("#app");
app.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]"); if (!el) return;
  const a = el.dataset.act, id = el.dataset.id;
  switch (a) {
    case "newNote": return noteEditor();
    case "editNote": return noteEditor(id);
    case "tab": owedTab = el.dataset.tab; return render();
    case "addDebt": return debtForm(el.dataset.person || "");
    case "payBack": return debtForm(el.dataset.person || "", true);
    case "delDebt": return confirmBox("Delete this entry?", () => { S.debts = S.debts.filter((d) => d.id !== id); save(); render(); });
    case "setSalary": return salaryForm();
    case "addExpense": return expenseForm();
    case "delExpense": return confirmBox("Delete this expense?", () => { S.salary.expenses = S.salary.expenses.filter((x) => x.id !== id); save(); render(); });
    case "pick": calSel = el.dataset.d; { const d = toDate(calSel); if (d.getMonth() !== calMonth.getMonth()) calMonth = new Date(d.getFullYear(), d.getMonth(), 1); } return render();
    case "mon": calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + +el.dataset.m, 1); return render();
    case "addEvent": return eventForm();
    case "delEvent": return confirmBox("Delete this event?", () => { S.events = S.events.filter((x) => x.id !== id); save(); render(); });
    case "saveName": S.name = $("#sn").value.trim(); save(); paintUser(); return toast("SAVED");
    case "export": {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
      const u = URL.createObjectURL(blob), l = document.createElement("a");
      l.href = u; l.download = `daily-backup-${today()}.json`; document.body.appendChild(l); l.click(); l.remove();
      setTimeout(() => URL.revokeObjectURL(u), 2000); return toast("EXPORTED");
    }
    case "reset": return confirmBox("This erases all notes, money, salary and events on this device.", () => { S = blank(); save(); paintUser(); location.hash = "#/"; render(); toast("ERASED"); });
  }
});
app.addEventListener("change", (e) => {
  if (e.target.id !== "imp" || !e.target.files[0]) return;
  const r = new FileReader();
  r.onload = () => {
    try { const d = JSON.parse(r.result); if (typeof d !== "object" || !d) throw 0; S = Object.assign(blank(), d); S.salary = Object.assign(blank().salary, d.salary || {}); save(); paintUser(); render(); toast("IMPORTED"); }
    catch { toast("BAD FILE"); }
  };
  r.readAsText(e.target.files[0]);
});

/* ================= LISTS · GOALS · QUESTS · PLAYER (XP, levels, achievements) ================= */
S.lists = S.lists || []; S.goals = S.goals || [];
S.quests = Object.assign({ list: [], log: {}, perfect: {} }, S.quests || {});
S.stats = Object.assign({ checked: 0 }, S.stats || {});
S.ach = S.ach || {}; S.xp = S.xp || 0;
SFX.win = () => tone([[523, 0.08], [659, 0.08], [784, 0.08], [1047, 0.22]]);

Object.assign(SPR, {
  lists: sprite([
    "....kkkk....",
    "..kkwwwwkk..",
    ".kookkkkook.",
    ".kowwwwwwok.",
    ".kowwmwkkok.",
    ".kommwwwwok.",
    ".kowwwwwwok.",
    ".kowwmwkkok.",
    ".kommwwwwok.",
    ".kowwwwwwok.",
    ".kooooooook.",
    ".kkkkkkkkkk."]),
  cart: sprite([
    "k...........",
    "kk..........",
    ".kkkkkkkkkkk",
    ".kwwwwwwwwk.",
    ".kwswswswwk.",
    "..kwwwwwwk..",
    "..kkkkkkkk..",
    "..k.........",
    "..kkkkkkkk..",
    "...kk..kk...",
    "...kk..kk...",
    "............"]),
  goals: sprite([
    "......kk....",
    ".....kyyk...",
    "......kk....",
    "..kkkkkkkk..",
    ".kppppppppk.",
    "kpkpppppppdk",
    "kppppppppppk",
    "kppppppppdpk",
    ".kppppppppk.",
    "..kpk..kpk..",
    "..kk....kk..",
    "............"]),
  quests: sprite([
    "..........kk",
    ".........kwk",
    "........kwwk",
    ".......kwwk.",
    "......kwwk..",
    ".kk..kwwk...",
    ".kyk.kwk....",
    "..kykwk.....",
    "...kyk......",
    "..kokyk.....",
    ".kok.kyk....",
    ".kk...kk...."]),
  trophy: sprite([
    "..kkkkkkkk..",
    "kkkywyyyykkk",
    "k.kywyyyyk.k",
    "k.kywyyyyk.k",
    ".kkyyyyyykk.",
    "...kyyyyk...",
    "....kyyk....",
    ".....kk.....",
    "....kyyk....",
    "...kkkkkk...",
    "...kooook...",
    "...kkkkkk..."]),
});

const subHead = (href, label, title) => `<div class="phead"><a class="btn small back" href="${href}"><i class="tri"></i>${label}</a><h1>${title}</h1></div>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "S"}`;

/* ---------- XP & levels ---------- */
const TITLES = ["NOOB", "ROOKIE", "SCOUT", "EXPLORER", "ADVENTURER", "KNIGHT", "HERO", "CHAMPION", "MASTER", "LEGEND", "MYTHIC"];
function lvl(xp = S.xp) {
  let L = 1, base = 0, need = 100;
  while (xp >= base + need) { base += need; L++; need = 100 + (L - 1) * 50; }
  return { L, into: xp - base, need, pct: Math.round(((xp - base) / need) * 100), title: TITLES[Math.min(Math.floor((L - 1) / 2), TITLES.length - 1)] };
}
function floatXP(el, n) {
  if (!el || !n) return;
  const r = el.getBoundingClientRect(), f = document.createElement("span");
  f.className = "xpf" + (n < 0 ? " neg" : ""); f.textContent = `${n > 0 ? "+" : ""}${n} XP`;
  f.style.left = r.left + r.width / 2 + "px"; f.style.top = r.top + "px";
  document.body.appendChild(f); setTimeout(() => f.remove(), 900);
}
function addXP(n, el) {
  const before = lvl().L;
  S.xp = Math.max(0, S.xp + n); floatXP(el, n);
  const after = lvl();
  if (after.L > before) setTimeout(() => toast(`LEVEL UP! LV ${after.L} · ${after.title}`, true), 250);
}

/* ---------- streaks ---------- */
const doneOn = (d) => (S.quests.log[d] || []).length;
const dayShift = (s, k) => { const d = toDate(s); d.setDate(d.getDate() + k); return iso(d); };
function streak() {
  let d = today(); if (!doneOn(d)) d = dayShift(d, -1);
  let n = 0; while (doneOn(d)) { n++; d = dayShift(d, -1); }
  return n;
}
function bestStreak() {
  const days = Object.keys(S.quests.log).filter(doneOn).sort();
  let best = 0, run = 0, prev = "";
  days.forEach((d) => { run = prev && dayShift(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; });
  return best;
}
const questsDone = () => Object.values(S.quests.log).reduce((a, v) => a + v.length, 0);

/* ---------- achievements ---------- */
const ACH = [
  ["q1", "FIRST QUEST", "Complete a quest", () => questsDone() >= 1],
  ["perfect", "PERFECT DAY", "Finish all quests in a day", () => Object.keys(S.quests.perfect).length >= 1],
  ["s3", "ON FIRE", "3-day streak", () => bestStreak() >= 3],
  ["s7", "UNSTOPPABLE", "7-day streak", () => bestStreak() >= 7],
  ["s30", "MACHINE", "30-day streak", () => bestStreak() >= 30],
  ["q100", "GRINDER", "Complete 100 quests", () => questsDone() >= 100],
  ["l5", "LEVEL 5", "Reach level 5", () => lvl().L >= 5],
  ["l10", "LEVEL 10", "Reach level 10", () => lvl().L >= 10],
  ["list1", "LIST MAKER", "Make your first list", () => S.lists.length >= 1],
  ["check50", "GET IT DONE", "Tick off 50 list items", () => S.stats.checked >= 50],
  ["save1", "PIGGY BANK", "Put money in a goal", () => S.goals.some((g) => g.deps.some((d) => d.a > 0))],
  ["goal1", "GOAL!", "Reach a savings goal", () => S.goals.some((g) => g.won)],
  ["trip1", "TRAVELER", "Plan a trip", () => (S.trips || []).length >= 1],
  ["notes10", "WRITER", "Write 10 notes", () => S.notes.length >= 10],
  ["snake20", "SNAKE CHARMER", "Score 20 in Snake", () => ((S.games || {}).snakeBest || 0) >= 20],
  ["reflex", "LIGHTNING", "Reflex under 250 MS", () => { const b = (S.games || {}).reflexBest; return b > 0 && b < 250; }],
];
function checkAch() {
  const fresh = [];
  for (let pass = 0; pass < 3; pass++) {
    let any = false;
    ACH.forEach(([k, n, , test]) => { if (!S.ach[k] && test()) { S.ach[k] = today(); fresh.push(n); addXP(50); any = true; } });
    if (!any) break;
  }
  if (!fresh.length) return;
  localStorage.setItem(KEY, JSON.stringify(S));
  toast(fresh.length === 1 ? `UNLOCKED: ${fresh[0]} · +50 XP` : `UNLOCKED ${fresh.length} ACHIEVEMENTS!`, true);
}

/* ---------- LISTS ---------- */
const SHOP = ["BREAD", "MILK", "EGGS", "WATER", "TEA", "SUGAR", "OIL", "FRUIT", "VEGGIES", "CHICKEN", "RICE", "CHEESE"];
views.lists = (id) => {
  if (id) return listView(id);
  const L = S.lists;
  return `<section class="panel">${head("LISTS")}
    <div class="row spread"><span class="label">${plural(L.length, "LIST")}</span><button class="btn small" data-do="list:new">+ NEW LIST</button></div>
    ${L.length ? `<div class="list">${L.map((l) => { const d = l.items.filter((i) => i.done).length; return `
      <a class="item" href="#/lists/${l.id}"><span class="licon">${l.kind === "shop" ? SPR.cart : SPR.lists}</span>
        <div style="flex:1;min-width:0"><div class="name">${esc(l.name)}</div><div class="meta">${l.kind === "shop" ? "SHOPPING" : "TO-DO"} · ${d}/${l.items.length} DONE</div></div><span class="chev">›</span></a>`; }).join("")}</div>`
      : `<div class="empty mt"><b>NO LISTS YET</b>Make a to-do list or a shopping list.<br>Every item you tick gives you XP.<br><button class="btn" data-do="list:new">+ NEW LIST</button></div>`}
  </section>`;
};
function listView(id) {
  const l = S.lists.find((x) => x.id === id);
  if (!l) return `<section class="panel">${subHead("#/notes/lists", "LISTS", "LIST")}<div class="empty">This list was deleted.</div></section>`;
  const shop = l.kind === "shop", todo = l.items.filter((i) => !i.done), done = l.items.filter((i) => i.done);
  const pct = l.items.length ? Math.round((done.length / l.items.length) * 100) : 0;
  return `<section class="panel">${subHead("#/notes/lists", "LISTS", esc(l.name.toUpperCase()))}
    <div class="row" style="gap:8px"><div class="field" style="flex:1;margin:0"><input id="liIn" maxlength="60" enterkeyhint="done" placeholder="${shop ? "Add an item" : "Add a task"}"></div>
      <button class="btn" data-do="li:add" style="min-height:52px;flex:none">ADD</button></div>
    ${shop ? `<div class="chips quick mt">${SHOP.map((s) => `<button class="opt" data-do="li:quick" data-t="${s}">+ ${s}</button>`).join("")}</div>` : ""}
    <div class="row spread mt"><span class="label">${done.length}/${l.items.length} DONE</span><span class="label">${pct}%</span></div>
    <div class="hp"><i style="width:${pct}%"></i></div>
    <div class="list">${[...todo, ...done].map((i) => `
      <div class="item check ${i.done ? "done" : ""}"><button class="cbox" data-do="li:tick" data-i="${i.id}" aria-label="${i.done ? "Untick" : "Tick"}"><i></i></button>
        <span class="name wrap">${esc(i.text)}</span><button class="x" data-do="li:del" data-i="${i.id}" aria-label="Delete">×</button></div>`).join("") || `<div class="empty">Empty. Add something above.</div>`}</div>
    ${done.length ? `<div class="actions"><button class="btn small ghost" data-do="li:clear">CLEAR TICKED</button>${shop ? `<button class="btn small ghost" data-do="li:reset">UNTICK ALL</button>` : ""}</div>` : ""}
    <div class="foot"><button class="btn small ghost" data-do="list:rename">RENAME</button><button class="btn small danger" data-do="list:del">DELETE LIST</button></div>
  </section>`;
}
function listForm(l) {
  let kind = l ? l.kind : "todo";
  openModal(`<h3>${l ? "RENAME LIST" : "NEW LIST"}</h3>
    ${l ? "" : `<div class="tabs" id="lk"><button data-k="todo" class="on">TO-DO</button><button data-k="shop">SHOPPING</button></div>`}
    <div class="field"><span class="label">Name</span><input id="ln" maxlength="30" value="${l ? esc(l.name) : ""}" placeholder="List name"></div>
    <div class="actions"><button class="btn ghost" data-x>CANCEL</button><button class="btn" data-ok>${l ? "SAVE" : "CREATE"}</button></div>`, (s) => {
    s.querySelectorAll("#lk button").forEach((b) => (b.onclick = () => { kind = b.dataset.k; s.querySelectorAll("#lk button").forEach((x) => x.classList.toggle("on", x === b)); }));
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-ok]").onclick = () => {
      const name = $("#ln").value.trim() || (kind === "shop" ? "Shopping" : "To-do");
      if (l) { l.name = name; save(); closeModal(); render(); return toast("SAVED"); }
      const n = { id: uid(), name, kind, items: [] }; S.lists.unshift(n); save(); closeModal(); location.hash = `#/lists/${n.id}`;
    };
  }, "#ln");
}

/* ---------- GOALS ---------- */
const gSaved = (g) => g.deps.reduce((a, d) => a + d.a, 0);
views.goals = (id) => {
  if (id) return goalView(id);
  const G = S.goals, tot = G.reduce((a, g) => a + gSaved(g), 0);
  return `<section class="panel">${head("GOALS")}
    <div class="row spread"><div><div class="big">${fmt(tot)}</div><div class="label">SAVED IN ${plural(G.length, "GOAL")}</div></div><button class="btn small" data-do="goal:new">+ NEW GOAL</button></div>
    ${G.length ? `<div class="glist">${G.map((g) => { const s = gSaved(g), p = g.target ? Math.min(100, Math.round((s / g.target) * 100)) : 0; return `
      <a class="gcard ${g.won ? "won" : ""}" href="#/goals/${g.id}"><div class="row spread"><b>${esc(g.name.toUpperCase())}</b><span class="label">${p}%</span></div>
        <div class="hp"><i style="width:${p}%"></i></div><div class="label">${fmt(s)} / ${fmt(g.target)}${g.won ? " · DONE!" : ""}</div></a>`; }).join("")}</div>`
      : `<div class="empty mt"><b>NO GOALS YET</b>Saving for a phone, a car, a trip?<br>Set a target and fill the bar.<br><button class="btn" data-do="goal:new">+ NEW GOAL</button></div>`}
  </section>`;
};
function goalView(id) {
  const g = S.goals.find((x) => x.id === id);
  if (!g) return `<section class="panel">${subHead("#/salary/goals", "GOALS", "GOAL")}<div class="empty">This goal was deleted.</div></section>`;
  const s = gSaved(g), left = Math.max(0, g.target - s), p = g.target ? Math.min(100, Math.round((s / g.target) * 100)) : 0;
  let plan = "";
  if (g.deadline && left > 0) {
    const days = Math.round((toDate(g.deadline) - toDate(today())) / 864e5);
    plan = days > 0 ? `<div class="stats mt"><div><span class="label">DAYS LEFT</span><b>${days}</b></div><div><span class="label">PER ${days > 60 ? "MONTH" : "WEEK"}</span><b>${fmt(left / Math.max(1, days > 60 ? days / 30.4 : days / 7))}</b></div></div>`
      : `<p class="warn mt">The deadline has passed. Pick a new date in EDIT.</p>`;
  }
  return `<section class="panel">${subHead("#/salary/goals", "GOALS", esc(g.name.toUpperCase()))}
    <div class="center"><div class="big">${fmt(s)}</div><div class="label">OF ${fmt(g.target)} · ${p}%</div></div>
    <div class="hp big-hp ${g.won ? "" : ""}"><i style="width:${p}%"></i></div>
    <div class="label center">${left > 0 ? `${fmt(left)} TO GO` : "GOAL REACHED!"}${g.deadline ? ` · BY ${shortDate(g.deadline)}` : ""}</div>
    ${plan}
    <div class="bigbtns"><button class="btn" data-do="goal:add">+ ADD MONEY</button><button class="btn ghost" data-do="goal:take">- TAKE OUT</button></div>
    <div class="label mt">History</div>
    <div class="list">${[...g.deps].reverse().map((d) => `<div class="item"><div style="flex:1"><div class="name">${d.a < 0 ? "TOOK OUT" : "ADDED"}</div><div class="meta">${shortDate(d.date)}</div></div>
      <span class="amt ${d.a < 0 ? "neg" : ""}">${d.a < 0 ? "-" : "+"}${fmt(Math.abs(d.a))}</span><button class="x" data-do="goal:deldep" data-i="${d.id}" aria-label="Delete">×</button></div>`).join("") || `<div class="empty">Nothing saved yet.</div>`}</div>
    <div class="foot"><button class="btn small ghost" data-do="goal:edit">EDIT</button><button class="btn small danger" data-do="goal:del">DELETE GOAL</button></div>
  </section>`;
}
function goalForm(g) {
  openModal(`<h3>${g ? "EDIT GOAL" : "NEW GOAL"}</h3>
    <div class="field"><span class="label">What are you saving for?</span><input id="gn" maxlength="30" value="${g ? esc(g.name) : ""}" placeholder="Goal name"></div>
    <div class="field"><span class="label">Target (${CUR})</span><input id="gt" class="amount" inputmode="decimal" value="${g ? g.target : ""}" placeholder="0"></div>
    ${g ? "" : `<div class="field"><span class="label">Already saved (optional)</span><input id="gs" inputmode="decimal" placeholder="0"></div>`}
    <div class="field"><span class="label">Deadline (optional)</span><input id="gd" type="date" value="${g ? g.deadline || "" : ""}"></div>
    <div class="actions"><button class="btn ghost" data-x>CANCEL</button><button class="btn" data-ok>SAVE</button></div>`, (s) => {
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-ok]").onclick = () => {
      const name = $("#gn").value.trim(), target = num($("#gt").value);
      if (!name || target <= 0) return toast("NAME + AMOUNT");
      if (g) { Object.assign(g, { name, target, deadline: $("#gd").value }); g.won = g.won && gSaved(g) >= target; save(); closeModal(); render(); return toast("SAVED"); }
      const n = { id: uid(), name, target, deadline: $("#gd").value, deps: [], won: false };
      const start = num($("#gs").value); if (start > 0) n.deps.push({ id: uid(), a: start, date: today() });
      S.goals.unshift(n); goalWin(n); save(); closeModal(); location.hash = `#/goals/${n.id}`;
    };
  }, "#gn");
}
function goalWin(g) {
  if (!g.won && gSaved(g) >= g.target) { g.won = true; addXP(100); setTimeout(() => toast("GOAL REACHED! +100 XP", true), 50); }
}
function moneyGoal(g, out) {
  openModal(`<h3>${out ? "TAKE OUT" : "ADD MONEY"}</h3>
    <div class="field"><span class="label">Amount (${CUR})</span><input id="ga" class="amount" inputmode="decimal" placeholder="0"></div>
    <div class="chips quick">${[50, 100, 200, 500, 1000].map((v) => `<button class="opt" data-v="${v}">${v}</button>`).join("")}</div>
    <div class="actions"><button class="btn ghost" data-x>CANCEL</button><button class="btn ${out ? "danger" : ""}" data-ok>${out ? "TAKE OUT" : "ADD"}</button></div>`, (s) => {
    s.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => { $("#ga").value = b.dataset.v; }));
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-ok]").onclick = () => {
      const a = num($("#ga").value); if (a <= 0) return toast("ENTER AN AMOUNT");
      g.deps.push({ id: uid(), a: out ? -a : a, date: today() });
      if (!out) { addXP(5); goalWin(g); }
      save(); closeModal(); render(); toast(out ? "TAKEN OUT" : `+${fmt(a)} SAVED`, false, out ? "" : "saving");
    };
  }, "#ga");
}

/* ---------- QUESTS ---------- */
const QIDEAS = ["DRINK 2L WATER", "WALK 30 MIN", "READ 10 PAGES", "WORKOUT", "NO SUGAR", "SLEEP BEFORE 00:00", "LEARN SOMETHING", "NO PHONE 1 HOUR", "CALL FAMILY", "TIDY UP 10 MIN"];
let qEdit = false;
views.quests = () => {
  const t = today(), Q = S.quests.list, done = (S.quests.log[t] || []).filter((id) => Q.some((q) => q.id === id));
  const lv = lvl(), st = streak();
  const week = Array.from({ length: 7 }, (_, i) => dayShift(t, i - 6));
  const ideas = QIDEAS.filter((x) => !Q.some((q) => q.text.toUpperCase() === x));
  return `<section class="panel">${head("QUESTS")}
    <a class="pcard" href="#/player"><div class="row spread"><b>LV ${lv.L} · ${lv.title}</b><span class="label">${plural(st, "DAY")} STREAK</span></div>
      <div class="hp"><i style="width:${lv.pct}%"></i></div><div class="row spread"><span class="label">${lv.into}/${lv.need} XP</span><span class="label">PLAYER ›</span></div></a>
    <div class="week">${week.map((d) => `<div class="${S.quests.perfect[d] ? "perfect" : doneOn(d) ? "some" : ""} ${d === t ? "today" : ""}"><span>${"SMTWTFS"[toDate(d).getDay()]}</span><i></i></div>`).join("")}</div>
    <div class="row spread mt"><span class="label">TODAY ${done.length}/${Q.length}</span>
      <span class="row" style="gap:8px">${Q.length ? `<button class="btn small ghost" data-do="q:edit">${qEdit ? "DONE" : "EDIT"}</button>` : ""}<button class="btn small" data-do="q:new">+ QUEST</button></span></div>
    ${Q.length ? `<div class="list">${Q.map((q) => { const on = done.includes(q.id); return `
      <div class="item check ${on ? "done" : ""}"><button class="cbox" data-do="q:tick" data-id="${q.id}" aria-label="${on ? "Undo" : "Complete"}"><i></i></button>
        <span class="name wrap">${esc(q.text)}</span>${qEdit ? `<button class="x" data-do="q:del" data-id="${q.id}" aria-label="Delete">×</button>` : `<span class="pill ${on ? "ok" : ""}">+${q.xp} XP</span>`}</div>`; }).join("")}</div>
      ${done.length === Q.length ? `<p class="hint center mt">PERFECT DAY! Come back tomorrow.</p>` : `<p class="hint center mt">Finish all of them for a +25 XP bonus.</p>`}
      ${Q.length < 6 && ideas.length ? `<div class="label mt">MORE IDEAS</div><div class="chips mt">${ideas.map((t) => `<button class="opt" data-do="q:idea" data-t="${t}">+ ${t}</button>`).join("")}</div>` : ""}`
      : `<div class="empty mt"><b>NO QUESTS YET</b>Quests are small things you want to do every day. Tick them to earn XP and level up.</div>
         <div class="label mt">QUICK START</div><div class="chips mt">${ideas.map((t) => `<button class="opt" data-do="q:idea" data-t="${t}">+ ${t}</button>`).join("")}</div>`}
  </section>`;
};
function questForm() {
  let xp = 10;
  openModal(`<h3>NEW QUEST</h3>
    <div class="field"><span class="label">Every day I want to...</span><input id="qt" maxlength="40" placeholder="Quest name"></div>
    <div class="chips quick">${QIDEAS.slice(0, 6).map((t) => `<button class="opt" data-t="${t}">${t}</button>`).join("")}</div>
    <div class="label mt">DIFFICULTY</div>
    <div class="tabs three mt" id="qx"><button data-x2="10" class="on">EASY +10</button><button data-x2="20">MEDIUM +20</button><button data-x2="30">HARD +30</button></div>
    <div class="actions"><button class="btn ghost" data-x>CANCEL</button><button class="btn" data-ok>ADD QUEST</button></div>`, (s) => {
    s.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { $("#qt").value = b.dataset.t; }));
    s.querySelectorAll("[data-x2]").forEach((b) => (b.onclick = () => { xp = +b.dataset.x2; s.querySelectorAll("[data-x2]").forEach((x) => x.classList.toggle("on", x === b)); }));
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-ok]").onclick = () => {
      const text = $("#qt").value.trim(); if (!text) return toast("NAME YOUR QUEST");
      S.quests.list.push({ id: uid(), text, xp }); save(); closeModal(); render(); toast("QUEST ADDED", false, "saved");
    };
  }, "#qt");
}
function questTick(id, el) {
  const t = today(), Q = S.quests.list, q = Q.find((x) => x.id === id); if (!q) return;
  const log = (S.quests.log[t] = (S.quests.log[t] || []).filter((k) => Q.some((x) => x.id === k)));
  if (log.includes(id)) {
    log.splice(log.indexOf(id), 1); addXP(-q.xp, el);
    if (S.quests.perfect[t]) { delete S.quests.perfect[t]; S.xp = Math.max(0, S.xp - 25); }
    if (!log.length) delete S.quests.log[t];
  } else {
    log.push(id); addXP(q.xp, el); SFX.coin(); toast("", false, "quest");
    if (log.length === Q.length && !S.quests.perfect[t]) { S.quests.perfect[t] = true; addXP(25); setTimeout(() => toast("PERFECT DAY! +25 XP", true), 300); }
  }
  save(); render();
}

/* ---------- PLAYER ---------- */
views.player = () => {
  const lv = lvl(), got = ACH.filter(([k]) => S.ach[k]).length;
  return `<section class="panel">${head("PLAYER")}
    <div class="pcard big"><div class="row" style="gap:14px">${SPR.trophy}<div style="flex:1;min-width:0"><b>${esc((S.name || "PLAYER").toUpperCase())}</b><div class="label" style="margin-top:8px">LV ${lv.L} · ${lv.title}</div></div></div>
      <div class="hp"><i style="width:${lv.pct}%"></i></div><div class="row spread"><span class="label">${lv.into}/${lv.need} XP</span><span class="label">${S.xp} TOTAL</span></div></div>
    <div class="stats mt"><div><span class="label">STREAK</span><b>${plural(streak(), "DAY")}</b></div><div><span class="label">BEST STREAK</span><b>${plural(bestStreak(), "DAY")}</b></div>
      <div><span class="label">QUESTS DONE</span><b>${questsDone()}</b></div><div><span class="label">PERFECT DAYS</span><b>${Object.keys(S.quests.perfect).length}</b></div></div>
    <a class="btn block mt" href="#/quests">DAILY QUESTS ›</a>
    <div class="row spread mt"><span class="label">ACHIEVEMENTS</span><span class="label">${got}/${ACH.length}</span></div>
    <div class="achs">${ACH.map(([k, n, d]) => `<div class="ach ${S.ach[k] ? "on" : ""}">${SPR.trophy}<b>${n}</b><small>${d}</small></div>`).join("")}</div>
    <div class="label mt">HOW TO EARN XP</div>
    <ul class="howxp"><li>Quests: +10 / +20 / +30</li><li>All quests in a day: +25</li><li>Tick a list item: +2</li><li>Add money to a goal: +5</li><li>Reach a goal: +100</li><li>Unlock an achievement: +50</li></ul>
  </section>`;
};

/* ---------- tabs: Lists inside Notes, Goals inside Salary ---------- */
const withTabs = (html, title, tabs) => html.replace(/<h1>[^<]*<\/h1><\/div>/, `<h1>${title}</h1></div><div class="tabs">${tabs.map(([href, label, on]) => `<a class="${on ? "on" : ""}" href="${href}">${label}</a>`).join("")}</div>`);
const notesView = views.notes, salaryView = views.salary, listsHome = views.lists, goalsHome = views.goals;
views.notes = (a) => a === "lists"
  ? withTabs(listsHome(), "NOTES", [["#/notes", "NOTES"], ["#/notes/lists", `LISTS${S.lists.length ? ` (${S.lists.length})` : ""}`, 1]])
  : withTabs(notesView(), "NOTES", [["#/notes", "NOTES", 1], ["#/notes/lists", `LISTS${S.lists.length ? ` (${S.lists.length})` : ""}`]]);
views.salary = (a) => a === "goals"
  ? withTabs(goalsHome(), "SALARY", [["#/salary", "BUDGET"], ["#/salary/goals", `GOALS${S.goals.length ? ` (${S.goals.length})` : ""}`, 1]])
  : withTabs(salaryView(), "SALARY", [["#/salary", "BUDGET", 1], ["#/salary/goals", `GOALS${S.goals.length ? ` (${S.goals.length})` : ""}`]]);
views.lists = (id) => (id ? listsHome(id) : views.notes("lists"));
views.goals = (id) => (id ? goalsHome(id) : views.salary("goals"));

/* ---------- actions ---------- */
$("#app").addEventListener("click", (e) => {
  const b = e.target.closest("[data-do]"); if (!b) return;
  const [, , arg] = (location.hash || "#/").split("/");
  const l = S.lists.find((x) => x.id === arg), g = S.goals.find((x) => x.id === arg);
  const addItem = (text) => { if (!l || !text) return; l.items.unshift({ id: uid(), text, done: false }); save(); render(); setTimeout(() => $("#liIn") && $("#liIn").focus(), 0); };
  switch (b.dataset.do) {
    case "list:new": return listForm();
    case "list:rename": return listForm(l);
    case "list:del": return confirmBox(`Delete "${l.name}"?`, () => { S.lists = S.lists.filter((x) => x !== l); save(); location.hash = "#/notes/lists"; toast("LIST DELETED"); });
    case "li:add": return addItem($("#liIn").value.trim());
    case "li:quick": return addItem(b.dataset.t.charAt(0) + b.dataset.t.slice(1).toLowerCase());
    case "li:tick": { const it = l.items.find((x) => x.id === b.dataset.i); it.done = !it.done; if (it.done) { S.stats.checked++; SFX.coin(); } addXP(it.done ? 2 : -2, b); save(); render(); if (it.done && l.items.length > 1 && l.items.every((x) => x.done)) toast("", false, "listDone"); return; }
    case "li:del": l.items = l.items.filter((x) => x.id !== b.dataset.i); save(); return render();
    case "li:clear": l.items = l.items.filter((x) => !x.done); save(); render(); return toast("CLEARED");
    case "li:reset": l.items.forEach((x) => (x.done = false)); save(); return render();
    case "goal:new": return goalForm();
    case "goal:edit": return goalForm(g);
    case "goal:add": return moneyGoal(g, false);
    case "goal:take": return moneyGoal(g, true);
    case "goal:deldep": g.deps = g.deps.filter((d) => d.id !== b.dataset.i); save(); return render();
    case "goal:del": return confirmBox(`Delete "${g.name}"?`, () => { S.goals = S.goals.filter((x) => x !== g); save(); location.hash = "#/salary/goals"; toast("GOAL DELETED"); });
    case "q:new": return questForm();
    case "q:idea": S.quests.list.push({ id: uid(), text: b.dataset.t, xp: 10 }); save(); render(); return toast("QUEST ADDED");
    case "q:edit": qEdit = !qEdit; return render();
    case "q:del": { const q = S.quests.list.find((x) => x.id === b.dataset.id); return confirmBox(`Delete quest "${q.text}"? XP you already earned stays.`, () => { S.quests.list = S.quests.list.filter((x) => x !== q); if (!S.quests.list.length) qEdit = false; save(); render(); }); }
    case "q:tick": return questTick(b.dataset.id, b);
  }
});
$("#app").addEventListener("keydown", (e) => { if (e.target.id === "liIn" && e.key === "Enter") { e.preventDefault(); document.querySelector('[data-do="li:add"]').click(); } });

/* ---------- router ---------- */
function paintUser() { $("#userName").textContent = (S.name || "PLAYER").toUpperCase().slice(0, 10); }
function render() {
  if (stopGame) { stopGame(); stopGame = null; }
  const [, route = "", arg] = (location.hash || "#/").split("/");
  const v = views[route] || views.home;
  app.innerHTML = v(arg);
  const h0 = location.hash;
  if (SW.mode() !== "off") app.querySelectorAll(".empty.mt").forEach((x) => { const n = document.createElement("span"); n.className = "nice"; n.textContent = SW.say(h0 === "#/notes" ? "noteEmpty" : "empty"); x.append(n); });
  const h = location.hash || "#/";
  if (h !== render.last) {
    const d = (x) => (x || "#/").split("/").filter(Boolean).length - 1, a = d(h), b = d(render.last);
    const TABS = ["#/notes", "#/notes/lists", "#/salary", "#/salary/goals"], tabSwitch = TABS.includes(h) && TABS.includes(render.last) && h.split("/")[1] === render.last.split("/")[1];
    app.classList.remove("in-r", "in-l", "in-f"); void app.offsetWidth;
    app.classList.add(render.last === undefined || tabSwitch || v === views.home && a === b ? "in-f" : a > b ? "in-r" : a < b ? "in-l" : "in-f");
    render.last = h;
  }
  app.classList.toggle("center", v === views.home);
  document.body.classList.toggle("is-home", v === views.home);
  document.title = route ? `${route.toUpperCase()} · DAILY.exe` : "DAILY.exe";
  drawer.querySelectorAll("a").forEach((l) => l.classList.toggle("on", l.getAttribute("href") === `#/${route}`));
}
/* a new greeting every time the app is opened again */
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { SW.fresh(); return; }
  if (document.body.classList.contains("is-home") && SW.mode() !== "off" && !$("#modal").classList.contains("on")) render();
});
window.addEventListener("hashchange", () => { closeModal(); setMenu(false); render(); window.scrollTo(0, 0); });

paintUser(); render(); lockScreen(); setTimeout(checkAch, 1200);

/* first run: ask for a name */
if (!S.name) {
  openModal(`<h3>NEW GAME</h3><p style="color:var(--muted)">What should we call you, player?</p>
    <div class="field"><input id="fn" maxlength="16" placeholder="Your name"></div>
    <div class="actions"><button class="btn block" data-ok>START ▶</button></div>`, (s) => {
    s.querySelector("[data-ok]").onclick = () => { S.name = $("#fn").value.trim() || "PLAYER"; save(); paintUser(); closeModal(); render(); };
  });
}

/* offline support */
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
})();
