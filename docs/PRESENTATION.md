# Presentation support

## Proposal feature to screen map

| Proposal feature | Where it lives | Route |
|---|---|---|
| Guest list, tags, import, duplicate merge | Guests | `/app/guests` |
| Multi-function events, capacity | Events | `/app/events` |
| Invitations, WhatsApp links, QR | Invitations | `/app/invitations` |
| Reminder messages and history | Invitations > Reminders | `/app/invitations` |
| One-tap RSVP, Urdu, plus-one request | Guest page | `/rsvp/:token` |
| Seating per function, capacity warnings | Seating | `/app/seating` |
| Printable seating chart and place cards | Seating print | `/app/seating/print` |
| Check-in, QR, offline banner | Check-in | `/checkin` |
| Roles, permissions, activity log | Team | `/app/team` |
| Vendor view (final headcount for caterers) | Vendor view | `/app/vendor` |
| Budget per head, gifts | Budget | `/app/budget` |
| Task checklist | Checklist | `/app/checklist` |
| Guest photo wall | Photo wall, guest page | `/app/photos`, `/rsvp/:token/photos` |
| Print-ready invitation | Invitation print | `/app/invitations/print` |

## Demo order (about 6 minutes)

Press the **Demo** button (bottom corner) and choose **Start guided tour**. It is an 18-step animated walkthrough in the order a first-time organizer works: welcome, menu, dashboard, search, functions, guest list, invitations, the guest's envelope and RSVP, live replies, seating, budget, checklist, team, vendor view, check-in, photos, settings, finish. A spotlight glides to each real control and the page stays clickable. Arrow keys move, Esc leaves. On the live-replies step, a button turns on simulated guest replies so the dashboard moves while you talk.

## What to say about "real-time"

There is no backend. Shared state is a Zustand store persisted in the browser, and other people's activity is simulated by a timer. Say this on the slide. The architecture (stores behind hooks, every mutation logged) is shaped so a real API and websockets replace the store without touching screens.

## Limitations and future work (slide)

- Real backend, accounts and per-user sessions (the demo "viewing as" switcher is fake auth).
- Real real-time sync (websockets or a service such as Supabase Realtime).
- WhatsApp Business API for sending, instead of opening a prefilled chat.
- Payments and vendor invoicing.
- Photo wall with real storage and moderation. The demo keeps small copies in the browser, capped at 24.
- Offline check-in is read and write on this device only. Merging check-ins from several phones needs a backend.
- Waitlist for full functions (not built).

## Usability test script (3 or 4 relatives aged 50+)

Give each person a phone and the guest link. Do not help. Note where they hesitate.

1. "You received this invitation. Open it." (Is the envelope button found?)
2. "Say you will come to the Mehndi and the Walima, but not the Baraat."
3. "Tell the family you are bringing two children to the Walima."
4. "Switch the page to Urdu." / "Make the text bigger."
5. "Find where the Walima is and get directions."
6. Ask: what was confusing? What would you have asked a relative to do for you?

Record: task, completed (yes/no), seconds, where they stopped, quote. Put the table on one slide with the 2 or 3 fixes you made afterwards.

## Figma

Design the 6 key screens (landing, dashboard, guest list, event detail, RSVP, seating) in Figma using the tokens in `src/styles/tokens.css`. This cannot be generated from code.
