"use strict";
/* ---------- Anonymous usage stats, first-party, and the owner's Insights page ----------
   What is recorded: one small document per visitor per day, stats/{YYYY-MM-DD}/v/{vid}, where vid is a random id kept in
   this browser (never linked to an account, a name or an email). It holds which key moments happened that day (ev),
   how many pages were opened (pv), the day the visitor was first seen (f, for return rates) and phone/desktop (dev).
   No cookies, no third parties, no IP addresses. Off when the browser sends Do Not Track or Global Privacy Control, or
   when the visitor turns it off on their profile. Only the accounts listed in Firestore config/admins can read it.
   Moments are mostly worked out from saved progress (a new passed step = "pass"), so features don't each need a hook. */
const STAT_EVENTS = {visit:"Visited", code:"Ran code", pass:"Passed a bootcamp or project step", lesson:"Finished a lesson", solve:"Solved a problem",
  review:"Did a review", warmup:"Answered a warm-up", puzzle:"Did a 60-second puzzle", debug:"Fixed a debug challenge", focus:"Started a focus session",
  aibuild:"Made an AI build", signin:"Signed in"};
const Stats = (() => {
  const KEY = "cl-stats", OFF = "cl-nostats";
  const ls = (k, v) => { try{ if(v === undefined) return localStorage.getItem(k); if(v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); }catch(e){ return null; } };
  const blocked = () => navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" || window.doNotTrack === "1";
  const off = () => blocked() || ls(OFF) === "1";
  const rid = () => { const a = new Uint8Array(16); crypto.getRandomValues(a); return [...a].map(b => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("").slice(0, 16); };
  let st = (() => { try{ return JSON.parse(ls(KEY) || "null"); }catch(e){ return null; } })();
  if(!st || !/^[a-z0-9]{16}$/.test(st.vid || "")) st = {vid: rid(), f: dayKey(today())};
  let timer = null, base = null;
  const keep = () => ls(KEY, JSON.stringify(st));
  function roll(){ const d = dayKey(today()); if(st.day !== d){ st.day = d; st.ev = {}; st.pv = 0; st.sent = ""; } return d; }
  function send(){
    clearTimeout(timer);
    timer = setTimeout(() => {
      if(off() || typeof Account === "undefined" || !Account.stat) return;
      const day = roll(), body = {f: st.f, ev: st.ev, pv: Math.min(5000, st.pv), dev: matchMedia("(max-width: 760px), (pointer: coarse)").matches ? "m" : "d"}, sig = JSON.stringify([day, body]);
      if(sig === st.sent) return;
      Account.stat(day, st.vid, body).then(ok => { if(ok){ st.sent = sig; keep(); } });
    }, 2500);
  }
  function mark(ev){ if(off() || !STAT_EVENTS[ev]) return; roll(); if(!st.ev[ev]){ st.ev[ev] = 1; keep(); send(); } }
  function view(){ if(off()) return; roll(); st.pv = (st.pv || 0) + 1; keep(); if(st.pv <= 3 || st.pv % 10 === 0) send(); }
  // compare saved progress with the last look: whatever grew happened just now
  const counts = () => ({pass: Object.keys(P.steps || {}).length, lesson: Object.keys(P.lessons || {}).length, solve: Object.keys(P.solved || {}).length,
    review: (typeof Mastery !== "undefined" ? Mastery.totalPasses() : 0) + Object.values(P.qa || {}).reduce((a, d) => a + (d?.n || 0), 0),
    warmup: Object.keys(P.predict || {}).length, debug: Object.keys(P.debugged || {}).length});
  function sync(){ if(!base) return; const c = counts(); Object.keys(c).forEach(k => { if(c[k] > base[k]) mark(k); }); base = c; }
  function rebase(){ base = counts(); }
  function setOff(v){ if(v){ ls(OFF, "1"); } else { ls(OFF, null); } }
  keep();
  return {mark, view, sync, rebase, setOff, off, blocked, get vid(){ return st.vid; }};
})();

// on the profile page: what's collected, and a switch to turn it off for this browser
function statsPanel(el){
  const sec = document.createElement("section"); sec.className = "panel"; sec.id = "statsopt";
  const draw = () => { sec.innerHTML = `<div class="sec-h"><h2 class="h3">${icon("chart")} Anonymous usage stats</h2><button type="button" class="btn ghost sm" data-act="insights">Site owner? Open Insights</button></div>
    <p class="muted" style="margin:0">To learn what helps people learn, CodeBay counts which parts of the site this browser uses each day, under a random id. No name, email, account, cookie or IP address is stored.</p>
    ${Stats.blocked() ? `<p style="margin:0">${icon("check","sm")} Off: your browser asks sites not to track you, so nothing is counted.</p>`
      : `<div class="row"><span class="pill ${Stats.off() ? "" : "ok"}">${Stats.off() ? "Off for this browser" : "On"}</span><button type="button" class="btn sm" id="statstog">${Stats.off() ? "Turn on" : "Turn off"}</button></div>`}`;
    sec.querySelector("#statstog")?.addEventListener("click", () => { Stats.setOff(!Stats.off()); draw(); }); };
  draw(); el.append(sec);
}

/* ---------- Insights: the owner's view of the stats ---------- */
let insRange = 28;
async function viewInsights(el){
  el.innerHTML = `<div class="loading">Loading the stats…</div>`;
  if(typeof Account !== "undefined" && !Account.enabled) await Promise.race([Account.ready, new Promise(r => setTimeout(r, 6000))]);
  if(route.v !== "insights") return;
  const head = `<section class="head"><span class="eyebrow">Owner only</span><h1 class="h1">Insights</h1>
    <p class="lede">Anonymous usage stats for codebay.org: who comes, what they do first, and who comes back. One random id per browser, no names, no cookies.</p></section>`;
  const how = `<details class="panel"><summary><b>${icon("info","sm")} What's recorded, and how to read it</b></summary><div class="prose" style="margin-top:10px;max-width:80ch">
    <p>Each browser gets a random id. For every day it's used, CodeBay stores which of these happened: ${Object.values(STAT_EVENTS).map(t => t.toLowerCase()).join(", ")}; how many pages were opened; whether it's a phone or a computer; and the day that browser was first seen. Nothing else: no name, email, account, IP address or cookie.</p>
    <p><b>New</b> visitors were first seen that day; <b>returning</b> ones earlier. <b>Came back</b> means the same browser was used again on a later day. The same person on two devices counts as two visitors, and anyone who turned stats off, or whose browser sends Do Not Track, isn't counted.</p></div></details>`;
  if(!Account?.user){ el.innerHTML = `${head}<section class="panel"><p style="margin:0">Sign in with Google to see the stats. Only the site owner's account can read them.</p><button type="button" class="btn primary" data-signin style="justify-self:start">Sign in</button></section>${how}`;
    el.querySelector("[data-signin]").onclick = () => Account.signIn(); return; }
  const t = today(), days = []; for(let n = t - insRange + 1; n <= t; n++) days.push(dayKey(n));
  let rows;
  try{ rows = await Account.statDays(days); }
  catch(e){
    if(route.v !== "insights") return;
    el.innerHTML = `${head}<section class="panel"><h2 class="h3">${icon("lock")} This account can't read the stats yet</h2>
      <p style="margin:0">${e?.code === "permission-denied" ? "Only accounts listed as owners can open Insights. To make this account an owner:" : "The stats didn't load. Check your connection; if this keeps happening, the site's Firestore rules may need updating. To be an owner:"}</p>
      <ol style="margin:0;padding-left:20px;display:grid;gap:6px"><li>Open the Firebase console → <b>Firestore Database</b> → <b>Data</b>.</li><li>Start a collection called <code>config</code> with a document called <code>admins</code>.</li><li>Add a field <code>uids</code> of type <b>array</b>, with one string: <code>${esc(Account.user.uid)}</code> (this account's id).</li><li>Make sure the current <code>firestore.rules</code> is published, then reload this page.</li></ol></section>${how}`;
    return;
  }
  if(route.v !== "insights") return;
  const byDay = new Map(rows), seen = new Map();   // vid -> sorted days
  rows.forEach(([d, docs]) => docs.forEach(v => { if(!seen.has(v.id)) seen.set(v.id, []); seen.get(v.id).push(d); }));
  const all = rows.flatMap(([d, docs]) => docs.map(v => ({...v, day: d}))), total = seen.size;
  if(!all.length){ el.innerHTML = `${head}<section class="panel"><p style="margin:0">No visits recorded in the last ${insRange} days yet. Stats start counting from the first visit after this update went live.</p></section>${how}`; return; }
  const daily = days.map(d => { const docs = byDay.get(d) || []; const nw = docs.filter(v => v.f === d).length; return {d, nw, ret: docs.length - nw}; });
  const mx = Math.max(1, ...daily.map(x => x.nw + x.ret));
  // first-day funnel for visitors first seen in the window
  const newcomers = [...seen.entries()].filter(([id, ds]) => { const first = all.find(v => v.id === id && v.day === ds[0]); return first && first.f === ds[0]; });
  const firstDoc = id => all.find(v => v.id === id && v.day === seen.get(id)[0]);
  const did = (id, evs) => all.some(v => v.id === id && evs.some(e => v.ev?.[e]));
  const back = id => seen.get(id).length > 1;
  const nNew = newcomers.length;
  const funnel = [["Came for the first time", nNew], ["Ran some code", newcomers.filter(([id]) => did(id, ["code", "pass", "solve"])).length],
    ["Passed a step or solved a problem", newcomers.filter(([id]) => did(id, ["pass", "solve"])).length], ["Came back on a later day", newcomers.filter(([id]) => back(id)).length]];
  // return rates by first-seen day: next day, and within a week (only cohorts old enough to know)
  // only visitors whose whole window is over: today is still in progress
  const cohort = gap => { const c = newcomers.filter(([, ds]) => Date.parse(ds[0]) / 86400000 + gap < t); if(!c.length) return null;
    const ok = c.filter(([, ds]) => { const f = Date.parse(ds[0]) / 86400000; return ds.some(d => { const n = Date.parse(d) / 86400000 - f; return gap === 1 ? n === 1 : n >= 1 && n <= 7; }); });
    return {n: c.length, pct: Math.round(100 * ok.length / c.length)}; };
  const d1 = cohort(1), d7 = cohort(7);
  const use = Object.keys(STAT_EVENTS).filter(k => k !== "visit").map(k => [k, new Set(all.filter(v => v.ev?.[k]).map(v => v.id)).size]).sort((a, b) => b[1] - a[1]);
  const umx = Math.max(1, ...use.map(u => u[1]));
  const phones = new Set(all.filter(v => v.dev === "m").map(v => v.id)).size, pv = all.reduce((a, v) => a + (v.pv || 0), 0);
  const pct = (a, b) => b ? Math.round(100 * a / b) + "%" : "–";
  el.innerHTML = `${head}
    <div class="row" style="justify-content:space-between"><div class="chips" role="group" aria-label="Range">${[[7,"7 days"],[28,"28 days"],[90,"90 days"]].map(([n,l]) => `<button type="button" class="chip" data-ir="${n}" aria-pressed="${insRange===n}">${l}</button>`).join("")}</div><span class="muted" style="font-size:.86rem">Last ${insRange} days · updated just now</span></div>
    <div class="kpis"><div><b>${total.toLocaleString()}</b><span>visitors</span></div><div><b>${nNew.toLocaleString()}</b><span>new visitors</span></div><div><b>${d1 ? d1.pct + "%" : "–"}</b><span>came back the next day${d1 ? ` (of ${d1.n})` : ""}</span></div><div><b>${d7 ? d7.pct + "%" : "–"}</b><span>came back within a week${d7 ? ` (of ${d7.n})` : ""}</span></div><div><b>${pct(phones, total)}</b><span>on a phone</span></div><div><b>${total ? (pv / all.length).toFixed(1) : "–"}</b><span>pages per visit</span></div></div>
    <section class="panel"><div class="sec-h"><h2 class="h3">${icon("chart")} Visitors per day</h2><span class="ilegend"><span><i class="sw tc-learn"></i>New</span><span><i class="sw tc-review"></i>Returning</span></span></div>
      <div class="ibars" role="img" aria-label="Visitors per day, new and returning">${daily.map(x => `<div class="ibar" data-tip="${x.d}: ${x.nw} new, ${x.ret} returning"><i class="tc-review" style="height:${100*x.ret/mx}%"></i><i class="tc-learn" style="height:${100*x.nw/mx}%"></i></div>`).join("")}</div>
      <div class="row muted" style="justify-content:space-between;font:500 11px var(--mono)"><span>${days[0]}</span><span>${days[days.length-1]}</span></div>
      <table class="ttable"><thead><tr><th>Day</th><th>New</th><th>Returning</th></tr></thead><tbody>${daily.slice().reverse().filter(x => x.nw + x.ret).slice(0, 7).map(x => `<tr><td>${x.d}</td><td>${x.nw}</td><td>${x.ret}</td></tr>`).join("")}</tbody></table></section>
    <section class="panel"><h2 class="h3">${icon("flow")} What new visitors do</h2><p class="muted" style="margin:0">Of the people who came for the first time in this period, how many got to each point (on any day).</p>
      <div class="ifunnel">${funnel.map(([l, n], i) => `<div class="ifrow"><span>${l}</span><span class="ifbar"><i style="width:${nNew ? 100*n/nNew : 0}%"></i></span><b>${n.toLocaleString()}</b><span class="muted">${i ? pct(n, nNew) : ""}</span></div>`).join("")}</div></section>
    <section class="panel"><h2 class="h3">${icon("layers")} Features used</h2><p class="muted" style="margin:0">Visitors who did each at least once in this period.</p>
      <div class="ifunnel">${use.map(([k, n]) => `<div class="ifrow"><span>${esc(STAT_EVENTS[k])}</span><span class="ifbar"><i style="width:${100*n/umx}%"></i></span><b>${n.toLocaleString()}</b><span class="muted">${pct(n, total)}</span></div>`).join("")}</div></section>
    ${how}`;
  el.querySelectorAll("[data-ir]").forEach(b => b.onclick = () => { insRange = +b.dataset.ir; render(); });
  if(typeof tipLayer === "function") tipLayer(el);
}
VIEWS.insights = viewInsights;
