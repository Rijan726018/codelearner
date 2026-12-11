// The editorial design (theme.css + graphics.js) and the Bootcamp's "learn it twice" helpers.
const { test } = require("@playwright/test");
const { prepare, watch, noErrors, noSideScroll, expect } = require("./helpers");

test("design: the self-hosted fonts and theme load, and the home hero gets its bits, stamp and ticker", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  await page.goto("/#/home"); await page.locator(".hero .bits .bit").first().waitFor();
  expect(await page.locator(".hero .bits .bit").count()).toBeGreaterThan(4);
  await expect(page.locator(".hero > .stamp")).toHaveCount(1);
  const st = await page.locator(".hero > .stamp").boundingBox(); expect(st.x).toBeGreaterThan(0);   // on screen, not pushed off by layout rules
  await expect(page.locator(".hero + .marq")).toHaveCount(1);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".hero h1")).fontFamily)).toContain("Instrument Serif");
  expect(await page.evaluate(() => document.fonts.check('400 40px "Instrument Serif"'))).toBe(true);
  await noSideScroll(page); noErrors(errs);
});

test("design: Today gets its own bits and stamp, page headers get bits, and decorating twice adds nothing", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  await page.goto("/#/today"); await page.locator("#launch .bits").waitFor();
  await expect(page.locator("#launch > .stamp")).toHaveCount(1);
  await page.evaluate(() => Graphics.decorate(document.querySelector("#main")));
  await expect(page.locator("#launch > .bits")).toHaveCount(1);
  await expect(page.locator("#launch > .stamp")).toHaveCount(1);
  await page.goto("/#/bootcamp"); await page.locator(".phead > .bits").waitFor();
  await noSideScroll(page); noErrors(errs);
});

test("design: cards rise in as they scroll into view", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  await page.goto("/#/bootcamp"); await page.locator(".course.rise, .ccard.rise").first().waitFor({ state: "attached" });
  const last = page.locator(".rise").last(); await last.scrollIntoViewIfNeeded();
  await expect(last).toHaveClass(/\bin\b/);
  noErrors(errs);
});

test("bootcamp: every step has a Simply put, examples and answers have walkthroughs, and words can be tapped", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  await page.goto("/#/course/py-strings"); await page.locator(".bcsimple .simple").waitFor();
  await expect(page.locator(".bcsimple")).toContainText("row of letters");
  expect(await page.evaluate(() => BC.courses.flatMap(c => c.steps).filter(s => !s.simple).map(s => s.id))).toEqual([]);
  await expect(page.locator("#wtsol .wtstart")).toHaveCount(0);   // no answer walkthrough before you've passed or asked
  // pass step 1, then the answer walkthrough appears on it
  await page.evaluate(() => { P.steps = P.steps || {}; P.steps[BC.courses.find(c => c.id === "py-strings").steps[0].id] = "2026-01-01"; save("p"); });
  await page.reload(); await page.locator('[data-goto="0"]').click();
  await page.locator("#wtsol .wtstart").click();
  await expect(page.locator("#wtsol .wtcode")).toContainText("word", { timeout: 10000 });
  await page.goto("/#/course/web-page"); await page.locator("[data-wt-ex] .wtstart").waitFor();
  await page.goto("/#/course/sql-zero"); const w = page.locator(".ws .desc .gw").first(); await w.click();
  await expect(page.locator(".wpop")).toBeVisible();
  noErrors(errs);
});

test("design: light is the default even when the device prefers dark; the theme button switches and remembers dark", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/#/home"); await page.locator(".hero").waitFor();
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("light");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(247, 247, 244)");
  await page.click("#themeBtn");
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark");
  await page.reload(); await page.locator(".hero").waitFor();
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark");
  noErrors(errs);
});
