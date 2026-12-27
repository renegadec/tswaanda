# Tswaanda homepage redesign — Zoba draft

A design exploration of the public landing page, made in [Zoba](https://zoba.dev/). It is a **draft design**, not yet wired into the React homepage.

- **Design:** [`tswaanda-home.zob`](./tswaanda-home.zob) — 283 layers, two artboards: `Home, desktop` (1440 wide) and `Home, phone` (402 wide).
- **Preview:** [`previews/home-desktop.png`](./previews/home-desktop.png) · [`previews/home-phone.png`](./previews/home-phone.png)

## The idea: the good route

The page is arranged like a delivery route. A stop strip carries the reader from **Farm gate → Tswaanda → Shelf → Kitchen → Venue**; the four sections are numbered stops; the service rows use small route discs. The headline keeps the existing Tswaanda line, *“Great products need a better route.”*

- **Palette:** Tswaanda green `#178843`, its darker text green, brand brown `#B26D30`, warm paper `#F4EFE1`, forest green `#123B29`, gold `#EBC15A`.
- **Type:** Overpass (road-sign display) and Figtree (reading), with Overpass Mono for stop numbers.
- **Content:** All facts and copy came from the existing homepage — no invented customers, numbers or claims. The two partner names are Gain and Metropeach.
- **Photograph:** *Carts loaded with fruits and vegetables for sale in Harare* by Cecil Dzwowa, CC BY-SA 4.0, Wikimedia Commons. It is marked in the design footer. It is a representative Harare photo, not a claimed Tswaanda site photo.
- **Tone:** The Home and Services “One partner. Every mile.” line and the existing fresh-produce and contact copy remain.

## Working on it

```bash
zoba open designs/tswaanda-home.zob
# or, from the Zoba app, choose the file in this folder
```

The design uses shared variables, so editing a colour in Zoba updates both artboards. Re-export the previews after a change:

```bash
zoba export designs/tswaanda-home.zob "Home, desktop" --to designs/previews/home-desktop.png --scale 1
zoba export designs/tswaanda-home.zob "Home, phone" --to designs/previews/home-phone.png --scale 1
```

Zoba's `check` is clean apart from one unused palette token (`ink-faint`).
