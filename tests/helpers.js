// Shared setup for the browser tests. Every test runs offline against the local server:
// - CodeMirror comes from node_modules instead of cdnjs (no network needed, and no CDN flakiness)
// - Firebase is blocked, unless a test installs the fake account below
// - progress can be seeded per test
const path = require("path");
const { expect } = require("@playwright/test");
const CM = path.join(__dirname, "..", "node_modules", "codemirror");

async function prepare(context, { seed, account, board, lang } = {}){
  await context.route("https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/**", r => {
    let p = r.request().url().split("5.65.16/")[1].replace(".min.", ".");
    if(p === "codemirror.js" || p === "codemirror.css") p = "lib/" + p;
    r.fulfill({ path: path.join(CM, p), contentType: p.endsWith(".css") ? "text/css" : "application/javascript" });
  });
  await context.route(/gstatic\.com|googleapis\.com|firebaseio\.com/, r => r.abort());
  // start each test from a clean browser (once per tab, so reloads keep what the test did)
  await context.addInitScript(({ seed, lang }) => { try{ if(!sessionStorage.__t){ sessionStorage.__t = 1; localStorage.clear();
    if(seed) localStorage.setItem("tenk2-progress", JSON.stringify(seed)); if(lang) localStorage.setItem("cl-lang", lang); } }catch(e){} }, { seed, lang });
  if(account || board){
    const DB = board || { boards: {}, docs: {} }; DB.stats = DB.stats || {}; DB.admins = DB.admins || [];
    const rows = n => Object.entries(DB.boards[n] || {}).map(([uid, r]) => ({ uid, ...r }));
    await context.exposeFunction("__db", (op, n, x, y) => {
      if(op === "put"){ (DB.boards[n] = DB.boards[n] || {})[x] = { ...y, updated: Date.now() }; return null; }
      if(op === "remove"){ if(DB.boards[n]) delete DB.boards[n][x]; return null; }
      if(op === "top") return rows(n).filter(r => r[x] != null).sort((a, b) => b[x] - a[x]).slice(0, y);
      if(op === "rank") return 1 + rows(n).filter(r => r[x] > y).length;
      if(op === "count") return rows(n).length;
      if(op === "near"){ const s = rows(n).filter(r => r[x] != null).sort((a, b) => b[x] - a[x]); return { above: s.filter(r => r[x] > y).pop() || null, below: s.find(r => r[x] < y) || null }; }
      if(op === "docget") return DB.docs[n] ?? null;
      if(op === "docset"){ DB.docs[n] = x; return null; }
      if(op === "stat"){ const d = (DB.stats[n] = DB.stats[n] || {}), old = d[x] || {}; d[x] = { ...old, ...y, ev: { ...(old.ev || {}), ...(y.ev || {}) } }; return null; }
      if(op === "statdays"){ if(!DB.admins.includes(x)) return { denied: true }; return n.map(day => [day, Object.entries(DB.stats[day] || {}).map(([id, v]) => ({ id, ...v }))]); }
    });
    await context.addInitScript(user => {
      window.CL_CLOUD_PROVIDER = {
        async init(on){ setTimeout(() => on(user), 20); }, async idToken(){ return user ? "test-token" : null; },
        async guestUid(create){ return user ? null : create ? "guest-1" : null; }, async signIn(){}, async signOut(){},
        collection(uid){ return { doc: id => ({ async get(){ const d = await window.__db("docget", uid + "/" + id); return { exists: d != null, data: () => d }; }, async set(o){ await window.__db("docset", uid + "/" + id, JSON.parse(JSON.stringify(o))); } }) }; },
        board(name){ return { put: (u, d) => window.__db("put", name, u, d), remove: u => window.__db("remove", name, u), top: (f, n) => window.__db("top", name, f, n),
          rank: (f, v) => window.__db("rank", name, f, v), count: () => window.__db("count", name), near: (f, v) => window.__db("near", name, f, v) }; },
        auctions(){ return null; },
        async stat(day, vid, body){ await window.__db("stat", day, vid, JSON.parse(JSON.stringify(body))); },
        async statDays(days){ const r = await window.__db("statdays", days, user?.uid); if(r?.denied) throw Object.assign(new Error("denied"), { code: "permission-denied" }); return r; }
      };
    }, account === undefined ? null : account);
    return DB;
  }
}
// collect uncaught page errors; every test asserts there were none
function watch(page){ const errs = []; page.on("pageerror", e => errs.push(e.message)); page.on("dialog", d => d.accept()); return errs; }
const noErrors = errs => expect(errs, "page errors").toEqual([]);
const setCode = (page, sel, code) => page.evaluate(([s, c]) => document.querySelector(s + " .CodeMirror").CodeMirror.setValue(c), [sel, code]);
const noSideScroll = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
module.exports = { prepare, watch, noErrors, setCode, noSideScroll, expect };
