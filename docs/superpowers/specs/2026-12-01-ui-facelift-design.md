# UI facelift — "Clean modern SaaS" (design)

Date: 2026-12-01 · Size: small change (visual only)

## Intent

The web app is shown to customers and in presales demos (laptop / projector). Today it is
clean but utilitarian. Goal: make it look polished and modern so it reads as a credible,
professional tool in front of a customer.

## Goals

- Light, airy "Clean modern SaaS" look (direction C from mockups), navy kept as accent.
- Applies to every screen: header, suite switcher, filter bar, results table (desktop),
  result cards (mobile), pagination, comparison tray, comparison view.
- Dark mode keeps working, restyled in the same spirit.

## Non-goals

- No behaviour change: filtering, sorting, pagination, URL sync, data, PWA untouched.
- No new free-text search: the "big search box" is the existing processor filter, enlarged
  and moved to the top of the filter bar.
- PPTX export layout unchanged (it shares navy/gold tokens; C keeps navy, so slides stay coherent).

## Anti-goals

- Losing density on desktop (presales scans many rows) — table stays a table.
- Regressing accessibility (focus rings, contrast, landmarks, skip link, aria-pressed).
- Adding a component library or new runtime dependencies.

## Approaches considered

1. **Shared styles + targeted edits (picked).** A few named classes in `web/src/index.css`
   (`@layer components`: card, pill, segmented control, soft surface) plus class edits in
   the components. Matches existing Tailwind v4 setup, one place for future tweaks.
2. Per-component class edits only — smallest start, but long class strings duplicated in ~8 files.
3. Component library (shadcn/ui, Headless UI) — TS-first, new deps, rewrites markup. Too heavy.

## Decided design

- **Header:** small round logo + "SPEC Search", suite switcher as segmented control
  (slate track, white raised active segment), theme toggle, entry count as muted text.
- **Filter bar:** processor filter as full-width rounded search field on top; other filters
  as rounded pill controls in a row; "clear" as quiet text link. Mobile collapse kept.
- **Results table:** white rounded container with soft border, slate-100 uppercase small
  header row, light row dividers, hover tint, selected row indigo-50 tint, score in navy bold,
  small amber "Top" badge on the best result of the current sort/filter.
- **Mobile cards / tray / pagination / comparison view:** same card + pill vocabulary,
  rounded-xl, soft borders, subtle shadow; chart colours stay from `theme/tokens.js`.
- **Page background:** slate-50-ish soft surface in light mode, cards/table white.

## Left to the builder

- Exact radii, shadows, spacing; which tokens to add to `@theme`.
- "Top" badge rule: rank 1 of current result set when sorted by a score column, descending
  (hide otherwise) — builder's call, keep it simple.
- Docs: add an ADR (ADR-009) noting the visual refresh amends ADR-006; CHANGELOG entry.
- Verify with `make lint test` and screenshots (light + dark, desktop + mobile).
