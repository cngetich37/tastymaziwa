# TastyMaziwa Roadmap

This is the plan for turning the prototype into a complete, modern milk-shop app. Items are ordered by dependency and value: **P0** is the foundation and must come first, **P1** is the core business value, **P2** makes the app stand out, and **P3** covers expansion.

Mark each item done with `[x]` as it ships.

---

## P0: Foundation ✅ (done on branch `feat/p0-foundation`)

- [x] **Real database.** PostgreSQL + Drizzle (`src/db/schema.ts`, migrations in `drizzle/`). It runs on embedded PGlite locally and hosted Postgres via `DATABASE_URL`. Seeding is a script (`npm run db:seed [-- --demo]`), not part of the read path.
- [x] **Ledger model.** An append-only event ledger with integer cents and millilitres. Balances, stock and profit are all derived. A DB trigger forbids edits and deletes, and corrections are reversals. *(Not textbook double-entry: one row per event, with typed kinds. Revisit if we add full accounting export.)*
- [x] **Locked-down auth.** Users live in the DB with scrypt hashes, and there's no fallback secret. Pages, server actions and the cron route each check auth themselves. Owner/attendant roles are in place, with a user-management page in Settings.
- [x] **Validation.** Zod schemas are shared between forms and server actions. Kenyan phones are normalised to E.164.
- [x] **Tests and CI.** Vitest covers the pure calc functions plus integration tests on in-memory Postgres. Playwright covers the daily flow on a Pixel 7 viewport. GitHub Actions runs lint, typecheck, tests, a migration-drift check, build and e2e. `ignoreBuildErrors` is gone.
- [x] **Stack refresh.** Next.js 16 (`proxy.ts`, async params), React 19, Tailwind v4 + `tw-animate-css`, Recharts 3, ESLint 9 flat config, `next/font`.
- [x] **Audit log.** Every write records who did what and when, in the same transaction.

**Follow-ups found during P0:**
- [x] Group the Credit page's unpaid list by customer. (Customers page: one row per customer, most overdue first.)
- [ ] Turn on Cache Components (`cacheComponents: true`) once the data layer settles.
- [x] Deactivate users from Settings; self-service password reset by email; change password/email on the Account page.
- [ ] Archive customers and suppliers from the UI. The `archived_at` columns already exist.
- [x] Rate-limit sign-in attempts (5 failures per address per 15 min) and outgoing emails.
- [ ] Regenerate the remaining unused shadcn components with the current CLI, or delete them.
- [x] Migrate zod 3 → 4 (clears the last production `npm audit` advisory).

## UX: app shell and forms

- [x] **Role workspaces.** Owner Today is a workspace: "Needs your attention" (closes to sign off, late debtors, low stock, over-budget categories) and, on phones, a module launcher. Desktop sidebar rows are compact; the phone menu keeps 44px targets.
- [x] **ERP redesign, step 1.** Inter, a calmer neutral palette with an accessible emerald brand colour, tabular figures. Navigation by module (Counter, Sales, Purchasing, Inventory, Finance, Insights) with a tab bar per module (`ModuleTabs`). `DataTable`: a table on tablets and up, stacked cards on phones.
- [x] **Brand refresh: "fresh milk".** A cream canvas, milk-white cards, a dairy-blue brand colour and a butter-yellow highlight (AA contrast in both themes). With blue as the brand, green only means money in or paid. The new logo is a milk churn with a wave of milk across it (`lib/brand.ts`, which also feeds the icons, manifest and emails).
- [x] **Visual theme: dairy blue, farm green, butter CTA.** One set of colour tokens in `globals.css` (primary / primary-hover / primary-soft, bg, surface, farm, cta, text, text-muted, border, danger, plus AA-safe `-strong` text shades), used everywhere instead of Tailwind's red/green/amber. Blue app bar on phones and the supplier portal; the butter **Record** button (and the sign-in pages' submit) is the one yellow action per screen. Status badges are soft pills. Icons, manifest and emails regenerated from `lib/brand.ts`.
- [x] **New logo: the milk bottle.** A white glass milk bottle with a butter-yellow cap and a blue milk drop, on the dairy-blue tile. It replaces the churn because a bottle reads as "milk" at a glance, even at 16px. A simplified version for small sizes (`LOGO_SHAPES_SMALL`); icons, favicon and email logo regenerated.

