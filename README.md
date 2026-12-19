# Swiggy AfterHours

Double-click **Start AfterHours.cmd** on Windows. For a fresh checkout use Node 24, run `npm ci`, then `npm run dev`. Open the printed localhost URL and the same URL with `#ops` in a second tab in the same browser profile. Desktop users can also click SK to open the dashboard. Keep both tabs on the same port.

### Walkthrough
1. Select RK Hall, open Midnight Rasoi and add a ₹185 biryani. Choose pickup or Merchant Direct. Use the optional preorder checkbox to schedule for 12:15 AM.
2. Review and simulate payment. In Operations accept, prepare and advance through the handoff steps. Copy the four-digit code from the student screen into Verify handoff.
3. Reset demo in Operations. This clears all local demo history. Reserve a Night Run from the same menu. Add two ₹185 baskets in Operations. Advance to cutoff at −₹20.40. In the student tab choose a fallback or refund.
4. Reset and repeat with three additional baskets. At +₹12.80 check kitchen, rider and route readiness and advance to cutoff. Complete the first order using the student code. Seeded orders show their code in the handoff prompt.
5. Reset to restart the clock. Under Campus supply, switch off delivery staff to keep pickup open, or disable onboarding to remove a listing.

### Boundaries
The reference app's catalog screen source was absent. This independent React/Vite demo uses original artwork and white and black themes, Swiggy orange accents and floating navigation. The header theme switch remembers your choice across tabs. Food imagery is stored locally. All merchants, ratings, eligibility, service zones, ETAs, orders and economics are illustrative. No Swiggy MCP connector was present. Authentication, saved addresses, live search and menus remain untested. No service calls, real payments, dispatches or messages occur. Orders and settings use browser local storage. Carts are temporary. The operator controls simulated time and progress. No login or production backend.

With the server running at localhost port 5173 and Playwright Chromium installed, run `npm test` for two-tab flow checks. Run `npm run build` for a static build.

