# Tswaanda — website

A simple, dependency-free static website for Tswaanda as a **fresh farm produce, product distribution and logistics** business.

**Brand basics used on the site**

- **Font:** Poppins, self-hosted (weights 400, 500, 600, 700, 800).
- **Primary colour:** `#178843`
- **Secondary colour:** `#b26d30`
- All other page colours are neutral white/paper, dark ink, or tonal shades of the two brand colours. Lime, orange, gold, butter and the old dark forest green have been removed.
- **Logo:** the header uses the supplied Tswaanda wordmark in `#178843` and `#b26d30`; the footer uses a reversed white version of the same wordmark. The provided source file is kept at `assets/tswaanda-logo-original.svg`.

There are two pages:

- `index.html` — the homepage: fresh farm produce, services, partners and contact.
- `products.html` — “Products we distribute”: the fresh produce range and the Naturday product feature.

## Run it locally

There is no build step. From this folder:

```bash
python3 -m http.server 4173
```

Open <http://localhost:4173>.

You can also open `index.html` directly, though serving it locally is closer to how it will behave online.

## Publish it

The site is plain HTML/CSS/JS, so any static host works:

- **Netlify / Cloudflare Pages / Vercel:** point the project at this folder, leave the build command empty, and use the repository root as the output directory.
- **GitHub Pages:** Settings → Pages → deploy from a branch → `main` / root. `.nojekyll` is already included.
- **Any web server:** upload the contents of this folder.

## What is on the site

### Homepage

- Hero for Tswaanda’s distribution and logistics business, with fresh farm produce brought into the opening message and illustration.
- **Fresh farm produce** section: produce categories (fruit; vegetables; leafy greens and herbs) and a direct produce enquiry link.
- **What we do**: product distribution, logistics, and trade support.
- **Partners we work with**: Gain and Metropeach.
- **Contact card** with prefilled email routes:
  - **Fresh produce** → `mailto:cn@tswaanda.com?subject=Fresh%20produce%20enquiry`
  - **Distribution partnership** → `mailto:cn@tswaanda.com?subject=Distribution%20partnership%20enquiry`

### Products page

- “Products we distribute” introduction with in-page links to the two product sections.
- Fresh farm produce category cards.
- Naturday feature: Zimbabwe-made juice, 420ml bottle, 12 per case, and a trade-pricing enquiry link.
- This is the only page that mentions Naturday.

There is intentionally no signup form or backend; all conversion goes through email.

## Things to review before sharing widely

- **Partner names:** Gain and Metropeach are shown as simple typographic cards. They were split into two partners from the shorthand “Gain Metropeach”; confirm both names and swap in official logos when available.
- **Produce categories:** Fruit, vegetables, and leafy greens & herbs are working category labels. Adjust them to match what Tswaanda actually distributes.
- **Fresh-produce copy:** check that the claims about connecting growers and moving fresh produce match current operations.
- **Naturday pricing and payment terms are not shown.** The supplier terms were still being negotiated in the other conversation, so the page says “Request trade pricing” instead of publishing a price. Add them when confirmed.
- **Naturday artwork is illustrative.** The label card is a custom SVG, not official Naturday packaging. Replace it with official product artwork when available.
- **Contact email:** all links and structured data use `cn@tswaanda.com`. Search for that address in both HTML files to change it.
- **Product facts:** the page states 420ml, 12 bottles per case, and made in Zimbabwe based on the referenced distribution conversation. Check those details before launch.
- **Brand name:** the site uses “Tswaanda” throughout. Add “Africa” consistently if that is the preferred public name.

## Editing

- Copy lives in `index.html` and `products.html`.
- Design tokens (colours, type, spacing) are at the top of `styles.css` under `:root`.
- The small amount of JavaScript in `script.js` only handles the sticky-header border, the current year, and optional scroll reveals. Both pages remain fully readable with JavaScript disabled.
- Fonts are self-hosted in `assets/fonts/`. The site uses Poppins only, under the SIL Open Font License; the licence is alongside the font files.
- Brand colour tokens are `--green` and `--brown` at the top of `styles.css`.
- The header/footer logo images are `assets/tswaanda-logo.png` and `assets/tswaanda-logo-light.png`, both generated from the supplied SVG. Replace those two PNGs (and `assets/favicon.svg` if needed) to update the branding.

## Project files

```text
index.html        homepage markup and inline SVG illustration
products.html     products page markup, including Naturday
styles.css        all layout, colour, type, and responsive styles
script.js         header state, reveal animations, current year
assets/           logo files, favicon, grain texture, Poppins fonts
robots.txt        allows search engines to index the site
.nojekyll         keeps GitHub Pages from processing the static files
```

## Checks already run

- Both pages responsive from 320px to 1920px with no horizontal overflow.
- Accessibility audits with axe-core (desktop and mobile, both pages): no violations.
- HTML validation with `html-validate`: passes.
- Both pages fully readable with JavaScript disabled.
- All internal and cross-page links resolve; all email CTAs use the intended subject lines.
