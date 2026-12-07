// Problems: Explain it simply, the warm-up, the hint ladder and clean-solve bonus, reviews and mastery, debug challenges.
const { test } = require("@playwright/test");
const { prepare, watch, noErrors, setCode, expect } = require("./helpers");

const submit = async page => { await page.click("#psub"); await page.locator("#pres .verdict").waitFor(); return page.textContent("#pres"); };
const skipWarm = async page => { const s = page.locator("#wskip"); await s.waitFor(); await s.click(); };
const solution = (page, id) => page.evaluate(i => PB.byId[i].solution.js, id);

test.describe("problems", () => {
  test.beforeEach(async ({ context }) => { await prepare(context, { lang: "js" }); });

  test("Explain it simply: plain words, the big idea, examples that switch language", async ({ page }) => {
    const errs = watch(page);
    await page.goto("/#/problem/two-sum"); await skipWarm(page); await page.click("#pexplain");
    const d = page.locator(".drawer.explain"); await d.locator(".ccard").first().waitFor();
    await expect(d).toContainText("You get"); await expect(d).toContainText("Hash tables");
    const py = await d.locator(".ccard[open] pre.code").first().textContent();
    await page.click('[data-xl="python"]'); const py2 = await d.locator(".ccard[open] pre.code").first().textContent();
    await page.click('[data-xl="js"]'); const js = await d.locator(".ccard[open] pre.code").first().textContent();
    expect(py2).not.toBe(js); expect(py === js || py === py2).toBeTruthy();
    await page.keyboard.press("Escape"); await expect(d).toHaveCount(0);
    // every problem has plain words and at least one card
    const bad = await page.evaluate(async () => { const c = await loadConcepts(); return PB.list.filter(p => !(c.byProblem[p.id] || []).length || plainWords(p).length < 50).map(p => p.id); });
    expect(bad).toEqual([]);
    noErrors(errs);
  });

  test("warm-up: the editor waits for a prediction; a wrong one shows the real output", async ({ page }) => {
    const errs = watch(page);
    await page.goto("/#/problem/fizz-buzz"); await page.locator(".warm").waitFor();
    await expect(page.locator("#ped")).toHaveClass(/held/);
    await page.fill("#wans", "no idea"); await page.click("#wchk");
    await expect(page.locator(".wfb")).toContainText("Not quite");
    await page.click("#wgo"); await expect(page.locator("#ped")).not.toHaveClass(/held/);
    expect(await page.evaluate(() => P.predict["fizz-buzz"].ok === false && !!P.learned[P.predict["fizz-buzz"].c])).toBe(true);
    await page.reload(); await page.locator("#ped .CodeMirror").waitFor(); await expect(page.locator(".warm")).toHaveCount(0);
    noErrors(errs);
  });

  test("hint ladder: one rung at a time; a clean first solve earns the bonus, a hinted one doesn't", async ({ page }) => {
    const errs = watch(page);
    await page.goto("/#/problem/fizz-buzz"); await skipWarm(page);
    const x0 = await page.evaluate(() => Game.stats().xp);
    await setCode(page, "#ped", await solution(page, "fizz-buzz"));
    expect(await submit(page)).toMatch(/clean-solve bonus of \+15 XP/);
    expect(await page.evaluate(x => Game.stats().xp - x, x0)).toBe(45);
    await page.goto("/#/problem/two-sum"); await skipWarm(page); await page.click('[data-tab="hints"]');
    await expect(page.locator(".hladder .rung")).toHaveCount(3); await expect(page.locator(".rung.next")).toHaveCount(1);
    await page.click('[data-rung="1"]'); await page.click('[data-rung="2"]'); await page.click('[data-rung="3"]');
    await expect(page.locator(".rung.open").last().locator("pre")).toContainText("the rest is yours");
    await setCode(page, "#ped", await solution(page, "two-sum"));
    expect(await submit(page)).not.toMatch(/clean-solve/);
    noErrors(errs);
  });

  test("review: due tomorrow, then re-solved from a blank editor with new examples; help sends it back", async ({ page }) => {
    const errs = watch(page);
    await page.goto("/#/problem/two-sum"); await skipWarm(page);
    const sol = await solution(page, "two-sum"); await setCode(page, "#ped", sol); await submit(page);
    expect(await page.evaluate(() => P.mastery["two-sum"].due === today() + 1 && !Mastery.isDue("two-sum"))).toBe(true);
    await page.evaluate(() => { P.mastery["two-sum"].due = today(); save("p"); });
    await page.goto("/#/problems"); await expect(page.locator(".rq")).toContainText("Two Sum");
    await page.click('[data-review="two-sum"]'); await page.locator(".rvban").waitFor();
    expect(await page.evaluate(() => document.querySelector("#ped .CodeMirror").CodeMirror.getValue() === PB.byId["two-sum"].starter.js)).toBe(true);
    await expect(page.locator("#ptab")).not.toContainText("[2,7,11,15]");
    await page.click('[data-tab="hints"]'); await expect(page.locator("#ptab")).toContainText("hidden during a review"); await page.click('[data-tab="desc"]');
    await setCode(page, "#ped", sol); const t = await submit(page);
    expect(t).toMatch(/Mastered\./); expect(t).toMatch(/comes back in 3 days/);
    // a second review with help counts as practice
    await page.evaluate(() => { P.mastery["two-sum"].due = today(); save("p"); });
    await page.goto("/#/problems"); await page.click('[data-review="two-sum"]'); await page.click('[data-tab="hints"]'); await page.click("#usehelp");
    await setCode(page, "#ped", sol); expect(await submit(page)).toMatch(/with help/);
    expect(await page.evaluate(() => P.mastery["two-sum"].due === today() + 1)).toBe(true);
    // concepts: one mastered problem leaves hash tables Practiced; a second one masters it
    await page.goto("/#/concepts"); await expect(page.locator('[data-concept="hashing"]')).toContainText("Practiced");
    await page.evaluate(async () => { const d = await loadConcepts(); const pid = Object.entries(d.byProblem).find(([id, ids]) => id !== "two-sum" && ids.includes("hashing"))[0];
      P.solved[pid] = { d: today() - 5 }; P.mastery[pid] = { stage: 1, due: today() + 3, last: today(), passes: [today()], mastered: today() }; save("p"); });
    await page.reload(); await expect(page.locator('[data-concept="hashing"]')).toContainText("Mastered");
    noErrors(errs);
  });

  test("debug challenge: unlocked by solving, buggy code fails, clues, a fix scores", async ({ page }) => {
    const errs = watch(page);
    await page.goto("/#/problem/two-sum"); await skipWarm(page);
    const sol = await solution(page, "two-sum"); await setCode(page, "#ped", sol); await submit(page);
    await page.goto("/#/problem/two-sum"); await page.click('[data-debug="two-sum"]'); await page.locator(".dbgban").waitFor();
    const want = await page.evaluate(async () => (await loadDebug()).problems["two-sum"].js);
    expect(await page.evaluate(() => document.querySelector("#ped .CodeMirror").CodeMirror.getValue())).toBe(want.code);
    expect(await submit(page)).toMatch(/Wrong Answer|Failing test/);
    await page.click("#dbgk"); await expect(page.locator("#dbgclues")).toContainText("Look at " + want.kind);
    await page.click("#dbgk"); await expect(page.locator("#dbgclues")).toContainText("Line " + want.line);
    await setCode(page, "#ped", sol); expect(await submit(page)).toMatch(/Bug fixed.*\+20 XP/s);
    await page.goto("/#/problems"); await expect(page.locator("#dbgpanel")).toContainText("1 fixed");
    noErrors(errs);
  });
});
