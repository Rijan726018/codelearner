// Features that need an account: the leaderboard with practice hours, the Analytics tab, and Build anything (AI) with a
// stub server. The fake account and the in-memory board come from helpers.js.
const { test } = require("@playwright/test");
const { prepare, watch, noErrors, setCode, expect } = require("./helpers");
const ME = { uid: "g-me", name: "Rijan A", email: "me@example.com", photo: "" };

test("leaderboard: entries carry practice time; hours rankings; Analytics shows where time goes", async ({ page, context }) => {
  const DB = await prepare(context, { account: ME, seed: { board: { on: true, pub: true, name: "Rijan" } } }); const errs = watch(page);
  await page.goto("/#/today"); await page.locator("#launch").waitFor();
  const wk = await page.evaluate(async () => { const t = today(); P.steps.x = t; logActivity(1);
    P.time = { [dayKey(t)]: { problems: 3600, learn: 1200 }, [dayKey(t - 10)]: { bootcamp: 10800 } };
    P.manual = [{ id: "m1", day: dayKey(t), min: 45, cat: "coding", note: "" }]; save("p"); await Board.publish(); return Board.weekId(); });
  const mine = DB.boards.all["g-me"];
  expect(mine.secs).toBeGreaterThanOrEqual(15600); expect(mine.cats.bootcamp).toBe(10800); expect(mine.self).toBe(2700); expect(mine.wk).toBe(wk);
  for(const n of ["all", wk]) (DB.boards[n] = DB.boards[n] || {})["g-ann"] = { name: "AmberOtter12", title: "", xp: 300, level: 3, coins: 50, streak: 2, weekXp: 100, updated: Date.now(),
    secs: 40000, weekSecs: 20000, cats: { editor: 30000, learn: 10000 }, wcats: { editor: 20000 }, self: 0, wk };
  await page.goto("/#/rewards/board"); await expect(page.locator("#main")).toContainText(/\d h total/);
  await page.click('[data-bm="hours"]'); await expect(page.locator(".podium")).toContainText("AmberOtter12");
  await page.click('[data-rtab="analytics"]'); await page.locator(".talist").waitFor();
  await expect(page.locator(".talist .nm b").first()).toHaveText("AmberOtter12");
  await expect(page.locator(".kpis").first()).toContainText("Editor");
  await expect(page.locator("#howtime")).toContainText("5 seconds every 5 seconds");
  noErrors(errs);
});

test("leaderboard: with rules from before practice time, entries still save without it", async ({ page, context }) => {
  const DB = await prepare(context, { account: ME, seed: { board: { on: true, pub: true, name: "Q" } } }); const errs = watch(page);
  await context.addInitScript(() => { const pv = window.CL_CLOUD_PROVIDER, ob = pv.board.bind(pv);
    pv.board = n => { const x = ob(n), put = x.put; x.put = async (u, d) => { if("secs" in d) throw Object.assign(new Error("denied"), { code: "permission-denied" }); return put(u, d); }; return x; }; });
  await page.goto("/#/today"); await page.locator("#launch").waitFor();
  await page.evaluate(async () => { P.steps.y = today(); logActivity(1); P.time = { [dayKey(today())]: { learn: 600 } }; save("p"); await Board.publish(); });
  expect(DB.boards.all["g-me"].xp).toBeGreaterThan(0); expect(DB.boards.all["g-me"].secs).toBeUndefined();
  noErrors(errs);
});

// Build anything: a stub /api/build returns a Python clock whose step 3 is wrong until the repair round
const ck = (code, msg) => ({ code, msg, action: "" });
const step = (title, solution, checks) => ({ title, concept: ["An idea."], example: "", task: "Do it.", starter: "", solution, hint: "A nudge.", checks });
const S1 = 'def pad(n):\n    return str(n).zfill(2)\n', S2 = S1 + '\n\ndef format_time(h, m, s):\n    return f"{pad(h)}:{pad(m)}:{pad(s)}"\n';
const S3 = ok => S2 + `\n\ndef to_12h(h, m):\n    suffix = "AM" if h < 12 else "PM"\n    return f"{${ok ? "(h % 12) or 12" : "h"}}:{pad(m)} {suffix}"\n`;
const clock = ok => ({ title: "Digital Clock", tagline: "t", summary: ["s"], skills: ["functions"], level: "Beginner", lang: "python", milestones: [
  { title: "Format", goal: "g", steps: [step("Pad a number", S1, [ck('pad(5) == "05"', "pads")]), step("Format a time", S2, [ck('format_time(9, 5, 7) == "09:05:07"', "formats")])] },
  { title: "Friendly", goal: "g", steps: [step("12-hour time", S3(ok), [ck('to_12h(13, 5) == "1:05 PM"', "13:05 is 1:05 PM")])] }] });

test("Build anything: the judge catches a wrong step, Claude repairs it, the course opens and saves", async ({ page, context }) => {
  await prepare(context, { account: ME }); const errs = watch(page); const calls = [];
  await context.route("https://codebay.org/api/build", async r => { const body = JSON.parse(r.request().postData()); calls.push({ body, auth: r.request().headers().authorization });
    const out = body.idea === "fail" ? { error: "You've used today's 12 AI builds. Come back tomorrow." } : { project: clock(!!body.failures) };
    await r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "  " + JSON.stringify(out) }); });
  await page.goto("/#/build"); await page.locator("#aib").waitFor();
  await expect(page.locator("#aigo")).toContainText("Build my course");
  await page.click('[data-aiex="A digital clock"]'); await page.click('[data-ailang="python"]'); await page.click("#aigo");
  await expect.poll(() => page.evaluate(() => route.v), { timeout: 120000 }).toBe("make");
  expect(calls).toHaveLength(2); expect(calls[0].auth).toBe("Bearer test-token"); expect(calls[0].body.profile).toMatch(/problems solved/);
  expect(calls[1].body.failures).toHaveLength(1); expect(calls[1].body.failures[0].step).toBe(3);
  await expect(page.locator(".desc h1")).toHaveText("Pad a number"); await expect(page.locator("[data-goto]")).toHaveCount(3);
  await page.locator("#sed .CodeMirror").waitFor(); await setCode(page, "#sed", S1); await page.click("#check");
  await expect.poll(() => page.evaluate(() => Object.keys(P.steps).some(k => k.startsWith("ai-")))).toBe(true);
  await page.goto("/#/build"); await expect(page.locator("#aib .aibrow")).toHaveCount(1);
  await page.fill("#aiidea", "fail"); await page.click("#aigo"); await expect(page.locator(".aibstat.err")).toContainText("today's 12 AI builds");
  await page.reload(); await expect(page.locator("#aib .aibrow")).toHaveCount(1);
  expect(await page.evaluate(() => PJ.list.some(x => x.ai))).toBe(false);
  noErrors(errs);
});
