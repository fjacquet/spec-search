# UI Facelift ("Clean modern SaaS") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the web app to the light, airy "Clean modern SaaS" look (direction C), navy accent, no behaviour change.

**Architecture:** `web/src/index.css` already has shared component classes (`.panel`, `.btn`, `.btn-primary`, `.field`, `.num`). Restyle those first (every screen picks it up), add `.pill`, `.segmented`/`.segmented-item`, `.badge-top`, then edit class strings in components. One pure helper `topResultId` drives the "Top" badge.

**Tech Stack:** React 19, Tailwind v4 (`@theme`, `@layer components`, class-strategy `dark`), Vitest + Testing Library, Biome.

**Spec:** `docs/superpowers/specs/2026-12-01-ui-facelift-design.md`

## Global Constraints

- No behaviour change: filtering, sorting, pagination, URL sync, data, PWA untouched.
- No new runtime or dev dependencies.
- Desktop results stay a `<table>`; mobile stays `ResultsList` cards.
- PPTX export (`exportPptx.js`, `buildSlideData`, `theme/tokens.js` values) unchanged.
- Keep all a11y: labels on every filter input, `aria-pressed`, `aria-sort`, skip link, `:focus-visible` rings, WCAG AA contrast in light and dark.
- Tailwind v4 footgun: in `className` template literals put a space before `${` or the class is dropped.
- Every change has a `dark:` counterpart.

## Review Focus

1. Dark mode — every restyled surface must still read correctly with `html.dark`; reviewer checks a dark screenshot of each screen.
2. "Top" badge on page 2+, on ascending sort, or on a non-score sort — must not show (pinned by `topResultId` tests, Task 2).
3. Empty result set — `topResultId([])` returns `null`, no crash (pinned, Task 2).
4. Mobile width (<480px, <768px) — filter collapse, tray stacking, card layout still fit with no horizontal page scroll; reviewer checks a 375px screenshot.
5. Keyboard users — suite segmented control and filter pills keep visible focus rings and tab order.

---

### Task 1: Design primitives in `index.css`

**Files:**
- Modify: `web/src/index.css` (`@layer base` body rule, `@layer components`)

**Interfaces:**
- Produces CSS classes used by later tasks: `.panel`, `.btn`, `.btn-primary`, `.field`, `.field-search`, `.pill`, `.segmented`, `.segmented-item` (active state via `[aria-pressed="true"]`), `.badge-top`.

- [ ] **Step 1: Restyle body background** — light: `bg-slate-50` (was `bg-white`); dark unchanged `bg-surface-900`.
- [ ] **Step 2: Restyle existing classes**
  - `.panel`: `rounded-xl border-slate-200 bg-white shadow-sm`; dark `border-surface-700 bg-surface-800`.
  - `.btn`: `rounded-lg`, `font-medium`, keep sizes and disabled states.
  - `.field`: `rounded-lg px-3 py-2`, `focus:border-primary-400 focus:ring-2 focus:ring-primary-100` (dark ring `primary-700`).
- [ ] **Step 3: Add new classes**
  - `.field-search`: `.field` + `w-full text-base py-2.5 pl-9` (room for a leading search icon), shadow-sm.
  - `.pill`: `rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm`, dark counterparts.
  - `.segmented`: `inline-flex rounded-lg bg-slate-200 p-0.5` (dark `bg-surface-700`).
  - `.segmented-item`: `rounded-md px-3 py-1 text-xs text-slate-600 cursor-pointer`; `&[aria-pressed="true"]` → `bg-white shadow-sm font-semibold text-slate-900` (dark `bg-surface-900 text-slate-100`).
  - `.badge-top`: `rounded-full bg-amber-100 px-1.5 py-0.5 text-[0.65rem] font-semibold text-amber-800` (dark `bg-amber-900/40 text-amber-200`).
