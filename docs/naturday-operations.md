# Naturday operations tracker

The `/ops` area of the Tswaanda site is a simple internal system for the Naturday distribution work. It records what merchandisers sell, what was delivered and when, days worked, returns and promotion costs — and calculates the sales, stock, target, commission and cost numbers that come from those records.

It is served from the same React app as the public website but is **not linked from the public navigation** and is marked `noindex`.

For **sharing across devices**, use the Supabase + Vercel setup in [`supabase-vercel-setup.md`](./supabase-vercel-setup.md). The rest of this guide describes the app's screens and formulas; the local-server instructions below are the offline/single-computer mode used when Supabase is not configured.

![Naturday operations overview](./screenshots/overview.png)

*The screenshots and [Naturday-Operations-example.xlsx](./Naturday-Operations-example.xlsx) use illustrative sample entries. A fresh tracker starts empty.*

## 1. Start it

```bash
npm install
npm run ops
```

This builds the app and starts a small local server. Open:

**http://localhost:4310/ops**

The server prints its data-file location on start. Stop it with `Ctrl+C`.

If the build is already current:

```bash
npm run ops:server
```

The project needs Node.js **20.19+** or **22.12+**. The tracker has no external service or account of its own.

### Share it on your Wi-Fi

The server listens only on this computer by default. To reach it from a phone or another laptop on the same network:

```bash
OPS_HOST=0.0.0.0 npm run ops
```

The terminal prints the LAN URLs. The tracker has **no login**: anyone who can reach that address can read and change the records. Only use the LAN mode on a trusted network and stop the server when you are done. For anything beyond a small trusted team, put it behind a proper login/reverse proxy first.

### Development

Run the API server and Vite in two terminals:

```bash
npm run ops:server
npm run dev
```

