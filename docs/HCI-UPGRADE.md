# HCI evaluation — ViyahPlanner enhancement

This release extends the existing frontend-only React/Vite/TypeScript prototype. No extra runtime packages are required. All event images are original, bundled SVG illustrations; the 3D objects are procedural Three.js meshes.

## HCI rationale and demonstration

| Task | Implementation | Principle / evidence |
|---|---|---|
| Write an invitation | Live word and character counts, progress indicator, enforced paste/typing limits, explanatory warning | Constraints and error prevention; visibility of system status |
| Upload a custom invitation | Validated JPG/PNG/WebP (10 MB input), compressed local image, active-state indicator, replace and switch back | User control and freedom; recognition rather than recall |
| Create a seating table | Named confirmation toast, success chime, immediately opened table editor, non-overlapping placement | Visibility of system status; immediate multimodal feedback |
| Set seat capacity | Type a number directly or use +/-; range shown, invalid input marked, bounds enforced on blur | Flexibility and efficiency of use; error prevention |
| Edit/delete a table | 2D hover/focus quick actions; always visible on touch; confirmation before deleting | Discoverability; keyboard accessibility; error prevention |
| Prepare reminders | Distinct three-note auditory cue, visual confirmation and existing history; WhatsApp handoff requires the organizer to send manually | Auditory attention cue inspired by the cocktail-party phenomenon (not a measured selective-attention effect) |
| Press controls | Global transient press feedback and soft tap earcon; persistent state cues, existing haptics and toast messages; mute in Settings or landing | Visibility; feedback; accessibility; user control |
| Explore landing | Scroll-linked mandala recession, 3D card and rings, illustrated hover-expanding event cards, staggered reveals, ornaments, reduced-motion/no-WebGL fallback | Progressive disclosure, visual hierarchy, aesthetic engagement, accessible motion preferences |

## Suggested live demo

1. Open `/`. Scroll through the opening 3D story; hover the four event cards, and open an event.
2. Open `/app/invitations`. Paste a 50-word English message, then show the counter and the capped result. Repeat with Urdu. Upload an image, open the print preview, reload, then restore the template.
3. Open `/app/seating`. Add a table and show the toast. Type 18 into its seat field. Close the drawer, hover or keyboard-focus the new table, choose Edit seats, then Delete; cancel once and confirm once.
4. Open `/app/invitations?tab=reminders`. Click a reminder; identify the three-note cue and visual confirmation. Explain that it prepares WhatsApp rather than sending automatically.
5. Turn feedback off in Settings and test buttons. Enable operating-system reduced motion and reload the landing page. Test mobile width and keyboard navigation.

## Decisions and prototype boundaries

- Per-field limits: names 5 words/48 Unicode code points each; invitation messages 40 words/260 code points per language; venue 12 words/90 code points. This keeps templates compact but does not mathematically guarantee every possible typeface/string will fit.
- Table capacities remain 1–24, generation count 1–40, matching the original seating constraints.
- Uploaded artwork is stored in the existing browser-local Zustand persistence; it is not synchronized across devices. A custom card replaces template artwork, and guest-specific text is not composited over the uploaded image. Existing RSVP functionality is unchanged.
- Audio requires a user gesture and browser support; vibration is device-dependent. Sounds are optional and not the sole status indicator. These are designed interaction cues, not evidence that users experienced the cocktail-party effect.
- Custom illustrations are vector art, not photographs. Quick-action hover is on the 2D board; the existing 3D view still opens the table drawer when selected.

## Verification performed

- The full TypeScript check and Vite production build pass (`pnpm build`).
- All 5 executable word-limit unit tests pass (`node --test tests/cardLimits.test.mjs`).
- The production bundle is emitted to `dist/`, including the four local event illustrations and lazy-loaded 3D landing scene.
- Before the presentation, run the local preview and execute the live demo checks above on the presentation computer:

```sh
pnpm dev
```