- [ ] **Step 4: Verify** — Run: `cd web && npm run lint && npm run build`. Expected: both succeed.
- [ ] **Step 5: Commit** — `git commit -m "style(web): clean modern design primitives"`

### Task 2: `topResultId` helper + Top badge in table and cards

**Files:**
- Modify: `web/src/hooks/useSearch.js` (add export)
- Modify: `web/src/__tests__/useSearch.test.js`
- Modify: `web/src/App.jsx` (compute + pass `topId`)
- Modify: `web/src/components/ResultsTable.jsx`, `ResultsList.jsx`, `ResultCard.jsx` (accept `topId`, render badge)
- Test: `web/src/components/ResultsTable.test.jsx`

**Interfaces:**
- Produces: `export function topResultId(pageData, sortConfig, page): string | null` in `hooks/useSearch.js`.
- `ResultsTable` / `ResultsList` gain prop `topId` (string|null); `ResultsList` forwards `isTop={row.id === topId}` to `ResultCard`.

- [ ] **Step 1: Write failing tests** in `useSearch.test.js`:

```js
describe("topResultId", () => {
  const rows = [{ id: "a" }, { id: "b" }];
  it("returns first id on page 1 sorted by score desc", () => {
    expect(topResultId(rows, { key: "peakResult", direction: "desc" }, 1)).toBe("a");
    expect(topResultId(rows, { key: "baseResult", direction: "desc" }, 1)).toBe("a");
  });
  it("returns null off page 1, ascending, non-score sort, or empty", () => {
    expect(topResultId(rows, { key: "peakResult", direction: "desc" }, 2)).toBeNull();
    expect(topResultId(rows, { key: "peakResult", direction: "asc" }, 1)).toBeNull();
    expect(topResultId(rows, { key: "vendor", direction: "desc" }, 1)).toBeNull();
    expect(topResultId([], { key: "peakResult", direction: "desc" }, 1)).toBeNull();
  });
});
```

And in `ResultsTable.test.jsx`: render with `topId="1"` → `screen.getByText("Top")` exists; with `topId={null}` → `queryByText("Top")` is null.

- [ ] **Step 2: Run** `cd web && npx vitest run src/__tests__/useSearch.test.js src/components/ResultsTable.test.jsx` — Expected: FAIL (`topResultId` not exported / "Top" not found).
- [ ] **Step 3: Implement** `topResultId` (score keys: `peakResult`, `baseResult`). In `App.jsx`: `const topId = topResultId(pageData, sortConfig, page);` pass to both result components. Table: `<span className="badge-top ml-2">Top</span>` after processor cell text when `row.id === topId`. Card: same badge after processor name.
- [ ] **Step 4: Run** same vitest command — Expected: PASS.
- [ ] **Step 5: Commit** — `git commit -m "feat(web): Top badge for best result"`

### Task 3: Header + suite segmented control

**Files:** Modify `web/src/App.jsx` (header block, loading state), `web/src/components/ThemeToggle.jsx` (button classes only)

- [ ] **Step 1:** Header: drop `border-b-2`; `flex items-center gap-3`; logo `h-8 w-8 rounded-full`; title `text-xl font-semibold tracking-tight`; entry count `text-xs text-slate-500`. Suite buttons wrapped in `<div className="segmented" role="group" aria-label="Benchmark suite">`, each button `className="segmented-item"` keeping `aria-pressed`. ThemeToggle uses `.pill`-style round icon button.
- [ ] **Step 2: Verify** — `cd web && npx vitest run src/components/ThemeToggle.test.jsx && npm run lint`. Expected: PASS, no lint errors.
- [ ] **Step 3: Commit** — `git commit -m "style(web): header with segmented suite switcher"`

### Task 4: Filter bar — search field on top, pill filters

**Files:** Modify `web/src/components/FilterBar.jsx`

