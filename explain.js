/* ---------- Learn it twice ----------
   Four things that make a lesson easier to get into, built on the lesson data that's already there:
   - Simply put: every lesson opens with a like-you're-five version (data: lesson.simple, from tools/lesson_simple.tsv),
     then the full lesson gives the engineer's version.
   - Walkthrough: the worked example plays like a short video. The code types itself line by line with a subtitle for
     each step, variables and output appear as they change (when the lesson has a matching trace), and there's
     play/pause, a scrubber, speed and an optional read-aloud voice. Nothing is downloaded: it's drawn from the lesson.
   - Words: every key term from every lesson becomes one glossary. Terms in a lesson's text turn into buttons that show
     the definition in place, and #/words lists them all.
   - Practice rank: Seedling to Pro by hours on the practice clock, with how long the next rank takes at your pace. */

const BIT = `<svg class="bitbot" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 4v5"/><circle cx="24" cy="3.5" r="1.6" fill="currentColor"/><rect x="9" y="9" width="30" height="22" rx="7"/><circle cx="18" cy="19" r="2.4" fill="currentColor" stroke="none"/><circle cx="30" cy="19" r="2.4" fill="currentColor" stroke="none"/><path d="M19 25.5c3 2.2 7 2.2 10 0"/><rect x="15" y="33" width="18" height="11" rx="4"/><path d="M15 37l-6 4M33 37l6 4"/></svg>`;
const TRANSPORT = {prev: '<path d="M6 5v14M19 5L9 12l10 7z"/>', next: '<path d="M18 5v14M5 5l10 7-10 7z"/>', play: '<path d="M7 4.5v15L19.5 12z"/>', pause: '<path d="M8 5v14M16 5v14"/>'};
const tIcon = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${TRANSPORT[k]}</svg>`;
const REDUCED = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ================= Simply put ================= */
function simpleBlock(l){
  return `<div class="simple"><span class="bitwrap">${BIT}</span><div class="simpletext"><span class="eyebrow">Like you're five</span><p>${md(l.simple)}</p></div></div>
    <p class="muted simplenext">That's the whole idea. The next section explains it the way a working engineer would.</p>`;
}

