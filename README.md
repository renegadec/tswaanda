# Tswaanda — React website

A two-page React website for Tswaanda, a **product distribution, logistics and merchandising** business for fresh farm produce and fast moving consumer goods — plus a private, local operations tracker for Naturday at `/ops`.

Built with **React 19**, **Vite 8** and **React Router 7**. There is no CSS framework. The public site is static. The internal operations tracker can sync through **Supabase** for use across devices, or run in a local Node-server / browser fallback mode on a single computer. The styling is the original hand-written `styles.css` plus `src/ops/ops.css` for the tracker.

## Run it locally

Requires Node.js **20.19+** or **22.12+**.

```bash
npm install
npm run dev
```

Open the URL Vite prints (normally <http://localhost:5173>). The two routes are:

- `/` — homepage
- `/products` — “Products we distribute,” including the Naturday feature

The dev server handles client-side routes automatically.

## Build for production

```bash
npm run build
npm run preview
```

The production files are written to `dist/`. Upload the contents of that folder to any static host.

- The build copies `index.html` to `404.html`, so static hosts that use a 404 fallback can still load client-side URLs such as `/products`.
- `public/_redirects` adds a Netlify/Cloudflare Pages rewrite for the same purpose.
- If the site will live under a subpath, set the base path at build time:

  ```bash
  VITE_BASE_PATH=/tswaanda/ npm run build
  ```

  For a custom domain or a root-level deployment, leave `VITE_BASE_PATH` unset. React Router reads Vite’s `BASE_URL` automatically, so the route basename follows the configured base path.
- `public/.nojekyll` is included for GitHub Pages deployments.

Links to the old `/products.html` URL are redirected to `/products` in the app. Unknown routes redirect to the homepage.

## Naturday operations tracker — `/ops`

An internal system for recording what merchandisers sell, what was delivered and when, days worked, returns and promotion costs — and turning those entries into stock, target, commission and cost analysis.

It is deliberately **not linked from the public navigation** and is marked noindex. It lives at `/ops` in the same React app but lazy-loads in a separate chunk so the public website stays light.

### Share it across devices — Supabase + Vercel

The hosted setup uses **Supabase** for the shared records and sign-in, and **Vercel** for the site and the Excel-export function. Put these two values in Vercel → Project → Settings → Environment Variables (and in `.env.local` for local cloud development):

```bash
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-ANON-OR-PUBLISHABLE-KEY
```

Then run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor, turn off public sign-ups, and create the team's email/password users in Supabase → Authentication → Users. When both environment values are present the app automatically uses Supabase, shows a sign-in screen, and syncs all devices to the one `ops_state` row. The included Vercel function at `/api/ops/export` generates the Excel workbook in cloud mode too.

The build also accepts the names a Supabase/Vercel integration often creates (`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`, or `SUPABASE_URL` / `SUPABASE_ANON_KEY`); the two `VITE_` names above are preferred.

This needs no database server and no Vercel serverless state API — only Supabase Auth/Postgres and a Vercel deploy. Never put the Supabase `service_role` / secret key in a `VITE_` variable; the publishable/anon key is the one meant for the browser. `vercel.json` includes the SPA rewrites for `/ops` and `/products`.

The complete step-by-step is in [`docs/supabase-vercel-setup.md`](docs/supabase-vercel-setup.md).

### Local mode — single computer

```bash
npm install
npm run ops
```

Then open <http://localhost:4310/ops>. `npm run ops` builds the app and starts the local tracker server. Records are saved to `.data/ops-data.json` (git-ignored), with the previous good file kept as `.data/ops-data.json.bak`.

Stop the server with `Ctrl+C`. Restart with `npm run ops:server` if the build is already current.

To use it on a phone or another computer on the same Wi-Fi:

```bash
OPS_HOST=0.0.0.0 npm run ops
```

The server prints the LAN links. It has **no login**, so only do this on a trusted network and switch it off when finished.

For front-end development, run `npm run ops:server` in one terminal and `npm run dev` in another, then open the Vite URL followed by `/ops`. Vite proxies `/api` to port 4310. Without the server the page falls back to browser-only storage; in that local-only mode Excel export needs the server. If the two `VITE_SUPABASE_*` variables are present, the app chooses Supabase instead of this local server mode.

### What is inside

- **Overview** — net cases sold, cases delivered, stock on hand, target attainment, a weekly delivered-vs-sold chart, flavour mix, stock watch, the period cost estimate, recent activity and delivery pulse.
- **Quick entry** — one small form for a sale, a delivery or days worked. Sales and deliveries take cases by flavour with −/+ buttons, so one reporting visit becomes one record.
- **Sales** — the sales ledger with filters, editing, deletion, and a separate Returns & credits ledger.
- **Deliveries** — the delivery ledger with date, reference, outlet, received-by, flavour lines, cases and wholesale value.
- **Pay & costs** — pick any Monday–Sunday week: days, base fee, weekly target, commission, transport, coordination fee and the week's estimated Naturday bill. Add promotion/sampling costs here.
- **Analysis** — weekly performance, by-merchandiser, by-outlet, by-flavour/stock cover, cost breakdown and delivery analysis.
- **Settings** — rates & targets, merchandisers, outlets (with optional weekly target overrides), flavours, JSON backup/restore, clear records and the Excel download.

The tracker starts pre-filled with the setup from your Naturday chat: **Debra**, the **Gain** outlet and the **Apple / Mango / Guava** flavours. Rename or extend these in Settings.

### How the calculations work

- A week runs **Monday to Sunday**.
- **Net cases sold** = gross cases sold − returns/credits.
- **Target** = the outlet's weekly target (default 100 cases per outlet) for each outlet that had a sale or a day worked in that week.
- **Target attainment** = net cases sold ÷ target. A week with no target has no attainment.
- **Commission** = for each outlet, cases over target × $0.40; summed per merchandiser-week and capped at $20. Defaults are editable in Settings.
- **Base fee** = days logged × $12. **Transport** = days logged at a non-base outlet × $3, capped at $15 per merchandiser-week.
- **Coordination fee** = $25 per active merchandiser-week. **Airtime** = $10 per active merchandiser-month.
- **Stock** = all-time deliveries − net sales, by flavour. **Cover days** uses average daily net sales over the last 14 days; the low-stock flag threshold is editable.
- **Total programme cost** = base fees + commission + transport + coordination fee + airtime + promotion extras. It excludes the cost of buying the stock from Naturday.
- Weekly tables are selected by the Monday that starts the week. Sales, delivery, return and days totals use the actual date of each record.

The full guide, including assumptions and the current limitations, is in [`docs/naturday-operations.md`](docs/naturday-operations.md).

### Excel export

**Excel export** in the top bar (or Settings) downloads a styled workbook generated from the current records: Overview, Weekly performance, Sales, Deliveries, Days worked, Returns, Promotion costs, By merchandiser, By outlet, By flavour, Settings & lists. In local mode it uses the local server; in Supabase/Vercel mode the Vercel function at `/api/ops/export` builds it from the signed-in browser's current state. It is a snapshot — re-export after new entries. The local tracker writes the previous data file to `.bak` before each save; JSON backups are available from Settings. A workbook generated from sample data is in [`docs/Naturday-Operations-example.xlsx`](docs/Naturday-Operations-example.xlsx).

### Checks

```bash
npm run test:ops
npm run build
```

The tests cover week/date helpers, net sales and returns, target and commission maths, the commission cap, second-outlet transport, stock cover, delivery timing and empty-state totals.

## Brand basics

- **Fonts:** the redesigned public homepage and shared navigation use Overpass (display), Figtree (reading) and Overpass Mono (route labels), all self-hosted. The product detail page and tracker retain Poppins.
- **Primary colour:** `#178843`
- **Secondary colour:** `#b26d30`
- Remaining page colours are neutral white/paper and dark ink, plus tonal shades of the two brand colours used in illustrations.
- **Logo:** the header uses the supplied Tswaanda wordmark in its brand colours; the footer uses a reversed white version. The source file is `src/assets/tswaanda-logo-original.svg`.
- The favicon is a matching T monogram in the brand palette.

## What is on the site

### Homepage — `/`

![Tswaanda homepage — Everything on the shelf got there somehow](./docs/screenshots/homepage-desktop.png)

- **“Everything on the shelf got there somehow.”** A product-agnostic hero with a route-ticket illustration showing Supplier → Tswaanda → shop, wholesaler or venue. The lede names fast moving consumer goods, logistics, merchandising and product visibility.
- **What moves**: the growing range in two categories: fresh produce and Fast Moving Consumer Goods.
- **What we do**: product distribution, logistics, trade support, and product merchandising. The merchandisers help products sell in wholesalers and supermarkets.
- **Easier by design**: *Less chasing. More selling.* — plus the Gain and Metropeach partner names.
- **Contact routes** with prefilled emails:
  - Fresh produce → `mailto:cn@tswaanda.com?subject=Fresh%20produce%20enquiry`
  - Distribution partnership → `mailto:cn@tswaanda.com?subject=Distribution%20partnership%20enquiry`
- A simplified header with a working mobile menu and a slim footer that repeats the route line.

### Products page — `/products`

- “Products we distribute” introduction with in-page links to the two product sections.
- Fresh farm produce category cards.
- Naturday feature: Zimbabwe-made juice, 420ml bottle, 12 per case, and a trade-pricing enquiry link.
- Product visibility callout links to the merchandising service on the homepage.
- Naturday appears only on this page.

There is intentionally no signup form or backend; all conversion goes through email.

## Editing

- Page copy and section data live in `src/pages/HomePage.jsx` and `src/pages/ProductsPage.jsx`. The route stops, range categories and services are plain arrays at the top of `HomePage.jsx`.
- Shared layout is in `src/components/Header.jsx` and `src/components/Footer.jsx`.
- Small icons are in `src/components/Icons.jsx`. `HeroArt.jsx` is the previous illustration and is no longer used by the homepage.
- Per-route document titles and social descriptions are handled by `src/hooks/usePageMeta.js`.
- `src/components/ScrollManager.jsx` makes links such as `/#fresh` and `/products#naturday` scroll to the right section after navigation. `ScrollToTop` behaviour is handled in the same place.
- `src/components/RevealManager.jsx` recreates the original reveal-on-scroll animation.
- Original design tokens are at the top of `src/styles.css` under `:root`. The homepage redesign tokens use the `--hp-` prefix near the bottom of the same file; the new font tokens are `--font-road`, `--font-read` and `--font-code`.
- Brand colour tokens are `--green` and `--brown`.
- The header/footer logo images are `src/assets/tswaanda-logo.png` and `src/assets/tswaanda-logo-light.png`. Replace those two files (and `public/favicon.svg` if needed) to update the branding.
- Fonts are in `src/assets/fonts/`; Poppins, Overpass, Overpass Mono and Figtree are self-hosted under the SIL Open Font License, with the licence files alongside them.

## Things to review before sharing widely

- **Partner names:** Gain and Metropeach are shown as simple typographic cards. Confirm both names and swap in official logos when available.
- **Range categories:** Fresh produce and Fast Moving Consumer Goods are the labels currently shown on the homepage and in the Zoba source. Product merchandising is now the fourth service.
- **Fresh-produce copy:** check that the claims about connecting growers and moving fresh produce match current operations.
- **Naturday pricing and payment terms are not shown.** The page says “Request trade pricing” instead of publishing a price. Add them when confirmed.
- **Naturday artwork is illustrative.** The label card is a custom SVG, not official Naturday packaging. Replace it with official product artwork when available.
- **Contact email:** all links and structured data use `cn@tswaanda.com`. Search for that address in the project to change it.
- **Product facts:** the page states 420ml, 12 bottles per case, and made in Zimbabwe. Check those details before launch.
- **Brand name:** the site uses “Tswaanda” throughout. Add “Africa” consistently if that is the preferred public name.

## Project structure

```text
index.html                  Vite HTML entry and shared metadata
vite.config.js              React plugin, base path, SPA fallback build step
package.json / lockfile     React, React Router and Vite dependencies
public/
  favicon.svg               brand favicon
  robots.txt                search-engine permissions
  _redirects                SPA rewrite for Netlify/Cloudflare Pages
  .nojekyll                 GitHub Pages support
src/
  main.jsx                  React root, BrowserRouter, styles import
  App.jsx                   header/footer, routes, route managers
  pages/                    HomePage.jsx and ProductsPage.jsx
  components/               Header, Footer, Icons, HeroArt, ScrollManager, RevealManager
  hooks/usePageMeta.js      per-route title and description updates
  assets/                   Poppins, Overpass, Figtree and Overpass Mono fonts; logo files; grain texture
  styles.css                layout, colour, type and responsive styles
```

## Checks already run

- Production build completes with Vite, including a generated `dist/404.html`.
- Both routes render without console or page errors.
- Client-side navigation, in-page section links, initial deep links with hashes, the old `/products.html` redirect and unknown-route fallback work.
- The redesigned homepage — including the ticket, range links, mobile menu and route strip — passes axe-core WCAG A/AA checks on desktop and phone.
- The homepage is responsive from 320px to 1920px with no horizontal overflow; the phone ticket reflows below 360px rather than clipping.
