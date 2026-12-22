import express from "express";
import { randomBytes, createHash } from "node:crypto";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
const DRY_RUN = process.env.LIVE_CHECKOUT !== "true";
const port = Number(process.env.MCP_PORT || 3001),
  ui = "http://localhost:5173",
  base = "https://mcp.swiggy.com",
  callback = "http://localhost:" + port + "/api/mcp/auth/callback";
const sessions = new Map(),
  nonce = () => randomBytes(32).toString("base64url");
async function request(path, body, json = false) {
  const r = await fetch(base + path, {
    signal: AbortSignal.timeout(12000),
    redirect: "error",
    ...(body && {
      method: "POST",
      body: json ? JSON.stringify(body) : new URLSearchParams(body),
      headers: {
        "content-type": json
          ? "application/json"
          : "application/x-www-form-urlencoded",
      },
    }),
  });
  if (!r.ok) throw Error("OAuth " + r.status);
  return r.json();
}
function clear(id) {
  const s = sessions.get(id);
  sessions.delete(id);
  for (const c of Object.values(s?.clients || {}))
    c.then(({ client }) => client.close()).catch(() => {});
}
setInterval(() => {
  for (const [id, s] of sessions) if (Date.now() > s.until) clear(id);
}, 60000).unref();
async function connect(s, service) {
  const client = new Client({ name: "afterhours", version: "1.0" });
  const transport = new StreamableHTTPClientTransport(
    new URL(base + "/" + service),
    {
      requestInit: {
        headers: { Authorization: "Bearer " + s.token },
        redirect: "error",
      },
      fetch: async (...args) => {
        const response = await fetch(...args);
        if (response.status === 401) clear(s.id);
        return response;
      },
    },
  );
  try {
    await client.connect(transport);
    const schemas = {};
    let cursor;
    do {
      const page = await client.listTools({ cursor });
      for (const t of page.tools) schemas[t.name] = t.inputSchema;
      cursor = page.nextCursor;
    } while (cursor);
    console.info(service, JSON.stringify(schemas));
    return { client, schemas };
  } catch (e) {
    await client.close().catch(() => {});
    throw e;
  }
}
const key = (k) => k.replaceAll("_", "").toLowerCase();
function project(schema, input) {
  const out = {};
  for (const [name, p] of Object.entries(schema.properties || {})) {
    const field = Object.keys(input).find((k) => key(k) === key(name));
    const value = input[field];
    if (value == null) continue;
    out[name] = Array.isArray(value)
      ? value.map((item) =>
          p.items?.properties ? project(p.items, item) : item,
        )
      : ["integer", "number"].includes(p.type)
        ? Number(value)
        : value;
  }
  if (schema.required?.some((k) => out[k] == null))
    throw Error("Unsupported required tool fields");
  return out;
}
async function invoke(s, service, name, input) {
  if (DRY_RUN && ["confirm_order", "place_food_order"].includes(name))
    throw Error("Disabled");
  const pool = s.clients;
  const { client, schemas } = await (pool[service] ??= connect(
    s,
    service,
  ).catch((e) => {
    delete pool[service];
    throw e;
  }));
  if (!schemas[name]) throw Error("Unavailable tool");
  const result = await client.callTool({
    name,
    arguments: project(schemas[name], input),
  });
  if (result.isError) throw Error("Tool failed");
  let data = result.structuredContent;
  if (!data)
    data = JSON.parse(result.content.find((c) => c.type === "text").text);
  if (data.error || data.success === false) throw Error("Rejected");
  return data.data ?? data;
}
export async function checkout(service, preview, call, dry = DRY_RUN) {
  if (dry)
    return {
      dryRun: true,
      simulatedOrderId: "SIM-" + nonce().slice(0, 8),
      cartSummary: preview.cartSummary,
    };
  const order = await call(
    service === "food" ? "place_food_order" : "confirm_order",
    {
      addressId: preview.addressId,
      paymentMethod: "COD",
      paymentMode: "COD",
      cartId: preview.cartSummary.cartId,
    },
  );
  if (service === "im" && order.orderId)
    order.paymentStatus = await call("check_payment_status", {
      orderId: order.orderId,
      paymentId: order.paymentId,
    }).catch(() => "Unknown");
  return order;
}
const app = express();
app.use("/api/mcp", express.json(), async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (
    !["localhost:5173", "localhost:" + port].includes(req.headers.host) ||
    (req.method !== "GET" &&
      (req.headers.origin !== ui || !req.is("application/json")))
  )
    return res.sendStatus(403);
  const id = req.headers.cookie?.match(/(?:^|; *)ahsid=([\w-]+)/)?.[1],
    s = sessions.get(id);
  const route = req.method + " " + req.path;
  if (route === "GET /status")
    return res.json({
      connected: !!s?.token,
      dryRun: DRY_RUN,
      mode: s?.token ? "live" : "simulated",
    });
  if (route === "POST /auth/logout") {
    clear(id);
    return res.clearCookie("ahsid").json({ connected: false });
  }
  if (route === "GET /auth/start") {
    const meta = await request("/.well-known/oauth-authorization-server");
    if (
      meta.registration_endpoint !== base + "/auth/register" ||
      !meta.code_challenge_methods_supported.includes("S256")
    )
      throw Error("Discovery");
    const { client_id } = await request(
      "/auth/register",
      {
        client_name: "AfterHours",
        redirect_uris: [callback],
        grant_types: ["authorization_code", "refresh_token"],
        response_types: ["code"],
        token_endpoint_auth_method: "none",
        scope: "mcp:tools",
      },
      true,
    );
    const state = nonce(),
      verifier = nonce(),
      sid = nonce();
    clear(id);
    sessions.set(sid, {
      id: sid,
      state,
      verifier,
      client_id,
      clients: {},
      until: Date.now() + 600000,
    });
    res.cookie("ahsid", sid, { httpOnly: true, sameSite: "lax" });
    return res.redirect(
      base +
        "/auth/authorize?" +
        new URLSearchParams({
          state,
          client_id,
          response_type: "code",
          scope: "mcp:tools",
          redirect_uri: callback,
          code_challenge_method: "S256",
          code_challenge: createHash("sha256")
            .update(verifier)
            .digest("base64url"),
        }),
    );
  }
  if (route === "GET /auth/callback") {
    if (!s?.state || s.state !== req.query.state || !req.query.code)
      return res.sendStatus(400);
    delete s.state;
    const tokens = await request("/auth/token", {
      grant_type: "authorization_code",
      client_id: s.client_id,
      redirect_uri: callback,
      code: req.query.code,
      code_verifier: s.verifier,
    });
    delete s.verifier;
    Object.assign(s, {
      token: tokens.access_token,
      refresh: tokens.refresh_token,
      until: Date.now() + 1000 * (tokens.expires_in || 3600),
    });
    return res.redirect(ui + "/");
  }
  if (!s?.token) return res.sendStatus(401);
  const service = req.path.startsWith("/im/") ? "im" : "food";
  const {
    addressId,
    restaurantId,
    q,
    items,
    code,
    confirmLive,
    previewId,
    live,
  } = req.method === "GET" ? req.query : req.body;
  const call = (name, args = {}) => invoke(s, service, name, args);
  if (route === "GET /addresses") {
    const data = await call("get_addresses");
    const addresses = (data.addresses ?? data).map((a) => ({
      id: String(a.addressId ?? a.id),
      label:
        [a.label, a.formattedAddress || a.address || a.displayText]
          .filter((v) => typeof v === "string")
          .join(" · ") || String(a.addressId),
      selected: a.isDefault,
    }));
    return res.json({
      addresses,
      defaultAddressId: String(
        data.defaultAddressId ??
          addresses.find((a) => a.selected)?.id ??
          addresses[0]?.id ??
          "",
      ),
    });
  }
  if (req.method === "GET") {
    if (req.path === "/food/menu")
      return res.json(
        await call("get_restaurant_menu", { restaurantId, addressId }),
      );
    if (/^\/(food|im)\/search$/.test(req.path))
      return res.json(
        await call(
          service === "food" ? "search_restaurants" : "search_products",
          { addressId, query: q },
        ),
      );
    if (/^\/food\/track\/[^/]+$/.test(req.path))
      return res.json(
        await call("track_food_order", { orderId: req.path.split("/").pop() }),
      );
    return res.sendStatus(404);
  }
  if (req.method !== "POST" || s.busy) return res.sendStatus(409);
  s.busy = true;
  try {
    const prev = s[service];
    const save = (data) =>
      res.json((s[service] = { ...data, addressId, previewId: nonce() }));
    if (req.path === "/" + service + "/cart") {
      if (
        !addressId ||
        !items?.length ||
        !items.every(
          (i) => i.id && Number.isSafeInteger(i.quantity) && i.quantity > 0,
        )
      )
        return res.sendStatus(400);
      delete s[service];
      const food = service === "food";
      const lines = items.map(({ id, quantity }) =>
        food ? { itemId: id, quantity } : { spinId: id, quantity },
      );
      const args = { addressId, restaurantId, items: lines, cartItems: lines };
      const update = food ? "update_food_cart" : "update_cart";
      const { schemas } = await (s.clients[service] ??= connect(
        s,
        service,
      ).catch((e) => {
        delete s.clients[service];
        throw e;
      }));
      const mapped = project(schemas[update], args);
      if (
        !Object.values(mapped).some(
          (v) =>
            Array.isArray(v) &&
            v.every((line) =>
              Object.keys(line).some((k) => key(k).endsWith("id")),
            ),
        )
      )
        throw Error("Unsupported cart schema");
      await call(food ? "flush_food_cart" : "clear_cart", { addressId });
      const updated = await call(update, args);
      if (food)
        return save({
          cartSummary: schemas.get_food_cart
            ? await call("get_food_cart", { addressId })
            : updated,
          coupons: await call("fetch_food_coupons", {
            addressId,
            restaurantId,
          }).catch(() => []),
          restaurantId,
        });
      const cartSummary = await call("get_cart", { addressId });
      return save({
        cartSummary,
        paymentOptions: await call("get_payment_options", {
          addressId,
          cartId: cartSummary.cartId,
        }),
      });
    }
    if (!prev || prev.previewId !== previewId || prev.addressId !== addressId)
      return res.sendStatus(409);
    if (route === "POST /food/coupon") {
      delete s.food;
      return save({
        ...prev,
        cartSummary: await call("apply_food_coupon", {
          couponCode: code,
          code,
          addressId,
          restaurantId: prev.restaurantId,
        }),
      });
    }
    if (
      req.path === "/" + service + "/checkout" &&
      confirmLive === true &&
      (DRY_RUN || live === true)
    ) {
      delete s[service];
      return res.json(await checkout(service, prev, call));
    }
    return res.sendStatus(400);
  } finally {
    s.busy = false;
  }
});
app.use((err, req, res, next) => {
  console.warn(
    "MCP request failed",
    req.path.split("/").slice(0, 4).join("/"),
    err.name,
  );
  res.status(503).json({ error: "Swiggy unavailable" });
});
if (
  process.argv[1] === (await import("node:url")).fileURLToPath(import.meta.url)
)
  app.listen(port, "127.0.0.1", () =>
    console.log("MCP bridge", port, DRY_RUN ? "DRY RUN" : "LIVE CHECKOUT"),
  );