- [x] **Sidebar navigation.** On desktop, a left sidebar holds the shop, a **Record** button, nav groups (Shop / Manage), the theme and the account menu. It collapses to an icon rail (Ctrl+B), and the server remembers the state in a cookie. On phones, a bottom tab bar (Today, Ledger, raised **Record**, Credit, Menu) keeps navigation in thumb reach, and Menu slides out the full sidebar.
- [x] **Record from anywhere.** One dialog covers every ledger entry ("What happened?" then the form). The layout loads the customer and supplier pickers once, so it works on every page.
- [x] **Better forms.** Dialogs become bottom sheets on phones. Litre quick-pick chips (½, 1, 2, 5 L) make a cash sale three taps. Payment-method buttons have icons, payments have a "Full balance" chip, the live total is large, a credit sale shows the customer's new balance, and the button shows "Saving…" while it works. The keyboard no longer covers sheets on Android (`interactive-widget=resizes-content`).
- [ ] Searchable customer picker (combobox) once shops have more than ~20 customers.
- [ ] Swipe-down to dismiss bottom sheets.

## Business flow: dedicated pages and roles

- [x] **Pages follow the day.** Counter: Today → Sales → Deliveries (each per day, with a day picker for owners; deliveries split into morning and evening runs). People: Customers and Suppliers, each with a detail page and a statement with running balance. Books: Ledger and Settings.
- [x] **Owner-set prices.** A shop selling price (Settings) and an agreed buying price per supplier. Attendants record litres only, at those prices; owners may override one entry's price. Price changes are audited with the old and new price.
- [x] **Attendants: sales and deliveries only**, for today only, with no buying prices, costs or profit visible. Enforced in the services and covered by `server/pricing.test.ts`.
- [x] **Owner setup checklist** on Today until the selling price and supplier prices are set.
- [x] **Role segregation: supplier records, seller approves, owner oversees.** A supplier (milkman) gets their own login (from their supplier page) and a separate portal at `/supply`: they record the litres they delivered and see each decision and what the shop owes them, nothing else. Their deliveries wait in `delivery_submissions` and don't touch stock or the ledger until the seller (attendant) or owner approves them at the agreed price; a rejection carries a reason the supplier sees. Each delivery is decided once, never by the person who recorded it. Sellers can no longer type in deliveries for a supplier with a login (owners keep an audited override). Covered by `server/deliveries.test.ts` and `e2e/supplier-approval.spec.ts`.
- [x] **Reports page** (`/reports`, owner): profit & loss, sales by day and payment method, deliveries by supplier, delivery approvals log, debtors with ageing (current / 1–7 / 8–30 / 30+ days late), supplier balances, expenses by category and team activity. Date presets or a custom range (up to a year), CSV download per table and print / save as PDF. Covered by `server/reports.test.ts` and `lib/calc/reports.test.ts`.
- [ ] Price history view (from the audit log) and scheduled price changes.
- [x] **WhatsApp stock updates to the owner** (Settings → WhatsApp stock updates). After a delivery (typed in or approved), a write-off, or the cancellation of either, the owner gets a one-line WhatsApp message with the new stock; a sale only sends one when it takes an item from OK to low (reorder level, or milk below zero). Sent through the WhatsApp Business Cloud API with an approved template, after the response so the counter never waits, and never failing the entry (`server/notify/`). Development writes to `.data/outbox/whatsapp-*.json`.
  - [ ] Also check low stock after sales posted by M-Pesa prompts (`settle()` in `server/mpesa/payments.ts`).
  - [ ] Delivery status webhook, a "send test message" button, and a daily digest instead of per-event messages for busy shops.
- [ ] Notify the seller (push/SMS) when a supplier records a delivery, and the supplier when it is decided.
- [ ] Scheduled reports by email (e.g. weekly P&L to the owner).
- [ ] Per-customer prices (e.g. a wholesale rate for hotels and schools).
- [x] **Shift close and handover** (`/close`). The seller counts cash, M-Pesa and milk *blind*; the server snapshots expected figures for everything recorded since the previous close (closes are serialised per shop) and stores the variance. The owner signs each close off and can write a milk shortfall off as spoilage in the same step. Expenses now record how they were paid (cash / M-Pesa).

