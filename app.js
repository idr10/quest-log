/* QUEST.log — a retro personal life tracker. All data stays in this device's localStorage. */
(() => {
"use strict";

/* ---------- storage ---------- */
const KEY = "questlog.v1";
const blank = () => ({ name: "", notes: [], debts: [], salary: { amount: 0, payday: 1, expenses: [] }, events: [], trips: [] });
let S;
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { S = blank(); }
S.salary = Object.assign(blank().salary, S.salary || {});
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CUR = "MAD";
const fmt = (n) => `${Math.round(n)} ${CUR}`;
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso(new Date());
const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
const toDate = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) : new Date(s);
const shortDate = (s) => { const d = toDate(s); return `${pad(d.getDate())} ${MONTHS[d.getMonth()]}`; };
const num = (v) => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : 0; };

function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("on"), 1600);
}

/* ---------- pixel sprites (drawn as SVG from tiny grids) ---------- */
const PAL = { k: "#000000", w: "#FFFFFF", m: "#5BD38A", g: "#2E8B57", p: "#FF6B6B", d: "#B23A3A", s: "#3D7BFF", y: "#FFB020", o: "#C47A00" };
function sprite(rows) {
  const h = rows.length, w = rows[0].length; let r = "";
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (PAL[c]) r += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${PAL[c]}"/>`; }));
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
$("#userChip").onclick = () => (location.hash = "#/settings");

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
  const c = cycle();
  const up = S.events.filter((e) => e.date >= today()).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")))[0];
  const tile = (href, spr, title, sub) => `<a class="tile" href="${href}">${spr}<h2>${title}</h2><small>${sub}</small></a>`;
  return `
    <section class="hero"><p class="press blink">PRESS START</p>
    <h1 class="hello">HI, ${esc((S.name || "PLAYER").toUpperCase())}</h1></section>
    <div class="grid">
      ${tile("#/notes", SPR.notes, "NOTES", `${S.notes.length} NOTE${S.notes.length === 1 ? "" : "S"}`)}
      ${tile("#/owed", SPR.owed, "OWED", inn || out ? `+${fmt(inn)} · -${fmt(out)}` : "ALL CLEAR")}
      ${tile("#/trips", SPR.trips, "TRIPS", (S.trips || []).length ? `${S.trips.length} TRIP${S.trips.length === 1 ? "" : "S"}` : "SPLIT COSTS")}
      ${tile("#/salary", SPR.salary, "SALARY", S.salary.amount ? `${fmt(c.left)} LEFT · ${c.days}D` : "SET UP")}
      ${tile("#/calendar", SPR.calendar, "CALENDAR", up ? `${shortDate(up.date)} · ${esc(up.title)}` : "NO EVENTS")}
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
      save(); closeModal(); render(); toast("SAVED");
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
    <div class="field"><span class="label">Person</span><input id="dp" list="ppl" value="${esc(person)}" placeholder="Name"><datalist id="ppl">${known.map((k) => `<option value="${esc(k)}">`).join("")}</datalist></div>
    <div class="field"><span class="label">Amount (${CUR})</span><input id="da" inputmode="decimal" placeholder="0"></div>
    <div class="field"><span class="label">Note (optional)</span><input id="dn" maxlength="60"></div>
    <div class="field"><span class="label">Date</span><input id="dd" type="date" value="${today()}"></div>
    <div class="actions"><button class="btn ghost" data-x>CANCEL</button><button class="btn" data-ok>SAVE</button></div>`, (s) => {
    let d = dir;
    s.querySelectorAll("#dirTabs button").forEach((b) => (b.onclick = () => { d = b.dataset.d; s.querySelectorAll("#dirTabs button").forEach((x) => x.classList.toggle("on", x === b)); }));
    s.querySelector("[data-x]").onclick = closeModal;
    s.querySelector("[data-ok]").onclick = () => {
      const p = $("#dp").value.trim(), a = num($("#da").value);
      if (!p || a <= 0) return toast("NAME + AMOUNT");
      S.debts.push({ id: uid(), person: p, dir: d, amount: repay ? -a : a, note: $("#dn").value.trim(), date: $("#dd").value || today(), ts: Date.now() });
      save(); closeModal(); render(); toast("SAVED");
    };
  });
}

/* SALARY */
views.salary = () => {
  const c = cycle(), sal = S.salary;
  if (!sal.amount) return `<section class="panel">${head("SALARY")}
    <div class="empty"><b>NO SALARY SET</b>Set your monthly salary and payday to track what's left.<br><br><button class="btn" data-act="setSalary">SET UP</button></div></section>`;
  const pct = Math.max(0, Math.min(100, (c.left / sal.amount) * 100));
  const ex = sal.expenses.filter((e) => e.date >= iso(c.start)).sort((a, b) => b.date.localeCompare(a.date) || b.ts - a.ts);
  return `<section class="panel">${head("SALARY", `<button class="btn small ghost" data-act="setSalary">EDIT</button>`)}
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
      save(); closeModal(); render(); toast("SAVED");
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
      save(); closeModal(); render(); toast("ADDED");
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
      save(); closeModal(); render(); toast("ADDED");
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
      : `<div class="empty mt"><b>NO TRIPS YET</b>Add the people, the money each one put in and what you spent. QUEST.log tells everyone who pays whom.</div>`}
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
  const r = tripCalc(t), L = [`${t.name.toUpperCase()} · QUEST.log`, ``,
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

/* SETTINGS */
views.settings = () => `<section class="panel">${head("SETTINGS")}
  <div class="field"><span class="label">Player name</span><input id="sn" value="${esc(S.name)}" maxlength="16"></div>
  <button class="btn block" data-act="saveName">SAVE NAME</button>
  <div class="label mt">Backup</div>
  <p style="color:var(--muted)">Your data lives only on this phone. Export a backup file now and then.</p>
  <div class="actions"><button class="btn ghost" data-act="export">EXPORT</button><label class="btn ghost" style="text-align:center">IMPORT<input type="file" id="imp" accept="application/json" hidden></label></div>
  <div class="label mt">Danger zone</div>
  <button class="btn danger block mt" data-act="reset">ERASE EVERYTHING</button>
  <p class="label mt" style="text-align:center">QUEST.log v1</p>
</section>`;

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
      l.href = u; l.download = `questlog-backup-${today()}.json`; document.body.appendChild(l); l.click(); l.remove();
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

/* ---------- router ---------- */
function paintUser() { $("#userName").textContent = (S.name || "PLAYER").toUpperCase().slice(0, 10); }
function render() {
  const [, route = "", arg] = (location.hash || "#/").split("/");
  const v = views[route] || views.home;
  app.innerHTML = v(arg);
  app.classList.toggle("center", v === views.home);
  document.body.classList.toggle("is-home", v === views.home);
  document.title = route ? `${route.toUpperCase()} · QUEST.log` : "QUEST.log";
  drawer.querySelectorAll("a").forEach((l) => l.classList.toggle("on", l.getAttribute("href") === `#/${route}`));
}
window.addEventListener("hashchange", () => { closeModal(); render(); window.scrollTo(0, 0); });

paintUser(); render();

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
