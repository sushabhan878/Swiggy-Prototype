import assert from "node:assert/strict";
import { chromium } from "playwright";
import { checkout } from "./server/mcp-bridge.mjs";
for (const service of ["food", "im"])
  assert.equal(
    (await checkout(service, {}, () => assert.fail("real mutation"), true))
      .dryRun,
    true,
  );
console.log("Both dry-run guards passed");
const b = await chromium.launch();
try {
  const c = await b.newContext(),
    p = await c.newPage(),
    o = await c.newPage();
  p.setDefaultTimeout(4000);
  const url = "http://localhost:5173/";
  const click = (t) => p.getByText(t, { exact: true }).first().click();
  const see = (t) => p.getByText(t, { exact: false }).first().waitFor();
  let failed = false,
    orders = 0;
  await p.route("**/api/mcp/**", async (r) => {
    const path = new URL(r.request().url()).pathname.slice(9);
    const data = {
      status: { connected: true, dryRun: true },
      addresses: { addresses: [{ id: "a", label: "Home address" }] },
      "food/search": {
        restaurants: [{ restaurantId: "r", name: "Test Kitchen" }],
      },
      "food/menu": { items: [{ itemId: "i", name: "Test dish", price: 89 }] },
      "food/cart": {
        cartSummary: { total: 89 },
        previewId: "1",
        coupons: ["SAVE"],
      },
      "food/coupon": { cartSummary: { total: 70 }, previewId: "2" },
      "food/checkout": { dryRun: true, simulatedOrderId: "SIM-TEST" },
      "im/search": {
        products: [{ name: "Test noodles", variants: [{ spinId: "s" }] }],
      },
    };
    if (path === "food/checkout") {
      orders++;
      assert.deepEqual(r.request().postDataJSON().confirmLive, true);
    }
    await r.fulfill(failed ? { status: 503 } : { json: data[path] });
  });
  await p.goto(url);
  await p.getByText("Test Kitchen").click();
  await see("Test dish");
  await click("Add to cart");
  await p.getByPlaceholder("Coupon code").fill("SAVE");
  await click("Apply coupon");
  await see("70");
  await click("Review checkout");
  await see("No real order");
  assert.equal(orders, 0);
  await click("Confirm DRY RUN");
  await see("SIM-TEST");
  assert.equal(orders, 1);
  await click("Close");
  console.log("Live catalog, coupon and dry-run confirmation passed");
  await o.goto(url + "#ops");
  for (const t of ["Midnight Rasoi", "ADD", "View cart"])
    await p.getByText(t).first().click();
  await p.locator(".choice").filter({ hasText: "Night Run" }).click();
  await p.getByText("Review checkout").first().click();
  await p.locator(".dialog .primary").click();
  await o.getByText("Advance to cutoff").first().click();
  await click("Grab snacks via Swiggy Instamart");
  await see("Test noodles");
  console.log("Missed cutoff Instamart search passed");
  failed = true;
  await p.reload();
  await see("Pizza Street");
  await see("Simulated fallback");
  console.log("503 fallback passed");
} finally {
  await b.close();
}
