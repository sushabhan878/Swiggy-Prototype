const assert = require("node:assert/strict");
const { chromium } = require("playwright");
(async () => {
  let b = await chromium.launch(),
    c = await b.newContext({ viewport: { width: 390, height: 845 } }),
    p = await c.newPage(),
    o = await c.newPage(),
    url = "http://localhost:5173/";
  let click = (page, t) =>
      page.getByText(t, { exact: false }).first().click({ timeout: 2500 }),
    a = (t) => click(p, t),
    d = (t) => click(o, t);
  let code = "";
  o.on("dialog", (v) => v.accept(code));
  try {
    await p.goto(url);
    await o.goto(url + "#ops");
    for (let mode of ["Night Run", "Night Run", "Merchant Direct", "Pickup"]) {
      await a("Midnight Rasoi");
      await a("ADD");
      await a("View cart");
      await p
        .locator(".choice")
        .filter({ hasText: mode })
        .click({ timeout: 2000 });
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
          await a("Home");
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
      await a("Home");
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
    await d("RK Hall");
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
    await d("+ 3 demo orders");
    await d("Kitchen ready");
    await d("Rider accepted");
    assert.equal(await o.getByText("Confirm run", { exact: false }).count(), 0);
    await d("Route &");
    await d("Confirm run");
    await p.getByText("Confirmed", { exact: true }).waitFor();
    await a("Cancel & refund");
    await o.getByText(/After cancellations.*20.40/).waitFor();
    assert.equal(await o.getByText("Mark Preparing").count(), 0);
    await a("Home");
    await p.getByText("View orders", { exact: false }).waitFor();
    console.log("Readiness, cutoff and cancellation economics passed");
  } finally {
    await b.close();
  }
})();
