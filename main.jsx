import React, { useState as use, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Sun,
  Moon,
  MapPin,
  ChevronDown,
  Search,
  Heart,
  House,
  ReceiptText,
  ShoppingBag,
  Star,
  Clock3,
  Bike,
  Store,
  ArrowRight,
  ArrowLeft,
  X,
  LayoutDashboard,
  Plus,
  Minus,
  Check,
  Leaf,
  ChevronRight,
} from "lucide-react";
import "@fontsource-variable/plus-jakarta-sans";
import "./style.css";
import { useSwiggy } from "./src/Swiggy";
const halls = ["RK Hall", "Azad Hall", "Nehru Hall"],
  modes = ["Pickup", "Merchant Direct", "Night Run"],
  icons = [Store, Bike, Moon];
const shops = [
  [
    "Midnight Rasoi",
    "Biryani • North Indian",
    "Azad Hall",
    "4.7",
    15,
    ["Chicken Biryani", 185, 15],
    ["Paneer Butter Masala", 140, 3, 1],
    ["Butter Chicken & Naan", 210, 13],
    ["Veg Fried Rice", 105, 8, 1],
  ],
  [
    "The Bun Stop",
    "Burgers • Beverages",
    "RK Hall",
    "4.5",
    12,
    ["Classic Cheese Burger", 130, 2],
    ["Aloo Tikki Burger", 95, 7, 1],
    ["Double Burger Combo", 245, 9],
    ["Cold Coffee", 55, 12, 1],
  ],
  [
    "Noodle Nook",
    "Chinese • Street Food",
    "Nehru Hall",
    "4.6",
    10,
    ["Chilli Garlic Noodles", 90, 16, 1],
    ["Egg Ramen", 145, 4],
    ["Veg Fried Rice", 110, 8, 1],
    ["Samosa Duo", 45, 6, 1],
  ],
  [
    "Pizza Street",
    "Pizza • Italian",
    "Tech Market",
    "4.4",
    25,
    ["Margherita", 190, 10, 1],
    ["Pepperoni Pizza", 250, 1],
  ],
  [
    "Handi House",
    "Indian • Curries",
    "Main Gate",
    "4.3",
    30,
    ["Paneer Combo", 170, 14, 1],
    ["Chicken Dum Biryani", 210, 5],
  ],
  [
    "The Coffee Room",
    "Coffee • Desserts",
    "Tech Market",
    "4.6",
    20,
    ["Iced Latte", 95, 12, 1],
    ["Chocolate Sundae", 125, 11, 1],
  ],
];
const feeFor = (m) => (m === 2 ? 15 : m === 1 ? 25 : 0),
  orderFee = (o) => o.fee ?? feeFor(o.m),
  waves = [
    {
      cutoff: "11:35 PM",
      clockOpen: "11:15 PM",
      pickup: "11:50 PM",
      window: "12:00–12:25 AM",
    },
    {
      cutoff: "12:50 AM",
      clockOpen: "12:30 AM",
      pickup: "1:05 AM",
      window: "1:15–1:40 AM",
    },
  ];
const fresh = () => ({
  session: crypto.randomUUID(),
  orders: [],
  closed: [],
  paused: [],
  saved: [],
  hall: 0,
  capacity: 6,
  rate: 12,
  pay: 100,
  standby: 20,
  gates: [false, false, false],
  run: "Open",
  wave: 1,
  runHalls: [true, true, false],
  eligible: [true, true, true],
  limit: 10,
});
const key = "ah-v6",
  read = () => {
    const stored = localStorage.getItem(key);
    if (stored) return { ...fresh(), ...JSON.parse(stored) };
    const initial = fresh();
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  },
  money = (n) =>
    (n < 0 ? "−" : "") + "₹" + Math.abs(n).toFixed(Number.isInteger(n) ? 0 : 2),
  filters = [
    "Open now",
    "Veg only",
    "Under ₹150",
    "Pickup",
    "Delivery",
    "Night Run",
  ];
const ended = (o) =>
  ["Completed", "Refunded", "Cancelled", "No-show"].includes(o.status);