## P1: Core business features

### Payments
- [x] **M-Pesa STK Push (Lipa na M-Pesa).** Each shop enters its own Daraja keys (Finance → M-Pesa; encrypted with AES-256-GCM, never shown again; till or paybill, sandbox or live). Choosing M-Pesa on a sale or customer payment and typing a phone sends a PIN prompt; the sale/payment is posted to the ledger only when M-Pesa confirms, exactly once (keyed by request). The callback (`/api/mpesa/callback/<id>/<secret>`) needs a per-request secret (stored as an HMAC), the matching CheckoutRequestID and the exact amount; a late callback is covered by an STK query from the counter's status poll. OAuth token cached; one pending prompt per phone; whole shillings only. Tested against a fake Daraja (`server/mpesa/mpesa.test.ts`).
  - [ ] Try it with real sandbox keys (shortcode 174379) behind a tunnel, then Go Live with Safaricom (KYC takes weeks: start early).
- [x] **Till/Paybill reconciliation** (Finance → Reconcile, `/mpesa/reconcile`). "Connect till" registers C2B v2 URLs (`/api/payments/c2b/<shop>/<secret>/confirm|validate`; no "mpesa" in the path). Each payment is reconciled once and conservatively: the shop's own STK receipt → linked; a hand-recorded M-Pesa sale of the same amount within 15 min (either order) → linked; a paybill account number that is one customer's phone → posted as their payment; anything else → a "match these payments" inbox with a suggested customer (phone matched plain, masked, or by the SHA-256 Safaricom now sends). Daily view: received vs recorded, and M-Pesa sales no money has confirmed. Reversing a linked entry returns its payment to the inbox. Sandbox test payments. The STK callback moved to `/api/payments/stk/...` (old path still works).
  - [ ] Confirm with Safaricom which shortcode to register for a Buy Goods till (store number vs till number) when going live.
- [ ] **Payment method on every sale**: cash, M-Pesa or *deni* (credit). The daily close shows expected cash in the drawer against M-Pesa received.

