/* ---------- graphics and motion for the editorial design (theme.css) ----------
   - Code bits: little 3D tablets with a symbol pressed into them, scattered around the hero areas like sweets on a
     table. They bob gently, drift with the pointer (each at its own depth) and slide as you scroll.
   - A slowly turning round stamp, "LEARN · BUILD · TRADE".
   - Ticker bands of topics under the heroes.
   - Everything a page adds (cards, panels, lesson sections) rises in as it scrolls into view; section titles wipe in.
   - A mint progress line along the top while scrolling.
   With prefers-reduced-motion the graphics are drawn once and nothing moves. */
const Graphics = (() => {
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SYM = ["{ }", "</>", "=>", "( )", "[ ]", "#", "&&", "==", "fn", "++", "::", "λ", "$", "%", "!=", "</>", "*", "?"];
  const rnd = (a, b) => a + Math.random() * (b - a);

  // Places bits in a host. `spots` are [x%, y%, size px, kind, depth] so each hero can keep its text area clear.
  function bits(host, spots){
    if(!host || host.querySelector(":scope > .bits")) return;
    const box = document.createElement("div"); box.className = "bits" + (still() ? "" : " float"); box.setAttribute("aria-hidden", "true");
    box.innerHTML = spots.map(([x, y, s, kind, z], i) => {
      const sym = SYM[(i * 7 + 3) % SYM.length];
      return `<i class="bit ${kind || ""}" style="--x:${x}%;--y:${y}%;--s:${s}px;--z:${z ?? rnd(.4, 1.5).toFixed(2)};--r:${rnd(-28, 28).toFixed(0)}deg;--dur:${rnd(5, 9).toFixed(1)}s;--del:${(-rnd(0, 6)).toFixed(1)}s;--in:${(i * 0.07).toFixed(2)}s"><span>${sym}</span></i>`;
    }).join("");
    host.prepend(box);
  }
  const HERO_SPOTS = [[58, 6, 58, "", .6], [92, 14, 46, "mint", 1.4], [86, 70, 72, "", .9], [64, 84, 40, "mint", 1.6], [97, 46, 34, "ink", 1.1], [52, 62, 30, "", .5], [75, 2, 30, "ink", 1.3], [45, 92, 50, "pill", .8]];
  const LAUNCH_SPOTS = [[47, 8, 40, "mint", 1.3], [95, 6, 52, "", .7], [96, 78, 62, "", 1.0], [50, 82, 34, "ink", 1.5], [44, 50, 26, "", .5], [72, 92, 44, "pill mint", .9]];
  const HEAD_SPOTS = [[74, 10, 46, "mint", 1.3], [90, 52, 62, "", .8], [97, 8, 30, "ink", 1.5], [66, 74, 28, "", .6], [82, 92, 36, "pill mint", 1.0]];
  const BAND_SPOTS = [[6, 14, 54, "ink", .8], [90, 20, 66, "mint", 1.2], [80, 78, 40, "ink", 1.5], [14, 80, 36, "mint", 1.0], [50, 6, 28, "ink", .6]];

  function stamp(host, where){
    if(!host || host.querySelector(":scope > .stamp")) return;
    const s = document.createElement("div"); s.className = "stamp"; s.setAttribute("aria-hidden", "true"); Object.assign(s.style, where);
    s.innerHTML = `<svg viewBox="0 0 120 120"><defs><path id="stc" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0"/></defs><text><textPath href="#stc">Learn · Build · Trade · Learn · Build · Trade ·</textPath></text></svg><span class="core">&lt;/&gt;</span>`;
    host.append(s);
  }

  const TOPICS = ["Python", "JavaScript", "SQL", "HTML & CSS", "Algorithms", "Git", "Data structures", "Recursion", "APIs", "React", "Testing", "Systems"];
  const TAGS = ["Learn by doing", "Instant feedback", "No installs", "Free forever", "Explained twice", "Spaced review", "Real projects", "Your own pace"];
  function marquee(after, t){
    if(!after || after.nextElementSibling?.classList.contains("marq")) return;
    const m = document.createElement("section"); m.className = "marq"; m.setAttribute("aria-label", "Topics you can learn"); if(t) m.style.setProperty("--t", t);
    const one = TOPICS.map((x, i) => i % 3 === 1 ? `<em>${x}</em><i>✦</i>` : `${x}<i>✦</i>`).join("");
    const two = TAGS.map(x => `${x}<i>●</i>`).join("");
    m.innerHTML = `<div class="row1"><span>${one}</span><span aria-hidden="true">${one}</span></div><div class="row2" aria-hidden="true"><span>${two}</span><span>${two}</span></div>`;
    after.after(m);
  }

  /* ---- decorate whatever page was just drawn ---- */
  function decorate(main){
    const hero = main.querySelector(":scope > .hero");
    if(hero){ bits(hero, HERO_SPOTS); stamp(hero, {left: "calc(51% - 70px)", top: "calc(22% - 70px)"}); marquee(hero); }
    const st = main.querySelector(":scope > .statement");
    if(st && !st.classList.contains("band")){ st.classList.add("band"); bits(st, BAND_SPOTS); }
    const launch = main.querySelector("#launch");
    if(launch){ bits(launch, LAUNCH_SPOTS); stamp(launch, {right: "2%", bottom: "4%", "--sz": "112px"});
      const ts = main.querySelector(":scope > .tstats"); if(ts) marquee(ts, "46s"); }
    // Plain page headers (Bootcamp, Learn, Problems, ...) get a few bits on their empty right side.
    if(!hero && !launch && innerWidth > 900){
      const head = [...main.querySelectorAll(":scope > section, :scope > header, :scope > div > section")].find(s => s.querySelector(":scope > h1.h1") && !s.closest(".panel"));
      if(head && !head.classList.contains("phead")){ head.classList.add("phead"); bits(head, HEAD_SPOTS); }
    }
    reveal(main);
  }

  /* ---- scroll reveals ---- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }), {rootMargin: "0px 0px -8% 0px"}) : null;
  const RISE = ".panel,.fcard,.course,.ccard,.mod,.pcard,.lot,.wcard,.tstat,.sec,.rsteps li,.feat>*,.cont>*,.lbhome,.modules>article";
  function reveal(root){
    if(!io || still()) return;
    const groups = new Map();
    root.querySelectorAll(RISE).forEach(el => {
      if(el.classList.contains("rise") || el.classList.contains("rv") || el.closest(".menu,.drawer,.wpop,.toast,.rise:not(.in)")) return;
      el.classList.add("rise"); const p = el.parentElement; const n = groups.get(p) || 0; groups.set(p, n + 1);
      if(n) el.style.setProperty("--d", Math.min(n, 8) * 70 + "ms");
      io.observe(el);
    });
    root.querySelectorAll(".h2:not(.wipe),.sec h3:not(.wipe)").forEach(h => { if(h.closest(".marq,.band")) return; h.classList.add("wipe"); io.observe(h); });
  }

  /* ---- pointer and scroll parallax for the bits ---- */
  let px = 0, py = 0, raf = 0;
  const apply = () => { raf = 0; const sy = -scrollY * 0.12;
    document.querySelectorAll(".bits").forEach(b => { b.style.setProperty("--px", px.toFixed(1)); b.style.setProperty("--py", py.toFixed(1)); b.style.setProperty("--sy", sy.toFixed(1)); });
    const h = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty("--p", h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0); };
  const queue = () => { if(!raf) raf = requestAnimationFrame(apply); };
  addEventListener("pointermove", e => { if(still() || e.pointerType === "touch") return; px = (e.clientX / innerWidth - .5) * 36; py = (e.clientY / innerHeight - .5) * 28; queue(); }, {passive: true});
  addEventListener("scroll", queue, {passive: true});

  // magnetic main buttons: they lean toward the pointer a little
  addEventListener("pointermove", e => {
    if(still() || e.pointerType === "touch") return;
    const b = e.target.closest?.(".btn.lgo,.hero .btn.lg"); document.querySelectorAll(".btn.mag").forEach(x => { if(x !== b){ x.classList.remove("mag"); x.style.translate = ""; } });
    if(!b) return; const r = b.getBoundingClientRect(); b.classList.add("mag");
    b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 8}px ${((e.clientY - r.top) / r.height - .5) * 6}px`;
  }, {passive: true});

  const bar = document.createElement("div"); bar.id = "scrollbar"; bar.setAttribute("aria-hidden", "true");
  function start(){
    document.body.append(bar);
    const main = document.getElementById("main"); if(!main) return;
    let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { decorate(main); queue(); }, 120); }).observe(main, {childList: true, subtree: true});
    decorate(main); queue();
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  return {decorate, bits, reveal};
})();
