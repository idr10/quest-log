/* Icon choice page. Each icon has its own page, so the phone finds the right icon without any script. */
(() => {
"use strict";
const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
set("questlog.icon", document.body.dataset.icon);
set("questlog.install", "seen");
// Switching icons should not fill up the Back button.
document.querySelectorAll(".icard").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); if (!a.classList.contains("sel")) location.replace(a.href); }));
// Android/desktop Chrome can install with one button.
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  const b = document.getElementById("addBtn");
  b.hidden = false; document.getElementById("iosSteps").hidden = true;
  b.onclick = () => { b.hidden = true; document.getElementById("iosSteps").hidden = false; e.prompt(); };
});
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