Open the Vite URL followed by `/ops` (normally <http://localhost:5173/ops>). Vite proxies `/api` to the local tracker server.

If Vite is running without the tracker server, the page falls back to browser-only storage. In that mode data is tied to that browser and Excel export is not available; use `npm run ops` for real records.

## 2. The screens

| Page | What it is for |
|---|---|
| **Overview** | The at-a-glance dashboard for the chosen period: net cases sold, cases delivered, stock on hand, target attainment, a delivered-vs-sold chart, flavour mix, stock watch, cost estimate, recent activity and delivery pulse. |
| **Quick entry** | Three short forms: **Sale**, **Delivery** and **Day worked**. Flavour quantities use −/+ steps and a case input, so one field report becomes one properly grouped record. The save bar stays pinned to the bottom of the form, and its confirmation or validation message appears there too, so it is always visible on a phone or a short screen. |
| **Sales** | The searchable sales ledger. Edit or delete a sale, or switch to **Returns & credits** to record a credit that reduces net sales and stock. |
| **Deliveries** | The delivery ledger: date, reference, outlet, received-by, flavours, cases, wholesale value. Delivery timing and average delivery size sit at the top. |
| **Pay & costs** | Pick a Monday–Sunday week to see days worked, base fees, target, commission, transport, the coordination fee and the estimated Naturday bill. Promotion/sampling costs are added here. |
| **Analysis** | Weekly performance, by-merchandiser, by-outlet, by-flavour/stock cover, cost breakdown and delivery analysis. |
| **Settings** | The rates and targets behind every calculation, plus lists for merchandisers, outlets and flavours, JSON backup/restore, clearing records and the Excel download. |

The tracker starts with the setup from the Naturday chat — **Debra**, the **Gain** outlet and **Apple / Mango / Guava** — so the first entry can be made straight away. Rename, archive or add entries in Settings.

## 3. What to enter

### A sale

Open **Quick entry → Sale**. Pick the date, merchandiser and outlet; use the −/+ buttons or type the cases for each flavour; save.

Selecting a merchandiser automatically selects her **base outlet** (her branch) in the Outlet field. You can still change the outlet for that particular sale if she worked elsewhere.

A sale record is stored as: date, merchandiser, outlet, one or more flavour lines (flavour, cases) and optional notes. Entering one date/outlet report with three flavours creates one record with three lines.

### A delivery

**Quick entry → Delivery**. Pick the delivery date and outlet, add a delivery-note reference and who received it if you have those details, then enter the cases received by flavour.

A delivery is stored as: date, outlet, reference, received-by, flavour lines (flavour, cases) and optional notes.

### A day worked

**Quick entry → Day worked**. Enter a date in the working week, the merchandiser, the outlet and how many days were worked. The date anchors the entry to its Monday–Sunday week.

Use one line for a block of days at the same outlet — for example a whole six-day week as `6` — or add separate lines when someone works at more than one outlet. The allowances are calculated from these logged days.

### Returns and extras

- **Returns & credits** (on the Sales page) — date, merchandiser, outlet, flavour, cases and reason. A return reduces gross sales and commission. The stock model assumes credited cases are back in the outlet's stock.
- **Promotions & extras** (on the Pay & costs page) — date, category, optional merchandiser, amount and notes. This is for sampling, POS materials, extra work and other promotion costs, not for the standard fees.

## 4. The calculations

All money is in **USD**.

### Time and periods

- A week is **Monday to Sunday**.
- The Overview and Analysis period selector offers this week, this month, last 30 days, all time and custom dates. The chosen period is remembered in this browser.
- Period KPIs and the ledgers filter on the actual date of each record.
- Weekly tables select weeks by the Monday that starts the week. For a month the first or last partial week can therefore be outside the weekly table while its dated sales are in the period KPIs. Look at weekly rows when reconciling targets and commission.

### Sales and target

- **Gross cases sold** — sum of all sale lines.
- **Returns** — sum of credit lines.
- **Net cases sold** — gross cases sold − returns.
- **Wholesale value of net sales** — net cases × the wholesale value per case in Settings ($8.25 by default).
- **Weekly target** — for each outlet that had a sale or a day worked in a week, take that outlet's weekly target; if it has no override, use the default (100 cases).
- **Target attainment** — net cases sold ÷ target. No target means no attainment (`—`).

### Merchandiser pay

For each merchandiser-week:

- **Days worked** — sum of the days in that week's day entries.
- **Base fee** — days worked × the daily fee ($12).
- **Commission** — for each outlet worked in the week, `max(0, net cases sold − outlet weekly target) × $0.40`. Those amounts are summed, then capped at **$20 per merchandiser per week**.
- **Transport** — $3 per day logged at an outlet other than the merchandiser's base outlet, capped at $15 per merchandiser-week. A merchandiser's base outlet is set in Settings.
- **Total merchandiser pay** — base fee + commission + transport.

The cap and rates are settings, not hard-coded. Airtime and the coordination fee are not included in "total merchandiser pay".

### Campaign / bill costs

- **Coordination fee** — $25 for each merchandiser-week that has a sale or a day worked.
- **Airtime / data** — $10 per active merchandiser-month (not per week). It is shown separately from the weekly bill subtotal.
- **Promotions & extras** — the amounts entered on the Pay & costs page in the period.
- **Total programme cost** — base fees + commission + transport + coordination fee + airtime + promotion extras.
- **Weekly bill subtotal** on Pay & costs — base fees + commission + transport + coordination fee + that week's extras. It leaves out monthly airtime.
- **Wholesale value**, **cost per net case** and **cost ÷ wholesale value** are shown on Analysis for context.

> The programme cost excludes the price paid to Naturday for the stock itself. Add that separately if you want a full profit calculation. "Wholesale value" is the trade value at the price-per-case setting, not an audited invoice total.

### Stock and cover

- **Stock on hand** (by flavour) — all-time cases delivered − all-time net sales (gross sales − returns).
- **Sell-through** — all-time net sales ÷ all-time deliveries.
- **Average daily sales** — net sales over the last 14 days ÷ 14.
- **Cover days** — stock on hand ÷ average daily sales. With no recent sales, cover is shown as `—`.
- **Health** — Out when stock is 0 or less; Low when cover is at or below the low-stock threshold (7 days by default); Healthy otherwise. A flavour with no deliveries or sales is "No data".

### Delivery analysis

- **Deliveries** — number of delivery documents.
- **Cases delivered** — sum of their flavour lines.
- **Average delivery** — cases ÷ delivery documents.
- **Average gap** — mean days between distinct delivery dates within the selected period.
- **Last delivery / days since** — from the delivery dates.
- **Delivery pulse** on the Overview — all-time figures.

## 5. Data, backups and Excel

### Cloud mode

When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set, the tracker requires a Supabase sign-in and stores the shared state in the Supabase table `ops_state` instead of the local JSON file. The same app then works on every signed-in device. Excel export goes through the Vercel function `/api/ops/export`. See [`supabase-vercel-setup.md`](./supabase-vercel-setup.md) for setup, users and migration from local data.

### Where the records live

When started with `npm run ops`, everything is stored in:

```text
.data/ops-data.json
```

That folder is git-ignored. Before each save the previous good file is copied to `.data/ops-data.json.bak`.

The browser also keeps a copy in this browser's local storage as a safety net. It is only used as the live source when the tracker server is not available (browser-only mode).

### Excel export

With the local server running, **Excel export** in the top bar — or **Download Excel workbook** in Settings — produces a styled `.xlsx` snapshot from the current records:

- **Overview** — all-time and this-month summary, current stock by flavour
- **Weekly performance** — weeks, deliveries, net sales, target, attainment, fees
- **Sales**, **Deliveries**, **Days worked**, **Returns**, **Promotion costs** — the full flat ledgers
- **By merchandiser**, **By outlet**, **By flavour** — the breakdowns
- **Settings & lists** — rates, targets and the three master lists

The workbook is a snapshot; re-export after new entries. It is not a live link to the app.

### JSON backup and restore

Settings → **Download JSON backup** saves the complete state. **Restore from backup** reads a file of that type and shows a confirmation first. Restoring replaces all current records, lists and settings.

### Clear

Settings → **Clear all records** removes sales, deliveries, days worked, returns and promotion costs while keeping settings, outlets, flavours and merchandisers. Download a backup first if you need the history.

## 6. Settings in detail

| Setting | Default | Used for |
|---|---:|---|
| Wholesale value per case | $8.25 | Wholesale value of sales and deliveries |
| Default weekly target per outlet | 100 cases | Weekly target for each active outlet-week |
| Contracted service days per week | 6 | Reference only |
| Merchandiser base fee per day | $12 | Service fee on logged days |
| Commission per case above target | $0.40 | Weekly commission |
| Commission cap per merchandiser-week | $20 | Weekly commission cap |
| Transport per day away from base outlet | $3 | Transport days where the outlet is not the merchandiser's base outlet |
| Transport cap per merchandiser-week | $15 | Weekly transport cap |
| Airtime / data per active merchandiser-month | $10 | Monthly airtime estimate |
| Coordination fee per active merchandiser-week | $25 | Distributor coordination billing |
| Low-stock alert threshold | 7 days of cover | Low-stock flag |

Each outlet can have its own weekly target override (Settings → Outlets → edit). Leave the override blank to use the default. Each merchandiser can have a base outlet for the transport rule.

## 7. Limitations and assumptions

- **No user accounts or audit trail.** The tool is for a small trusted team. It is bound to one computer by default and has no login.
- **Weekly targets are per outlet, not per week.** To handle a special first week (for example 50 cases at a new outlet), set that outlet's target in Settings before the week and put it back afterwards. Target proration for a midweek move is not automatic.
- **Monthly/weekly boundary:** see the period note in section 4. The weekly tables select by week start while dated totals filter by actual date.
- **Returns are assumed to go back into stock.** If stock is written off instead, the stock figure will be overstated by that quantity.
- **No product purchase cost.** Programme cost covers fees, allowances, coordination and promotion extras; it does not include the cost of buying the stock from Naturday.
- **Airtime is not auto-prorated for partial months.** It is counted at the monthly setting once per active merchandiser-month; record an extra cost if you need a different amount.
- **No automatic capture from WhatsApp, invoices or delivery notes.** Entries are manual by design.
- **Excel is a snapshot**, not a two-way sync. The app is the live record.
- The system is a practical tracking and estimation aid, not legal, tax or accounting advice.

## 8. Checks and troubleshooting

```bash
npm run test:ops   # analytics tests, including commission, target, stock and delivery timing
npm run build
```

- **Port 4310 already in use** — choose another port: `OPS_PORT=4320 npm run ops` (use the same `OPS_PORT` for `npm run dev`).
- **The page says "This browser only"** — the tracker server is not running. Use `npm run ops` and open port 4310.
- **No Excel export button** — you are not on the server-backed page; run `npm run ops`.
- **A blank app** — the data file is empty. Use Quick entry to add the first delivery and sale.
- **The first screen has no records** — the Overview shows a short three-step getting-started panel until the first entry exists.
- **Check or rebuild the data file** — stop the server, make a copy of `.data/ops-data.json`, and only then edit it.
