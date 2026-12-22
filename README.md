<div align="center">

<img src="public/night.svg" alt="Swiggy AfterHours Night Run Banner" width="100%" />

# Swiggy AfterHours · IIT Kharagpur

**A late-night campus food ordering & batched-delivery prototype built around real hostel unit economics.**

[![React](https://img.shields.io/badge/React-19-18191C?style=for-the-badge&logo=react&logoColor=FF5200)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-18191C?style=for-the-badge&logo=vite&logoColor=FF5200)](https://vite.dev/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E%20Tested-18191C?style=for-the-badge&logo=playwright&logoColor=4CD07D)](https://playwright.dev/)
[![Themes](https://img.shields.io/badge/Themes-Light%20%26%20Dark-FF5200?style=for-the-badge)](#screenshots)

</div>

---

## Why AfterHours?

Late-night ordering on a residential campus (11:00 PM – 3:00 AM) breaks standard food-delivery economics: **average student baskets are small (₹90–₹210)** while dedicated late-night rider payouts make solo deliveries unprofitable unless fees spike.

**Swiggy AfterHours** solves this with a **two-sided Student + Operations prototype** synced live across browser tabs:
- **Students** choose between **Pickup (Free)**, **Night Run (₹15 batched delivery)**, or **Merchant Direct (₹25 solo delivery)** — with a live break-even progress meter and hostel invite link to unlock the nightly run.
- **Operations (`#ops`)** manages supply controls, route halls, wave cutoffs, per-kitchen caps, 3 readiness gates, OTP handoffs, no-shows, and per-kitchen settlements.

---

## How the Model Works

<p align="center">
  <img src="previews/afterhours-infographic.svg" alt="Swiggy AfterHours Campus Late-Night Fulfillment and Unit Economics Infographic" width="100%" />
</p>

---

## Screenshots

### Student App (Light & Dark Themes)
| Light Mode (Desktop) | Dark Mode (Desktop) |
| :---: | :---: |
| <img src="previews/1360.png" alt="Student App Light Mode" width="100%" /> | <img src="previews/1360-dark.png" alt="Student App Dark Mode" width="100%" /> |

### Operations Console & Mobile Experience
| Operations Console (`#ops`) | Mobile Student View (`390px`) | Mobile Operations (`390px`) |
| :---: | :---: | :---: |
| <img src="previews/ops-1360.png" alt="Operations Console Desktop" width="100%" /> | <img src="previews/390.png" alt="Student App Mobile" width="240" /> | <img src="previews/ops-390.png" alt="Operations Console Mobile" width="240" /> |

---

## Fulfillment Modes & Unit Economics

| Mode | Delivery Fee | Cutoff / Timing | Best For | Key Safeguard |
| :--- | :---: | :--- | :--- | :--- |
| **Pickup** | **Free** | 10–30 min or `12:15 AM` preorder | Fast counter collection | Stays open even if delivery staff pause |
| **Night Run** | **₹15** *(Save ₹10)* | Wave 1: `11:35 PM` → `12:00–12:25 AM`<br>Wave 2: `12:50 AM` → `1:15–1:40 AM` | Cheap batched hostel-gate drops | Only preps if break-even + 3 ops gates pass; locks at cutoff |
| **Merchant Direct** | **₹25** | 25–40 min or `12:15 AM` preorder | Immediate solo delivery | Enforces per-hall zone & rider capacity rules |

### Break-Even Math (Stored in Paise)
$$\text{Contribution} = \sum \big(\text{Commission \%} + ₹15\text{ fee} - ₹4\text{ variable cost}\big) - \big(₹100\text{ rider payout} + ₹20\text{ standby}\big)$$

With default settings (`12%` commission on `₹185` Chicken Biryani baskets):
- **3 reservations** → `3 × ₹33.20 − ₹120` = **`−₹20.40`** → Run stays unconfirmed; students choose **Pickup (₹15 back)**, **Merchant Direct**, or **Full Refund**.
- **4 reservations** → `4 × ₹33.20 − ₹120` = **`+₹12.80`** → Once all 3 Ops gates pass, **Night Run confirms** and students' orders lock in.

### Order & Cutoff Lifecycle

```mermaid
flowchart LR
    A["Student reserves Night Run<br/>(Provisional · ₹15)"] --> B{"11:35 PM / 12:50 AM Cutoff<br/>Net >= ₹0 & 3 Gates?"}
    B -- "Yes" --> C["Confirmed<br/>(Student cancel locked)"]
    C --> D["Preparing -> Out for delivery<br/>-> Arrived at hall gate"]
    D --> E{"Handoff Check"}
    E -- "4-digit OTP match" --> F["Completed<br/>(Added to Kitchen Settlement)"]
    E -- "5-min wait elapsed" --> G["Mark No-Show"]
    B -- "No" --> H["Choose Alternative"]
    H --> I["Pickup (₹15 refunded)"]
    H --> J["Merchant Direct (₹25)"]
    H --> K["Full Refund"]
```

---

## Quick Start

### Option 1 · Windows One-Click
Double-click **[Start AfterHours.cmd](Start%20AfterHours.cmd)** to start Vite and launch the app in your default browser.

### Option 2 · Terminal (Node 24+)
```bash
npm ci
npm run dev
```
1. Open **`http://localhost:5173/`** for the **Student app**.
2. Open **`http://localhost:5173/#ops`** in a second tab (same browser profile & port) — or click **Operations** in the header / **`SK`** avatar — for the **Operations console**.
3. Both tabs stay synced in real time via `localStorage` and share theme preferences.

---

## Guided Demo Walkthrough

1. **Direct / Pickup Order + Preorder**
   - Select **RK Hall**, open **Midnight Rasoi**, add a `₹185` biryani, and pick **Pickup (Free)** or **Merchant Direct (₹25)** with an optional **Gate / contact note** (or check **Preorder for 12:15 AM**).
   - Simulate payment, then switch to **Operations** to accept, prepare, and advance the order. Enter the student's 4-digit collection code in **Verify handoff** (or test **Mark No-Show** once at `Arrived at hall`). Check **Kitchen settlement** for the completed payout breakdown.
2. **Night Run Below Break-Even (Fallback Flow)**
   - Click **Reset demo** in Operations, then reserve a **Night Run (`₹15`)** from **Midnight Rasoi** and watch the student **break-even progress meter** + **Copy hostel invite** button.
   - In Operations, click **`+ ₹185 basket`** twice (`−₹20.40`), then click **Advance to cutoff · Offer alternatives**. In the student tab, pick **Pickup (`₹15 back`)**, **Merchant Direct**, or **Cancel & refund**.
3. **Night Run Confirmed + Wave 2 & Route Toggles**
   - Reset and repeat with **3 additional baskets** (`+₹12.80`). Check **Kitchen ready**, **Rider accepted**, and **Route & handoffs approved**, then confirm the run.
   - Notice student self-cancellation locks after cutoff (`Issue full refund` remains available to Ops for emergencies and recalculates `After cancellations`).
   - Click **Open Wave 2 (1:15 AM)** in Ops and toggle **Nehru Hall** under **Active halls on route** to expand service mid-night.
4. **Campus Supply Safeguards**
   - Under **Campus supply**, uncheck **Delivery staff & capacity confirmed** to pause delivery while keeping **Pickup** open, or uncheck **Onboarding checks passed** to hide a canteen.

---

## Testing & Build

With the dev server running at `http://localhost:5173/`:

```bash
# Run full two-tab Playwright E2E suite (10 scenarios)
npm test

# Refresh light/dark desktop & mobile screenshots in previews/
node shot.cjs

# Create production static bundle in dist/
npm run build
```

---

## Project Structure

```text
├── index.html                        # App shell & instant theme hydration
├── main.jsx                          # Student app, #ops console, state & unit economics
├── style.css                         # Light/dark tokens, responsive layout & floating nav
├── test.cjs                          # Two-tab Playwright E2E test suite
├── shot.cjs                          # Multi-viewport & theme screenshot generator
├── Start AfterHours.cmd              # Windows one-click dev launcher
├── public/                           # Local food photography (1–17.jpg) & night.svg hero
└── previews/                         # Screenshots + afterhours-infographic.svg
```

---

## Boundaries & Demo Scope

This is an independent React + Vite prototype built for demonstration and workflow validation:
- **Local campus state**: Orders, routes, supply flags, and settings persist in browser `localStorage` (`ah-v6`); carts are session-scoped.
- **Illustrative data**: All canteens, ratings, service zones, prep ETAs, menus, and unit economics are simulated; food imagery is stored locally in `public/`.

Campus orders, handoffs and Ops use local demo state in ah-v6. Nearby fallback restaurants are simulated. Live carts stay separate from campus state.

### Optional Swiggy smoke test

1. In PowerShell run `npm ci`, then `$env:LIVE_CHECKOUT="false"` and `npm run dev`. Open http://localhost:5173/ exactly. The frontend alone runs with `npm run dev:ui`. MCP_PORT overrides the default bridge and callback port 3001.
2. Check http://localhost:5173/api/mcp/status for dryRun true. DRY_RUN is derived from LIVE_CHECKOUT. Setting DRY_RUN alone does not override LIVE_CHECKOUT. Click Connect Swiggy and complete consent. The callback is http://localhost:3001/api/mcp/auth/callback. Verify Live and DRY RUN and select a saved address. Reconnect after a restart or authentication failure.
3. Inspect /api/mcp requests in the browser Network panel and tool schemas in the bridge terminal. Keep responses private. Open a nearby live restaurant. **Adding one item replaces your actual account cart even in dry run. Coupons also change it.** Start with an empty cart. Review the bill and confirm DRY RUN to obtain a SIM- identifier.
4. Advance a reserved Night Run to cutoff below break-even in Ops and choose Grab snacks via Swiggy Instamart. Inspect im/search and, only if ready to replace the account cart, im/cart and payment options. Simulated cards do not contact checkout. Unsupported schemas may prevent live operations.
5. For real orders only, stop both processes, run `$env:LIVE_CHECKOUT="true"` then `npm run dev`, reconnect and verify dryRun false. Confirm LIVE ORDER only when ready to pay for the current account cart. Avoid changes in another app between preview and confirmation. Check Swiggy before retrying any uncertain result. Stop and restore `$env:LIVE_CHECKOUT="false"` afterwards.

With the dev server and Playwright Chromium installed, run `npm test` and `npm run test:mcp`. Use `npm run build` for a static client build. Live features need the local bridge and proxy.
