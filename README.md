# Merry Christmas Café

> **"A Little Christmas, A Lot of Coffee."**
> A responsive, winter-wonderland single-page café experience featuring continuous dual-depth Canvas snowfall, Lenis + GSAP ScrollTrigger parallax storytelling, in-café ordering, a scroll-reactive Web Audio **Christmas Carol** synthesizer, an interactive **Holiday Postcard Studio** with shareable URLs & PNG export, and a **Holiday Guestbook** testimonial carousel.

---

## Table of Contents

- [Project Overview & Key Features](#project-overview--key-features)
- [Architecture & Data-Flow Charts](#architecture--data-flow-charts)
  - [1. High-Level System Architecture](#1-high-level-system-architecture)
  - [2. User Journey & State Flow](#2-user-journey--state-flow)
  - [3. Motion & Scroll-Reactive Audio Pipeline](#3-motion--scroll-reactive-audio-pipeline)
  - [4. Z-Index Visual Layering Stack](#4-z-index-visual-layering-stack)
- [Tech Stack & Module Composition](#tech-stack--module-composition)
  - [Module Composition Chart](#module-composition-chart)
  - [Runtime Dependencies](#runtime-dependencies)
  - [Development & Build Tooling](#development--build-tooling)
  - [Browser / Web APIs Used](#browser--web-apis-used)
  - [Typography & Media Assets](#typography--media-assets)
- [Page Sections & Scroll Journey](#page-sections--scroll-journey)
- [Design System & Color Palette](#design-system--color-palette)
- [Seasonal Menu & Promotional Offer](#seasonal-menu--promotional-offer)
- [Deep-Dive Technical Specifications](#deep-dive-technical-specifications)
  - [Web Audio Christmas Carol Synthesizer](#web-audio-christmas-carol-synthesizer)
  - [Dual-Depth Snowfall Physics Engine](#dual-depth-snowfall-physics-engine)
  - [Data Persistence & Sharing Matrix](#data-persistence--sharing-matrix)
- [Project Structure](#project-structure)
- [Component & Utility Reference](#component--utility-reference)
- [Getting Started & Scripts](#getting-started--scripts)
- [Unit Testing Summary](#unit-testing-summary)
- [Accessibility & Performance Safeguards](#accessibility--performance-safeguards)
- [Environment & Build Configuration](#environment--build-configuration)

---

## Project Overview & Key Features

| Feature Area | Capability | Interactive Details |
| :--- | :--- | :--- |
| **Winter Atmosphere** | Dual-depth continuous snowfall across all sections | Two fixed `<canvas>` layers (`z-10` background & `z-30` foreground), `pointer-events: none`, deterministic Mulberry32 PRNG, DPR capped at `1.5x` |
| **Cinematic Navigation** | Sticky 3-zone header & smooth anchor scrolling | Single-row layout (`Brand · 5 Links · Primary CTA`), responsive mobile drawer, Lenis smooth scroll synced to GSAP ticker |
| **Seasonal Menu & Ordering** | 4 handcrafted winter items with 3D hover tilt | Category filters (`All`, `Warm Drinks`, `Bakery`), 2-column mobile grid / 4-column desktop grid, `Buy` button with live quantity stepper (`- N in order +`) |
| **In-Café Order Checkout** | Slide-over `OrderDrawer` for seated or walk-in guests | `Serve at My Table` (Name + Table Number) or `Counter Pickup` (Name), Barista Note, `MERRY20` toggle, live subtotal/discount/total, order confirmation |
| **Product Tasting Modal** | Rich item details without leaving the page | Mouse-wheel friendly hidden scrollbar (`no-scrollbar` + `data-lenis-prevent`), pinned bottom action bar with `Reserve a Table` & `Buy Now` |
| **Animated Holiday Gift** | Interactive unwrapping gift boxes revealing `MERRY20` | GSAP timeline with wiggle, lifting lids, golden aura & 12-star sparkle burst; one-click copy code, replay unwrap, and live 20% menu discount toggle |
| **Scroll-Reactive Christmas Carol** | Procedural Web Audio carol medley driven by scrolling | Plays *Jingle Bells* & *We Wish You a Merry Christmas* with warm chords & chimes **only while actively scrolling**, fading out on stop |
| **Holiday Guestbook Carousel** | Visitor reviews & live guestbook signing | Responsive 1 / 2 / 3-card carousel, keyboard arrows, pagination dots, auto-rotation pause/resume, validated signing form persisted in `localStorage` |
| **Holiday Postcard Studio** | Custom greeting card creator, sharer & exporter | 4 café scenes, 4 headlines, 3 postmark stamps, optional `MERRY20` invite, URL query-param sharing with auto-hydration, clipboard copy, `1200×740` PNG export |
| **Table Reservation Flow** | Validated booking dialog with festive confirmation | Name, email, date, time, party size (`1–12`), and animated Christmas holly-wreath + crimson wax seal + golden ticket confirmation card |

---

## Architecture & Data-Flow Charts

### 1. High-Level System Architecture

```text
                         ┌──────────────────────────────┐
                         │         src/main.tsx         │
                         └──────────────┬───────────────┘
                                        ▼
                         ┌──────────────────────────────┐
                         │         src/App.tsx          │
                         │ Global State · Lenis · GSAP  │
                         └─┬────────────┼─────────────┬─┘
                           │            │             │
        ┌──────────────────┘            │             └──────────────────┐
        ▼                               ▼                                ▼
┌──────────────────────┐    ┌───────────────────────┐    ┌───────────────────────┐
│   App Data & Hook    │    │  Single-Page Sections │    │   Overlays & Dialogs  │
├──────────────────────┤    ├───────────────────────┤    ├───────────────────────┤
│ • menu.ts            │    │ • Header.tsx          │    │ • SnowfallOverlay.tsx │
│   (Items, Hours,     │    │ • HeroSection.tsx     │    │ • AmbientMusicToggle  │
│    MERRY20 Promo)    │    │ • MenuSection.tsx     │    │ • MenuItemModal       │
│ • usePrefers         │    │ • GiftSection.tsx     │    │   (Modals.tsx)        │
│   ReducedMotion.ts   │    │ • ExperienceSection   │    │ • VisitModal + Wreath │
│   └─► matchMedia API │    │ • GuestbookSection    │    │   (Modals.tsx)        │
│                      │    │ • PostcardSection     │    │ • OrderDrawer.tsx     │
│                      │    │ • FooterSection.tsx   │    │                       │
└──────────────────────┘    └───────────┬───────────┘    └───────────┬───────────┘
                                        │                            │
                                        ▼                            ▼
┌────────────────────────────────────────────────────────────────────────────────┐
│                   PURE LOGIC & ENGINE MODULES (src/utils/)                     │
├───────────────────┬───────────────────┬───────────────────┬────────────────────┤
│ snowfall.ts       │ christmasAudio.ts │ guestbook.ts      │ postcard.ts        │
│ interactions.ts   │ (Carol Engine)    │ (Carousel/Rating) │ postcardCanvas.ts  │
└─────────┬─────────┴─────────┬─────────┴─────────┬─────────┴─────────┬──────────┘
          │                   │                   │                   │
          ▼                   ▼                   ▼                   ▼
┌────────────────────────────────────────────────────────────────────────────────┐
│                        BROWSER RUNTIME & NATIVE APIS                           │
├───────────────────┬───────────────────┬───────────────────┬────────────────────┤
│ Canvas 2D API     │ Web Audio API     │ localStorage      │ Web Share API      │
│ (Snow + PNG)      │ (Osc + Convolver) │ (Guestbook)       │ Clipboard / URL    │
└───────────────────┴───────────────────┴───────────────────┴────────────────────┘
```

### 2. User Journey & State Flow

```text
1. HOLIDAY GIFT FLOW
┌──────────────────┐    ┌──────────────────────┐    ┌────────────────────────────┐
│ Scroll to #gift  │───►│   Reveal MERRY20     │───►│  Toggle Apply to Menu      │
│ / Click Gift Box │    │     (20% OFF)        │    │  (discountApplied = true)  │
└──────────────────┘    └──────────────────────┘    └─────────────┬──────────────┘
                                                                  │
                    ┌─────────────────────────────────────────────┤
                    │ Live 20% discount         Noted on booking  │
                    ▼                                             ▼
2. IN-CAFÉ ORDERING FLOW                               ┌─────────────────────────┐
┌──────────────────┐    ┌──────────────────────┐       │ VisitModal              │
│ Menu Card "Buy"  │───►│ Cart State Updated   │       │ (Date, Time, Party)     │
│ / Modal "Buy Now"│    │ (cart: CartEntry[])  │       └────────────┬────────────┘
└──────────────────┘    └──────────┬───────────┘                    ▼
                                   ▼                   ┌─────────────────────────┐
┌──────────────────┐    ┌──────────────────────┐       │ Festive Wreath & Wax    │
│ Floating         │───►│ OrderDrawer          │       │ Seal Ticket Confirmed   │
│ "View Order" Bar │    │ (Table # / Pickup)   │       └─────────────────────────┘
└──────────────────┘    └──────────┬───────────┘
                                   ▼
                        ┌──────────────────────┐
                        │ Order #104–#192      │
                        │ Confirmed            │
                        └──────────────────────┘

3. POSTCARD SHARING FLOW  (Optional MERRY20 invite strip when revealed)
┌──────────────────┐    ┌────────────────────────────────────────────────────────┐
│ Customize Scene, │───►│ [Share]     Build ?postcard=1 URL & Web Share / Copy   │
│ Stamp & Message  │    │             └─► Recipient link hydrates #postcard      │
│                  │───►│ [Copy]      Copy formatted greeting text to clipboard  │
│                  │───►│ [Save Card] Render 1200×740 PNG & download locally     │
└──────────────────┘    └────────────────────────────────────────────────────────┘
```

### 3. Motion & Scroll-Reactive Audio Pipeline

```text
MOTION & SCROLL PIPELINE
┌─────────────────────────┐
│ prefers-reduced-motion  │
└──────┬───────────┬──────┘
   true│           │false
       ▼           ▼
┌─────────────┐  ┌──────────────────────────┐  gsap.ticker  ┌────────────────────┐
│Native Scroll│  │   Lenis Smooth Scroll    │──────────────►│ GSAP+ScrollTrigger │
│& Static Snow│  │    (duration: 1.15s)     │               │ Parallax · Reveals │
└─────────────┘  └───────┬──────────▲───────┘               │ Gift Timeline      │
                         │          │                       └────────────────────┘
            scroll event │          │ lenis.stop() / data-lenis-prevent
      (deltaY >= 0.5px)  ▼          │
             ┌──────────────────┐  ┌┴───────────────────────┐
             │AmbientMusicToggle│  │ Modal / Drawer Open    │
             └─────────┬────────┘  └────────────────────────┘
                       │ Active scroll → play  |  Idle > 260ms → fade out
                       ▼
CHRISTMAS AMBIENT ENGINE (Web Audio API Signal Chain)
┌──────────────┐   ┌──────────────┐   ┌────────────────┐   ┌─────────────────────┐
│ Oscillators  │──►│Lowpass Filter│──►│ Dry Bus (0.78) │──►│ DynamicsCompressor  │
│ Celesta · Pad│   └──────┬───────┘   └────────────────┘   │ (-16 dB, 3:1 ratio) │
│ Bell Partials│          │           ┌────────────────┐   │                     │
└──────────────┘          └──────────►│ Wet Bus (0.34) │──►│                     │
                                      │► ConvolverNode │   └──────────┬──────────┘
                                      │ (2.0s Hall IR) │              │
                                      └────────────────┘              ▼
                                                           ┌─────────────────────┐
                                                           │     Master Gain     │
                                                           │ In 0.12s / Out 0.22s│
                                                           └──────────┬──────────┘
                                                                      ▼
                                                           ┌─────────────────────┐
                                                           │    AudioContext     │
                                                           │     Destination     │
                                                           └─────────────────────┘
```

### 4. Z-Index Visual Layering Stack

```text
Layer  z-index   Visual Role                                     Pointer Events
────────────────────────────────────────────────────────────────────────────────
[Top]   z-50     Modals, OrderDrawer, Mobile Nav Drawer          auto
        z-40     Sticky Header, AmbientMusicToggle, View Order   auto
        z-30     Foreground Soft Bokeh Snowfall Canvas           none  ← depth!
        z-20     Interactive Section Copy, Cards, Forms, CTAs    auto
        z-10     Background Crisp Snowfall Canvas                none  ← depth!
[Base]  z-0      Photography, Radial Glows, Parallax Backdrops   none
```

| Z-Index | Components / Elements | Pointer Events | Purpose |
| :---: | :--- | :---: | :--- |
| **`z-50`** | `MenuItemModal`, `VisitModal`, `OrderDrawer`, Mobile Nav Drawer | `auto` | Full-focus overlays with `data-lenis-prevent` scroll isolation |
| **`z-40`** | `Header`, `AmbientMusicToggle` (bottom-left), `View Order` (bottom-right) | `auto` | Persistent navigation and quick-access controls above snow |
| **`z-30`** | `SnowfallOverlay` foreground `<canvas>` (`28×28` soft radial sprite) | `none` | Subtle near-camera snowflakes gliding over cards without blocking clicks |
| **`z-20`** | Section typography, `MenuCard`, `GiftBox`, `Postcard`, `Guestbook` controls | `auto` | Primary readable and interactive page content |
| **`z-10`** | `SnowfallOverlay` background `<canvas>` (`14×14` crisp sprite) | `none` | Distant snow falling between backdrop photography and foreground content |
| **`z-0`** | Hero & Experience parallax images, radial gradients, twinkling fairy lights | `none` | Atmospheric winter wonderland stage |

---

## Tech Stack & Module Composition

### Module Composition Chart

```text
Source Files by Responsibility (35 App & Asset Files inside src/)
───────────────────────────────────────────────────────────────────────────────
UI Components (src/components/)       ██████████████████████████  13  (37.1%)
Generated Images (src/assets/images/) ████████████                 6  (17.1%)
Utility & Audio Modules (src/utils/)  ████████████                 6  (17.1%)
Unit Test Suites (*.test.ts)          ██████████                   5  (14.3%)
Core Shell (App, main, index.css)     ██████                       3   (8.6%)
Data & Hooks (data/, hooks/)          ████                         2   (5.7%)
───────────────────────────────────────────────────────────────────────────────
Total                                 35 files                        (100.0%)
```

| Category | Directory / Files | File Count | Share |
| :--- | :--- | :---: | :---: |
| **UI Components** | `src/components/` | **13** | `37.1%` |
| **Generated Images** | `src/assets/images/` | **6** | `17.1%` |
| **Utility & Audio Modules** | `src/utils/` (non-test `.ts`) | **6** | `17.1%` |
| **Unit Test Suites** | `src/utils/*.test.ts` | **5** | `14.3%` |
| **Core Shell** | `App.tsx`, `main.tsx`, `index.css` | **3** | `8.6%` |
| **Data & Hooks** | `src/data/menu.ts`, `src/hooks/usePrefersReducedMotion.ts` | **2** | `5.7%` |
| **Total** | **`src/`** | **35** | **`100.0%`** |

*Note: Individual percentages are rounded to one decimal place.*

### Runtime Dependencies

From `package.json`:

| Package | Version | Role in This Project | Actively Used in Client |
| :--- | :--- | :--- | :---: |
| **`react`** | `^19.0.1` | Component architecture, hooks, state management | ✅ Yes |
| **`react-dom`** | `^19.0.1` | DOM rendering (`createRoot` in `src/main.tsx`) | ✅ Yes |
| **`gsap`** | `^3.15.1` | ScrollTrigger parallax, staggered reveals, Gift unwrap timeline, Wreath confirmation animation | ✅ Yes |
| **`lenis`** | `^1.3.31` | Smooth wheel scrolling synchronized with `gsap.ticker`, `lenis.stop()` for modals | ✅ Yes |
| **`lucide-react`** | `^0.546.0` | Crisp UI icons (`ShoppingBag`, `Music`, `Star`, `Share2`, `Copy`, `Download`, `MapPin`, etc.) | ✅ Yes |
| **`@tailwindcss/vite`** | `^4.3.3` | Tailwind CSS v4 Vite integration (`@import "tailwindcss";` + `@theme`) | ✅ Build plugin |
| **`@vitejs/plugin-react`** | `^6.1.1` | React JSX transform & Vite React integration | ✅ Build plugin |
| **`vite`** | `^8.3.0` | Dev server (port `3000`) and production bundler | ✅ Build tool |
| **`@google/genai`** | `^2.4.0` | Pre-installed in workspace starter template (not imported by current frontend) | ⚪ Template only |
| **`express`** | `^4.21.2` | Pre-installed in workspace starter template (static SPA requires no backend routes) | ⚪ Template only |
| **`dotenv`** | `^17.2.3` | Pre-installed in workspace starter template | ⚪ Template only |

### Development & Build Tooling

| Package | Version | Purpose |
| :--- | :--- | :--- |
| **`typescript`** | `^7.0.2` | Strict static type checking (`tsc --noEmit` via `npm run lint`) |
| **`tailwindcss`** | `^4.3.3` | Utility-first styling, custom `@theme` tokens, responsive breakpoints |
| **`tsx`** | `^4.21.0` | Runs TypeScript `node:test` unit tests directly (`npx --yes tsx --test`) |
| **`esbuild`** | `^0.25.0` | High-speed bundling/transpilation dependency |
| **`autoprefixer`** | `^10.4.21` | CSS vendor prefixing support |
| **`@types/react` / `@types/react-dom`** | `^19.3.0` | React 19 TypeScript definitions |
| **`@types/node`** | `^22.14.0` | Node.js TypeScript definitions (used by `vite.config.ts` and tests) |
| **`@types/express`** | `^4.17.21` | Express TypeScript definitions (starter template) |

### Browser / Web APIs Used

| Browser API | Where Used | Purpose |
| :--- | :--- | :--- |
| **Canvas 2D API** | `SnowfallOverlay.tsx`, `postcardCanvas.ts` | High-FPS cached-sprite snowfall rendering & `1200×740` PNG postcard generation |
| **Web Audio API** | `christmasAudio.ts` | Procedural celesta melody, warm pad chords, crystal bell harmonics, `ConvolverNode` hall reverb & `DynamicsCompressorNode` |
| **Window `scroll` + `requestAnimationFrame`** | `AmbientMusicToggle.tsx`, `SnowfallOverlay.tsx`, `Header.tsx` | Passive scroll-velocity chime gating, delta-clamped animation loop, scrolled header tint |
| **`localStorage`** | `GuestbookSection.tsx` | Persists visitor-submitted guestbook reviews under key `merry_christmas_cafe_guestbook_v1` |
| **History API (`replaceState`)** | `PostcardSection.tsx` | Syncs customized postcard parameters into shareable URL query string without reloading |
| **Web Share API (`navigator.share`)** | `PostcardSection.tsx` | Opens native share sheet on supported devices (gracefully falls back to clipboard copy) |
| **Clipboard API (`navigator.clipboard`)** | `GiftSection.tsx`, `PostcardSection.tsx` | One-click copying for `MERRY20` promo code, greeting text, and postcard share link |
| **`matchMedia`** | `usePrefersReducedMotion.ts` | Listens live to `(prefers-reduced-motion: reduce)` and pauses animations/Lenis |

### Typography & Media Assets

| Asset Type | Source / File | Usage |
| :--- | :--- | :--- |
| **Display Serif Font** | `Playfair Display` (400, 500, 600, 700 + Italic) via Google Fonts | Headings, wordmark, hero emphasis, postcard salutation & headlines |
| **Body Sans Font** | `Plus Jakarta Sans` (400, 500, 600) via Google Fonts | Body copy, buttons, forms, navigation, tabular pricing |
| **Hero Photography** | `src/assets/images/hero_christmas_cafe_1797582688632.jpg` | Full-bleed Hero backdrop, Experience ambient parallax layer, Postcard theme |
| **Gingerbread Latte** | `src/assets/images/menu_gingerbread_latte_1797582687348.jpg` | Menu card, Tasting Notes modal, OrderDrawer thumbnail, Postcard theme |
| **Hot Chocolate** | `src/assets/images/menu_hot_chocolate_1797582714185.jpg` | Menu card, Experience inset photo, Tasting Notes modal, Postcard theme |
| **Red Velvet Cake** | `src/assets/images/menu_red_velvet_cake_1797582687531.jpg` | Menu card, Tasting Notes modal, OrderDrawer thumbnail |
| **Christmas Cookies** | `src/assets/images/menu_christmas_cookies_1797582692560.jpg` | Menu card, Tasting Notes modal, OrderDrawer thumbnail |
| **Café Experience Interior** | `src/assets/images/cafe_experience_interior_1797582690983.jpg` | Experience feature photograph, Postcard theme (`Winter Parlor`) |

---

## Page Sections & Scroll Journey

| Order | Section ID | Component | Headline | Primary Features & Motion |
| :---: | :---: | :--- | :--- | :--- |
| **0** | *(fixed)* | `Header` | `MERRY CHRISTMAS CAFÉ` | 3-zone sticky bar, scroll-activated opaque pine surface, mobile drawer |
| **1** | `#hero` | `HeroSection` | *"A Little Christmas, A Lot of Coffee."* | Full-screen parallax backdrop, zoom-in arrival, CSS twinkling fairy lights, `Explore Our Menu` CTA, animated scroll cue |
| **2** | `#menu` | `MenuSection` | *"Poured Warm, Baked for the Holidays"* | Filter tabs, staggered ScrollTrigger reveal (`top 94%`/`96%`), 3D pointer tilt + specular glare, `Buy` / stepper, Tasting Notes modal trigger |
| **3** | `#gift` | `GiftSection` | *"A Little Gift For You!"* | Flanking parallax gift boxes, centerpiece GSAP unwrap timeline, golden radial aura, 12 sparkles, `MERRY20` copy & live discount toggle |
| **4** | `#experience` | `ExperienceSection` | *"Where Every Sip Feels Like Christmas."* | 3-layer parallax photography (ambient bg, primary frame, floating inset cocoa card), 3 numbered editorial pillars |
| **5** | `#guestbook` | `GuestbookSection` | *"Warm Words From Our Fireside Tables"* | `4.9 / 5.0` rating summary, 1/2/3-card cyclic carousel, arrow keys, auto-advance toggle, inline `Sign Guestbook` form (`localStorage`) |
| **6** | `#postcard` | `PostcardSection` | *"Send a Postcard From Evergreen Lane"* | 4 scenes, 4 headlines, 3 stamps, live parchment preview (shown first on mobile), URL sharing, copy text, PNG export |
| **7** | `#visit` / `#hours` | `FooterSection` | *"Make This Christmas a Little Warmer."* | Final `Visit Our Café` CTA band, location (`24 Evergreen Lane`), opening hours table, Instagram link, `Back to top` button |

---

## Design System & Color Palette

Defined in `src/index.css` via Tailwind v4 `@theme`:

| Token Name | CSS Variable | Hex | Visual Swatch / Role |
| :--- | :--- | :---: | :--- |
| **Pine 950** | `--color-pine-950` | `#06120e` | Deepest scrims, input fields, inset containers |
| **Pine 900** | `--color-pine-900` | `#071611` | Dominant page canvas (`60%` surface area) |
| **Pine 800** | `--color-pine-800` | `#0b2018` | Primary cards, modals, `OrderDrawer`, postcard customizer |
| **Pine 700** | `--color-pine-700` | `#102b21` | Lead guestbook card, elevated hover surfaces |
| **Pine 600** | `--color-pine-600` | `#173c2e` | Active music pill, applied discount button, spruce accents |
| **Spruce 500** | `--color-spruce-500` | `#2a6b4f` | Menu card evergreen border glow |
| **Crimson 700** | `--color-crimson-700` | `#70151b` | Deep cocoa postcard ribbon & gift box shading |
| **Crimson 600** | `--color-crimson-600` | `#8f1d24` | Primary CTAs (`Buy`, `Visit Our Café`, `Share Postcard`, Wax Seal) |
| **Crimson 500** | `--color-crimson-500` | `#a8242c` | Primary CTA hover state |
| **Gold 500** | `--color-gold-500` | `#c89f2d` | Postcard hairline frame, warm shadow highlights |
| **Gold 400** | `--color-gold-400` | `#d9b54a` | Hairline borders, focus rings, icons |
| **Gold 300** | `--color-gold-300` | `#ebd07c` | Kickers, promo code, equalizer bars, accent links |
| **Cream 100** | `--color-cream-100` | `#fbf7f0` | Primary light typography on pine dark canvas |
| **Cream 200** | `--color-cream-200` | `#f3ebdc` | Guestbook quotes, secondary card headings |
| **Cream 300** | `--color-cream-300` | `#dfd5c3` | Body copy, inactive navigation & control labels |
| **Cream 400** | `--color-cream-400` | `#b8ad9b` | Quiet metadata, copyright, character counters |

---

## Seasonal Menu & Promotional Offer

Defined in `src/data/menu.ts` with active promo code **`MERRY20`** (`DISCOUNT_RATE = 0.2` → **20% OFF**):

| Item | Category | House Note | Regular Price | With `MERRY20` | Serving Size | Pairing |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **Gingerbread Latte** | Warm Drinks | House Signature | `$6.50` | `$5.20` | 12 oz · Hot or Iced | Christmas Cookies |
| **Hot Chocolate** | Warm Drinks | Belgian 70% Cacao | `$6.00` | `$4.80` | 12 oz · Rich & Velvety | Red Velvet Cake |
| **Red Velvet Cake** | Bakery | Baked Every Morning | `$7.75` | `$6.20` | 1 Generous Slice | Hot Chocolate |
| **Christmas Cookies** | Bakery | Trio Tasting Plate | `$5.50` | `$4.40` | Assorted Plate of 4 | Gingerbread Latte |

---

## Deep-Dive Technical Specifications

### Web Audio Christmas Carol Synthesizer

Implemented in `src/utils/christmasAudio.ts` with zero external MP3/audio file dependencies:

| Parameter / Component | Value / Spec | Behavior |
| :--- | :--- | :--- |
| **Medley Repertoire** | `CAROL_BARS` (25 measures) | **16 bars** *Jingle Bells* (4/4) → **1 pickup + 8 bars** *We Wish You a Merry Christmas* (3/4) |
| **Tempo** | `114 BPM` (`~0.526s / beat`) | Bright, warm café music-box phrasing |
| **Harmonic Voicings** | `C`, `F`, `G7`, `D7`, `Dm7`, `E7`, `Am` | Dual detuned oscillators (`triangle` −3¢ + `sine` +3¢) through `720 Hz` lowpass filter |
| **Lead Voice** | Celesta (`sine` fundamental + `2×` overtone) | Shaped via `3200 Hz` lowpass filter and gentle exponential release |
| **Sparkle Chimes** | `CHIME_SCALE_MIDI` (`C6, D6, E6, G6, A6, C7`) | Bell partials (`1×` + `2.756×`) triggered every downbeat pair & gated on scroll distance |
| **Hall Reverb** | Stereo `ConvolverNode` (`2.0s` impulse) | One-pole lowpass filtered noise decay simulating warm wood & velvet acoustics |
| **Scroll Trigger Constants** | Stop delay `260ms` · Distance `150px` · Min interval `180ms` | Plays only during active scroll; fades master gain down in `0.22s` when idle |

### Dual-Depth Snowfall Physics Engine

Implemented in `src/utils/snowfall.ts` & `src/components/SnowfallOverlay.tsx`:

| Property | Background Layer (`z-10`) | Foreground Layer (`z-30`) |
| :--- | :--- | :--- |
| **Deterministic PRNG Seed** | `1225` (Mulberry32) | `2026` (Mulberry32) |
| **Cached Sprite Canvas** | `14 × 14 px` crisp radial core | `28 × 28 px` soft bokeh gradient |
| **Flake Count (Mobile `<640px`)** | `46` | `12` |
| **Flake Count (Tablet `640–1023px`)** | `72` | `18` |
| **Flake Count (Desktop `≥1024px`)** | `104` | `26` |
| **Radius Range** | `0.9 – 3.0 px` | `2.8 – 5.6 px` |
| **Vertical Speed (`speedY`)** | `16 – 44 px/s` | `36 – 70 px/s` |
| **Base Wind Drift (`windBase`)** | `8 px/s` + sinusoidal sway | `14 px/s` + sinusoidal sway |
| **Frame Delta Clamp / DPR Cap** | `dt ≤ 0.05s` · `DPR ≤ 1.5x` | `dt ≤ 0.05s` · `DPR ≤ 1.5x` |

### Data Persistence & Sharing Matrix

| Data / State | Storage Mechanism | Key / Format | Scope / Lifetime |
| :--- | :--- | :--- | :--- |
| **Shopping Cart (`cart`)** | React state (`App.tsx`) | `CartEntry[]` | Current browser session |
| **Holiday Promo (`discountApplied`)** | React state (`App.tsx`) | `boolean` (`MERRY20`) | Current browser session |
| **Visitor Guestbook Notes** | `window.localStorage` | `merry_christmas_cafe_guestbook_v1` | Persists across reloads on device |
| **Customized Postcard** | URL Query String | `?postcard=1&theme=...&stamp=...&headline=...&to=...&from=...&msg=...&promo=1` | Shareable cross-device link |
| **Postcard Image Export** | Client-side PNG download | `merry-christmas-cafe-postcard.png` (`1200×740`) | Saved locally via Canvas `toDataURL` |
| **Audio Toggle State** | React state (`AmbientMusicToggle`) | `'paused' \| 'armed' \| 'playing'` | Session (requires user gesture to unlock Web Audio) |
| **Table Reservations** | React state (`VisitModal`) | `VisitFormValues` (validated client-side) | Confirmation display in dialog |

---

## Project Structure

```text
/
├── index.html                                    # Document title, OpenGraph meta, Google Fonts
├── metadata.json                                 # AI Studio app metadata & capabilities
├── package.json                                  # Dependencies & npm scripts
├── tsconfig.json                                 # TypeScript configuration
├── vite.config.ts                                # Vite plugins, asset copy hook, DISABLE_HMR
├── .env.example                                  # Template environment variables
├── README.md                                     # Complete project documentation
└── src/
    ├── main.tsx                                  # React 19 entry point
    ├── index.css                                 # Tailwind v4 @theme tokens, keyframes, Lenis & no-scrollbar
    ├── App.tsx                                   # Global state, Lenis/GSAP sync, layout orchestration
    ├── data/
    │   └── menu.ts                               # Menu items, image URLs, promo code, opening hours
    ├── hooks/
    │   └── usePrefersReducedMotion.ts            # Live reduced-motion media query hook
    ├── assets/
    │   └── images/
    │       ├── hero_christmas_cafe_1797582688632.jpg
    │       ├── menu_gingerbread_latte_1797582687348.jpg
    │       ├── menu_hot_chocolate_1797582714185.jpg
    │       ├── menu_red_velvet_cake_1797582687531.jpg
    │       ├── menu_christmas_cookies_1797582692560.jpg
    │       └── cafe_experience_interior_1797582690983.jpg
    ├── components/
    │   ├── Header.tsx                            # Fixed 3-zone top bar & mobile menu drawer
    │   ├── HeroSection.tsx                       # Parallax hero, twinkling lights & CTA
    │   ├── MenuSection.tsx                       # Filterable menu grid, 3D tilt cards, Buy/stepper
    │   ├── GiftSection.tsx                       # Animated SVG gift boxes & MERRY20 reveal
    │   ├── ExperienceSection.tsx                 # Layered parallax parlor story & 3 pillars
    │   ├── GuestbookSection.tsx                  # Testimonial carousel & visitor signing form
    │   ├── PostcardSection.tsx                   # Custom postcard studio, preview & share actions
    │   ├── FooterSection.tsx                     # Final CTA band & editorial footer
    │   ├── Modals.tsx                            # MenuItemModal & VisitModal (with wreath confirmation)
    │   ├── OrderDrawer.tsx                       # Slide-over in-café checkout drawer
    │   ├── AmbientMusicToggle.tsx                # Bottom-left scroll-reactive Christmas Carol toggle
    │   ├── SnowfallOverlay.tsx                   # Dual-layer fixed Canvas snowfall renderer
    │   └── ResilientImage.tsx                    # Graceful CSS/SVG fallback image component
    └── utils/
        ├── snowfall.ts                           # Mulberry32 PRNG, flake generation & stepping math
        ├── snowfall.test.ts                      # 3 unit tests for snowfall scaling & physics
        ├── interactions.ts                       # 3D tilt, filtering, pricing, cart & form validators
        ├── interactions.test.ts                  # 6 unit tests for UI/cart/validation logic
        ├── christmasAudio.ts                     # Web Audio Christmas Carol engine & scroll gating
        ├── christmasAudio.test.ts                # 5 unit tests for pitch, carol bars & toggle labels
        ├── postcard.ts                           # Themes, stamps, validation & URL serialization
        ├── postcard.test.ts                      # 3 unit tests for postcard formatting & URL round-trip
        ├── postcardCanvas.ts                     # 1200×740 HTML5 Canvas PNG exporter
        ├── guestbook.ts                          # Seeded reviews, cyclic window, rating summary
        └── guestbook.test.ts                     # 4 unit tests for carousel & guestbook validation
```

---

## Component & Utility Reference

| Module | Type | Responsibility |
| :--- | :---: | :--- |
| `src/components/AmbientMusicToggle.tsx` | Component | Manages scroll listeners, `ChristmasAmbientEngine` lifecycle, solid-pine toggle button & animated gold equalizer bars |
| `src/components/SnowfallOverlay.tsx` | Component | Renders pre-baked radial flake sprites across `z-10` and `z-30` canvases inside a single `requestAnimationFrame` loop |
| `src/components/ResilientImage.tsx` | Component | Applies `referrerPolicy="no-referrer"` and renders a styled evergreen gradient + coffee icon fallback on image error |
| `src/components/OrderDrawer.tsx` | Component | Handles in-café ordering (`Serve at My Table` / `Counter Pickup`), item steppers, `MERRY20` discount, and order confirmation |
| `src/components/Modals.tsx` | Component | Exports `MenuItemModal` (sticky Reserve + Buy Now bar) and `VisitModal` (with GSAP `FestiveConfirmationCard`) |
| `src/utils/interactions.ts` | Utility | Pure helpers: `computeCardTilt`, `filterMenuItems`, `formatPrice`, `getDiscountedPrice`, `validateVisitForm`, `addItemToCart`, `updateCartItemQuantity`, `getCartTotals`, `validateOrderForm` |
| `src/utils/christmasAudio.ts` | Utility | `ChristmasAmbientEngine`, `CAROL_BARS`, `CHIME_SCALE_MIDI`, `midiToFreq`, `getCarolBarForIndex`, `shouldTriggerScrollChime`, `getAmbientToggleCopy` |
| `src/utils/postcard.ts` | Utility | `POSTCARD_THEMES`, `POSTCARD_HEADLINES`, `POSTCARD_STAMPS`, `validatePostcard`, `formatPostcardText`, `buildPostcardShareUrl`, `parsePostcardFromSearch` |
| `src/utils/postcardCanvas.ts` | Utility | `downloadPostcardPng` — renders postcard artwork, parchment body, postal stamp, and optional promo bar to PNG |
| `src/utils/guestbook.ts` | Utility | `INITIAL_GUESTBOOK_ENTRIES`, `stepCarouselIndex`, `getVisibleWindowIndices`, `validateGuestbookForm`, `createGuestbookEntry`, `computeAverageRating` |
| `src/utils/snowfall.ts` | Utility | `createSeededRandom`, `getSnowflakeCountForViewport`, `createSnowflakes`, `stepSnowflake` |

---

## Getting Started & Scripts

### Prerequisites

- **Node.js** `20+` (or compatible runtime) and **npm** (or **Bun**, lockfile included as `bun.lock`).

### Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the development server on http://localhost:3000
npm run dev

# 3. Type-check the codebase
npm run lint

# 4. Run all deterministic unit tests (node:test via tsx)
npx --yes tsx --test src/utils/*.test.ts

# 5. Build for production (outputs to dist/ and copies src/assets/)
npm run build

# 6. Preview the production bundle
npm run preview
```

### Available `package.json` Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| **`dev`** | `vite --port=3000 --host=0.0.0.0` | Runs Vite dev server bound to port `3000` |
| **`build`** | `vite build` | Bundles app into `dist/` and copies `src/assets/` via custom Vite plugin |
| **`preview`** | `vite preview` | Serves the production build locally |
| **`lint`** | `tsc --noEmit` | Runs TypeScript type-checking with zero emit |
| **`clean`** | `rm -rf dist server.js` | Removes build output artifacts |

---

## Unit Testing Summary

Core domain logic is decoupled from React components and verified using Node's built-in test runner (`node:test` + `node:assert/strict`) executed via `tsx`.

| Test Suite | Tests | Coverage Focus | Status |
| :--- | :---: | :--- | :---: |
| `src/utils/christmasAudio.test.ts` | **5** | MIDI-to-frequency math, *Jingle Bells* opening & wrap, chime scale cycling, scroll distance/interval gating, 3-state toggle labels | Passing |
| `src/utils/interactions.test.ts` | **6** | 3D card tilt clamping, menu filtering, cent-accurate discounts, reservation validation, cart arithmetic & order validation | Passing |
| `src/utils/guestbook.test.ts` | **4** | Cyclic carousel stepping, visible slide window slicing, guestbook validation, entry creation & average rating summary | Passing |
| `src/utils/postcard.test.ts` | **3** | Postcard field validation, formatted greeting text with optional `MERRY20`, share URL round-trip & invalid-param fallback | Passing |
| `src/utils/snowfall.test.ts` | **3** | Viewport-scaled flake counts, deterministic seeded generation, downward drift & seamless edge wrapping | Passing |
| **Total** | **21** | **All pure logic modules covered** | **21 / 21 Passing** |

---

## Accessibility & Performance Safeguards

| Concern | Implementation |
| :--- | :--- |
| **Reduced Motion** | `usePrefersReducedMotion` disables Lenis smooth scroll, GSAP scroll triggers, snowfall RAF loop (renders static frame), fairy-light twinkle, and equalizer bar animations |
| **Keyboard & Screen Readers** | Native `<button>`, `<label>`, `aria-pressed`, `aria-expanded`, `aria-live="polite"`, `role="dialog"`, `aria-roledescription="carousel"`, ArrowLeft/ArrowRight navigation, Escape closes all modals/drawers |
| **Touch Target Ergonomics** | Primary mobile controls sized cleanly (`h-10` to `h-11`), sticky `Reserve a Table` & `Buy Now` footer in `MenuItemModal`, 2-up compact mobile menu grid |
| **Modal Scrolling with Lenis** | `data-lenis-prevent` on modal/drawer backdrops and scroll regions prevents Lenis wheel interception; `.no-scrollbar` hides visual scrollbar chrome while preserving smooth wheel/touch scroll |
| **Horizontal Overflow Control** | `overflow-x: clip` on `html`, `body`, root shell, and every section avoids accidental horizontal scrolling while keeping sticky positioning intact |
| **GPU & Frame Budget** | Compositor-only animations (`transform`, `opacity`), pre-baked offscreen flake sprites, single snowfall `requestAnimationFrame`, DPR capped at `1.5x`, opaque-tinted scrolled header (`bg-[#071611]/95`) |
| **Image Resilience** | Lazy loading for below-the-fold imagery, `fetchPriority="high"` for Hero, `referrerPolicy="no-referrer"`, and `ResilientImage` fallback UI |

---

## Environment & Build Configuration

| File / Setting | Purpose |
| :--- | :--- |
| **`.env.example`** | Defines placeholder keys (`GEMINI_API_KEY`, `APP_URL`) inherited from the AI Studio template. No secrets are required to run this frontend experience. |
| **`vite.config.ts` → `copy-unbundled-src-assets`** | Custom `closeBundle` build plugin that copies `src/assets/` into `dist/src/assets/` so root-relative `/src/assets/images/...` URLs resolve reliably in production builds. |
| **`vite.config.ts` → `optimizeDeps`** | Pre-bundles `react`, `react-dom`, `react-dom/client`, and `lucide-react` at boot to prevent split React dependency hashes when HMR is disabled. |
| **`vite.config.ts` → `DISABLE_HMR`** | Respects `DISABLE_HMR=true` in managed preview containers by turning off HMR and file watching. |
| **`.gitignore` / `.playwright-cli/`** | Keeps temporary browser automation screenshots and logs out of source control. |

---

## License

Built as the **Merry Christmas Café** interactive web experience.
`© 2026 Merry Christmas Café. All rights reserved.`
