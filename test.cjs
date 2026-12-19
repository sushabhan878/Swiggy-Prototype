const assert = require("node:assert/strict");
const { chromium } = require("playwright");
(async () => {
  let b;
  try {
    b = await chromium.launch();
  } catch {
    try {
      b = await chromium.launch({ channel: "msedge" });
    } catch {
      b = await chromium.launch({ channel: "chrome" });
    }
  }
  let c = await b.newContext({ viewport: { width: 390, height: 845 } }),
    p = await c.newPage(),
    o = await c.newPage(),
    url = "http://localhost:5173/";
  let click = (page, t) =>
      page.getByText(t, { exact: false }).first().click({ timeout: 5000 }),
    a = (t) => click(p, t),
    d = (t) => click(o, t);
  let code = "";
  o.on("dialog", (v) => v.accept(code));
  try {
    await p.goto(url);
    await o.goto(url + "#ops");
    await p.evaluate(() => document.fonts.ready);
    await o.evaluate(() => document.fonts.ready);
    p.setDefaultTimeout(5000);
    o.setDefaultTimeout(5000);
    for (let mode of ["Night Run", "Night Run", "Merchant Direct", "Pickup"]) {
      await a("Midnight Rasoi");
      await a("ADD");
      await a("View cart");
      await p
        .locator(".choice")
        .filter({ hasText: mode })
        .click({ timeout: 5000 });
      await a("Review checkout");
      await p.locator(".dialog .primary").click();
      if (mode === "Night Run") {
        await d("+ ₹185 basket");
        await d("+ ₹185 basket");
        await o.getByText(/20.40/).first().waitFor({ timeout: 2000 });
        if (!code) {
          await d("Advance to cutoff");
          await a("₹15 back");
          console.log("fallback passed");
          code = "reset";
          await d("Reset demo");
          await p.locator("article").first().waitFor();
          continue;
        }
        await d("+ ₹185 basket");
        await d("Kitchen ready");
        await d("Rider accepted");
        await d("Route &");
        await d("Confirm run");
      } else await d("Accept order");
      await d("Mark Preparing");
      if (mode !== "Pickup") {
        await d("Mark Out");
        await d("Mark Arrived");
      } else await d("Mark Ready");
      code = (await p.getByText(/Collection code/).innerText()).slice(-4);
      await d("Verify handoff");
      await p
        .getByText("Completed", { exact: true })
        .waitFor({ timeout: 2000 });
      console.log(mode, "passed");
      await d("Reset demo");
      await p.locator("article").first().waitFor();
    }
    await a("Midnight Rasoi");
    await a("ADD");
    await a("View cart");
    await a("Preorder for");
    await a("Review checkout");
    await p.locator(".dialog .primary").click();
    await p.getByText("Preordered", { exact: true }).waitFor({ timeout: 2000 });
    await a("Cancel & refund");
    await p.getByText("Refunded", { exact: true }).waitFor({ timeout: 2000 });
    console.log("Preorder & refund passed");
    p.setDefaultTimeout(3000);
    o.setDefaultTimeout(3000);
    const reset = async () => {
      await d("Reset demo");
      await p.locator("article").first().waitFor();
    };
    const cart = async (mode) => {
      await a("Midnight Rasoi");
      await a("ADD");
      await a("View cart");
      await p.locator(".choice").filter({ hasText: mode }).click();
    };
    const pay = async () => {
      await a("Review checkout");
      await p.locator(".dialog .primary").click();
    };
    const staff = o.getByText("Delivery staff", { exact: false }).first();
    await reset();
    await a("Veg only");
    await a("Under ₹150");
    await a("Midnight Rasoi");
    assert.equal(await p.locator(".line").count(), 2);
    assert.equal(await p.getByText("Non-veg", { exact: false }).count(), 0);
    await a("Show full menu");
    assert.equal(await p.locator(".line").count(), 4);
    await p.getByPlaceholder("Search this menu").fill("xyz");
    await a("Clear search");
    assert.equal(await p.locator(".line").count(), 4);
    await a("Home");
    console.log("Menu filters and empty search passed");
    await cart("Night Run");
    await p.locator(".location").click();
    await a("Nehru Hall");
    assert(await p.locator("main .primary").isDisabled());
    await p.locator(".choice").first().click();
    await a("Review checkout");
    await o.locator(".location").click();
    await o.locator(".dialog").getByText("RK Hall").click();
    await p.locator(".dialog").waitFor({ state: "hidden" });
    await reset();
    await p.locator("nav").getByText("Cart", { exact: true }).click();
    await p.getByText("Your cart is empty", { exact: false }).waitFor();
    await a("Home");
    console.log("Hall change and cross-tab cart reset passed");
    await cart("Merchant Direct");
    await a("Review checkout");
    await staff.click();
    await p.getByRole("alert").first().waitFor();
    assert(await p.locator(".dialog .primary").isDisabled());
    await p.keyboard.press("Escape");
    await staff.click();
    await pay();
    await d("Accept order");
    await staff.click();
    assert(await o.getByText("Mark Preparing").isDisabled());
    await staff.click();
    await d("Mark Preparing");
    await staff.click();
    assert(await o.getByText("Mark Out", { exact: false }).isDisabled());
    await reset();
    console.log("Delivery pause and checkout safeguards passed");
    await cart("Night Run");
    await pay();
    await p.getByText(/3 more orders needed to unlock/).waitFor();
    await d("+ 3 demo orders");
    await p.getByText("Break-even reached!").waitFor();
    await d("Kitchen ready");
    await d("Rider accepted");
    assert.equal(await o.getByText("Confirm run", { exact: false }).count(), 0);
    await d("Route &");
    await d("Confirm run");
    await p.getByText("Confirmed", { exact: true }).waitFor();
    assert.equal(await p.getByText("Cancel & refund").count(), 0);
    await p.getByText("Locked after 11:35 PM cutoff", { exact: false }).waitFor();
    await d("Issue full refund");
    await o.getByText(/After cancellations.*20.40/).waitFor();
    assert.equal(await o.getByText("Mark Preparing").count(), 0);
    await a("Home");
    await p.getByText("View orders", { exact: false }).waitFor();
    console.log("Readiness, cutoff and cancellation economics passed");
    await d("Open Wave 2 (1:15 AM)");
    await o.getByText("Operations · Wave 2").waitFor();
    await o.getByLabel("Nehru Hall").click();
    await p.locator(".location").click();
    await p.locator(".dialog").getByText("Nehru Hall").click();
    await cart("Night Run");
    assert(!(await p.locator(".choice").filter({ hasText: "Night Run" }).isDisabled()));
    await reset();
    await cart("Pickup");
    await pay();
    await d("Accept order");
    await d("Mark Preparing");
    await d("Mark Ready");
    code = (await p.getByText(/Collection code/).innerText()).slice(-4);
    await d("Verify handoff");
    await o.getByText("Midnight Rasoi").first().waitFor();
    await o.getByText(/Gross ₹185/).waitFor();
    await reset();
    await cart("Merchant Direct");
    assert(await p.locator(".choice").filter({ hasText: "Merchant Direct" }).innerText().then((t) => t.includes("₹25")));
    await p.getByPlaceholder("e.g. Near cycle stand").fill("Gate 2 · 98765");
    await pay();
    await o.getByText("Gate note · Gate 2 · 98765").waitFor();
    await d("Accept order");
    await d("Mark Preparing");
    await d("Mark Out");
    await d("Mark Arrived");
    await d("Mark No-Show");
    await p.getByText("No-show", { exact: true }).waitFor();
    await reset();
    console.log("Wave 2, Nehru toggle, ₹25 direct, and No-Show passed");
  } finally {
    await b.close();
  }
})();
