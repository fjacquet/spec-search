# ADR-009: Clean modern UI refresh (web)

**Status**: Accepted
**Date**: 2026-12-01
**Amends**: ADR-006 (on-screen styling only)

## Context

The web app is shown to customers and in presales demos (laptop / projector).
The Midnight Executive look from ADR-006 is clean but utilitarian; it does not
read as a polished, credible tool in front of a customer. Presales also scan
many rows at once, so desktop density and accessibility must not regress.

## Decision

Restyle the whole web UI to a light, airy "clean modern SaaS" look, keeping
navy as the accent: soft slate page surface with white rounded cards/table,
segmented suite switcher, search-first filter bar (processor field enlarged on
top, other filters as rounded pills), soft table with indigo selected-row tint,
a "Top" badge on rank 1 when sorted by a score descending, and the same
card/pill vocabulary for mobile cards, pagination, comparison tray and
comparison view. Shared classes live in `web/src/index.css` (`@layer components`).
Dark mode is restyled in the same spirit.

This amends ADR-006 for on-screen styling only. The palette tokens
(`@theme`, `theme/tokens.js`), chart colours and the PPTX export are unchanged.
No behaviour change (filtering, sorting, pagination, URL sync, PWA) and no new
dependencies.

## Consequences

- One place (`index.css` component classes) for future visual tweaks.
- Focus rings, contrast, landmarks and `aria-pressed` semantics are preserved.
- Slides exported to PPTX stay coherent with the on-screen navy accent.

## Alternatives Considered

- **Executive polish (refine Midnight Executive)**: Rejected because it keeps
  the utilitarian feel the refresh is meant to fix.
- **Dark dashboard**: Rejected because projectors and customer laptops favour
  a light default, and dark mode already exists as an option.
- **Card grid for results**: Rejected because it loses the row density presales
  rely on; the table stays a table (cards remain for mobile only).
- **Component library (shadcn/ui, Headless UI)**: Rejected as too heavy: new
  dependencies and markup rewrites for a visual-only change.
