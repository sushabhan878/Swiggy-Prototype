import React, { useEffect, useState, useRef } from "react";
import { api, catalog } from "./mcpClient";

export function useSwiggy(query, ops) {
  const [session, set] = useState({}),
    [addressId, pick] = useState(""),
    [places, list] = useState([]),
    [drawer, open] = useState(null);
  function offline() {
    set({});
    pick("");
    list([]);
  }
  useEffect(() => {
    if (ops) return;
    let active = true;
    api("status")
      .then(async (status) => {
        if (!status.connected) {
          if (active) offline();
          return;
        }
        const { addresses, defaultAddressId } = await api("addresses");
        if (active) {
          set({ ...status, addresses });
          pick(String(defaultAddressId || addresses[0]?.id || ""));
        }
      })
      .catch(() => {
        if (active) offline();
      });
    return () => {
      active = false;
    };
  }, [ops]);
  useEffect(() => {
    list([]);
    if (!addressId) return;
    let active = true;
    const timer = setTimeout(
      () =>
        catalog("food/search", { addressId, q: query.trim() || "restaurants" })
          .then((rows) => {
            if (active) list(rows);
          })
          .catch(() => {
            if (active)
              api("status")
                .then((s) => {
                  if (active && !s.connected) offline();
                })
                .catch(() => {
                  if (active) offline();
                });
          }),
      250,
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [addressId, query]);
  return {
    bar: (
      <div className="mcp">
        {session.connected ? (
          <>
            <b className="connected">
              Swiggy MCP: Live {session.dryRun ? "· DRY RUN" : "· LIVE ORDER"}
            </b>
            <select
              aria-label="Swiggy delivery location"
              value={addressId}
              onChange={(e) => {
                list([]);
                pick(e.target.value);
              }}
            >
              {session.addresses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
            <button
              onClick={() =>
                api("auth/logout", {})
                  .then(offline)
                  .catch(() =>
                    alert(
                      "Disconnect failed. Stop the bridge to clear sessions.",
                    ),
                  )
              }
            >
              Disconnect
            </button>
          </>
        ) : (
          <>
            <b>Swiggy MCP: Simulated</b>
            <a href="/api/mcp/auth/start">Connect Swiggy</a>
          </>
        )}
      </div>
    ),
    nearby:
      places.length > 0 ? (
        <section>
          <h2>Nearby on Swiggy</h2>
          <div className="grid">
            {places.map((p) => (
              <button
                className="panel nearby"
                key={p.id}
                onClick={() => open(p)}
              >
                <small>Swiggy Food MCP · Live</small>
                {p.name}
                <small>{p.info}</small>
              </button>
            ))}
          </div>
        </section>
      ) : null,
    snacks: (
      <button
        className="chip"
        onClick={() => open({ name: "Swiggy Instamart" })}
      >
        Grab snacks via Swiggy Instamart
      </button>
    ),
    drawer: drawer && (
      <Drawer
        place={drawer}
        addressId={addressId}
        label={
          session.addresses?.find((a) => String(a.id) === addressId)?.label
        }
        dry={session.dryRun !== false}
        close={() => open(null)}
        fallback={() => list([])}
      />
    ),
  };
}
function Drawer({ place, addressId, label, dry, close, fallback }) {
  const ref = useRef(),
    service = place.id ? "food" : "im";
  const [items, set] = useState([]),
    [sim, simulate] = useState(false),
    [busy, wait] = useState(true),
    [preview, show] = useState(null),
    [code, type] = useState(""),
    [confirm, ask] = useState(false),
    [result, finish] = useState(null),
    [error, warn] = useState("");
  useEffect(() => {
    ref.current.showModal();
    let active = true;
    async function load() {
      try {
        if (!addressId) throw Error();
        const data = await catalog(
          service === "food" ? "food/menu" : "im/search",
          place.id
            ? { addressId, restaurantId: place.id }
            : { addressId, q: "snacks noodles coffee" },
        );
        if (active) set(data);
      } catch {
        if (!active) return;
        if (place.id) {
          fallback();
          warn(
            "Menu unavailable. Close to browse simulated fallback restaurants.",
          );
        } else {
          simulate(true);
          set(
            ["Instant noodles", "Coffee", "Chips"].map((name, id) => ({
              name,
              id,
              info: [35, 50, 25][id],
            })),
          );
        }
      } finally {
        if (active) wait(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);
  async function action(path, item) {
    wait(true);
    warn("");
    try {
      if (sim) {
        show({ cartSummary: { item: item.name, total: "₹" + item.info } });
        return;
      }
      const data = await api(service + "/" + path, {
        addressId,
        restaurantId: place.id,
        previewId: preview?.previewId,
        ...(item && { items: [{ id: item.id, quantity: 1 }] }),
        code,
        confirmLive: path === "checkout",
        live: !dry,
      });
      if (path === "checkout") finish(data);
      else show({ ...preview, ...data });
    } catch {
      warn(
        path === "checkout"
          ? "Checkout status unknown. Check Swiggy before retrying."
          : "Unavailable. Check your Swiggy cart and reconnect if needed.",
      );
    } finally {
      wait(false);
    }
  }
  const mode = dry ? "DRY RUN" : "LIVE ORDER";
  return (
    <dialog ref={ref} className="dialog swiggy" onClose={close}>
      <button className="close" onClick={close}>
        Close
      </button>
      <small>{sim ? "Simulated fallback" : mode}</small>
      <h2>{place.name}</h2>
      {!sim && <p>{label}</p>}
      {busy && <p>Loading…</p>}
      {error && <p role="alert">{error}</p>}
      {result ? (
        <>
          <h3>{dry ? "Simulated checkout" : "Swiggy response"}</h3>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </>
      ) : preview ? (
        <>
          <h3>{confirm ? mode : "Cart preview"}</h3>
          <pre>{JSON.stringify(preview.cartSummary, null, 2)}</pre>
          {preview.paymentOptions && (
            <pre>{JSON.stringify(preview.paymentOptions, null, 2)}</pre>
          )}
          {!sim && !confirm && service === "food" && (
            <>
              <details>
                <summary>Coupons</summary>
                <pre>{JSON.stringify(preview.coupons, null, 2)}</pre>
              </details>
              <label>
                Coupon
                <input
                  placeholder="Coupon code"
                  value={code}
                  onChange={(e) => type(e.target.value)}
                />
              </label>
              <button disabled={busy || !code} onClick={() => action("coupon")}>
                Apply coupon
              </button>
            </>
          )}
          {sim ? (
            <p>Simulated checkout only</p>
          ) : confirm ? (
            <>
              <p>
                {dry
                  ? "No real order will be placed."
                  : "Place a real cash-on-delivery order at the selected address?"}
              </p>
              <button
                disabled={busy || !!error}
                className="primary"
                onClick={() => action("checkout")}
              >
                Confirm {mode}
              </button>
            </>
          ) : (
            <button
              disabled={busy || !!error}
              className="primary"
              onClick={() => ask(true)}
            >
              Review checkout
            </button>
          )}
        </>
      ) : (
        items.length > 0 && (
          <>
            {!sim && (
              <p>
                Adding one item replaces your real Swiggy cart, even in dry run.
              </p>
            )}
            {items.map((i) => (
              <div key={i.id} className="line">
                <div>
                  {i.name}
                  <small>
                    {typeof i.info === "number" ? "₹" : ""}
                    {i.info}
                  </small>
                </div>
                <button disabled={busy} onClick={() => action("cart", i)}>
                  {sim ? "Preview" : "Add to cart"}
                </button>
              </div>
            ))}
          </>
        )
      )}
    </dialog>
  );
}
