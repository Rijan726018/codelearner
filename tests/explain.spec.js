// Learn it twice (explain.js): Simply put, the walkthrough player, tap-a-word definitions with the Words page, and the
// practice rank ladder.
const { test } = require("@playwright/test");
const { prepare, watch, noErrors, noSideScroll, expect } = require("./helpers");

test("every lesson has a Simply put explanation, shown first, before the engineer's version", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  await page.goto("/#/lesson/s1m2l3"); await page.locator("#sec-simple").waitFor();
  await expect(page.locator("#sec-simple .simple")).toContainText("keep stirring while the soup is lumpy");
  await expect(page.locator("#sec-learn h3")).toContainText("The engineer's version");
  const order = await page.evaluate(() => [...document.querySelectorAll("section.sec")].map(s => s.id).filter(id => id !== "sec-warm").slice(0, 2));
  expect(order).toEqual(["sec-simple", "sec-learn"]);
  expect(await page.evaluate(() => Object.values(D.lessons).filter(l => !l.simple).map(l => l.id))).toEqual([]);
  noErrors(errs);
});

test("walkthrough: the example types itself with subtitles, and can be paused, stepped, scrubbed and closed", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  await page.goto("/#/lesson/s1m1l3"); await page.locator("#sec-example .wtstart").waitFor();
  await page.click("#sec-example .wtstart");
  const wt = page.locator("#sec-example .wt");
  await expect(wt.locator(".wtsub")).toContainText("The name stays a string");
  await expect.poll(() => wt.locator(".wtpos").textContent(), { timeout: 15000 }).toContain("step 2 /");
  await expect(wt.locator(".wtsub")).toContainText("converted with int()");
  await wt.locator('[data-w="pp"]').click(); await expect(wt.locator('[data-w="pp"]')).toHaveAttribute("data-state", "paused");
  await wt.locator('[data-w="next"]').click(); await expect(wt.locator(".wtpos")).toContainText("step 3 /");
  await expect(wt.locator(".wtcode .l")).toHaveCount(4);
  await wt.locator('[data-w="prev"]').click(); await expect(wt.locator(".wtpos")).toContainText("step 2 /");
  await wt.locator(".wtscrub").fill("3"); await expect(wt.locator(".wtend")).toBeVisible();
  await expect(wt.locator(".wtrun")).toHaveCount(0);   // this example reads input(), so it isn't run here
  await wt.locator('[data-w="close"]').click(); await expect(page.locator("#sec-example .wtstart")).toBeVisible();
  noErrors(errs);
});

test("walkthrough: a step-through diagram plays with variables changing, and every example builds frames", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  await page.goto("/#/map"); await page.locator(".modules").waitFor();
  const r = await page.evaluate(() => {
    const ls = Object.values(D.lessons).filter(l => l.example && l.example.code.trim());
    const bad = ls.filter(l => { const f = Walkthrough.build(l).frames; return f.length < 2 || !f[f.length - 1].end || f.some(x => x.typed < 1); }).map(l => l.id);
    const traced = Object.values(D.lessons).find(l => l.visual?.type === "trace" && Walkthrough.build(l, "trace").trace);
    return { n: ls.length, bad, traced: traced && traced.id };
  });
  expect(r.n).toBeGreaterThan(150); expect(r.bad).toEqual([]); expect(r.traced).toBeTruthy();
  await page.goto("/#/lesson/" + r.traced); await page.click("#sec-see .wtstart");
  const wt = page.locator("#sec-see .wt");
  await wt.locator('[data-w="pp"]').click(); await wt.locator('[data-w="next"]').click();
  await expect(wt.locator(".wtvars span").first()).toBeVisible();
  await expect(wt.locator(".wtcode .l.cur")).toHaveCount(1);
  noErrors(errs);
});

