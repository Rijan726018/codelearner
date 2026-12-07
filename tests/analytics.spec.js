// Anonymous usage stats and the owner's Insights page, against the fake Firebase in helpers.js.
const { test } = require("@playwright/test");
const { prepare, watch, noErrors, setCode, expect } = require("./helpers");
const OWNER = { uid: "owner-1", name: "Owner", email: "o@example.com", photo: "" };
const today = page => page.evaluate(() => dayKey(today()));
const mine = async (page, DB) => { const d = await today(page), vid = await page.evaluate(() => Stats.vid); return DB.stats[d]?.[vid]; };

test("a visit is counted under a random id, with the moments that happened and nothing personal", async ({ page, context }) => {
  const DB = await prepare(context, { board: {}, lang: "js" }); const errs = watch(page);
  await page.goto("/#/problem/fizz-buzz"); await page.locator("#wskip").click();
  await setCode(page, "#ped", await page.evaluate(() => PB.byId["fizz-buzz"].solution.js)); await page.click("#psub"); await page.locator("#pres .verdict").waitFor();
  await expect.poll(async () => JSON.stringify((await mine(page, DB))?.ev || {}), { timeout: 15000 }).toMatch(/solve/);
  const doc = await mine(page, DB);
  expect(Object.keys(doc).sort()).toEqual(["dev", "ev", "f", "pv"]);   // (upd is added by the server)
  expect(doc.ev).toMatchObject({ visit: 1, code: 1, solve: 1 });
  expect(doc.f).toBe(await today(page)); expect(doc.pv).toBeGreaterThanOrEqual(1); expect(doc.dev).toBe("d");
  expect(await page.evaluate(() => Stats.vid)).toMatch(/^[a-z0-9]{16}$/);
  noErrors(errs);
});

test("progress loaded from an account isn't counted as something done today", async ({ page, context }) => {
  const DB = await prepare(context, { account: OWNER });
  DB.docs["owner-1/v2progress"] = { solved: { "two-sum": { d: 100 } }, steps: { a: 100, b: 100 }, lessons: {} };
  const errs = watch(page);
  await page.goto("/#/today"); await page.locator("#launch").waitFor(); await page.waitForTimeout(3500);
  const doc = await mine(page, DB);
  expect(doc.ev.visit).toBe(1); expect(doc.ev.signin).toBe(1); expect(doc.ev.solve).toBeUndefined(); expect(doc.ev.pass).toBeUndefined();
  noErrors(errs);
});

test("turned off on the profile (or by Do Not Track), nothing is sent", async ({ page, context }) => {
  const DB = await prepare(context, { board: {} }); const errs = watch(page);
  await page.goto("/#/profile"); await page.locator("#statsopt").waitFor(); await page.waitForTimeout(3000);
  await page.click("#statstog"); await expect(page.locator("#statsopt")).toContainText("Off for this browser");
  DB.stats = {};
  await page.goto("/#/today"); await page.locator("#launch").waitFor(); await page.waitForTimeout(3500);
  expect(DB.stats).toEqual({});
  await page.addInitScript(() => Object.defineProperty(navigator, "doNotTrack", { get: () => "1" }));
  await page.evaluate(() => Stats.setOff(false)); await page.reload(); await page.waitForTimeout(3500);
  expect(DB.stats).toEqual({});
  noErrors(errs);
});

test("Insights: owners see visitors, the new-visitor funnel, return rates and features; others get setup steps", async ({ page, context }) => {
  const DB = await prepare(context, { account: OWNER }); const errs = watch(page);
  await page.goto("/#/today"); await page.locator("#launch").waitFor();
  // not an owner yet: instructions with this account's id
  await page.goto("/#/insights"); await expect(page.locator("#main")).toContainText("owner-1");
  await expect(page.locator("#main")).toContainText("config");
  // three visitors over a week: one came back the next day and solved something
  const days = await page.evaluate(() => { const t = today(); return [dayKey(t - 6), dayKey(t - 5), dayKey(t - 1)]; });
  DB.stats = { [days[0]]: { aaaaaaaaaaaaaaaa: { f: days[0], ev: { visit: 1, code: 1 }, pv: 5, dev: "d" }, bbbbbbbbbbbbbbbb: { f: days[0], ev: { visit: 1 }, pv: 1, dev: "m" } },
    [days[1]]: { aaaaaaaaaaaaaaaa: { f: days[0], ev: { visit: 1, solve: 1 }, pv: 3, dev: "d" } },
    [days[2]]: { cccccccccccccccc: { f: days[2], ev: { visit: 1, code: 1, pass: 1 }, pv: 2, dev: "m" } } };
  DB.admins.push("owner-1");
  await page.reload(); await page.locator(".ibars").waitFor();
  const k = page.locator(".kpis").first();
  await expect(k).toContainText("3visitors"); await expect(k).toContainText("50%came back the next day");
  const f = page.locator(".ifunnel").first();
  await expect(f.locator(".ifrow").nth(0)).toContainText("3"); await expect(f.locator(".ifrow").nth(1)).toContainText("2");
  await expect(f.locator(".ifrow").nth(3)).toContainText("1");
  await expect(page.locator(".ifunnel").nth(1)).toContainText("Solved a problem");
  noErrors(errs);
});
