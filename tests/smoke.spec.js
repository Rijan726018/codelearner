// Every page renders without a script error, on a desktop and on a phone, and nothing scrolls sideways on a phone.
const { test } = require("@playwright/test");
const { prepare, watch, noErrors, noSideScroll, expect } = require("./helpers");

const ROUTES = ["home", "today", "map", "paths", "path/frontend", "problems", "problem/two-sum", "problem/lru-cache", "concepts", "bootcamp", "course/web-page",
  "build", "project/focus-timer", "make/focus-timer", "editor", "auction", "review", "practice", "rewards", "rewards/board", "rewards/analytics", "rewards/shop",
  "clock", "profile", "method"];

for(const [name, size] of [["desktop", { width: 1440, height: 1000 }], ["phone", { width: 390, height: 844 }]]){
  test(`every page renders cleanly (${name})`, async ({ page, context }) => {
    await prepare(context, { seed: { steps: { x: 1 } } }); const errs = watch(page);
    await page.setViewportSize(size);
    const wide = [];
    for(const r of ROUTES){
      await page.goto("/#/" + r); await page.waitForTimeout(700);
      await expect(page.locator("#main"), r).not.toBeEmpty();
      if(name === "phone" && !(await noSideScroll(page))) wide.push(r);
    }
    expect(wide, "pages that scroll sideways").toEqual([]);
    noErrors(errs);
  });
}

test("navigating while the site is still loading lands on the right page", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  await context.route(/data\/problems\.json$/, async r => { await new Promise(f => setTimeout(f, 1500)); await r.continue(); });   // slow content
  await page.goto("/#/today"); await page.evaluate(() => { location.hash = "#/problem/two-sum"; });
  await expect(page.locator("#main h1")).toContainText("Two Sum");
  expect(await page.evaluate(() => route.v)).toBe("problem");
  noErrors(errs);
});

test("landing page: the stage ladder is one horizontal row", async ({ page, context }) => {
  await prepare(context); const errs = watch(page);
  await page.goto("/#/home"); await page.locator(".ladder button").first().waitFor();
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".ladder")).display)).toBe("flex");
  noErrors(errs);
});
