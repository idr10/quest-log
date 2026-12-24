/* Sweet words for the pink icons. Two moods: "royal" (hot pink) and "soft" (soft pink).
   Settings > SWEET WORDS picks one by hand; otherwise the chosen icon decides. */
(() => {
"use strict";
const P = window.QL.prefs;
// Every phrase is [English, Darija]. "all" is used by both moods.
// The greeting is always "HI" plus one name, in both languages.
const HELLO = ["SLIMA", "KBIDA", "HBIBA", "SWEETIE", "SUNSHINE", "PRINCESS"].map((n) => [`HI ${n}`, `HI ${n}`]);
const SAY = {
  quest: {
    all: [["So proud of you, sweetie!", "Ana fkhour bik a zwina!"], ["Bravo Slima kbida!", "Bravo Slima kbida!"]],
    royal: [["Well done, princess!", "Tbarkllah 3lik a l'amira!"], ["The queen did it again", "Lmalika dartha tani"]],
    soft: [["You're doing amazing, sunshine", "Nti wa3ra a chmicha"], ["One more done, sweetie", "Wa7da khra salat a hbiba"]],
  },
  perfect: {
    royal: [["Perfect day for a perfect princess", "Nhar kaml l'amira kamla"], ["The whole castle claps for you", "L9sser kaml kaysff9 lik"]],
    soft: [["All done! Rest now, sweetie", "Salat kolchi! Rt7i a hbiba"], ["What a day, sunshine", "Nhar zwin b7alk a chmicha"]],
  },
  goal: {
    all: [["You did it! Treat yourself", "Wslti! Dll3i rasek"]],
    royal: [["A treasure fit for a princess", "Knz dyal l'amirat"]],
    soft: [["You earned it, sweetie", "Tstahliha a hbiba"]],
  },
  saving: {
    royal: [["The royal treasury is growing", "Lkhzna lmalakiya katkbr"], ["Smart money, queen", "Flous b l39l a lmalika"]],
    soft: [["Little by little, sweetie", "Chwiya b chwiya a hbiba"], ["Slima is saving, how cute", "Slima katjm3, ch7al zwina"]],
  },
  owed: {
    all: [["Noted, Slima!", "Tsjjel a Slima!"]],
    royal: [["Noted! Princesses never forget", "Tsjjel! L'amira ma katnsach"]],
    soft: [["Noted, sweetie. I'll remember", "Tsjjel a hbiba, ana n39l"]],
  },
  back: {
    royal: [["The royal treasury is happy", "Lkhzna lmalakiya fr7ana"]],
    soft: [["All good now, sunshine", "Kolchi mzyan daba a chmicha"]],
  },
  level: {
    royal: [["New crown unlocked, your highness", "Taj jdid a mawlati"], ["Long live queen Slima", "T3ich lmalika Slima"]],
    soft: [["Look at you go, sweetie!", "Chofi fin wslti a hbiba!"], ["You shine more every day", "Kol nhar katdwi ktar"]],
  },
  badge: {
    royal: [["A new jewel for your crown", "Jwhra jdida f taj dyalk"]],
    soft: [["A little gift for you, sweetie", "Kado sghir lik a hbiba"]],
  },
  win: {
    royal: [["Of course you won, queen", "Tab3an rb7ti a lmalika"], ["Victory for princess Slima", "Rb7at l'amira Slima"]],
    soft: [["You won, sweetie!", "Rb7ti a hbiba!"], ["Smart and pretty, Slima", "Dkiya o zwina a Slima"]],
  },
  lose: {
    all: [["Still my favorite player", "Ba9a nti l mfddla 3ndi"]],
    royal: [["Even queens take a break", "7ta lmalikat kayrta7o"]],
    soft: [["It's ok kbida, try again", "Machi mochkil a kbida, 3awdi"]],
  },
  saved: {
    royal: [["Saved, your highness", "Tsjjel a mawlati"], ["As you wish, princess", "Kif bghiti a l'amira"]],
    soft: [["Got it, sweetie", "Safi a hbiba"], ["Done, sunshine", "Tsjjel a chmicha"]],
  },
  noteNew: {
    all: [["Pretty ideas, just like you", "Afkar zwinin b7alk"]],
    royal: [["As you wish, princess", "Kif bghiti a l'amira"]],
    soft: [["Got it, sweetie", "Safi a hbiba"]],
  },
  noteEdit: {
    all: [["Now it's perfect, kbida", "Daba wlat perfect a kbida"]],
    royal: [["Saved, your highness", "Tsjjel a mawlati"]],
    soft: [["Done, sunshine", "Tsjjel a chmicha"]],
  },
  noteEmpty: { all: [["Tell me what's on your mind, hbiba", "Goli liya chno f balk a hbiba"]] },
  listDone: { all: [["List done, bravo Slima!", "Salitiha kamla, bravo Slima!"]] },
  payday: { all: [["Payday! Treat yourself", "Lkhlsa wslat! Dll3i rasek"]] },
  expense: {
    all: [["You deserve even more, hbiba", "Tstahli kter a hbiba"]],
    royal: [["As you wish, princess", "Kif bghiti a l'amira"]],
    soft: [["Got it, sweetie", "Safi a hbiba"]],
  },
  iowe: {
    all: [["You'll pay it soon, don't worry", "Ghir chwiya w tkhllsi, ma tkhafich"]],
    royal: [["Noted, your highness", "Tsjjel a mawlati"]],
    soft: [["Noted, sweetie. I'll remember", "Tsjjel a hbiba, ana n39l"]],
  },
  empty: {
    all: [["Nothing to do, just be cute", "Walo ma ytdar, ghir b9ay zwina"]],
    royal: [["Your castle is calm, princess", "L9sser dyalk hani a l'amira"]],
    soft: [["All quiet. Smile, sweetie", "Kolchi hani. Dhki a hbiba"]],
  },
};
const mode = () => {
  if (P.sweet === "off" || P.sweet === "royal" || P.sweet === "soft") return P.sweet;
  let k = ""; try { k = localStorage.getItem("questlog.icon"); } catch (e) {}
  return k === "pink" ? "royal" : k === "rose" ? "soft" : "off";
};
const last = {};
try { last.hello = localStorage.getItem("questlog.hello") || ""; } catch (e) {}
// Never the same phrase twice in a row.
function pick(id, list) {
  const l = P.lang === "darija" ? 1 : 0;
  let c = list.map((x) => x[l]).filter((x) => x !== last[id]);
  if (!c.length) c = list.map((x) => x[l]);
  return (last[id] = c[Math.floor(Math.random() * c.length)]);
}
let hi = "", hiFor = "";
window.SWEET = {
  mode,
  say(cat) { const m = mode(), s = SAY[cat]; return m === "off" || !s ? "" : pick(cat, [...(s.all || []), ...(s[m] || [])]); },
  hello() {
    const m = mode(); if (m === "off") return "";
    const key = m + P.lang;
    if (!hi || hiFor !== key) {
      hi = pick("hello", HELLO); hiFor = key;
      try { localStorage.setItem("questlog.hello", hi); } catch (e) {}
    }
    return hi;
  },
  fresh() { hi = ""; },
  icon() {
    const d = mode() === "royal" ? "M0 1h1v1h1v1h1V2h1V0h1v2h1v1h1V2h1V1h1v6H0z" : "M1 1h3v1h1V1h3v1h1v2H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V2h1z";
    return `<svg class="swi" viewBox="0 0 9 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
  },
};
})();
