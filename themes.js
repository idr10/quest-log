/* Loaded in <head> before the page paints, so the saved theme/background show with no flash. */
(function () {
  var T = {
    night:     { name: "NIGHT SHIFT", dark: true,  v: { page: "#0F1424", grid: "#1C2540", panel: "#1A2135", line: "#3A4566", ink: "#E8ECF5", muted: "#9AA3BA", accent: "#FFB020", "on-accent": "#1A1205", danger: "#FF6B6B", "on-danger": "#2A0606", warning: "#FFD166", sep: "rgba(58,69,102,.45)", scrim: "rgba(5,8,16,.72)" } },
    sky:       { name: "SKY ARCADE",  dark: false, v: { page: "#D6E8F7", grid: "#BCD6EE", panel: "#EEF6FD", line: "#101418", ink: "#101418", muted: "#4F5862", accent: "#1E5FD8", "on-accent": "#FFFFFF", danger: "#C83C3C", "on-danger": "#FFFFFF", warning: "#E0A21A", sep: "rgba(16,20,24,.14)", scrim: "rgba(16,20,24,.45)" } },
    sunset:    { name: "SUNSET",      dark: false, v: { page: "#F8D4B8", grid: "#EFBF9C", panel: "#FFEADB", line: "#3A2418", ink: "#2A160C", muted: "#7A4A3A", accent: "#A33A0A", "on-accent": "#FFF4EA", danger: "#A51C1C", "on-danger": "#FFFFFF", warning: "#E89A2C", sep: "rgba(58,36,24,.16)", scrim: "rgba(42,22,12,.45)" } },
    bubblegum: { name: "BUBBLEGUM",   dark: false, v: { page: "#F8CFE0", grid: "#F1B6CE", panel: "#FFE6F0", line: "#5A1A3A", ink: "#3A0F24", muted: "#8A4A6A", accent: "#C2185B", "on-accent": "#FFFFFF", danger: "#9C1240", "on-danger": "#FFFFFF", warning: "#F48FB1", sep: "rgba(90,26,58,.16)", scrim: "rgba(58,15,36,.45)" } },
    crafted:   { name: "CRAFTED",     dark: false, v: { page: "#C9D9AB", grid: "#B5C994", panel: "#E3ECCC", line: "#3A2A18", ink: "#231A0C", muted: "#5A4A30", accent: "#2E6B1F", "on-accent": "#F2EBD9", danger: "#A33A1A", "on-danger": "#FFFFFF", warning: "#D9A21A", sep: "rgba(58,42,24,.16)", scrim: "rgba(35,26,12,.45)" } },
    arcade:    { name: "NEON ARCADE", dark: true,  v: { page: "#120A1F", grid: "#23143A", panel: "#1C1030", line: "#4A2F73", ink: "#F3EAFF", muted: "#A894C9", accent: "#3DF5C2", "on-accent": "#071A14", danger: "#FF4F9A", "on-danger": "#2A0716", warning: "#FFE45C", sep: "rgba(74,47,115,.5)", scrim: "rgba(8,4,14,.75)" } }
  };
  var B = ["grid", "plain", "dots", "plus", "checker", "stairs", "bricks", "zigzag", "crt", "hearts", "stars", "clouds"];
  var P = { theme: "night", bg: "clouds", sound: true, currency: "MAD", pin: "" };
  try { var s = JSON.parse(localStorage.getItem("questlog.prefs") || "{}"); for (var k in s) P[k] = s[k]; } catch (e) {}
  if (!T[P.theme]) P.theme = "night";
  if (B.indexOf(P.bg) < 0) P.bg = "clouds";
  function apply() {
    var th = T[P.theme], r = document.documentElement;
    for (var k in th.v) r.style.setProperty("--" + k, th.v[k]);
    r.setAttribute("data-theme", P.theme);
    r.setAttribute("data-bg", P.bg);
    r.setAttribute("data-dark", th.dark ? "1" : "0");
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", th.v.page);
  }
  apply();
  window.QL = { THEMES: T, BGS: B, prefs: P, apply: apply,
    save: function () { localStorage.setItem("questlog.prefs", JSON.stringify(P)); apply(); } };
})();