### Credit (*deni*) management
- [x] **Customer ledger page.** Shows every purchase and payment and the running balance (`/customers/[id]`).
- [x] **Statements for any period** (`/customers/[id]/statement`, `/suppliers/[id]/statement`): balance brought forward, lines with running balance, balance due; print / save as PDF, and "Send on WhatsApp" for customers.
- [ ] Tokenised statement link a customer can open without logging in.
- [x] **Credit limits per customer.** The sale form warns; the service blocks a seller's credit sale past the limit (owners may override).
- [x] **Ageing report** with buckets for current, 1–7, 8–30 and 30+ days (Reports → Debtors).
- [ ] "Top debtors" card on the dashboard.
- [ ] **Automated reminders** by SMS (Africa's Talking) or WhatsApp (Business API with approved templates). Example: *"Habari Jane, salio lako TastyMaziwa ni KSh 850. Lipa kwa Till 123456."* The reminder includes a link that triggers STK Push.
- [ ] **Partial payments** applied oldest-first, with a receipt.

### Supplier (milkman) side
- [x] **Supplier accounts.** Support several milkmen, each with deliveries, the price per litre, and payments made. Show the running payable. (`/suppliers/[id]`)
- [ ] **Delivery quality notes**, such as rejected litres or a failed lactometer reading, which reduce what is owed.
- [x] **Supplier statement** for any period, printable / PDF.
- [x] **Supplier payment runs** (`/suppliers/pay`): pay everyone owed in one go; idempotent per run.

### Products and inventory
- [x] **Products besides milk** (mala, yoghurt, ghee, packets): unit (piece / litre / kg), selling and buying price, reorder level. `ledger_entries.product_id` (null = fresh milk). Money totals include every product; litres and milk stock stay milk-only.
- [x] **Inventory page** (`/inventory`): stock on hand per product, sold in 7 days, days of stock left, stock value at cost, low-stock alerts, stock in / write off, archive.
- [ ] Stock count adjustments (counted vs expected) per product, beyond milk.

### Stock and wastage
- [x] **Daily close wizard** (see Shift close above): expected vs counted cash, M-Pesa and milk, with variance.
- [ ] **Spoilage reasons** (sour, spilled, power outage) with trends over time.
- [ ] **Low-stock and over-stock alerts** based on typical sales for that weekday.

### Subscriptions (standing orders)
- [x] **Idempotent daily billing**, run daily at 06:00 Nairobi by Vercel Cron (`vercel.json`) and keyed by date.
- [ ] **Pause and skip days.** For example, "Mama Wanjiku is away Monday–Wednesday."
- [ ] **Delivery route list.** A printable or phone-friendly list of today's subscription deliveries, with tick-off as each one is delivered.

### Expenses and reporting
- [x] **Expense tracking and budgets** (`/expenses`): spending per category per month against a monthly budget, with over-budget flags.
- [ ] Receipt photos on expenses.
- [x] **P&L report** for any date range: revenue, cost of milk, expenses, gross and net profit, per day, with CSV and print/PDF export. (Spoilage is shown in litres; costing it is still to do.)
- [x] **Margin per litre** for any period (Reports → Profit & loss). A chart over time is still to do.

### Staff and payroll
- [x] **Staff records** (`/staff`) with day-rate or monthly pay, independent of app logins.
- [x] **Attendance**: one tap per person per day.
- [x] **Advances**: paid out at once as a `wages` expense (so the shift close counts it), deducted at payroll.
- [x] **Monthly payroll** (`/payroll`): days × rate or prorated salary, less advances (excess carried forward); net pay posted as wages; once per month.
- [x] **Statutory deductions** for staff marked "formally employed": NSSF (6% + 6%, Tier I/II limits by effective month), SHIF (2.75%, min KES 300), Affordable Housing Levy (1.5% + 1.5%) and PAYE (monthly bands, after those deductions, less KES 2,400 relief). Rates live in `lib/calc/statutory.ts` as dated tables. Amounts owed are tracked per payroll and recorded as a `statutory` expense when paid over (due by the 9th).
- [x] **Payslips** (`/payroll/[runId]/payslips`): one per person, printable (one per page) or sent by WhatsApp.
- [ ] Check rates against KRA / NSSF / SHA each February and July (Finance Act); add rows to `NSSF_SCHEDULE` / `PAYE_BANDS`, don't edit old ones.
- [x] **P9A tax cards** (`/payroll/p9`): KRA's 2025 template columns A–O per month and year totals, per employee, printable.
- [x] **iTax PAYE return** (`/payroll/[runId]/itax`): Sheet B of KRA's simplified return (template v30, July 2025) as a 25-column CSV for the template's Import CSV button, Sheet E totals to check against, and filing steps. Employees without a KRA PIN are flagged for Sheet E row 5.
- [x] **NITA levy** (KES 50 per employee per month, employer) is included in the statutory amount owed for new payrolls.
- [ ] Employee fields for non-resident / secondary employment and PWD exemption (currently: resident primary, no exemption).

## P2: Standout features

- [x] **Installable PWA.** Web app manifest (`app/manifest.ts`: standalone, maskable icons, shortcuts to Sales / Deliveries / Close shift), icons drawn by `scripts/make-icons.mts`, Apple home-screen tags, and an "Install app" button (the browser's prompt on Android/Chrome, Share → Add to Home Screen steps on iPhone) in the menu plus a dismissible banner on Today and the supplier page. A hand-written service worker (`public/sw.js`, versioned per build via `/sw.js?v=<build>`) caches only content-hashed code and icons, and shows `/offline` when a page can't load; it never stores pages or shop data.
- [ ] **Offline sales.** Record sales offline into IndexedDB and sync when the connection returns, with a visible "3 unsynced" badge (idempotency keys make the sync safe to retry).
- [ ] **Swahili UI (`sw-KE`)** with a language toggle, using `next-intl`.
- [ ] **AI daily briefing.** A scheduled job writes a 3-line summary each evening: *"Sold 52L (+8% vs last Tuesday). 4L spoiled — 2nd day in a row, check the fridge. Jane is 21 days overdue on KSh 1,200."* Send it to the owner by WhatsApp or push notification.
- [ ] **Demand forecasting.** Suggest tomorrow's order quantity from weekday patterns, holidays and recent trend, so the owner buys less milk that ends up spoiling. Start with a simple moving average by weekday; only move to ML if that proves not good enough.
- [ ] **Voice or chat entry.** For example, *"Nimeuza lita tano kwa Jane kwa deni"* ("I sold five litres to Jane on credit") becomes a structured credit sale, via an LLM with tool calling and a confirmation step.
- [ ] **Receipt and invoice OCR.** Photograph the milkman's delivery slip to pre-fill the delivery form.
- [ ] **Customer self-service link.** A tokenised page where a customer sees their balance and pays by STK Push, with no login.
- [ ] **Loyalty.** "Buy 20 litres, get 1 free" stamp cards tracked by phone number.
- [ ] **Command palette (⌘K)** for fast navigation and quick entry on desktop.

## P3: Expansion

- [x] **Multi-tenant.** Each sign-up gets its own private shop (`shop_id` everywhere, composite same-shop foreign keys, isolation tests).
- [x] **Try the demo** (button on `/login` and `/signup`). One tap, no email: each visitor gets a private sandbox shop (`server/demo/`) with six weeks of sample trading in every module: credit in every ageing bucket, subscriptions, three suppliers (one with his own login and a delivery waiting for approval), products, budgets (one over), a reversed mistake, staff with attendance and an advance, last month's payroll to run, and yesterday's short shift close to sign off. A banner switches between the demo's Owner, Seller and Supplier logins. Invites, email changes, M-Pesa and WhatsApp are refused in demos, and demo addresses are `.invalid`. Demos expire after 24 h and are purged by the daily cron; the append-only triggers allow deletes only for expired demo shops (migration 0015). Rate-limited per IP and capped (`DEMO_MAX_LIVE`); `DEMO_DISABLED=1` turns it off. `db:seed -- --demo` uses the same data.
  - [x] **Try it as any role.** The demo picker on `/login` and `/signup` starts the sample shop as the Owner, the Seller or the Supplier (milkman), landing on that role's home. Inside, the banner's "What can the … do?" guide (`lib/demo-guide.ts`) lists what the current role can and can't do, with links to try; it opens by itself the first time the visitor is each role.
  - [x] **Keep what I added.** "Create your own shop" in the demo opens sign-up while still signed in to the demo, with a "Keep what I added in the demo" box (`server/demo/keep.ts`). The new real shop starts with the customers, suppliers, products, staff, subscriptions, budgets and selling price the visitor created or edited there (read from the demo's audit log; sample items they never touched, archived items, logins and all trading stay behind). Its books start empty; copied subscriptions start today. The demo shop id is held server-side with the pending sign-up and only a demo shop is ever copied from.
- [ ] **Multi-outlet.** One owner running several shops: shop switcher, per-outlet dashboards and a consolidated view. Needs a user-to-shop membership table instead of `users.shop_id`.
- [ ] **eTIMS integration** (KRA electronic tax invoices) if the business crosses the VAT/turnover threshold.
- [ ] **USSD access** for an attendant without a smartphone, via Africa's Talking USSD.
- [ ] **Cold-chain sensor.** Read fridge temperature from a cheap IoT sensor and alert before milk spoils.
- [ ] **Accounting export** to QuickBooks or Xero.
- [ ] **Native wrapper** (Capacitor) if the PWA's limits matter, for example for Bluetooth receipt printers.

---

## Suggested build order

1. P0 database + ledger + auth + tests, as one milestone.
2. M-Pesa STK Push + payment method on sales.
3. Credit ledger, ageing and SMS reminders.
4. Daily close wizard + supplier accounts.
5. Offline PWA.
6. AI briefing + forecasting.

## Research references
- Next.js 16 release notes: https://nextjs.org/blog/next-16
- shadcn/ui Tailwind v4 migration: https://ui.shadcn.com/docs/changelog/2025-02-tailwind-v4
- Next.js 16 PWA with offline support (Serwist): https://blog.logrocket.com/nextjs-16-pwa-offline-support/
- Daraja STK Push flow reference: https://github.com/symo101/daraja-stk-push-docs
- M-Pesa + Next.js integration notes (token caching, idempotency): https://brandon-ogola-platform.vercel.app/writing/mpesa-nextjs-integration
- Africa's Talking Node SDK (SMS, WhatsApp, USSD): https://www.npmjs.com/package/africastalking
- Competitor reference, Kenyan duka POS with cash/M-Pesa/deni: https://dakasale.vercel.app
- Competitor reference, offline dairy app with M-Pesa: https://dairybook.pages.dev/
