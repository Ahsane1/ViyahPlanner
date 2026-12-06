# ViyahPlanner (frontend only)

Guest and RSVP manager for multi-event Pakistani weddings. No backend: Zustand stores with localStorage act as the database.

## Run (Windows PowerShell)

    pnpm install
    pnpm dev

Open http://localhost:5173. Design system preview: /styleguide. Organizer app: /app.

## Rules for the team

1. Colours, fonts, radii and motion live in `src/styles/tokens.css`. Never hard-code a hex value in a component.
2. Use logical utilities only (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `border-s`), never `ml-`/`pl-`/`left-`, so Urdu (RTL) works.
3. Every user-facing string goes through `t('key')` and is added to both `src/i18n/locales/en.json` and `ur.json`.
4. Build from `src/components/ui`. If a component is missing, add it there, not inside a page.
5. Status is never colour alone: use `RsvpBadge`.
6. Every guest mutation goes through `useGuests` so it lands in the activity log.
7. Destructive actions use `ConfirmDialog`. Co-organizer restrictions use `useSession().can(...)`. The owner decides what co-organizers can do on the Team page (`coPermissions`), so never check `user.role` directly for a permission.
8. Anything that changes shared data writes to the activity log. Seating, team and permission changes already do. Permission changes are logged as `perm:<key>:on|off` so the sentence follows the language (see `lib/activity.ts`).
9. The hall floor in `features/seating` is a drawing with fixed left-to-right coordinates, so it is the one place `left`/`top` styles are allowed. Every drag action needs a no-drag equivalent (the "Seat at" menu).

## Phases

- [x] Phase 0: foundation (this commit)
- [x] Phase 1: Dashboard, Guests, Events, global search (Ctrl+K), event switcher, guest drawer
- [x] Phase 2: Invitations (design, WhatsApp links, reminders), no-login RSVP with envelope, Check-in with QR
- [x] Phase 3: Seating (dnd-kit, per-function tables, capacity warnings), Team (permissions, activity log), Settings
- [x] Phase 4: 3D hero and envelope (react-three-fiber), GSAP + Lenis landing, page transitions, lazy routes, deploy config

## Phase 4 notes

- **3D**: `components/three`. `HeroScene` (instanced petals + line mandala), `Envelope3D` (guest invitation). Both are lazy chunks, dpr capped at 1.5, paused when off-screen, and colours are read from `tokens.css` via `lib/tokens.ts`.
- **Fallbacks**: `useCan3D()` (`lib/capabilities.ts`) is false without WebGL, with `prefers-reduced-motion`, or with data-saver. The landing then shows `StaticHero` (flat SVG) and the RSVP page shows the CSS envelope.
- **Scroll motion**: GSAP ScrollTrigger + Lenis on the landing page only (`hooks/useSmoothScroll.ts`). Reveals are `data-reveal`, `data-hero`, `data-line`, `data-parallax` attributes.
- **Route transitions**: `PageTransition` in the organizer layout; focus moves to `<main>` and scroll resets on every navigation.
- **Routes** are code-split with `React.lazy`; `PageFallback` is the loading state.
- **Deploy**: `vercel.json` and `public/_redirects` (Netlify) rewrite all paths to `index.html`, so `/rsvp/:token` links work on refresh. Run `pnpm build` and deploy `dist/`.
- `@react-three/drei` was not needed and is not installed.

## Phase 5 additions

New pages: Vendor view, Budget (per-head food cost, other costs, gifts), Checklist, Photo wall (organizer and guest), printable seating chart and place cards, printable invitation.
Also: Demo menu (view as organizer, guest, door staff or vendor), animated guided tour (18 steps, spotlight, English and Urdu), keyboard shortcuts (`?` for the list), undo toasts on deletes, plus-one request on the RSVP form, reminder history, sound and vibration on check-in (Settings), offline banner on check-in, PWA manifest and service worker (production build only).

- Open Check-in once while online so its scanner code is cached for offline use. Wedding data is already stored in the browser.
- `docs/PRESENTATION.md` has the feature-to-screen table, demo order, limitations slide and usability test script.
- Not built: waitlist for full functions.

## HCI enhancement release

See [`docs/HCI-UPGRADE.md`](docs/HCI-UPGRADE.md) for implemented changes, HCI mapping, test results, prototype limitations and a step-by-step presentation demonstration. Run the word-limit tests on Node 22+ with `node --experimental-strip-types --test tests/cardLimits.test.mjs`. No new dependencies were introduced.