/* ================= Walkthrough ================= */
const Walkthrough = (() => {
  const normCode = s => String(s || "").replace(/\r/g, "").replace(/\s+$/, "").split("\n").map(x => x.replace(/\s+$/, "")).join("\n");
  // split into sentences, ignoring full stops inside `code`
  const sentences = t => { const keep = []; const x = String(t || "").replace(/\s+/g, " ").replace(/`[^`]*`/g, m => { keep.push(m); return `\u0000${keep.length - 1}\u0000`; });
    return (x.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g) || []).map(s => s.replace(/\u0000(\d+)\u0000/g, (_, n) => keep[+n]).trim()).filter(Boolean); };
  const STOPW = new Set("the and for with that this then than into from are was were its it's each one two all can has have not but you your out what which when there their them they will would just also only like line lines code value values print prints".split(" "));
  const words = s => new Set((String(s).toLowerCase().match(/[a-z_][a-z0-9_]+/g) || []).filter(w => w.length > 2 && !STOPW.has(w)));
  const plain = s => String(s || "").replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");
  const commentOf = (ln, lang) => { const m = /python|bash|yaml|ini|dockerfile|toml/.test(lang) ? ln.match(/(?:^|\s)#\s?(.+)$/) : ln.match(/(?:^|\s)\/\/\s?(.+)$|^\s*--\s(.+)$|(?:^|\s)\/\*\s?(.+?)\s*\*\//); const c = m && (m[1] || m[2] || m[3]); return c && c.trim().length > 3 && !/^!/.test(c) ? c.trim() : ""; };
  const IMPORT = /^\s*(?:from\s+\S+\s+import|import\s|#include|use\s|(?:const|let|var)\s+.+=\s*require\()/;

  // When the explanation says nothing about a chunk, describe what its lines do in plain words.
  const RULES = [
    [/^\s*(?:async\s+)?def\s+(\w+)/, m => `This defines a function called \`${m[1]}\`: a named recipe we can use later.`],
    [/^\s*class\s+(\w+)/, m => `This makes a class called \`${m[1]}\`: a blueprint for objects.`],
    [/^\s*(?:export\s+)?(?:async\s+)?function\s+(\w+)/, m => `This defines a function called \`${m[1]}\`.`],
    [/^\s*(?:export\s+)?(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*=>/, m => `\`${m[1]}\` is a function, written as an arrow function.`],
    [/^\s*(?:from\s+\S+\s+)?import\b|^\s*#include\b|^\s*use\s|^\s*require\(/, () => `First, bring in the tools this code needs.`],
    [/^\s*for\s*\(?\s*(?:const|let|var)?\s*([\w, ]+?)\s+(?:in|of)\s+(.+?)\)?:?\s*\{?$/, m => `A loop: for each \`${m[1].trim()}\` in \`${m[2].trim()}\`, the indented lines below run once.`],
    [/^\s*for\s*\(/, () => `A loop that repeats the lines inside it.`],
    [/^\s*while\b/, () => `A while loop: it keeps repeating as long as its condition is true.`],
    [/^\s*(?:if|elif|else if)\b/, () => `A check: the lines under it only run when the condition is true.`],
    [/^\s*try\b/, () => `Try something that might fail, with a plan for if it does.`],
    [/^\s*(?:except|catch)\b/, () => `If something went wrong above, these lines handle it.`],
    [/^\s*with\s+open\(/, () => `Open a file. \`with\` makes sure it gets closed again.`],
    [/^\s*return\b/, () => `Hand the answer back to whoever called the function.`],
    [/^\s*(?:assert|expect)\b/, () => `A check that must be true. If it isn't, the program stops and says so.`],
    [/^\s*(?:SELECT|select)\b/, () => `Ask the database for some rows.`],
    [/^\s*(?:CREATE|create)\s+(?:TABLE|table)\s+(\w+)/, m => `Make a table called \`${m[1]}\`.`],
    [/^\s*(?:INSERT|insert)\b/, () => `Add rows to the table.`],
    [/^\s*(?:UPDATE|update)\s+\w+\s+(?:SET|set)\b/, () => `Change some rows that are already in the table.`],
    [/^\s*(?:print\(|console\.log\(|printf\(|fmt\.Print|println!)/, () => `Show the result on the screen.`],
    [/^\s*(?:const|let|var|int|char|double|float|long|auto)?\s*\*?([A-Za-z_]\w*)\s*(?::\s*[\w\[\]<>| ]+)?\s*=(?!=)/, m => `Store a value in \`${m[1]}\`.`],
    [/^\s*\$\s+(\S+)/, m => `Run \`${m[1]}\` in the terminal.`],
  ];
  function describe(chunk){
    const said = [];
    for(const ln of chunk){ for(const [re, f] of RULES){ const m = ln.match(re); if(m){ const t = f(m); if(!said.includes(t)) said.push(t); break; } } if(said.length >= 2) break; }
    return said.join(" ");
  }

  /* Frames: what's on screen at each step. A frame types some lines, highlights one, and has a subtitle. */
  // src "example": the worked example (and its trace, if the lesson's trace runs the same code).
  // src "trace": the lesson's step-through diagram, played as a video.
  function source(l, src){
    if(src === "trace") return {code: l.visual.code, lang: l.example ? String(l.example.lang) : "python", explain: "", trace: l.visual};
    const tr = l.visual?.type === "trace" && normCode(l.visual.code) === normCode(l.example.code) ? l.visual : null;
    return {code: l.example.code, lang: l.example.lang, explain: l.example.explain, trace: tr};
  }
  function build(l, src = "example"){
    const ex = source(l, src), lang = String(ex.lang || "").toLowerCase(), code = normCode(ex.code), lines = code.split("\n");
    const tr = ex.trace;
    // Match each sentence of the explanation to the line it talks about: "Line 3 ..." if it says so, otherwise the line
    // that shares the most names with it, keeping the explanation's order.
    const byLine = {}, rest = [], lw = lines.map(words); let floor = 1;
    sentences(ex.explain).forEach(s => {
      const m = s.match(/\bLines?\s+(\d+)/i); let n = m ? +m[1] : 0;
      if(!(n >= 1 && n <= lines.length)){
        const sw = words(s); let best = 0; n = 0;
        const imp = /\bimport/i.test(s);
        for(let k = floor; k <= lines.length; k++){ if(!imp && IMPORT.test(lines[k - 1])) continue; let sc = 0; sw.forEach(w => { if(lw[k - 1].has(w)) sc++; }); if(sc > best){ best = sc; n = k; } }
      }
      if(n){ (byLine[n] = byLine[n] || []).push(s); floor = Math.max(floor, n); } else rest.push(s);
    });
    const frames = [];
    if(tr){
      // type the program, then run it one traced step at a time
      frames.push({typed: lines.length, typeFrom: 0, cur: 0, sub: `Here's the program. Watch it run one line at a time, and keep an eye on the variables.`});
      const told = new Set();
      tr.steps.forEach((s, i) => {
        const prev = tr.steps[i - 1]?.vars || {}, ch = Object.entries(s.vars || {}).filter(([k, v]) => prev[k] !== v);
        let sub = !told.has(s.line) && byLine[s.line] ? byLine[s.line].join(" ") : "";
        told.add(s.line);
        if(!sub){
          const said = (s.out || "").slice((tr.steps[i - 1]?.out || "").length).trim(), src = lines[s.line - 1] || "", nx = tr.steps[i + 1];
          const cond = src.match(/^\s*(if|elif|else if|while)\s*\(?\s*(.+?)\s*\)?\s*[:{]?\s*$/), vs = ch.map(([k, v]) => `\`${k}\` is now ${v}`).join(", ");
          if(cond){ const inside = nx && nx.line === s.line + 1; sub = `Line ${s.line} checks \`${cond[2]}\`: ${inside ? "that's true, so it goes inside." : cond[1] === "while" ? "that's false now, so the loop ends." : "that's false, so it skips that part."}`; }
          else if(/^\s*else\b/.test(src)) sub = `None of the checks above were true, so the \`else\` part runs.`;
          else if(/^\s*for\b/.test(src)) sub = vs ? `The loop takes the next item: ${vs}.` : `Line ${s.line} starts the loop.`;
          else if(/^\s*return\b/.test(src)) sub = `Line ${s.line} hands back the answer${vs ? `: ${vs}` : ""}.`;
          else sub = vs ? `Line ${s.line} runs: ${vs}.` : said ? `Line ${s.line} prints ${said.split("\n").pop()}.` : `Line ${s.line} runs.`;
        }
        frames.push({typed: lines.length, cur: s.line, vars: s.vars || {}, prevVars: prev, out: s.out || "", sub});
      });
    } else {
      // Group lines into chunks so every step has something to say. A chunk ends at a line the explanation talks about;
      // a comment starts a new chunk and narrates the code under it, up to a blank line or the next comment.
      const chunks = []; let a = 0, labelled = false;
      lines.forEach((ln, i) => {
        const n = i + 1, next = lines[n], c = commentOf(ln, lang);
        if(c && i > a && !labelled){ chunks.push([a, i]); a = i; }
        if(c || byLine[n]) labelled = true;
        const end = byLine[n] || n === lines.length || labelled && next != null && (!next.trim() || commentOf(next, lang)) || n - a >= 8;
        if(end){ chunks.push([a, n]); a = n; labelled = false; }
      });
      chunks.forEach(([a, b]) => {
        let sub = []; for(let n = a + 1; n <= b; n++) if(byLine[n]) sub.push(...byLine[n]);
        if(!sub.length){ const c = lines.slice(a, b).map(x => commentOf(x, lang)).filter(Boolean); if(c.length) sub = [c.join(". ").replace(/\.?$/, ".")]; }
        if(!sub.length){ const d = describe(lines.slice(a, b)); if(d) sub = [d]; }
        let cur = b; while(cur > a + 1 && !lines[cur - 1].trim()) cur--;
        frames.push({typed: b, typeFrom: a, cur, sub: sub.join(" ")});
      });
    }
    const run = normLang(lang), canRun = run && RUNNABLE.has(run) && !l.noRun && !/\binput\s*\(|\bprompt\s*\(/.test(code);
    frames.push({typed: lines.length, cur: 0, end: true, out: tr ? tr.steps[tr.steps.length - 1]?.out || "" : null,
      sub: rest.length ? rest.join(" ") : tr ? "That's every step. The output box shows everything it printed." : "That's the whole program.", canRun: !tr && canRun, runLang: run});
    frames.forEach(f => { if(!f.sub){ const p = frames[frames.indexOf(f) - 1]; f.sub = p ? "" : "Let's write it."; } });
    return {lines, lang, code, frames, trace: !!tr, hl: typeof vsHighlight === "function" ? vsHighlight(code, ({python:"python", js:"js", ts:"js", tsx:"js", sql:"sql", c:"js", go:"js", rust:"js", html:"web", css:"web"})[lang] || vsGuessMode?.(code)) : null};
  }

  function mount(host, l, src = "example"){
    if(!host || (src === "trace" ? l.visual?.type !== "trace" : !l.example || !normCode(l.example.code))) return;
    const W = build(l, src), F = W.frames;
    host.innerHTML = `<button type="button" class="wtstart"><span class="wtplay" aria-hidden="true"></span><span><b>${l.wtTitle || (src === "trace" ? "Watch it run" : "Watch it step by step")}</b><span class="muted">${F.length} steps · about ${Math.max(1, Math.round(F.reduce((a, f) => a + 2.2 + f.sub.split(" ").length * .33, 0) / 60))} min · ${W.trace ? "see each variable change as it runs" : "code types itself, with subtitles"}</span></span></button>`;
    host.querySelector(".wtstart").onclick = () => open(host, W, l, src);
  }

  function open(host, W, l, src){
    const F = W.frames; let i = 0, playing = true, speed = 1, voice = false, timer = null, typing = null, token = 0;
    const fname = ({python:"example.py", js:"example.js", ts:"example.ts", tsx:"example.tsx", sql:"query.sql", c:"example.c", go:"main.go", rust:"main.rs", bash:"terminal", html:"index.html", css:"style.css"})[W.lang] || "example";
    host.innerHTML = `<div class="wt" tabindex="-1" aria-label="Walkthrough of the worked example">
      <div class="wtscreen ${W.trace ? "withside" : ""}">
        <div class="wtbar"><i></i><i></i><i></i><span>${esc(fname)}</span><span class="wtpos" aria-live="off"></span></div>
        <div class="wtbody"><pre class="code wtcode"></pre>${W.trace ? `<div class="wtside"><div class="box"><span class="eyebrow">Variables</span><div class="vars wtvars"></div></div><div class="box"><span class="eyebrow">Output</span><pre class="out wtout"></pre></div></div>` : ""}</div>
        <div class="wtsub" aria-live="polite"></div>
        <div class="wtend" hidden></div>
      </div>
      <div class="wtctl">
        <button type="button" class="iconbtn" data-w="prev" aria-label="Previous step">${tIcon("prev")}</button>
        <button type="button" class="iconbtn wtpp" data-w="pp" aria-label="Pause"></button>
        <button type="button" class="iconbtn" data-w="next" aria-label="Next step">${tIcon("next")}</button>
        <input type="range" class="wtscrub" min="0" max="${F.length - 1}" value="0" aria-label="Walkthrough position">
        <div class="seg wtspeed" role="group" aria-label="Speed">${[.75, 1, 1.5].map(s => `<button type="button" data-speed="${s}" aria-pressed="${s === 1}">${s}×</button>`).join("")}</div>
        ${"speechSynthesis" in window ? `<button type="button" class="btn ghost sm wtvoice" aria-pressed="false">Voice off</button>` : ""}
        <button type="button" class="btn ghost sm" data-w="close">Close</button>
      </div></div>`;
    const $w = s => host.querySelector(s), codeEl = $w(".wtcode"), sub = $w(".wtsub"), pos = $w(".wtpos"), scrub = $w(".wtscrub"), pp = $w(".wtpp"), endEl = $w(".wtend");
    const lineHTML = (n, upto) => { const raw = W.lines[n] ?? ""; if(upto != null && upto < raw.length) return esc(raw.slice(0, upto)) + `<span class="caret"></span>`; return (W.hl && W.hl[n] != null ? W.hl[n] : esc(raw)) || " "; };
    const drawCode = (f, typingLine, upto) => {
      const shown = typingLine != null ? typingLine + 1 : f.typed;
      codeEl.innerHTML = W.lines.slice(0, Math.max(shown, 1)).map((_, n) => `<span class="l ${f.cur === n + 1 && typingLine == null ? "cur" : ""} ${typingLine === n ? "typing" : ""}">${typingLine === n ? lineHTML(n, upto) : lineHTML(n)}</span>`).join("");
      codeEl.querySelector(".cur,.typing")?.scrollIntoView?.({block: "nearest"});
    };
    const drawSide = f => {
      if(!W.trace) return;
      const vars = Object.entries(f.vars || (f.end ? F[F.length - 2]?.vars : null) || {});
      $w(".wtvars").innerHTML = vars.length ? vars.map(([k, v]) => { const c = f.prevVars && f.prevVars[k] !== v ? "ch" : ""; return `<span class="${c}">${esc(k)}</span><span class="${c}">${esc(v)}</span>`; }).join("") : `<span class="muted" style="font-size:.85rem">(none yet)</span>`;
      $w(".wtout").textContent = f.out || "";
    };
    const say = t => { if(!voice || !t) return null; try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(plain(t)); u.rate = Math.min(1.6, .95 * speed); speechSynthesis.speak(u); return u; }catch(e){ return null; } };
    const setPP = () => { pp.innerHTML = tIcon(playing ? "pause" : "play"); pp.setAttribute("aria-label", playing ? "Pause" : "Play"); pp.dataset.state = playing ? "playing" : "paused"; };
    function stopTimers(){ clearTimeout(timer); clearInterval(typing); timer = typing = null; token++; }
    function show(n, animate){
      stopTimers(); i = Math.max(0, Math.min(F.length - 1, n)); const f = F[i], my = token;
      scrub.value = i; pos.textContent = `step ${i + 1} / ${F.length}`;
      sub.innerHTML = f.sub ? md(f.sub) : sub.innerHTML; sub.classList.toggle("stale", !f.sub);
      endEl.hidden = !f.end; if(f.end) drawEnd(f);
      drawSide(f);
      const from = f.typeFrom ?? f.typed, toType = animate && !REDUCED() && f.typeFrom != null && f.typed > f.typeFrom;
      const u = say(f.sub);
      const after = () => {
        drawCode(f);
        if(!playing || i >= F.length - 1){ if(i >= F.length - 1){ playing = false; setPP(); } return; }
        const wait = Math.max(1600, (f.sub || "").split(" ").length * 330) / speed;
        const go = () => { if(my === token && playing) show(i + 1, true); };
        if(u && voice){ let doneV = false; u.onend = () => { if(!doneV){ doneV = true; timer = setTimeout(go, 500); } }; timer = setTimeout(() => { if(!doneV){ doneV = true; go(); } }, wait * 3); }
        else timer = setTimeout(go, wait);
      };
      if(!toType){ drawCode(f); after(); return; }
      let ln = from, ch = 0; const per = 26 / speed;
      typing = setInterval(() => {
        if(my !== token){ clearInterval(typing); return; }
        const raw = W.lines[ln] ?? "";
        ch += Math.max(1, Math.round(raw.length / 40));
        if(ch > raw.length){ ln++; ch = 0; if(ln >= f.typed){ clearInterval(typing); typing = null; after(); return; } }
        drawCode(f, ln, ch);
      }, per);
    }
    function drawEnd(f){
      endEl.innerHTML = `<span class="eyebrow">Your turn</span><p>${f.canRun ? "Run the real thing and check it matches what you expected." : W.trace ? "Now scroll down, change one value in the editor and predict what will be different before you run it." : "Read it once more on your own, then try the task below."}</p>
        ${f.canRun ? `<button type="button" class="btn primary sm wtrun">Run it for real</button><pre class="out wtrunout" hidden></pre>` : ""}<button type="button" class="btn ghost sm" data-w="replay">Watch again</button>`;
      endEl.querySelector(".wtrun")?.addEventListener("click", async e => {
        const b = e.currentTarget, o = endEl.querySelector(".wtrunout"); b.disabled = true; b.textContent = "Running…"; o.hidden = false; o.textContent = "";
        const res = await Runner.run(f.runLang, W.code, [], (s, t) => { const sp = document.createElement("span"); if(s === "e") sp.className = "err"; sp.textContent = t; o.appendChild(sp); });
        if(!o.textContent && !res.stopped) o.textContent = "(nothing was printed)";
        b.disabled = false; b.textContent = "Run it again";
      });
    }
    host.querySelector(".wt").addEventListener("click", e => {
      const b = e.target.closest("[data-w],[data-speed],.wtvoice"); if(!b) return;
      const w = b.dataset.w;
      if(b.dataset.speed){ speed = +b.dataset.speed; host.querySelectorAll("[data-speed]").forEach(x => x.setAttribute("aria-pressed", x === b)); return; }
      if(b.classList.contains("wtvoice")){ voice = !voice; b.setAttribute("aria-pressed", voice); b.textContent = voice ? "Voice on" : "Voice off"; if(voice) say(F[i].sub); else try{ speechSynthesis.cancel(); }catch(_){} return; }
      if(w === "pp"){ if(!playing && i >= F.length - 1){ playing = true; setPP(); show(0, true); return; } playing = !playing; setPP(); if(playing) show(i + 1 < F.length && !typing ? i + 1 : i, true); else { stopTimers(); drawCode(F[i]); try{ speechSynthesis.cancel(); }catch(_){} } }
      else if(w === "next"){ playing = false; setPP(); show(i + 1, false); }
      else if(w === "prev"){ playing = false; setPP(); show(i - 1, false); }
      else if(w === "replay"){ playing = true; setPP(); show(0, true); }
      else if(w === "close"){ stopTimers(); try{ speechSynthesis.cancel(); }catch(_){} mount(host, l, src); host.querySelector(".wtstart")?.focus(); }
    });
    scrub.addEventListener("input", () => { playing = false; setPP(); show(+scrub.value, false); });
    host.querySelector(".wt").addEventListener("keydown", e => {
      if(e.target.closest("input,button") && e.key === " ") return;
      if(e.key === "ArrowRight"){ e.preventDefault(); host.querySelector('[data-w="next"]').click(); }
      else if(e.key === "ArrowLeft"){ e.preventDefault(); host.querySelector('[data-w="prev"]').click(); }
    });
    // stop talking and typing when the learner leaves the page
    const onLeave = () => setTimeout(() => { if(!document.body.contains(host) || !host.querySelector(".wt")){ stopTimers(); try{ speechSynthesis.cancel(); }catch(_){} removeEventListener("hashchange", onLeave); } }, 0);
    addEventListener("hashchange", onLeave);
    setPP(); show(0, true); host.querySelector(".wt").focus({preventScroll: true});
  }
  return {mount, build};
})();

/* ================= Words: tap a word ================= */
const Words = (() => {
  let index = null, rx = null;
  // Common English words that are also key terms. Linking every "update" or "test" would be noise.
  const STOP = new Set("skip update step count search understand test optimise call type key index block set merge window label page remote push clone spacing shift mask hex comment extension pipe iteration list string function argument conversion assignment method boolean module class instance stack queue heap partition pivot pruning subsets permutations relax recurrence nesting process thread signal socket framing alias shell dotfiles contract stub invariant reference hypothesis debugger breakpoint newline exception traceback tolerance padding pointer pipeline grid flexbox heap".split(" "));
  const keyOf = t => String(t).replace(/`[^`]*`/g, m => /^`[^`]+`$/.test(t.trim()) ? m.slice(1, -1) : "").replace(/\s+\([^)]*\)$/, "").replace(/\s+/g, " ").trim();
  const isCode = t => /^`[^`]+`(\s*\/\s*`[^`]+`)*$/.test(String(t).trim());
  function build(){
    if(index) return index;
    index = new Map();
    Object.values(D.lessons).forEach(l => (l.terms || []).forEach(t => {
      const parts = isCode(t.t) ? t.t.split(/\s*\/\s*/).map(x => x.replace(/`/g, "").trim()) : [keyOf(t.t)];
      parts.filter(Boolean).forEach(k => {
        // "`&` and `*`" would leave just "and": keep such terms whole and never match them in prose
        const thin = !isCode(t.t) && /`/.test(t.t) && k.replace(/[^A-Za-z]/g, "").length < 4;
        if(thin) k = t.t.replace(/`/g, "");
        const id = k.toLowerCase(); let e = index.get(id);
        if(!e){ e = {id, k, t: t.t, code: isCode(t.t) || thin, defs: []}; index.set(id, e); }
        if(!e.defs.some(d => d.d === t.d)) e.defs.push({d: t.d, lid: l.id, sid: D.modById[l.mid]?.sid});
      });
    }));
    const keys = [...index.values()].filter(e => !e.code && e.k.length >= 3 && !STOP.has(e.id)).map(e => e.k).sort((a, b) => b.length - a.length);
    rx = keys.length ? new RegExp(`(?<![\\w\`-])(${keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?:s|es)?(?![\\w-])`, "gi") : null;
    return index;
  }
  const entry = k => build().get(String(k).toLowerCase());
  function bestDef(e, lid){
    const l = lid && D.lessons[lid];
    const sid = l && D.modById[l.mid]?.sid;
    return e.defs.find(d => d.lid === lid) || (sid && e.defs.find(d => d.sid === sid)) || e.defs[0];
  }
  // Turn terms in the lesson text into buttons. First mention of each term only, and never inside code, links or headings.
  function link(root, lid){
    if(!root) return; build(); if(!rx) return;
    const seen = new Set(), SKIP = "code,pre,a,button,textarea,input,h1,h2,h3,h4,.eyebrow,.terms,.gw,.CodeMirror,.wt,.wtstart,.vis,.ed,#lq,#wq,.tklist,.quiz";
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => n.nodeValue.trim().length > 2 && !n.parentElement.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT});
    const nodes = []; while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const s = n.nodeValue; rx.lastIndex = 0; let m, last = 0; const frag = document.createDocumentFragment(); let hit = false;
      while((m = rx.exec(s))){
        const e = index.get(m[1].toLowerCase()); if(!e || seen.has(e.id)) continue;
        seen.add(e.id); hit = true;
        frag.append(s.slice(last, m.index));
        const b = document.createElement("button"); b.type = "button"; b.className = "gw"; b.dataset.word = e.id; b.textContent = m[0];
        b.setAttribute("aria-haspopup", "dialog"); b.title = "What does this mean?";
        if(lid) b.dataset.from = lid;
        frag.append(b); last = m.index + m[0].length;
      }
      if(hit){ frag.append(s.slice(last)); n.replaceWith(frag); }
    });
    // inline code that is exactly a code term, such as `append()`
    root.querySelectorAll("code").forEach(c => {
      if(c.closest(SKIP.replace("code,", ""))) return;
      const e = index.get(c.textContent.trim().toLowerCase()); if(!e || seen.has(e.id) || !(e.code || /[_()]/.test(e.k))) return;
      seen.add(e.id); const b = document.createElement("button"); b.type = "button"; b.className = "gw gwc"; b.dataset.word = e.id; b.title = "What does this mean?"; b.setAttribute("aria-haspopup", "dialog");
      if(lid) b.dataset.from = lid; c.replaceWith(b); b.append(c);
    });
  }
  let pop = null, popFor = null;
  function close(){ if(pop){ pop.remove(); pop = null; popFor?.setAttribute("aria-expanded", "false"); popFor?.focus({preventScroll: true}); popFor = null; } }
  function openPop(btn){
    const e = index.get(btn.dataset.word); if(!e) return;
    if(popFor === btn){ close(); return; } close();
    const d = bestDef(e, btn.dataset.from), l = D.lessons[d.lid], others = e.defs.length - 1;
    pop = document.createElement("div"); pop.className = "wpop"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Definition of " + e.k);
    pop.innerHTML = `<div class="row" style="justify-content:space-between;gap:10px"><b class="wpt">${md(e.t)}</b><button type="button" class="iconbtn sm" data-wclose aria-label="Close">${icon("x")}</button></div>
      <p>${md(d.d)}</p>
      <div class="wpf">${l && d.lid !== btn.dataset.from ? `<button type="button" class="btn ghost sm" data-lesson="${l.id}">Taught in: ${esc(l.title)}</button>` : l ? `<span class="muted">Taught in this lesson</span>` : ""}
      <button type="button" class="btn ghost sm" data-wall="${esc(e.id)}">${others ? `${others} more meaning${others > 1 ? "s" : ""} · ` : ""}All words</button></div>`;
    document.body.append(pop); popFor = btn; btn.setAttribute("aria-expanded", "true");
    const r = btn.getBoundingClientRect(), w = Math.min(340, innerWidth - 24);
    pop.style.width = w + "px";
    pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + "px";
    const below = r.bottom + 8, h = pop.offsetHeight;
    pop.style.top = (below + h < innerHeight - 8 || r.top < h + 16 ? below : r.top - h - 8) + "px";
    pop.querySelector("[data-wclose]").focus({preventScroll: true});
  }
  document.addEventListener("click", e => {
    const b = e.target.closest(".gw"); if(b){ e.preventDefault(); openPop(b); return; }
    const a = e.target.closest("[data-wall]"); if(a){ const id = a.dataset.wall; close(); go({v: "words", id}); return; }
    if(e.target.closest("[data-wclose]")){ close(); return; }
    if(pop && !e.target.closest(".wpop")) close();
    else if(pop && e.target.closest("[data-lesson]")) close();
  });
  document.addEventListener("keydown", e => { if(e.key === "Escape" && pop) close(); });
  addEventListener("scroll", () => { if(pop) close(); }, {passive: true});
  addEventListener("hashchange", () => { if(pop){ pop.remove(); pop = null; popFor = null; } });

  function view(el){
    build();
    const bare = e => e.k.replace(/^[^A-Za-z0-9]+/, "");
    const initial = e => { const c = bare(e)[0] || "#"; return /[0-9]/.test(c) ? "#" : c.toUpperCase(); };
    const all = [...index.values()].sort((a, b) => bare(a).localeCompare(bare(b), undefined, {sensitivity: "base"}));
    const letters = [...new Set(all.map(initial))].sort((a, b) => a === "#" ? -1 : b === "#" ? 1 : a.localeCompare(b));
    const card = e => `<article class="wcard" id="w-${esc(e.id.replace(/[^a-z0-9]+/g, "-"))}" data-wid="${esc(e.id)}"><h3>${md(e.t)}</h3>${e.defs.map(d => { const l = D.lessons[d.lid]; return `<div class="wdef"><p>${md(d.d)}</p>${l ? `<button type="button" class="linkish" data-lesson="${l.id}">${esc(l.title)} · Stage ${D.modById[l.mid]?.si ?? ""}</button>` : ""}</div>`; }).join("")}</article>`;
    el.innerHTML = `<section class="head"><span class="eyebrow">Glossary · ${all.length} words</span><h1 class="h1">Words</h1>
      <p class="lede">Every key term from every lesson, in plain words. In a lesson, tap any underlined word to see its meaning without leaving the page.</p></section>
      <div class="wtools"><input class="field" id="wq" type="search" placeholder="Search ${all.length} words…" aria-label="Search words" autocomplete="off"><nav class="wletters" aria-label="Jump to letter">${letters.map(c => `<button type="button" data-letter="${c}">${c}</button>`).join("")}</nav></div>
      <p class="muted" id="wcount" role="status" style="margin:0;font-size:.9rem"></p>
      <div class="wlist" id="wlist">${letters.map(c => `<section class="wgroup" data-group="${c}"><h2 class="h3" id="wl-${c === "#" ? "num" : c}">${c}</h2><div class="wgrid">${all.filter(e => initial(e) === c).map(card).join("")}</div></section>`).join("")}</div>`;
    const q = el.querySelector("#wq"), count = el.querySelector("#wcount");
    const filter = () => { const t = q.value.trim().toLowerCase(); let n = 0;
      el.querySelectorAll(".wcard").forEach(c => { const e = index.get(c.dataset.wid), ok = !t || e.k.toLowerCase().includes(t) || e.defs.some(d => d.d.toLowerCase().includes(t)); c.hidden = !ok; if(ok) n++; });
      el.querySelectorAll(".wgroup").forEach(g => g.hidden = !g.querySelector(".wcard:not([hidden])"));
      count.textContent = t ? `${n} word${n === 1 ? "" : "s"} match “${q.value.trim()}”` : ""; };
    q.addEventListener("input", filter);
    el.querySelector(".wletters").addEventListener("click", e => { const b = e.target.closest("[data-letter]"); if(!b) return; q.value = ""; filter(); document.getElementById("wl-" + (b.dataset.letter === "#" ? "num" : b.dataset.letter))?.scrollIntoView({behavior: REDUCED() ? "auto" : "smooth", block: "start"}); });
    if(route.id){ const c = el.querySelector(`[data-wid="${CSS.escape(route.id)}"]`); if(c){ c.classList.add("hl"); setTimeout(() => c.scrollIntoView({block: "center"}), 30); } }
  }
  return {build, link, view, entry, get size(){ return build().size; }};
})();
VIEWS.words = Words.view;
TAB_OF.words = "map";
SEARCH_SOURCES.push(() => [{t: "Words", sub: "Glossary: every key term in plain words", kind: "Page", i: "book", r: {v: "words"}},
  ...[...Words.build().values()].map(e => ({t: e.k, sub: e.defs[0].d.replace(/`/g, ""), kind: "Word", i: "book", r: {v: "words", id: e.id}}))]);

/* ================= Practice rank: Seedling to Pro ================= */
const PRACTICE_RANKS = [
  {h: 0, name: "Seedling", says: "You've planted the seed. Every hour from here counts."},
  {h: 5, name: "Explorer", says: "You can read simple code and you know your way around."},
  {h: 25, name: "Apprentice", says: "You can write small programs on your own."},
  {h: 75, name: "Builder", says: "You can plan and build a real project from scratch."},
  {h: 200, name: "Engineer", says: "You think about speed, design and testing, not just getting it to work."},
  {h: 500, name: "Pro", says: "Job-ready habits: you can pick up any codebase and contribute."}
];
function practiceRank(hours){
  let i = 0; PRACTICE_RANKS.forEach((r, k) => { if(hours >= r.h) i = k; });
  const cur = PRACTICE_RANKS[i], next = PRACTICE_RANKS[i + 1] || null;
  const p = next ? (hours - cur.h) / (next.h - cur.h) : 1;
  return {i, cur, next, p: Math.max(0, Math.min(1, p))};
}
function rankEta(c, r){
  if(!r.next) return "You've reached the top rank. Keep practising: the clock still counts toward 10,000 hours.";
  const left = (r.next.h - c.hours) * 3600;
  if(c.perDay < 60) return `Practise a little each day and this shows when you'll reach ${r.next.name}.`;
  const days = Math.ceil(left / c.perDay);
  const when = days <= 1 ? "tomorrow" : days < 14 ? `in about ${days} days` : days < 60 ? `in about ${Math.round(days / 7)} weeks` : days < 730 ? `in about ${Math.round(days / 30)} months` : `in about ${(days / 365).toFixed(1)} years`;
  return `At your pace of ${fmtDur(c.perDay)} a day, you'll reach <b>${r.next.name}</b> ${when}.`;
}
const fmtH = h => h < 10 ? h.toFixed(1) : Math.round(h).toLocaleString();
function rankLadder(r){
  return `<ol class="rladder">${PRACTICE_RANKS.map((x, k) => `<li class="${k < r.i ? "done" : k === r.i ? "now" : ""}" title="${esc(x.name)}: ${x.h} h"><i></i><span>${esc(x.name)}</span><small>${x.h} h</small></li>`).join("")}</ol>`;
}
function rankCard(){
  const c = Clock.stats(), r = practiceRank(c.hours);
  return `<section class="panel rankcard"><div class="row" style="justify-content:space-between"><span class="row" style="gap:8px;color:var(--accent)">${icon("star")}<span class="eyebrow" style="color:inherit">Practice rank</span></span><button class="btn ghost sm" data-act="clock">See the ladder</button></div>
    <div class="rnow"><b class="h2">${esc(r.cur.name)}</b><span class="muted">${r.next ? `${fmtH(c.hours)} of ${r.next.h} h to ${esc(r.next.name)}` : `${fmtH(c.hours)} h practised`}</span></div>
    <div class="bar"><i style="width:${100 * r.p}%"></i></div>
    <p class="muted" style="margin:0;font-size:.88rem">${rankEta(c, r)}</p>${rankLadder(r)}</section>`;
}
function rankPanel(){
  const c = Clock.stats(), r = practiceRank(c.hours);
  return `<section class="panel rankpanel" style="grid-column:1/-1"><div class="row" style="justify-content:space-between;align-items:baseline"><h2 class="h3">Practice rank: ${esc(r.cur.name)}</h2><span class="muted" style="font-size:.88rem">By hours practised. Separate from your XP level.</span></div>
    <p class="muted" style="margin:0">${rankEta(c, r)}</p>
    <ol class="rsteps">${PRACTICE_RANKS.map((x, k) => { const nx = PRACTICE_RANKS[k + 1], st = k < r.i ? "done" : k === r.i ? "now" : "";
      const fill = k < r.i ? 1 : k === r.i ? r.p : 0;
      return `<li class="${st}"><div class="rh"><b>${esc(x.name)}</b><span class="pill ${st === "now" ? "acc" : st === "done" ? "ok" : ""}">${st === "done" ? "reached" : st === "now" ? "you are here" : x.h + " h"}</span></div><p>${esc(x.says)}</p>${nx ? `<span class="minibar"><i style="width:${100 * fill}%"></i></span><small class="muted">${x.h}–${nx.h} h</small>` : `<small class="muted">${x.h} h and up</small>`}</li>`; }).join("")}</ol></section>`;
}