// Store the decision in paise to avoid rounding errors at break-even.
function contribution(orders, s) {
  return (
    (orders.reduce((a, o) => a + Math.round(o.total * s.rate) + 1100, 0) -
      100 * (s.pay + s.standby)) /
    100
  );
}
const paths = [
  ["Confirmed", "Preparing", "Ready for pickup", "Completed"],
  [
    "Confirmed",
    "Preparing",
    "Out for delivery",
    "Arrived at hall",
    "Completed",
  ],
];
function Num({ label, value, min = 0, max = 10000, onSave }) {
  const [raw, setRaw] = use(String(value));
  useEffect(() => {
    setRaw(String(value));
  }, [value]);
  const commit = (v) => {
    const parsed = Math.floor(Number(v));
    if (!Number.isFinite(parsed) || v === "") {
      setRaw(String(value));
      return;
    }
    const clamped = Math.max(min, Math.min(max, parsed));
    setRaw(String(clamped));
    if (clamped !== value) onSave(clamped);
  };
  return (
    <label className="row">
      {label}
      <input
        type="number"
        min={min}
        max={max}
        value={raw}
        onChange={(e) => {
          const v = e.target.value;
          setRaw(v);
          const parsed = Math.floor(Number(v));
          if (v !== "" && Number.isFinite(parsed) && parsed >= min && parsed <= max) {
            onSave(parsed);
          }
        }}
        onBlur={() => commit(raw)}
      />
    </label>
  );
}
function App() {
  const [theme, setTheme] = use(document.documentElement.dataset.theme);
  const dark = theme === "dark";
  const themeLabel = dark ? "Switch to light theme" : "Switch to dark theme";
  function switchTheme() {
    const next = dark ? "light" : "dark";
    localStorage.setItem("ah-theme", next);
    setTheme(next);
  }
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  const [s, set] = use(read),
    [page, P] = use(location.hash === "#ops" ? "Ops" : "Home"),
    [modal, M] = use(""),
    [q, Q] = use(""),
    [f, F] = use([]),
    [shop, S] = use(0),
    [cart, C] = use({}),
    [mode, D] = use(0),
    [later, L] = use(false),
    [id, I] = use(0),
    [term, T] = use(""),
    [note, N] = use(""),
    [copied, setCopied] = use(false);
  useEffect(() => {
    const sync = (e) => {
      if (e.key === "ah-theme") setTheme(e.newValue);
      if (e.key === key) {
        const updated = read();
        if (updated.hall !== s.hall) M((m) => (m === "Pay" ? "" : m));
        set(updated);
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [s.hall]);
  useEffect(() => {
    C({});
    D(0);
    L(false);
    M("");
    F([]);
    Q("");
    T("");
    N("");
    I(0);
    if (page !== "Ops" && page !== "Home") go("Home");
  }, [s.session]);
  useEffect(() => {
    if (!modal) return;
    const cancel = (e) => {
      if (e.key === "Escape") M("");
    };
    window.addEventListener("keydown", cancel);
    return () => window.removeEventListener("keydown", cancel);
  }, [modal]);
  const save = (patch) => {
    const latest = read();
    if (JSON.stringify(latest) !== JSON.stringify(s)) {
      set(latest);
      M("");
      alert(
        "The demo changed in another tab. Review the updated details and try again.",
      );
      return false;
    }
    let n = { ...s, ...patch };
    localStorage.setItem(key, JSON.stringify(n));
    set(n);
    return true;
  };
  const go = (p) => {
    M("");
    P(p);
    window.scrollTo(0, 0);
    history.replaceState(null, "", p === "Ops" ? "#ops" : "#" + p);
  };
  const toggle = (a, i) =>
    a.includes(i) ? a.filter((j) => j !== i) : [...a, i];
  function change(o, p) {
    const orders = s.orders.map((a) => (a.id === o.id ? { ...a, ...p } : a));
    // Recheck before dispatch if a confirmed reservation is cancelled.
    if (o.m === 2 && s.run === "Confirmed" && p.status === "Refunded") {
      const remaining = orders.filter((a) => a.m === 2 && !ended(a));
      const revised = contribution(remaining, s);
      const departed = orders.some(
        (a) =>
          a.m === 2 &&
          ["Out for delivery", "Arrived at hall", "Completed"].includes(
            a.status,
          ),
      );
      if (!departed && (!remaining.length || revised < 0)) {
        return save({
          run: "Unavailable",
          revised,
          orders: orders.map((a) =>
            remaining.includes(a) ? { ...a, status: "Choose alternative" } : a,
          ),
        });
      }
      if (!departed) return save({ orders, revised });
    }
    return save({ orders });
  }
  const hall = (h) => halls[h] + " main gate",
    open = (i) => !s.closed.includes(i) && (i >= 3 || s.eligible[i]),
    space = (i) =>
      open(i) &&
      s.orders.filter(
        (o) => o.i === i && !ended(o) && o.status !== "Choose alternative",
      ).length < s.limit;
  const pending = s.orders.filter((o) => o.status === "Reserved"),
    net = contribution(pending, s),
    wave = waves[(s.wave || 1) - 1],
    unitContrib = (Math.round(185 * s.rate) + 1100) / 100,
    ordersNeeded =
      net >= 0 || unitContrib <= 0 ? 0 : Math.ceil(-net / unitContrib),
    runTarget = Math.max(pending.length + ordersNeeded, 1),
    runProgress =
      net >= 0
        ? 100
        : pending.length
          ? Math.min(95, Math.round((pending.length / runTarget) * 100))
          : 0,
    activeRunHalls = halls.filter((_, i) => s.runHalls[i]);
  const available = (i, m, h = s.hall) =>
    space(i) &&
    (m === 0 ||
      (m === 1 && !s.paused.includes(i) && !(i === 1 && h === 2)) ||
      (m === 2 &&
        i < 2 &&
        s.runHalls[h] &&
        s.run === "Open" &&
        pending.length < s.capacity));
  const current = shops[shop],
    items = current.slice(5),
    count = Object.values(cart).reduce((a, b) => a + b, 0),
    sum = items.reduce((a, b, i) => a + (cart[i] || 0) * b[1], 0),
    fee = feeFor(mode),
    total = sum + fee;
  const runAvailable = shops.some((_, i) => available(i, 2));
  const reason = (i, m) => {
    if (!open(i)) return "Kitchen unavailable";
    if (!space(i)) return "Kitchen at capacity";
    if (m === 1)
      return s.paused.includes(i)
        ? "Delivery paused by kitchen"
        : "Outside delivery area";
    if (i >= 2) return "Not on this route";
    if (!s.runHalls[s.hall])
      return activeRunHalls.length
        ? "Only available for " + activeRunHalls.join(" and ")
        : "No halls enabled on this route";
    return s.run !== "Open" ? "Reservations closed" : "Run at capacity";
  };
  const valid = available(shop, mode) && count > 0 && total <= 1000;
  const matches = (a, [n, p, _, v]) =>
    (!f.includes(1) || v) &&
    (!f.includes(2) || p < 150) &&
    (a.slice(0, 3).join(" ") + " " + n)
      .toLowerCase()
      .includes(q.toLowerCase().trim());
  const visibleItem = (item) =>
    matches(current, item) &&
    item[0].toLowerCase().includes(term.toLowerCase().trim());
  const adjust = (i, delta) => {
    C({ ...cart, [i]: (cart[i] || 0) + delta });
    if (count + delta === 0) {
      L(false);
      D(0);
    }
  };
  function menu(i) {
    if (i !== shop) {
      if (count && !confirm("Replace the current cart with a new one?")) return;
      C({});
      D(0);
      L(false);
    }
    S(i);
    T("");
    go("Menu");
  }
  const qty = (i) => (
    <div className="qty">
      {cart[i] ? (
        <>
          <button
            aria-label="Decrease quantity"
            onClick={() => adjust(i, -1)}
          >
            <Minus />
          </button>
          {cart[i]}
          <button aria-label="Increase quantity" onClick={() => adjust(i, 1)}>
            <Plus />
          </button>
        </>
      ) : (
        <button onClick={() => adjust(i, 1)}>
          ADD <Plus />
        </button>
      )}
    </div>
  );
  const make = (seed = false) => ({
    i: seed ? 0 : shop,
    id: crypto.randomUUID(),
    code: String(Math.floor(1000 + Math.random() * 9000)),
    h: seed ? 0 : s.hall,
    m: seed ? 2 : mode,
    fee: seed ? feeFor(2) : fee,
    total: seed ? 185 : sum,
    lines: seed
      ? "1 × Chicken Biryani"
      : items
          .map(([n], i) => (cart[i] ? cart[i] + " × " + n : null))
          .filter(Boolean)
          .join(", "),
    note: seed ? "" : note.trim(),
    w: seed || mode === 2 ? s.wave || 1 : 1,
    later: !seed && later && mode !== 2,
    status: seed || mode === 2 ? "Reserved" : later ? "Preordered" : "Placed",
    seed,
  });
  function place() {
    if (!valid) return;
    let a = make();
    if (!save({ orders: [a, ...s.orders] })) return;
    I(a.id);
    C({});
    L(false);
    N("");
    D(0);
    go("Track");
  }
  const heading = (t) => (
    <h2>
      <button
        className="circle"
        onClick={() =>
          go(
            page === "Cart" && count
              ? "Menu"
              : page === "Track"
                ? "Orders"
                : "Home",
          )
        }
      >
        <ArrowLeft aria-label="Back" />
      </button>
      {t}
    </h2>
  );
  const card = (a, i) => {
    const match = a.slice(5).some((item) => matches(a, item));
    const cover = a.slice(5).find((item) => matches(a, item)) || a[5];
    if (
      !match ||
      (i < 3 && !s.eligible[i]) ||
      (page === "Saved" && !s.saved.includes(i)) ||
      (f.includes(0) && !open(i)) ||
      f.some((j) => j >= 3 && !available(i, j - 3))
    )
      return null;
    return (
      <article key={i}>
        <button className="photo" onClick={() => menu(i)}>
          <img src={"/" + cover[2] + ".jpg"} />
          <span>
            <Clock3 />
            {open(i) ? a[4] + "–" + (a[4] + 5) + " min" : "Closed"}
          </span>
        </button>
        <button
          aria-label="Save"
          className={"circle fav " + (s.saved.includes(i) ? "red" : "")}
          onClick={() => save({ saved: toggle(s.saved, i) })}
        >
          <Heart />
        </button>
        <button className="body" onClick={() => menu(i)}>
          <div className="row">
            <strong>{a[0]}</strong>
            <b className="rating">
              <Star />
              {a[3]}
            </b>
          </div>
          <p>{a[1]}</p>
          <small>
            <MapPin />
            {a[2]}
            <em />{" "}
            {available(i, 1)
              ? "Pickup & delivery"
              : space(i)
                ? "Pickup only"
                : "Unavailable"}
          </small>
        </button>
      </article>
    );
  };
  const section = (title, start, end) => {
    let cards = shops
      .map((a, i) => (i >= start && i < end ? card(a, i) : null))
      .filter(Boolean);
    return cards.length ? (
      <section>
        <div className="row">
          <h2>{title}</h2>
          <small>
            {cards.length} {cards.length === 1 ? "place" : "places"} ·{" "}
            {start ? "Simulated fallback" : "Demo"}
          </small>
        </div>
        <div className="grid">{cards}</div>
      </section>
    ) : null;
  };
  const campus = section("Campus Canteens · AfterHours", 0, 3),
    other = section("Nearby on Swiggy", 3, 6);
  const ops = page === "Ops",
    order = s.orders.find((o) => o.id === id);
  const btn = (label, action, disabled = false) => (
    <button className="primary" disabled={disabled} onClick={action}>
      {label}
    </button>
  );
  const detail = (o) => {
    const path = paths[+!!o.m],
      next = path[path.indexOf(o.status) + 1],
      wait = o.status === "Reserved",
      fail = o.status === "Choose alternative",
      done = ended(o),
      paidFee = orderFee(o),
      ow = waves[(o.w || 1) - 1];
    const blocked =
      ["Confirmed", "Preparing", "Out for delivery"].includes(next) &&
      (!open(o.i) || (o.m === 1 && s.paused.includes(o.i)));
    const canStudentCancel =
      wait ||
      fail ||
      ["Placed", "Preordered"].includes(o.status) ||
      (o.status === "Confirmed" && o.m !== 2);
    return (
      <div className="panel" key={o.id}>
        <div className="row">
          <strong>{shops[o.i][0]}</strong>
          <b>{money(o.total + paidFee)}</b>
        </div>
        <p>{o.lines}</p>
        <p>
          {modes[o.m]} · {o.m ? hall(o.h) : shops[o.i][2] + " counter"}
        </p>
        {o.note && <p>Gate note · {o.note}</p>}
        {!fail && !done && (o.later || o.m === 2) && (
          <p>
            {o.m === 2
              ? `Wave ${o.w || 1} · Pickup starts ${ow.pickup} · Handoff ${ow.window}`
              : "Scheduled for 12:15 AM"}
          </p>
        )}
        <h3>{o.status}</h3>
        {wait && (
          <>
            <p>
              Decision at {ow.cutoff}. Preparation starts only after
              confirmation.
            </p>
            {!ops && (
              <div className="meterBox">
                <small>
                  {ordersNeeded > 0
                    ? `${pending.length} reserved · ${ordersNeeded} more ${ordersNeeded === 1 ? "order" : "orders"} needed to unlock`
                    : `${pending.length} reserved · Break-even reached!`}
                </small>
                <div className="meter">
                  <div style={{ width: runProgress + "%" }} />
                </div>
                <button
                  className="chip"
                  onClick={() => {
                    const msg = `Join tonight's Swiggy Night Run (${ow.window}, ₹${feeFor(2)} delivery) — ${ordersNeeded > 0 ? `${ordersNeeded} more order(s) needed to unlock!` : "break-even reached!"}`;
                    navigator.clipboard?.writeText(msg).catch(() => {});
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  {copied ? "Invite copied!" : "Copy hostel invite"}
                </button>
              </div>
            )}
          </>
        )}
        {o.status === "No-show" && (
          <p>
            Marked unclaimed after 5-minute gate wait and call attempt. Contact
            operator for resolution.
          </p>
        )}
        {fail && (!ops || o.seed) && (
          <>
            <p>Run unavailable. Select an alternative or get a full refund.</p>
            {[0, 1].map((m) => {
              const altFee = feeFor(m);
              const refundAmt = Math.max(0, paidFee - altFee);
              return (
                <button
                  className="chip"
                  key={m}
                  disabled={!available(o.i, m, o.h)}
                  onClick={() =>
                    change(o, {
                      m,
                      fee: altFee,
                      status: "Placed",
                      credit: refundAmt,
                    })
                  }
                >
                  {modes[m]} · {money(o.total + altFee)}{" "}
                  {refundAmt > 0 ? `(${money(refundAmt)} back)` : ""}
                </button>
              );
            })}
          </>
        )}
        {o.credit > 0 && <p>{money(o.credit)} delivery fee refunded</p>}
        {!ops && !done && !wait && !fail && (
          <>
            <p>{path.join(" → ")}</p>
            {o.status === "Arrived at hall" && (
              <p role="alert">
                Your food is at {hall(o.h)}. Show your code to collect.
              </p>
            )}
            <strong>Collection code · {o.code}</strong>
          </>
        )}
        {ops &&
          !done &&
          !wait &&
          !fail &&
          btn(
            next === "Completed"
              ? "Verify handoff"
              : next === "Confirmed"
                ? "Accept order"
                : "Mark " + next,
            () => {
              if (next === "Completed") {
                const input = prompt(
                  "Student collection code" +
                    (o.seed ? " · Demo " + o.code : ""),
                );
                if (input === null) return;
                if (input.trim() !== o.code) return alert("Code mismatch");
              }
              change(o, { status: next });
            },
            blocked,
          )}
        {ops && o.status === "Arrived at hall" && (
          <button
            className="chip"
            onClick={() => change(o, { status: "No-show" })}
          >
            Mark No-Show
          </button>
        )}
        {ops && !done && !wait && !fail && blocked && (
          <p role="status">
            On hold · {!open(o.i) ? "Kitchen unavailable" : "Delivery paused"}.
            Resume service or refund.
          </p>
        )}
        {!done && (ops || canStudentCancel) && (
          <button
            className="chip"
            onClick={() => change(o, { status: "Refunded" })}
          >
            {ops ? "Issue full refund" : "Cancel & refund"}
          </button>
        )}
        {!ops && o.m === 2 && o.status === "Confirmed" && (
          <p>
            Locked after {ow.cutoff} cutoff so the group run stays confirmed.
            Contact the operator for emergencies.
          </p>
        )}
        {!ops && !done && (
          <p>
            {o.m === 2 && o.status === "Confirmed"
              ? "For a wrong order or missed handoff, contact support via the demo operator. At arrival, staff wait 5 minutes and call once."
              : "Before preparation, cancel here. For a wrong order or missed handoff, contact support via the demo operator for resolution. At arrival, staff wait 5 minutes and call once."}
          </p>
        )}
      </div>
    );
  };
  const gates = [
      "Kitchen ready",
      "Rider accepted",
      "Route & handoffs approved",
    ],
    can =
      net >= 0 &&
      pending.length > 0 &&
      pending.length <= s.capacity &&
      s.gates.every(Boolean) &&
      pending.every(
        (o) =>
          open(o.i) &&
          s.orders.filter(
            (a) =>
              a.i === o.i && !ended(a) && a.status !== "Choose alternative",
          ).length <= s.limit,
      );
  function close() {
    save({
      run: can ? "Confirmed" : "Unavailable",
      result: net,
      orders: s.orders.map((o) =>
        o.status === "Reserved"
          ? { ...o, status: can ? "Confirmed" : "Choose alternative" }
          : o,
      ),
    });
  }
  const number = (k, t, min = 0) => (
    <Num
      label={t}
      value={s[k]}
      min={min}
      max={k === "rate" ? 100 : 10000}
      onSave={(val) => save({ [k]: val })}
    />
  );
  const check = (name, v, fn) => (
    <label key={name}>
      <input type="checkbox" checked={v} onChange={fn} />
      {name}
    </label>
  );
  const complete = s.orders.filter((o) => o.status === "Completed");
  const noShowCount = s.orders.filter((o) => o.status === "No-show").length;
  const settlement = shops
    .map(([name], i) => {
      const doneOrders = complete.filter((o) => o.i === i);
      if (!doneOrders.length) return null;
      const gross = doneOrders.reduce((v, o) => v + o.total, 0);
      const comm = doneOrders.reduce(
        (v, o) => v + Math.round(o.total * s.rate) / 100,
        0,
      );
      return {
        name,
        count: doneOrders.length,
        gross,
        comm,
        payout: gross - comm,
      };
    })
    .filter(Boolean);
  const seed = (n) =>
    save({
      orders: [...s.orders, ...Array.from({ length: n }, () => make(true))],
    });
  const home = page === "Home";
  const swiggy = useSwiggy(q, ops);
  return (
    <>
      <header>
        <div className="wrap row">
          <button className="logo" onClick={() => go("Home")}>
            <svg viewBox="0 0 100 130" aria-hidden="true">
              <path
                fill="var(--orange)"
                d="M50 4 C25 4 7 23 7 47 C7 56.5 9.5 64 13.5 72.5 C23 73.5 37 73.2 48.5 73.2 C52.2 73.2 54 75 54 78.8 L54 97 A3.3 3.3 0 0 1 47.4 97 L47.4 82.8 C47.4 81.2 46.2 80.5 44.5 80.5 C34 80.5 23.5 80.2 16.5 78.8 C25 97 38 113.5 50 126 C62 113.5 79.5 92 90 50.5 C80 51.8 68 51.5 56.5 51.5 C52.8 51.5 51 49.7 51 45.8 L51 27 A3.3 3.3 0 0 1 57.6 27 L57.6 42.2 C57.6 43.8 58.8 44.5 60.5 44.5 C71 44.5 82 44.8 92 46 C92.5 22.5 74.5 4 50 4 Z"
              />
            </svg>
            Swiggy <span>AfterHours</span>
          </button>
          <button className="location" onClick={() => M("Hall")}>
            <MapPin />
            {halls[s.hall]}
            <ChevronDown />
          </button>
          <div className="search">
            <Search />
            <input
              placeholder="Search dishes or canteens"
              value={q}
              onChange={(e) => {
                Q(e.target.value);
                if (!home) go("Home");
              }}
            />
            {q && (
              <button aria-label="Clear search" onClick={() => Q("")}>
                <X />
              </button>
            )}
          </div>
          <button
            className="ops"
            aria-label="Operations"
            onClick={() => go(ops ? "Home" : "Ops")}
          >
            <LayoutDashboard />
            <span>{ops ? "Student app" : "Operations"}</span>
          </button>
          <button
            className="circle theme"
            title={themeLabel}
            aria-label={themeLabel}
            onClick={switchTheme}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            className="avatar"
            aria-label="Demo information"
            onClick={() => M("Info")}
          >
            SK
          </button>
        </div>
      </header>
      {!ops && swiggy.drawer}
      <main
        className={
          "wrap " + (!home && !ops && page !== "Saved" ? "narrow" : "")
        }
      >
        {(home || page === "Saved") && (
          <>
            {home && swiggy.bar}
            {home && !q && (
              <div className="hero">
                <div className="tag">
                  <Moon /> AFTERHOURS SPECIAL · WAVE {s.wave || 1}
                </div>
                <h1>
                  Tonight’s <span>Night Run</span>
                </h1>
                <p>
                  {s.run === "Open"
                    ? runAvailable
                      ? `Reserve by ${wave.cutoff} · ${
                          ordersNeeded > 0
                            ? `${ordersNeeded} more ${ordersNeeded === 1 ? "order" : "orders"} to unlock`
                            : "Break-even reached!"
                        }`
                      : !s.runHalls[s.hall]
                        ? activeRunHalls.length
                          ? activeRunHalls.join(" & ") + " only"
                          : "No halls enabled"
                        : "No slots available"
                    : s.run + " · Reservations closed"}
                  <br />
                  {wave.window}
                  <br />₹{feeFor(2)} batched delivery (save ₹
                  {feeFor(1) - feeFor(2)} vs direct)
                </p>
                {btn(
                  <>
                    {s.run === "Open" ? "Explore Night Run" : "View orders"}{" "}
                    <ArrowRight />
                  </>,
                  () => (s.run === "Open" ? M("Run") : go("Orders")),
                )}
              </div>
            )}
            {!home && heading("Saved places")}
            <div className="filters">
              {filters.map((t, i) => {
                let Icon = [Clock3, Leaf, null, Store, Bike, Moon][i];
                return (
                  <button
                    key={i}
                    className={"chip " + (f.includes(i) ? "active" : "")}
                    onClick={() => F(toggle(f, i))}
                  >
                    {Icon && <Icon />}
                    {t}
                    {f.includes(i) && <X />}
                  </button>
                );
              })}
            </div>
            {campus}
            {(home && swiggy.nearby) || other}
            {!campus && !other && !(home && swiggy.nearby) && (
              <p>
                No matching places.{" "}
                {btn("Show all", () => {
                  F([]);
                  Q("");
                  go("Home");
                })}
              </p>
            )}
          </>
        )}
        {page === "Menu" && (
          <>
            {heading(current[0])}
            <p>
              {current[2]} · {open(shop) ? "Open until 3 AM" : "Closed"} ·{" "}
              {current[4]}–{current[4] + 5} min preparation
            </p>
            <p>
              {modes.filter((_, i) => available(shop, i)).join(" · ") ||
                "Ordering unavailable"}
            </p>
            <div className="search">
              <Search />
              <input
                value={term}
                onChange={(e) => T(e.target.value)}
                placeholder="Search this menu"
              />
            </div>
            {(q || f.includes(1) || f.includes(2)) && (
              <div className="filters menuFilters">
                {[q, f.includes(1) && filters[1], f.includes(2) && filters[2]]
                  .filter(Boolean)
                  .map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                <button
                  className="chip"
                  onClick={() => {
                    Q("");
                    F(f.filter((i) => i !== 1 && i !== 2));
                    T("");
                  }}
                >
                  Show full menu
                </button>
              </div>
            )}
            {!items.some(visibleItem) && (
              <p>
                No dishes match your search.{" "}
                <button
                  className="chip"
                  onClick={() => {
                    T("");
                    F([]);
                    Q("");
                  }}
                >
                  Clear search
                </button>
              </p>
            )}
            {items.map(
              ([n, p, img, v], i) =>
                visibleItem(items[i]) && (
                  <div className="line" key={n}>
                    <img src={"/" + img + ".jpg"} />
                    <div>
                      <small>{v ? "🟢 Veg" : "🔴 Non-veg"}</small>
                      <h4>{n}</h4>
                      {money(p)}
                    </div>
                    {space(shop) && qty(i)}
                  </div>
                ),
            )}
          </>
        )}
        {page === "Cart" && (
          <>
            {heading("Your cart")}
            {!count ? (
              <p>Your cart is empty. {btn("Explore", () => go("Home"))}</p>
            ) : (
              <>
                <h3>{current[0]}</h3>
                {items.map(
                  ([n, p, , v], i) =>
                    cart[i] > 0 && (
                      <div key={i} className="line">
                        <div>
                          <small>
                            {v ? "🟢 Veg" : "🔴 Non-veg"} · {money(p)} each
                          </small>
                          <h4>
                            {n} · {money(p * cart[i])}
                          </h4>
                        </div>
                        {qty(i)}
                      </div>
                    ),
                )}
                <h2>How would you like your order?</h2>
                {modes.map((n, i) => {
                  let Icon = icons[i],
                    ok = available(shop, i),
                    modeFee = feeFor(i);
                  return (
                    <button
                      key={n}
                      className={
                        "panel choice " + (mode === i && ok ? "active" : "")
                      }
                      disabled={!ok}
                      onClick={() => D(i)}
                    >
                      <Icon />
                      <div>
                        {n}
                        <small>
                          {!ok
                            ? reason(shop, i)
                            : i === 2
                              ? `Provisional · Cutoff ${wave.cutoff} · ${wave.window} · Save ₹${feeFor(1) - feeFor(2)}`
                              : i === 1
                                ? hall(s.hall) +
                                  " · " +
                                  (later
                                    ? "12:15 AM"
                                    : current[4] +
                                      15 +
                                      "–" +
                                      (current[4] + 25) +
                                      " min")
                                : current[2] +
                                  " counter · " +
                                  (later
                                    ? "12:15 AM"
                                    : current[4] +
                                      "–" +
                                      (current[4] + 5) +
                                      " min")}
                        </small>
                      </div>
                      {modeFee ? money(modeFee) : "Free"}
                    </button>
                  );
                })}
                {mode === 2 && available(shop, 2) && (
                  <div className="meterBox">
                    <small>
                      {ordersNeeded > 0
                        ? `Wave ${s.wave || 1}: ${pending.length} reserved · ${ordersNeeded} more ${ordersNeeded === 1 ? "order" : "orders"} needed for break-even`
                        : `Wave ${s.wave || 1}: ${pending.length} reserved · Break-even reached!`}
                    </small>
                    <div className="meter">
                      <div style={{ width: runProgress + "%" }} />
                    </div>
                  </div>
                )}
                {!available(shop, 2) && (
                  <div className="panel">
                    Night Run unavailable{swiggy.snacks}
                  </div>
                )}
                {!available(shop, mode) && (
                  <p role="alert">
                    {reason(shop, mode)}.{" "}
                    {space(shop)
                      ? "Choose another option to continue."
                      : "Try a different kitchen."}
                  </p>
                )}
                {mode !== 2 &&
                  check("Preorder for 12:15 AM · cutoff midnight", later, () =>
                    L(!later),
                  )}
                {mode > 0 && (
                  <label className="noteField">
                    <span>Gate / contact note (optional)</span>
                    <input
                      maxLength={80}
                      placeholder="e.g. Near cycle stand · call 98xxx"
                      value={note}
                      onChange={(e) => N(e.target.value)}
                    />
                  </label>
                )}
                <p>
                  Items {money(sum)} + delivery {money(fee)}
                </p>
                <div className="checkoutBar">
                  {btn(
                    <>
                      <span>{money(total)}</span> Review checkout <ArrowRight />
                    </>,
                    () => M("Pay"),
                    !valid,
                  )}
                </div>
                {total > 1000 && <p>Cart limit ₹1,000</p>}
              </>
            )}
          </>
        )}
        {page === "Orders" && (
          <>
            {heading("Your orders")}
            {!s.orders.some((o) => !o.seed) && <p>No orders yet.</p>}
            {s.orders
              .filter((o) => !o.seed)
              .map((o) => (
                <button
                  className="panel row"
                  key={o.id}
                  onClick={() => {
                    I(o.id);
                    go("Track");
                  }}
                >
                  {shops[o.i][0]} · {o.status}
                  <ChevronRight />
                </button>
              ))}
          </>
        )}
        {page === "Track" && (
          <>
            {heading("Order tracking")}
            {order ? detail(order) : "Demo reset"}
            {order?.m === 2 &&
              ([
                "Choose alternative",
                "Cancelled",
                "Paused",
                "Refunded",
              ].includes(order.status) ||
                ["Paused", "Cancelled", "Unavailable"].includes(s.run)) &&
              swiggy.snacks}
          </>
        )}
        {ops && (
          <>
            <div className="row">
              <h2>
                Operations · Wave {s.wave || 1} ·{" "}
                {s.run === "Open" ? wave.clockOpen : wave.cutoff}
              </h2>
              <button
                className="chip"
                onClick={() => {
                  if (confirm("Clear all demo orders and settings?")) {
                    save(fresh());
                    C({});
                  }
                }}
              >
                Reset demo
              </button>
            </div>
            <div className="metrics">
              {[
                ["Fulfilled", complete.length],
                [
                  "Completed GMV",
                  money(complete.reduce((v, o) => v + o.total, 0)),
                ],
                [
                  "Refunded / No-show",
                  `${s.orders.filter((o) => o.status === "Refunded").length} / ${noShowCount}`,
                ],
              ].map(([name, value]) => (
                <div key={name}>
                  <small>{name}</small>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
            <div className="columns">
              <div>
                <div className="panel">
                  <h3>
                    Night Run · Wave {s.wave || 1} · {s.run}
                  </h3>
                  {s.run === "Open" ? (
                    <>
                      <p>
                        {pending.length} reservations ·{" "}
                        {money(pending.reduce((a, o) => a + o.total, 0))} in
                        baskets · {new Set(pending.map((o) => o.i)).size}{" "}
                        kitchens · {new Set(pending.map((o) => o.h)).size} halls
                      </p>
                      <button
                        disabled={
                          !available(0, 2, 0) ||
                          pending.length + 3 > s.capacity ||
                          s.orders.filter((o) => o.i === 0 && !ended(o))
                            .length +
                            3 >
                            s.limit
                        }
                        className="chip"
                        onClick={() => seed(3)}
                      >
                        + 3 demo orders
                      </button>
                      <button
                        className="chip"
                        disabled={!available(0, 2, 0)}
                        onClick={() => seed(1)}
                      >
                        + ₹185 basket
                      </button>
                      {number("rate", "Commission %")}
                      {number("pay", "Rider payout ₹")}
                      {number("standby", "Standby ₹")}
                      {number("capacity", "Run capacity", 1)}
                      <section>
                        <strong>Active halls on route</strong>
                        {halls.map((hName, hi) =>
                          check(hName, s.runHalls[hi], () =>
                            save({
                              runHalls: s.runHalls.map((v, j) =>
                                hi === j ? !v : v,
                              ),
                            }),
                          ),
                        )}
                      </section>
                      <p>
                        Commission + ₹15 fee − ₹4 per order, less payout and
                        standby
                      </p>
                      <strong>Contribution · {money(net)}</strong>
                      {gates.map((t, i) =>
                        check(t, s.gates[i], () =>
                          save({
                            gates: s.gates.map((v, j) => (i === j ? !v : v)),
                          }),
                        ),
                      )}
                      <p>
                        {can
                          ? "Ready to confirm"
                          : net < 0
                            ? "Below break-even"
                            : "Check readiness, reservations and capacity"}
                      </p>
                      {btn(
                        "Advance to cutoff · " +
                          (can ? "Confirm run" : "Offer alternatives"),
                        close,
                      )}
                    </>
                  ) : (
                    <>
                      <p>
                        Cutoff contribution {money(s.result)}{" "}
                        {s.revised != null && (
                          <>· After cancellations {money(s.revised)}</>
                        )}{" "}
                        · Reset demo to replay
                      </p>
                      {(s.wave || 1) < waves.length &&
                        btn("Open Wave 2 (1:15 AM)", () =>
                          save({
                            wave: 2,
                            run: "Open",
                            gates: [false, false, false],
                            result: null,
                            revised: null,
                          }),
                        )}
                    </>
                  )}
                </div>
                <div className="panel">
                  <h3>Kitchen settlement</h3>
                  {!settlement.length ? (
                    <p>Complete orders to preview per-kitchen payouts.</p>
                  ) : (
                    settlement.map((st) => (
                      <section key={st.name}>
                        <div className="row">
                          <strong>{st.name}</strong>
                          <b>{money(st.payout)}</b>
                        </div>
                        <small>
                          {st.count} {st.count === 1 ? "order" : "orders"} ·
                          Gross {money(st.gross)} · Fee {money(st.comm)}
                        </small>
                      </section>
                    ))
                  )}
                </div>
                <div className="panel">
                  <h3>Campus supply</h3>
                  {number("limit", "Orders per kitchen", 1)}
                  {shops.slice(0, 3).map(([n], i) => (
                    <section key={n}>
                      <strong>{n}</strong>
                      {check("Onboarding checks passed", s.eligible[i], () =>
                        save({
                          eligible: s.eligible.map((v, j) =>
                            i === j ? !v : v,
                          ),
                        }),
                      )}
                      {check("Kitchen open", !s.closed.includes(i), () =>
                        save({ closed: toggle(s.closed, i) }),
                      )}
                      {check(
                        "Delivery staff & capacity confirmed",
                        !s.paused.includes(i),
                        () => save({ paused: toggle(s.paused, i) }),
                      )}
                    </section>
                  ))}
                  <p>
                    Eligibility assumes food licence, campus approval, identity,
                    settlement, hygiene, packaging, hours and access checks.
                    Delivery requires consenting, compensated staff.
                  </p>
                </div>
              </div>
              <div>
                <h2>
                  Order queue ({s.orders.filter((o) => !ended(o)).length}{" "}
                  active)
                </h2>
                {s.orders.map(detail)}
                {!s.orders.length && (
                  <p>Place an order in the student app or add demo baskets.</p>
                )}
              </div>
            </div>
          </>
        )}
        <footer>IIT Kharagpur · Campus orders & delivery are simulated</footer>
      </main>
      {!ops && !(page === "Cart" && count > 0) && (
        <nav>
          {count > 0 &&
            page !== "Cart" &&
            btn(
              <>
                {count} {count === 1 ? "item" : "items"} · {money(sum)}{" "}
                <span>View cart →</span>
              </>,
              () => go("Cart"),
            )}
          <div>
            {["Home", "Saved", "Orders", "Cart"].map((t, i) => {
              let Icon = [House, Heart, ReceiptText, ShoppingBag][i];
              return (
                <button
                  key={t}
                  className={page === t ? "on" : ""}
                  onClick={() => {
                    Q("");
                    F([]);
                    go(t);
                  }}
                >
                  <Icon />
                  {t}
                </button>
              );
            })}
          </div>
        </nav>
      )}
      {modal && (
        <div className="shade" onClick={() => M("")}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <button
              aria-label="Close"
              className="circle close"
              onClick={() => M("")}
            >
              <X />
            </button>
            {modal === "Hall" && (
              <>
                <h2>IIT Kharagpur</h2>
                {halls.map((a, i) => (
                  <button
                    key={a}
                    className="panel row"
                    onClick={() => {
                      save({ hall: i });
                      M("");
                    }}
                  >
                    {a}
                    {s.hall === i && <Check />}
                  </button>
                ))}
              </>
            )}
            {modal === "Info" && (
              <>
                <h2>Student demo</h2>
                <p>
                  Campus orders and fallback listings use demo data. Campus
                  payments and handoffs are simulated. Live carts update your
                  Swiggy account.
                </p>
                <a href="#ops" target="_blank">
                  Open operations in a new tab ↗
                </a>
              </>
            )}
            {modal === "Run" && (
              <>
                <h2>
                  Tonight’s Night Run · Wave {s.wave || 1}
                </h2>
                <p>
                  {activeRunHalls.length
                    ? activeRunHalls.join(" & ") + " halls"
                    : "Route paused"}{" "}
                  · ₹{feeFor(2)} per order (save ₹{feeFor(1) - feeFor(2)} vs
                  Merchant Direct)
                </p>
                <p>
                  Reserve by {wave.cutoff}. Pickup starts at {wave.pickup} for{" "}
                  {wave.window} handoffs. We confirm only when demand covers
                  costs and the kitchen, rider and route are ready.
                </p>
                <div className="meterBox">
                  <small>
                    {ordersNeeded > 0
                      ? `${pending.length} reserved · ${ordersNeeded} more ${ordersNeeded === 1 ? "order" : "orders"} needed to reach break-even`
                      : `${pending.length} reserved · Break-even reached!`}
                  </small>
                  <div className="meter">
                    <div style={{ width: runProgress + "%" }} />
                  </div>
                </div>
                <p>
                  Otherwise switch to pickup, available direct delivery or a
                  full refund.
                </p>
                {!runAvailable ? (
                  !s.runHalls[s.hall] ? (
                    btn("Change hall", () => M("Hall"))
                  ) : (
                    <p>No slots available. Try pickup or Merchant Direct.</p>
                  )
                ) : (
                  btn("Browse eligible canteens", () => {
                    F([5]);
                    M("");
                    requestAnimationFrame(() =>
                      document.querySelector(".filters")?.scrollIntoView(),
                    );
                  })
                )}
              </>
            )}
            {modal === "Pay" && (
              <>
                <h2>Simulated checkout</h2>
                {!valid && (
                  <p role="alert">
                    {reason(shop, mode)}. Return to your cart to review.
                  </p>
                )}
                <p>
                  {current[0]} · {modes[mode]} ·{" "}
                  {mode ? hall(s.hall) : current[2] + " counter"}
                </p>
                {note.trim() && mode > 0 && <p>Gate note · {note.trim()}</p>}
                <p>
                  {mode === 2
                    ? `Provisional until ${wave.cutoff} (Wave ${s.wave || 1}). Locked once confirmed; choose another option or full refund if the run fails.`
                    : later
                      ? "Preorder · 12:15 AM"
                      : "Awaiting merchant acceptance after checkout."}
                </p>
                <p>
                  Cancel before preparation for a full refund (Night Run locks
                  at cutoff). After preparation, contact the operator for
                  issues.
                </p>
                {btn(
                  (mode === 2 ? "Reserve" : "Pay") +
                    " · " +
                    money(total) +
                    " (demo)",
                  place,
                  !valid,
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
