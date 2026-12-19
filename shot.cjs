const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  let browser;
  try {
    browser = await chromium.launch();
  } catch {
    try {
      browser = await chromium.launch({ channel: "msedge" });
    } catch {
      browser = await chromium.launch({ channel: "chrome" });
    }
  }
  try {
    const c = await browser.newContext({ colorScheme: "light" }),
      p = await c.newPage(),
      ops = await c.newPage(),
      url = "http://localhost:5173/";
    await Promise.all([p.goto(url), ops.goto(url + "#ops")]);
    for (const theme of ["light", "dark"]) {
      if (theme === "dark") {
        await p.locator(".theme").click();
        await ops.waitForSelector('html[data-theme="dark"]');
        await p.reload();
      }
      for (const w of [1360, 1051, 800, 390, 360, 320]) {
        for (const page of [p, ops]) {
          await page.setViewportSize({ width: w, height: 850 });
          await page.locator(".theme").waitFor();
          await page.evaluate(() => document.fonts.ready);
          assert.equal(
            await page.locator("html").getAttribute("data-theme"),
            theme,
          );
          if (
            await page.evaluate(
              () => document.documentElement.scrollWidth > innerWidth,
            )
          )
            console.log("overflow", theme, w, page.url());
          if ([1360, 390].includes(w))
            await page.screenshot({
              path:
                "previews/" +
                (page === ops ? "ops-" : "") +
                w +
                (theme === "dark" ? "-dark" : "") +
                ".png",
            });
        }
      }
    }
    console.log("Both themes and cross-tab sync passed");
  } finally {
    await browser.close();
  }
})();