- [ ] **Step 1:** Wrapper: `.panel p-3 md:p-4` (no slate-50 fill). Processor input moves first, full width, `field-search`, with a decorative leading search icon (`aria-hidden="true"`, absolutely positioned) and its label kept (visible label may become `sr-only`; `htmlFor` stays). Remaining filters in a `flex flex-wrap gap-2` row; selects/inputs use `pill` instead of `field`; labels become small inline muted text or `sr-only` — every control keeps an associated `<label>`. Clear button → text link style (`text-primary-500 hover:underline`). Collapsible mobile behaviour, ids, `inert`, `aria-expanded` unchanged.
- [ ] **Step 2: Verify** — `cd web && npm run test:run && npm run lint`. Expected: all pass.
- [ ] **Step 3: Commit** — `git commit -m "style(web): search-first filter bar with pills"`

### Task 5: Results table, cards, pagination, tray

**Files:** Modify `ResultsTable.jsx`, `ResultCard.jsx`, `Pagination.jsx`, `ComparisonTray.jsx`; App.jsx results-count line.

- [ ] **Step 1:** Table section: `.panel overflow-x-auto` (rounded-xl, white). `TH_BASE`: `bg-slate-100/80 text-[0.7rem] uppercase tracking-wide text-slate-500 border-b border-slate-200` (dark `bg-surface-800 text-slate-400`). Cells: `border-b border-slate-100` (dark `surface-700`), row hover `hover:bg-slate-50`, selected `bg-primary-50` kept. `peakResult`/`baseResult` cells: `font-semibold text-primary-600 dark:text-primary-300`.
- [ ] **Step 2:** ResultCard: `rounded-xl` + `shadow-sm`, selected uses `ring-2 ring-primary-500` instead of `border-l-4`. Score `text-base font-bold`.
- [ ] **Step 3:** Pagination buttons: `.btn` with `rounded-full min-w-9`; drop the heavy primary-fill hover, use `hover:border-primary-400`. Tray: `border-t border-slate-200 bg-white/90 backdrop-blur shadow-lg` (dark `bg-surface-900/90`), chips `rounded-full`.
- [ ] **Step 4: Verify** — `cd web && npm run test:run && npm run lint`. Expected: all pass.
- [ ] **Step 5: Commit** — `git commit -m "style(web): soft table, cards, pagination, tray"`

### Task 6: Comparison view

**Files:** Modify `web/src/components/ComparisonView.jsx` (class strings only; chart CSS in `index.css` untouched)

- [ ] **Step 1:** Section containers → `.panel` / `rounded-xl shadow-sm`; header buttons → `.btn` / `.btn-primary`; system headers and spec rows follow table header style from Task 5. No change to `buildSlideData`, export, or chart components.
- [ ] **Step 2: Verify** — `cd web && npm run test:run && npm run lint`. Expected: all pass (incl. `exportPptx.test.js`).
- [ ] **Step 3: Commit** — `git commit -m "style(web): comparison view in clean modern style"`

### Task 7: Visual check + docs

**Files:** Create `docs/adr/ADR-009-clean-modern-ui.md`; modify `CHANGELOG.md` (Unreleased → Changed).

- [ ] **Step 1:** `cd web && npm run dev`; screenshot (Playwright MCP) list view + comparison view at 1440px and 375px, light and dark (8 shots). Check Review Focus items 1, 4, 5 by eye; fix regressions in the owning task's files.
- [ ] **Step 2:** ADR-009 (same format as ADR-006): context = customer/presales audience; decision = clean modern SaaS look, navy accent, amends ADR-006 on-screen styling only, palette + PPTX unchanged; alternatives = executive polish, dark dashboard, card grid, component library.
- [ ] **Step 3:** CHANGELOG entry under Unreleased/Changed: "Web UI refreshed: clean modern look, search-first filter bar, segmented suite switcher, Top badge."
- [ ] **Step 4: Verify** — from repo root `make lint test`. Expected: all green.
- [ ] **Step 5: Commit** — `git commit -m "docs: ADR-009 clean modern UI + changelog"`