test("walkthrough: Run it for real runs the example in the browser", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  const id = await (async () => { await page.goto("/#/map"); await page.locator(".modules").waitFor();
    return page.evaluate(() => Object.values(D.lessons).find(l => l.example && normLang(l.example.lang) === "js" && Walkthrough.build(l).frames.at(-1).canRun)?.id); })();
  expect(id).toBeTruthy();
  await page.goto("/#/lesson/" + id); await page.click("#sec-example .wtstart");
  const wt = page.locator("#sec-example .wt");
  await wt.locator(".wtscrub").evaluate(e => { e.value = e.max; e.dispatchEvent(new Event("input")); });
  await wt.locator(".wtrun").click();
  await expect.poll(() => wt.locator(".wtrunout").textContent(), { timeout: 15000 }).not.toBe("");
  noErrors(errs);
});

test("Words: terms in a lesson open their definition in place, and the Words page lists and searches them", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  await page.goto("/#/lesson/s1m1l3"); await page.locator(".gw").first().waitFor();
  const words = await page.locator(".gw").allTextContents();
  expect(words).toContain("variables");
  expect(words.map(w => w.toLowerCase())).not.toContain("and");          // everyday words stay plain text
  expect(new Set(words.map(w => w.toLowerCase())).size).toBe(words.length);   // first mention only
  await page.locator(".gw", { hasText: "variables" }).click();
  const pop = page.locator(".wpop"); await expect(pop).toBeVisible();
  await expect(pop).toContainText("A name that refers to a value");
  await page.keyboard.press("Escape"); await expect(pop).toHaveCount(0);
  await page.locator(".gw", { hasText: "variables" }).click(); await pop.locator("[data-wall]").click();
  await expect.poll(() => page.evaluate(() => route.v)).toBe("words");
  await expect(page.locator(".wcard.hl h3")).toContainText("Variable");
  const total = await page.locator(".wcard").count(); expect(total).toBeGreaterThan(700);
  await page.fill("#wq", "deadlock"); await expect(page.locator("#wcount")).toContainText("match");
  expect(await page.locator(".wcard:visible").count()).toBeLessThan(20);
  await expect(page.locator(".wcard:visible h3").first()).toBeVisible();
  const letters = await page.locator(".wletters button").allTextContents();
  expect(letters.filter(c => c !== "#")).toEqual([...letters.filter(c => c !== "#")].sort());
  noErrors(errs);
});

test("practice rank: Today card and the ladder on the clock show the rank, the next one and the time to reach it", async ({ page, context }) => {
  const time = {}; const t = Date.now();
  for(let i = 0; i < 20; i++) time[new Date(t - i * 86400000).toISOString().slice(0, 10)] = { lessons: 2400 };   // 40 min a day, 13.3 h
  await prepare(context, { seed: { time, lessons: { s0m1l1: 1 } } }); const errs = watch(page);
  await page.goto("/#/today"); const card = page.locator(".rankcard"); await card.waitFor();
  await expect(card.locator(".rnow b")).toHaveText("Explorer");
  await expect(card).toContainText("to Apprentice");
  await expect(card).toContainText("you'll reach Apprentice in about");
  await expect(card.locator(".rladder li.now")).toContainText("Explorer");
  await card.locator('[data-act="clock"]').click();
  const panel = page.locator(".rankpanel"); await panel.waitFor();
  await expect(panel.locator("li.now")).toContainText("you are here");
  await expect(panel.locator("li.done")).toHaveCount(1);
  await expect(panel.locator("li")).toHaveCount(6);
  expect(await page.evaluate(() => practiceRank(500).cur.name + "/" + practiceRank(0).cur.name + "/" + practiceRank(74.9).cur.name)).toBe("Pro/Seedling/Apprentice");
  noErrors(errs);
});

test("learn it twice works at phone width without sideways scrolling", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 375, height: 760 } }); await prepare(context); const page = await context.newPage(); const errs = watch(page);
  await page.goto("/#/lesson/s1m2l3"); await page.locator("#sec-simple").waitFor();
  await page.click("#sec-example .wtstart"); await page.locator(".wt").waitFor();
  expect(await noSideScroll(page)).toBe(true);
  await page.goto("/#/words"); await page.locator(".wcard").first().waitFor(); expect(await noSideScroll(page)).toBe(true);
  noErrors(errs); await context.close();
});
