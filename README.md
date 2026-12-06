# ViyahPlanner

**One shared place for every guest, every function.**

ViyahPlanner is a guest and RSVP management app built for **multi-event Pakistani weddings**: the dholki, mehndi, baraat and walima (plus any custom function such as a shandi or reception). Organizers manage guests, invitations, seating, budget and check-in. Guests reply from a phone with no account. Door staff scan QR codes. Caterers see a final headcount.

It is a **frontend-only** React single-page application. There is no backend: Zustand stores persisted in the browser's `localStorage` act as the database.

---

## Table of contents

1. [The idea behind the project](#1-the-idea-behind-the-project)
2. [Who uses it](#2-who-uses-it)
3. [Features](#3-features)
4. [Tech stack](#4-tech-stack)
5. [Getting started](#5-getting-started)
6. [Routes](#6-routes)
7. [Project structure](#7-project-structure)
8. [Architecture and data](#8-architecture-and-data)
9. [Authentication and permissions](#9-authentication-and-permissions)
10. [Localization and RTL (English and Urdu)](#10-localization-and-rtl-english-and-urdu)
11. [Design system](#11-design-system)
12. [Accessibility and HCI decisions](#12-accessibility-and-hci-decisions)
13. [Navigation, shortcuts and the guided tour](#13-navigation-shortcuts-and-the-guided-tour)
14. [Offline, PWA and deployment](#14-offline-pwa-and-deployment)
15. [Testing and quality checks](#15-testing-and-quality-checks)
16. [Team rules (conventions)](#16-team-rules-conventions)
17. [Known limitations](#17-known-limitations)
18. [Roadmap](#18-roadmap)
19. [Further documentation](#19-further-documentation)

---

## 1. The idea behind the project

### The problem

A Pakistani wedding is rarely one event. Families host several functions over days, each with a different venue, date, capacity and guest list. A cousin may be invited to the mehndi and the walima but not the baraat. Households arrive as a unit with children and unannounced plus-ones. Invitations travel through WhatsApp, replies arrive as voice notes and "InshaAllah we'll try", and the final headcount lives in someone's head or a messy spreadsheet. On the day, the door has a paper list.

The people involved range from a bride in her twenties to grandparents in their seventies, so the tool must work in **Urdu and English**, read right-to-left, and be usable by relatives who are not comfortable with technology.

### The approach

ViyahPlanner treats the wedding as **a set of functions and a set of households**, with an invitation record linking each household to each function. From that single model it derives everything else: RSVP counts, seating, catering headcount, budget per head, and check-in.

Design principles:

- **One source of truth.** Every screen reads the same guest and event stores, so a reply on the RSVP page immediately updates the dashboard, seating warnings, vendor headcount and check-in numbers.
- **Per-function thinking.** Guests, seating tables and capacity are all scoped to a function, not to "the wedding".
- **Zero-friction guests.** A guest opens a link, sees an animated envelope, and replies with one tap. No login, no app install.
- **Culturally fitted.** Urdu and RTL are first-class, the four classic functions have bespoke artwork, and WhatsApp (the real invitation channel) is the sending mechanism.
- **Accountable collaboration.** Several family members help plan. An owner decides what co-organizers may do, and every shared change lands in an activity log.
- **Accessible by default.** Status is never colour alone, every drag action has a non-drag alternative, and motion and 3D respect user preferences.

### What this project is, and is not

This is a high-fidelity **prototype**. It demonstrates the product, the interaction design and the architecture. It is deliberately shaped so a real API and real-time sync could replace the stores without rewriting screens, but today there is no server, no real accounts across devices, and no real message sending. See [Known limitations](#17-known-limitations).

---

## 2. Who uses it

| Persona | How they use it | Where |
|---|---|---|
| **Owner** (bride, groom or family lead) | Full control: guests, events, invitations, seating, budget, team, settings | `/app/*` |
| **Co-organizer** (family and friends helping) | Same tools, limited by permissions the owner grants | `/app/*` |
| **Guest** | Opens an invitation link, watches the envelope open, replies per function, asks for a plus-one, adds photos | `/rsvp/:token`, `/rsvp/:token/photos` |
| **Door staff** | Scans guest QR codes, works even when the connection drops | `/checkin` |
| **Vendor** (caterer) | Sees the final headcount per function | `/app/vendor` |

The in-app **Demo menu** (bottom corner) jumps between these four ways of using the product and starts the guided tour.

---

## 3. Features

### Guests
- Guest list with households, side (bride or groom), tags (`family`, `friends`, `vip`, `elders`), dietary notes and "needs accommodation" flag.
- Searchable, sortable table (TanStack Table) and a guest profile drawer that opens from anywhere.
- **CSV import** (PapaParse) and CSV export.
- **Duplicate detection and merge.**
- **WhatsApp number validation**: required, digits only, length checked per selected country (`src/lib/phone.ts`); stored as `+<dial> <national digits>`. Legacy values like `0300-1234567` still parse.
- Add and edit dialogs are global, so the dashboard, table and drawer can all trigger them.

### Events (functions)
- The four classic functions (dholki, mehndi, baraat, walima) with original illustrated artwork, plus **custom "Other" functions** the organizer names.
- Date, venue and capacity per function, event detail pages, and an **event switcher** to scope views to one function or all.
- Events are always displayed through `eventLabel(e, t)` so custom names are preserved.

### Invitations
- **Card designer** with templates, themes (`sage`, `blush`, `ink`) and bilingual text.
- **Live word and character counters** with enforced limits so text always fits the card (names 5 words / 48 code points; invitation message 40 words / 260 code points per language; venue 12 words / 90 code points).
- **Upload a custom invitation image** (JPG/PNG/WebP, compressed and stored locally) and switch back to templates.
- **Printable invitation** (`/app/invitations/print`).
- **WhatsApp links**: ViyahPlanner prepares a pre-filled chat; the organizer sends it manually.
- **Reminders** with history, and a distinct three-note audio cue plus visual confirmation.
- Per-guest **QR codes** (`qrcode.react`) used by check-in.

### Guest RSVP (no login)
- Opens with a staged **envelope animation** (seal breaks, flap opens, card rises, card comes forward, envelope drops away). A WebGL version (`Envelope3D`) and a CSS fallback (`EnvelopeReveal`) both exist; their sequence lengths (`OPEN_SECONDS` and `SEQ`) must stay equal.
- Starts **neutral**: no Yes/No is pre-selected, and the guest only sees functions they are invited to.
- One-tap replies per function, adults and children counts, and a **plus-one request** (free text; the organizer decides).
- Language switch (English/Urdu) and larger text option.
- Submissions go through `respond()` in the guest store, updating dashboard, check-in numbers and the activity log.
- **Guest photo page** (`/rsvp/:token/photos`).

### Seating
- Per-function hall plan with tables of several shapes (`round`, `long`, `sofa`, `chairs`, `couple`) and stage/decor items (round, long, elevated stage).
- **Drag and drop** (`@dnd-kit`) for tables and guests, plus a **no-drag alternative** ("Seat at" menu).
- Capacity warnings, auto-generation of tables, a guest tray, a table drawer, a seating summary, and 2D and **3D hall views** (Three.js).
- Quick actions on hover or focus (always visible on touch), confirmation before delete.
- **Printable seating chart and place cards** (`/app/seating/print`) and CSV export.

### Check-in
- Camera QR scanning (`@yudiel/react-qr-scanner`, with a bundled ZXing WASM reader for offline use).
- Manual lookup, live arrival counts, optional **sound and vibration** feedback, and an **offline banner**.

### Budget, checklist, vendor view, photos
- **Budget**: per-head food cost, other costs, and gifts.
- **Checklist**: wedding task list.
- **Vendor view**: final headcount per function for caterers.
- **Photo wall**: organizer and guest views; small local copies capped at 24.

### Team and collaboration
- Invite members, assign roles, and let the owner toggle co-organizer permissions with a **permission matrix**.
- **Activity log** and an activity chart; every shared change is recorded.
- **Live simulator** (optional) that fakes other people replying so the dashboard moves during a demo.

### Dashboard and search
- Dashboard with RSVP donut and bar charts, capacity meters, activity chart and a "next function" card.
- **Global search** (`Ctrl+K`) across guests and pages.

### Landing page, motion and 3D
- Public marketing page with a 3D hero (instanced petals and line mandala), scroll-linked motion (GSAP ScrollTrigger and Lenis), illustrated hover-expanding event cards and route transitions.
- Falls back to a static SVG hero without WebGL, with reduced motion, or with data-saver on.

### Platform extras
- English and Urdu with automatic RTL, sound and vibration feedback (toggle in Settings), keyboard shortcuts, undo toasts on deletes, help page with a ticket form, PWA manifest and service worker, and a **floating organizer menu**.

### Floating organizer menu
The organizer navigation is a rounded, floating panel rather than a fixed sidebar:

- Opens as a card inset from the screen edge, with the nav links, a "Viewing as" switcher and the Check-in link.
- A round button in its header **minimizes** it into a small circular button; clicking that button expands it again.
- On large screens the page content shifts to make room while the panel is open and uses the full width when minimized.
- On small screens it starts minimized, shows a dimmed backdrop when open, and closes on backdrop tap, `Esc`, or navigation.
- Open/minimized state is stored as `menuOpen` in `src/stores/uiStore.ts` and persisted. The menu stays open while the guided tour runs.
- Implemented in `src/layouts/OrganizerLayout.tsx` with styles in `src/styles/globals.css` (`.float-menu`, `.float-fab`). It uses logical properties (`start-3`) so it mirrors in Urdu.

---

## 4. Tech stack

| Area | Technology |
|---|---|
| UI | React 19, TypeScript |
| Build | Vite 8, `@vitejs/plugin-react` |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`) plus project CSS and design tokens |
| Routing | React Router 7 (`createBrowserRouter`, lazy routes) |
| State | Zustand 5 with `persist` middleware (localStorage) |
| Forms | React Hook Form, Zod, `@hookform/resolvers` |
| i18n | i18next, react-i18next (English, Urdu) |
| Drag and drop | `@dnd-kit/core`, `@dnd-kit/utilities` |
| 3D | Three.js, `@react-three/fiber` |
| Motion | GSAP (ScrollTrigger), Lenis, `motion` |
| Tables | TanStack React Table |
| QR | `@yudiel/react-qr-scanner` (scan), `qrcode.react` (generate) |
| CSV | PapaParse |
| UI primitives | Radix UI (Dialog, Tabs), class-variance-authority, clsx, tailwind-merge |
| Icons | Phosphor Icons |
| Toasts | Sonner |
| Fonts | Cormorant Garamond, Manrope Variable, Noto Nastaliq Urdu, Noto Naskh Arabic Variable (via Fontsource) |

Package manager: **pnpm** (`pnpm-lock.yaml` is committed). Path alias: `@` maps to `src`.

---

## 5. Getting started

### Requirements
- A current Node.js LTS (**Node 22+** if you want to run the unit test command below)
- [pnpm](https://pnpm.io/)

### Install and run (Windows PowerShell, macOS, Linux)

```bash
pnpm install
pnpm dev
```

Open <http://localhost:5173>.

### Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Start the Vite dev server |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm build` | Type check, then production build into `dist/` |
| `pnpm preview` | Serve the production build locally |

### First run

1. Visit `/login` and create an account (owner, co-organizer or vendor). The landing page and organizer app require sign-in.
2. Explore `/app`. The app starts with **seeded demo data** (a sample wedding with guests, four functions, tables and activity).
3. Open the **Demo menu** (bottom corner) and choose **Start guided tour** for an 18-step walkthrough.
4. Design system preview: `/styleguide`.

### Resetting the demo

Settings includes a reset that restores every store to its seed data. Language and text size are preferences and are kept. You can also clear the site's localStorage in your browser's dev tools.

---

## 6. Routes

Defined in `src/app/router.tsx`. Every page is lazy-loaded with `React.lazy` and shown through `Suspense` with `PageFallback`.

| Route | Purpose | Access |
|---|---|---|
| `/login` | Sign in or sign up | Public |
| `/` | Marketing landing page | Signed in |
| `/help` | Help centre and support tickets | Signed in |
| `/app` | Organizer dashboard | Signed in |
| `/app/guests` | Guest management | Signed in |
| `/app/events` | Wedding functions | Signed in |
| `/app/events/:eventId` | Function detail | Signed in |
| `/app/invitations` | Invitations, card designer, reminders | Signed in |
| `/app/invitations/print` | Printable invitation | Signed in |
| `/app/seating` | Seating planner | Signed in |
| `/app/seating/print` | Printable chart and place cards | Signed in |
| `/app/vendor` | Vendor (caterer) view | Signed in |
| `/app/budget` | Budget and costs | Signed in |
| `/app/checklist` | Wedding checklist | Signed in |
| `/app/photos` | Organizer photo wall | Signed in |
| `/app/team` | Team, permissions, activity log | Signed in |
| `/app/settings` | Settings | Signed in |
| `/app/help` | Help inside the organizer layout | Signed in |
| `/rsvp/:token` | Guest RSVP page | Public |
| `/rsvp/:token/photos` | Guest photo page | Public |
| `/checkin` | QR check-in | Public |
| `/styleguide` | Design system preview | Public |
| `*` | Not found | Public |

Layouts live in `src/layouts/`: `RootLayout`, `MarketingLayout`, `OrganizerLayout`, `GuestLayout`, `CheckInLayout`.

---

## 7. Project structure

```
viyahplanner/
├── docs/                     HCI-UPGRADE.md, PRESENTATION.md
├── public/                   icons, manifest, sw.js, _redirects, art/*.svg, wasm/zxing_reader.wasm
├── src/
│   ├── app/                  main.tsx, App.tsx, router.tsx, providers.tsx
│   ├── components/
│   │   ├── ui/               shared primitives (Button, Dialog, Drawer, Form, Badge, Calendar, ...)
│   │   ├── shared/           app-level components (cards, search, guest drawer, charts, RSVP bits, ...)
│   │   └── three/            3D scenes (HeroScene, Envelope3D, Hall3D, StaticHero)
│   ├── features/             checkin, collaboration, events, guests, seating, shortcuts, tour
│   ├── pages/                one folder per route (landing, dashboard, guests, events, invitations,
│   │                         rsvp, seating, checkin, collaboration, vendor, budget, checklist,
│   │                         photos, settings, help, login, styleguide)
│   ├── layouts/              route-level layouts
│   ├── stores/               Zustand stores (see below)
│   ├── lib/                  domain logic and utilities
│   ├── hooks/                useDirection, useOnline, useReducedMotion, useSmoothScroll, ...
│   ├── data/                 seed/demo data
│   ├── i18n/                 setup and locales (en, ur, cards.en, cards.ur)
│   ├── styles/               tokens.css, globals.css, fonts.css
│   └── types/index.ts        shared domain types
├── tests/cardLimits.test.mjs
├── index.html, vite.config.ts, tsconfig.json, vercel.json, package.json, pnpm-lock.yaml
```

### Key files

- `src/app/providers.tsx`: i18n provider, language and direction sync, text-size setting, global interaction feedback, toaster.
- `src/lib/`: seating logic, CSV, dates, permissions, phone numbers, photos, statistics, money, invitations, activity logging, card styles and limits, feature capabilities (`capabilities.ts`), demo reset (`resetDemo.ts`).
- `src/components/ui/`: build new screens from these. If a control is missing, add it here, not inside a page.

---

## 8. Architecture and data

### State

All state lives in Zustand stores under `src/stores/`, persisted to `localStorage`:

| Store | Holds |
|---|---|
| `guestStore` | Guests, invitations and RSVPs; `respond()` for guest replies |
| `eventStore` | Wedding functions and the active function filter |
| `weddingStore` | Couple names, date, invitation text, card theme and custom card |
| `seatingStore` | Tables, hall items and assignments per function |
| `budgetStore`, `checklistStore`, `photoStore` | Budget, tasks, photos |
| `checkinStore` | Check-in records |
| `activityStore` | The activity log |
| `sessionStore` | Current user, people, co-organizer permissions |
| `authStore` | Local accounts and sign-in |
| `uiStore` | Language, text size, feedback, tour, search, dialogs, floating menu |
| `helpStore` | Help tickets |

Because the browser is the database, changing a persisted key or stored shape can break existing users' data. Treat store shapes as an API.

### Domain model (`src/types/index.ts`)

- `Guest`: name, household, phone, side, tags, per-event `invites`, dietary, stay, sent/reminded/responded timestamps, `plusOne`.
- `Invite`: `eventId`, `status` (`confirmed`, `pending`, `declined`), `adults`, `children`.
- `WeddingEvent`: `kind` (`dholki`, `mehndi`, `baraat`, `walima`, `other`), title, date, venue, capacity.
- `SeatTable` and `HallItem`: event-scoped tables and decor with hall-floor coordinates.
- `Activity`: actor, action, target, timestamp.
- `Person` and `Role`: `owner` or `co-organizer`. `Permission`: `invite`, `seating`, `delete`, `settings`.

### Principles

- Every guest mutation goes through `useGuests` so it is logged.
- Every shared change writes to the activity log (`src/lib/activity.ts`). Permission changes are logged as `perm:<key>:on|off` so the sentence is rendered in the viewer's language.
- Screens depend on stores through hooks, so the stores can later be swapped for an API and websockets.

---

## 9. Authentication and permissions

**Accounts** (`authStore`): sign up and sign in with name and password, with passwords stored as a salted SHA-256 hash in localStorage. Password rules: 8 to 64 characters, upper and lower case, a digit, a symbol, no spaces (live checklist in the form). Passkey, fingerprint and face sign-in use the browser's WebAuthn APIs where supported, and Google sign-in is simulated.

> This is **prototype-grade, client-side authentication**. It does not protect data from anyone with access to the browser, and accounts do not sync across devices. Do not use real credentials or real guest data.

**Roles and permissions** (`sessionStore`, `lib/permissions.ts`): the owner can do everything. For co-organizers, the owner toggles `invite`, `seating`, `delete` and `settings` on the Team page. Always check capability with `useSession().can('permission')`, never with `user.role`.

---

## 10. Localization and RTL (English and Urdu)

- Languages: `en` and `ur`. `src/app/providers.tsx` syncs the selected language with i18next and sets the document `lang` and `dir` (`rtl` for Urdu).
- Locale files are in `src/i18n/locales/`: `en.json`, `ur.json`, plus `cards.en.json` and `cards.ur.json` for invitation card text.
- Every user-facing string uses `t('key')` and must exist in both languages.
- Urdu display text uses Noto Nastaliq Urdu; Urdu UI text uses Noto Naskh Arabic.
- Use **logical** Tailwind utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `border-s`). Avoid `ml-`, `pl-`, `left-`. The single exception is the seating hall-floor drawing, which uses fixed left-to-right coordinates.
- Direction-sensitive icons use `rtl:-scale-x-100`.

---

## 11. Design system

- All colours, fonts, radii and motion are defined in **`src/styles/tokens.css`** (a Tailwind `@theme` block). Never hard-code hex values in components.
- Palette: ivory and paper neutrals, **sage** greens, **gold** accents (gold 500 for rules and icons only; gold 700 for text), rose, blush and terracotta accents, plus mist, pearl and champagne for card palettes.
- Typography: Cormorant Garamond for display, Manrope for UI, with Urdu stacks as above.
- Ornamental styles (`.surface-ornate`, `.sidebar-ornate`, `.diamond-rule`) are defined in `src/styles/globals.css`.
- Preview everything at `/styleguide`.

---

## 12. Accessibility and HCI decisions

- **Status is never colour alone**: use `RsvpBadge`.
- **Keyboard**: skip link, focus moves to `<main>` on navigation, dialogs and drawers via Radix, global shortcuts.
- **Drag and drop has an equivalent**: the "Seat at" menu.
- **Destructive actions** use `ConfirmDialog` and offer **undo toasts**.
- **Reduced motion, no WebGL and data-saver** switch the landing to a static hero and the RSVP to a CSS envelope (`useCan3D()`, `useReducedMotion`).
- **Large text** option for older relatives scales the whole interface.
- **Input constraints and live counters** prevent errors (card text limits, seat capacity bounds, phone rules).
- **Multimodal feedback**: soft tap sound, success chimes, vibration, toasts. Sound is optional and never the only indicator; mute it in Settings.
- Details, rationale and a test script are in [`docs/HCI-UPGRADE.md`](docs/HCI-UPGRADE.md).

---

## 13. Navigation, shortcuts and the guided tour

### Keyboard shortcuts
- `Ctrl/Cmd + K` or `/`: global search
- `?`: shortcuts list
- `g` then a letter: go to a page: `d` dashboard, `g` guests, `e` events, `i` invitations, `s` seating, `v` vendor, `b` budget, `l` checklist, `p` photos, `t` team, `o` settings, `c` check-in
- Shortcuts are ignored while typing in a field or when a dialog is open.

### Guided tour
An 18-step animated walkthrough (English and Urdu) with a spotlight that moves to real controls while the page stays clickable. Arrow keys move, `Esc` exits. Start it from the Demo menu. One step turns on simulated live replies so the dashboard moves.

---

## 14. Offline, PWA and deployment

- **PWA**: `public/manifest.webmanifest`, icons, and a service worker (`public/sw.js`, cache `viyah-v2`) that caches the app shell and assets, and falls back to the cached shell for navigation offline. The service worker is active in **production builds only**.
- **Offline check-in**: wedding data is already in the browser. **Open Check-in once while online** so its scanner code is cached.
- **Deploy**: run `pnpm build` and deploy the contents of `dist/` to any static host. `vercel.json` and `public/_redirects` (Netlify) rewrite all paths to `index.html`, so deep links like `/rsvp/:token` survive a refresh. Do not remove these rewrites.

---

## 15. Testing and quality checks

```bash
pnpm typecheck
pnpm build
node --experimental-strip-types --test tests/cardLimits.test.mjs   # Node 22+
```

- `tests/cardLimits.test.mjs` covers the invitation word/character limits.
- Before merging, run `pnpm typecheck` and `pnpm build`. Some batches after 0.1.0 were edited without running them.
- Manual checks worth doing for any UI change: English and Urdu (RTL), mobile width, keyboard navigation, reduced motion on, and a print preview for printable pages.

---

## 16. Team rules (conventions)

1. Colours, fonts, radii and motion live in `src/styles/tokens.css`. Never hard-code a hex value in a component.
2. Use logical utilities only (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `border-s`), never `ml-`, `pl-` or `left-`, so Urdu (RTL) works.
3. Every user-facing string goes through `t('key')` and is added to both `en.json` and `ur.json` (and the card locale files where relevant).
4. Build from `src/components/ui`. If a component is missing, add it there, not inside a page.
5. Status is never colour alone: use `RsvpBadge`.
6. Every guest mutation goes through `useGuests` so it lands in the activity log.
7. Destructive actions use `ConfirmDialog`. Permission checks use `useSession().can(...)`, never `user.role`.
8. Anything that changes shared data writes to the activity log. Permission changes are logged as `perm:<key>:on|off`.
9. The seating hall floor is the one place `left`/`top` styles are allowed. Every drag action needs a no-drag equivalent.
10. Display events with `eventLabel(e, t)` so custom "Other" function names are preserved.
11. Respect 3D and motion fallbacks (`lib/capabilities.ts`, `useReducedMotion`).
12. Keep the two envelope sequence lengths equal (`SEQ` in `EnvelopeReveal.tsx`, `OPEN_SECONDS` in `Envelope3D.tsx`) and keep both the WebGL and CSS versions working.
13. WhatsApp numbers are required, digits only, and validated per country via `src/lib/phone.ts`; keep legacy values parsing.
14. Keep changes scoped. Preserve existing behavior and visual language; avoid broad refactors.

---

## 17. Known limitations

- **No backend.** Data is per browser and per device. Nothing syncs between phones.
- **Authentication is client-side only** and not secure; the "viewing as" switcher and simulated Google sign-in are demo aids.
- **"Real-time" is simulated** by a timer (the live simulator).
- **WhatsApp**: the app opens a pre-filled chat; it does not send messages.
- **Photo wall** stores small local copies, capped at 24.
- **Offline check-in** is read and write on one device only. Merging check-ins from several phones needs a backend.
- **Uploaded invitation artwork** is stored locally, replaces template artwork, and guest-specific text is not composited over it.
- **CSV import** does not enforce the phone rules, and `other` in the CSV events column invites a guest to every "Other" function.
- **Seating CSV filenames** use the event kind, so several "Other" functions produce the same filename.
- **Waitlist** for full functions is not built.
- Audio needs a user gesture and browser support; vibration is device-dependent.
- Illustrations are vector art, not photographs.

---

## 18. Roadmap

- Real backend with accounts and per-user sessions
- Real-time sync (websockets or a service such as Supabase Realtime)
- WhatsApp Business API for sending
- Payments and vendor invoicing
- Photo storage and moderation
- Multi-device check-in merging
- Waitlist for full functions
- Figma designs for the six key screens (landing, dashboard, guest list, event detail, RSVP, seating) using the tokens in `src/styles/tokens.css`

---

## 19. Further documentation

- [`docs/PRESENTATION.md`](docs/PRESENTATION.md): feature-to-screen map, about six-minute demo order, how to talk about "real-time", limitations slide, and a usability test script for relatives aged 50+.
- [`docs/HCI-UPGRADE.md`](docs/HCI-UPGRADE.md): HCI rationale, demo steps, design decisions, prototype boundaries and verification.