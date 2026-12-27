# Tswaanda homepage redesign — Zoba source

A design exploration of the public landing page, made in [Zoba](https://zoba.dev/). The approved design is now implemented in the React homepage (`src/pages/HomePage.jsx`, `src/components/Header.jsx`, `src/components/Footer.jsx` and the `hp-` section of `src/styles.css`). The Zoba file remains the editable source of truth for visual changes.

- **Design:** [`tswaanda-home.zob`](./tswaanda-home.zob) — two artboards: `Home, desktop` (1440 wide) and `Home, phone` (402 wide).
- **Preview:** [`previews/home-desktop.png`](./previews/home-desktop.png) · [`previews/home-phone.png`](./previews/home-phone.png)

## The idea: everything on the shelf got there somehow

The previous concept made Tswaanda look like a fresh-produce delivery company. This route is deliberately **product-agnostic**: Tswaanda moves whatever belongs on a shop, wholesale or venue shelf, and handles the hard middle part.

The hero says what every supply-chain person already knows — **“Everything on the shelf got there somehow.”** — then the headline promise: **“Let’s make that route simpler.”** Its lede brings together fast moving consumer goods, logistics, merchandising and product visibility. The hero illustration is a paper **product-route ticket**: Supplier → Tswaanda → Shop / wholesaler / venue → **HANDLED.** No stock photo, no farmer or cart; the object itself is the logistics system.

The route idea keeps working down the page:

- **What moves** shows the growing range: fresh produce and Fast Moving Consumer Goods. The copy states that fresh produce is part of the mix, not the whole story.
- **What we do** covers distribution, logistics, trade support and product merchandising. The merchandising service introduces Tswaanda’s merchandisers, who improve product visibility and help products sell in wholesalers and supermarkets, with “From source to shelf.” now rather than “farm gate”.
- **Easier by design** is the business case: *“Less chasing. More selling.”* One partner for the whole route means fewer handoffs, from logistics to merchandising, while keeping Gain and Metropeach as partners.
- **Let’s get it moving** keeps both contact routes, and the contact copy now addresses shop and wholesale suppliers, branding support and merchandising enquiries.

A stop strip and the four numbered section stops make the page a single continuous route:
**Supplier → Tswaanda → Shelf → Kitchen → Venue.**

## Design details

- **Palette:** Tswaanda green `#178843`, darker text green, brand brown `#B26D30`, warm paper `#F4EFE1`, forest green `#123B29`, gold `#EBC15A`.
- **Type:** Overpass for road-sign display, Figtree for reading, Overpass Mono for ticket / transfer details.
- **Content basis:** Copy is adapted from the existing Tswaanda homepage and product page. Naturday is described as juice, which matches the current Products page. No customer names, statistics or testimonials have been invented.
- **Range labels:** Fresh produce and Fast Moving Consumer Goods. Product merchandising is a service rather than a product range. Keep the Zoba file and the React arrays in sync when either changes.

## Working on it

```bash
zoba open designs/tswaanda-home.zob
```

The design uses shared variables, so editing a colour in Zoba updates both artboards. Re-export the previews after a change:

```bash
zoba export designs/tswaanda-home.zob "Home, desktop" --to designs/previews/home-desktop.png --scale 1
zoba export designs/tswaanda-home.zob "Home, phone" --to designs/previews/home-phone.png --scale 1
```

Zoba's `check` has no errors. It notes only unused tokens from the previous revision and the unused stock-photo asset.
