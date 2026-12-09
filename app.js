/* QUEST.log — a retro personal life tracker. All data stays in this device's localStorage. */
(() => {
"use strict";

/* ---------- storage ---------- */
const KEY = "questlog.v1";
const blank = () => ({ name: "", notes: [], debts: [], salary: { amount: 0, payday: 1, expenses: [] }, events: [] });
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
function openModal(html, onMount) {
  $("#sheet").innerHTML = html; $("#modal").classList.add("on"); $("#modal").setAttribute("aria-hidden", "false");
  onMount && onMount($("#sheet"));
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
