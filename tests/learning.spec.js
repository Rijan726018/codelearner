// The Today page, bootcamp focus, followed career paths, and focus sessions.
const { test } = require("@playwright/test");
const { prepare, watch, noErrors, setCode, expect } = require("./helpers");

test("Today: hero with the next step, live editor, token field, puzzle, stats", async ({ page, context }) => {
  await prepare(context, { seed: { steps: { x1: 1 } } }); const errs = watch(page);
  await page.goto("/#/today"); await page.locator("#launch").waitFor();
  await expect(page.locator(".lh")).toContainText("Your next line of code");
  await expect(page.locator(".lup")).toContainText("Up next");
  await expect.poll(() => page.locator("#ltermp").textContent().then(t => t.length)).toBeGreaterThan(20);
  expect(await page.evaluate(() => { const c = document.querySelector(".lfx"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for(let i = 3; i < d.length; i += 400) if(d[i]) n++; return n; })).toBeGreaterThan(5);
  await page.locator("#tpuzzle #pzin").waitFor();
  const ans = await page.evaluate(async () => { const d = await loadConcepts(); const t = document.querySelector("#tpuzzle h2").textContent; return Object.values(d.cards).find(c => c.title === t)[(pbLang === "js" ? "js" : "py") + "_out"]; });
  await page.fill("#pzin", ans); await page.click("#pzchk"); await expect(page.locator("#pzres")).toContainText("Exactly right");
  await page.click(".lgo"); await expect.poll(() => page.evaluate(() => route.v)).not.toBe("today");
  noErrors(errs);
});

test("Today: a brand-new learner's button starts the first bootcamp step; reduced motion stops animations", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" }); await prepare(context); const page = await context.newPage(); const errs = watch(page);
  await page.goto("/#/today"); await page.locator(".lgo").waitFor();
  await expect(page.locator(".lgo[data-course]")).toHaveCount(1);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".lh2")).animationName)).toBe("none");
  noErrors(errs); await context.close();
});

test("bootcamp: pick several tracks, star a main course that Continue follows", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  await page.goto("/#/bootcamp"); await page.locator(".course").first().waitFor();
  await page.click('[data-bct="python"]'); await page.click('[data-bct="javascript"]');
  await expect(page.locator(".bctrack h2")).toHaveCount(2);
  await page.click('[data-bct="python"]'); await expect(page.locator(".bctrack h2")).toHaveCount(1);
  await page.reload(); await expect(page.locator(".bctrack h2")).toHaveCount(1);
  const id = await page.locator(".bctrack [data-main]").first().getAttribute("data-main");
  await page.click(`[data-main="${id}"]`);
  await expect(page.locator(".head [data-course]")).toHaveAttribute("data-course", id);
  await page.click(`[data-main="${id}"]`); expect(await page.evaluate(() => BC.main())).toBeNull();
  noErrors(errs);
});

test("career paths: follow several; they show under Your paths and on Today", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  for(const id of ["frontend", "backend"]){ await page.goto("/#/path/" + id); await page.click("#follow"); await expect(page.locator("#follow")).toContainText("Following"); }
  await page.goto("/#/paths"); await expect(page.locator("section", { has: page.locator("h2", { hasText: "Your paths" }) }).locator(".pcard")).toHaveCount(2);
  await page.goto("/#/today"); await expect(page.locator(".cont [data-path]")).toHaveCount(2);
  expect(await page.evaluate(() => { const a = { follow: { x: 2001 } }, b = { follow: { x: 4000 } }; return mergeDeep(a, b).follow.x % 2 === 0 && mergeDeep(b, a).follow.x % 2 === 0; })).toBe(true);
  noErrors(errs);
});

test("focus session: 50 minutes, survives a reload, break prompt with a recap, end", async ({ page, context }) => {
  await prepare(context, { lang: "js" }); const errs = watch(page);
  await page.goto("/#/today"); await page.click('[data-focus="start"]');
  await expect(page.locator("#focuspill")).toContainText(/Focus (50:00|49:5\d)/);
  const end = await page.evaluate(() => Focus.state.end); await page.reload();
  await page.locator("#focuspill").waitFor(); expect(await page.evaluate(() => Focus.state.end)).toBe(end);
  await page.goto("/#/problem/fizz-buzz"); await page.locator("#wskip").click();
  await setCode(page, "#ped", await page.evaluate(() => PB.byId["fizz-buzz"].solution.js)); await page.click("#psub"); await page.locator("#pres .verdict").waitFor();
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("cl-focus")); s.end = Date.now() + 1200; localStorage.setItem("cl-focus", JSON.stringify(s)); }); await page.reload();
  const rc = page.locator(".drawer.recap"); await rc.waitFor({ timeout: 10000 });
  await expect(rc).toContainText("Time for a break"); await expect(rc).toContainText("FizzBuzz"); await expect(rc).toContainText("Tomorrow");
  await page.click("#rcbreak"); await expect(page.locator("#focuspill")).toContainText(/Break (10:00|9:5\d)/);
  await page.click('#focuspill [data-fx="end"]'); await expect(page.locator(".drawer.recap")).toContainText("Session recap"); await expect(page.locator("#focuspill")).toHaveCount(0);
  noErrors(errs);
});
