# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.13.0] - 2026-12-30

### Changed

- Lockfile refresh; the dev-only `minimatch` moves to 11.0.31 (GHSA-p9q2-3w37-w9wr).

## [1.12.4] - 2026-12-25

### Changed

- Dependencies refreshed in the Python packages and the web app; the web app now uses pptxgenjs-plus.

### Fixed

- Restored `ignoreUntil` in `web/osv-scanner.toml`: the CI scanner rejects `effectiveUntil` (v1.12.2), which turned the Security workflow red.

## [1.12.2] - 2026-12-04

### Changed

- Refreshed CPU2017, CPU2026 and JBB2015 datasets from spec.org: CPU2017
  46,937 → 47,028 rows, CPU2026 655 → 819 rows, JBB2015 1,458 → 1,524 rows.
  CPU2006 unchanged (retired). CSV schemas unchanged; MCP server's bundled
  gzipped copies regenerated.
- Minor dependency bumps: `vite` 8.4.1, `@vitejs/plugin-react` 6.3.1,
  `@biomejs/biome` 2.6.10, `pptxgenjs-plus` 4.3.9, `cryptography` 51.0.1
  (MCP lockfile). Dropped two obsolete osv-scanner ignores; `ignoreUntil`
  renamed `effectiveUntil`.

## [1.12.1] - 2026-12-01

### Changed

- PPTX export now uses `pptxgenjs-plus` (actively maintained fork, 4.3.8) instead of `pptxgenjs` 4.0.1 (no release since 2025-06). Same API; output verified.

## [1.12.0] - 2026-12-01

### Changed

- Web UI refreshed: clean modern look, search-first filter bar, segmented suite switcher, Top badge.

### Security

- Bump web and Python dependencies; force `minimatch` >= 11.0.8 under `glob` (GHSA-c859-jr93-m5j4) and pick up `cross-spawn` 7.1.2 (GHSA-ghv9-86vm-4v8m).

## [1.11.9] - 2026-11-28

### Fixed

- Release workflow: the MCP wheel/sdist are now stamped with the tag version at
  build time (`uv version "${GITHUB_REF_NAME#v}" --frozen`) instead of the stale
  `1.11.1` in `mcp_server/pyproject.toml`, and only `*.whl` / `*.tar.gz` are
  attached, so the stray `dist/.gitignore` is no longer published as
  `default.gitignore`. v1.11.2–v1.11.8 shipped `spec_search_mcp-1.11.1` artifacts.

## [1.11.8] - 2026-11-28

### Changed

- Dependencies refreshed (web npm in-range update; Python `uv lock --upgrade`).

### Fixed

- Accessibility: results table headers are now keyboard-operable buttons with
  `aria-sort`, a caption and a focusable scroll region; collapsed filter panel
  is `inert`; filter inputs gained labels/`inputMode`/`autoComplete`; theme
  toggle no longer duplicates accessible names.
- Accessibility: skip link and `<main>` landmark, `aria-pressed` on suite
  buttons, global `:focus-visible` outline, `prefers-reduced-motion` support.
- Accessibility: result cards no longer nest a link inside a button; pagination is
  a `nav` landmark with a live page indicator; the comparison grid is a real
  `<table>` (the text alternative for the charts).
- Security (MCP): `processor` / `os_filter` / `compare_processors` text filters
  now match literally (`regex=False`); regex metacharacters used to raise or
  match everything and allowed pathological patterns (ReDoS).
- Security (web): build-only Content-Security-Policy `<meta>` (no inline scripts,
  `object-src 'none'`, `base-uri 'none'`); clipboard copy failures no longer
  raise an unhandled rejection; `mobile-web-app-capable` meta added.
- Data pipeline: per-processor slugs are now unique. 14 processor-name pairs
  across suites (e.g. `POWER7`/`POWER7+`, `SPARC64 X`/`X+`, case/spacing variants)
  slugified identically and the later file silently overwrote the earlier one,
  so `processors/<slug>.json` held only one of the two processors. Collisions get
  a `-2` suffix; `parse_numeric` no longer crashes on `inf`/`1e400`.
- PPTX/PNG chart export: a chart image that fails to load now rejects (and frees
  its blob URL) instead of hanging the export silently.

## [1.11.7] - 2026-11-20

### Changed

- Dependencies refreshed to clear security advisories: npm lockfile update and
  `uv` lockfiles (dnspython, opentelemetry-api); grouped dev-dependency bumps in
  `web/`; `softprops/action-gh-release` bumped.

## [1.11.6] - 2026-11-05

### Changed

- Refreshed CPU2017 and CPU2026 datasets from spec.org: CPU2017
  46,923 → 46,937 rows, CPU2026 593 → 655 rows. CSV schemas unchanged; MCP
  server's bundled gzipped copies regenerated.

## [1.11.5] - 2026-10-24

### Changed

- Refreshed CPU2017, CPU2026 and JBB2015 datasets from spec.org: CPU2017
  46,899 → 46,923 rows, CPU2026 574 → 593 rows, JBB2015 1,457 → 1,458 rows.
  CPU2006 unchanged (retired). CSV schemas unchanged; MCP server's bundled
  gzipped copies regenerated.

### Security

- Full lockfile refresh (`uv.lock`, `mcp_server/uv.lock`, `web/package-lock.json`)
  clearing new advisories in `fastmcp`, `filelock`, `opentelemetry-api`; dev
  dependency `happy-dom` bumped to 21.x (GHSA-834v-8h66-3h79). The recursive
  `osv-scanner` scan is clean afterwards.

## [1.11.4] - 2026-10-09

### Changed

- Refreshed CPU2017 and CPU2026 datasets from spec.org (results through
  Oct-2026): CPU2017 46,852 → 46,899 rows, CPU2026 469 → 574 rows. JBB2015
  and CPU2006 unchanged. CSV schemas unchanged; MCP server's bundled gzipped
  copies regenerated.

### Fixed

- `docs/data-refresh.md`: CPU2017 and JBB2015 dump URLs now include
  `;op=dump;format=csvdump`, so they download the CSV instead of opening the
  results search page.

## [1.11.3] - 2026-10-02

### Security

- Full lockfile refresh (`uv.lock`, `mcp_server/uv.lock`, `web/package-lock.json`);
  the recursive `osv-scanner` scan is clean afterwards.
- Dropped the expired OSV waivers (`GHSA-5p2g-fcmc-qvqq`, `GHSA-w3rx-r6r6-pgpr`) and
  removed `web/osv-scanner.toml`, which no longer holds any entry.

### Changed

- Resynced the Biome lint config schema with the installed CLI (`2.5.8` → `2.5.15`).
- Bumped the `astral-sh/setup-uv` action (`all-actions` group).

## [1.11.2] - 2026-09-20

### Security

- Overrode the `image-size` transitive dependency (unused `pptxgenjs` path) to 2.0.4 to
  patch its advisory.

### Added

- MIT `LICENSE` file, referenced by the README badge but missing from the repository.

### Changed

- Bumped the `all-npm` group in `web/` (9 updates, including React 19.3.0, Vite 8.3.0 and
  Vitest 5.0.1) and the `astral-sh/setup-uv` action.

## [1.11.1] - 2026-09-13

### Security

- Patched the `fast-uri` npm advisory in `web/`.

### Fixed

- Aligned the declared package versions (`pyproject.toml`, `mcp_server/pyproject.toml`,
  `spec_search_mcp.__version__`, lockfiles), still `1.0.0`, with the published release line.

## [1.11.0] - 2026-09-09

### Added

- SPEC CPU2006 as a fourth benchmark suite (48,381 results, published Aug-2006
  to Jun-2018). The suite is retired, so the dataset is final and is imported
  once rather than refreshed — `docs/data-refresh.md` marks it accordingly.
  Available in the web app, the MCP server (`suite="cpu2006"`), and the static
  JSON API. Its CSV differs from the other CPU suites: scores come from
  `Result`/`Baseline` rather than `Peak Result`/`Base Result`, and result links
  from the singular `Disclosure` column. Alongside the standard fields it
  exposes L1/L2/L3 cache, compiler, file system, and SW availability.

## [1.10.6] - 2026-09-09

### Changed

- Refreshed all three SPEC datasets from spec.org (results through Sep-2026):
  CPU2017 46,254 → 46,852 rows, CPU2026 279 → 469 rows, JBB2015 1,402 → 1,457
  rows. CSV schemas unchanged; MCP server's bundled gzipped copies regenerated.

## [1.10.5] - 2026-08-24

### Changed

- Bumped the `all-actions` and `all-npm` dependency groups.
- Resynced the Biome lint config schema with the installed CLI version.
- Refreshed `uv.lock` (transitive Python dependency bumps).

## [1.10.1] - 2026-06-23

### Changed

- CI/CD standardized on the shared `fjacquet/ci@v1` reusable workflows, scoped
  to the web app via `working-directory: web` (#28).
- README: added standard status badges; replaced the placeholder root
  `CLAUDE.md` with a real project guide.
- Bumped the web `all-npm` group (#32) and `actions/checkout` 6 → 7.

### Fixed

- Restored the GitHub Pages deploy. The CI standardization (#28) removed the
  inline Pages deploy, and the shared `web-ci.yml@v1` only builds — so no
  release published the site (Pages was frozen at v1.10.0). `release.yml` now
  regenerates `web/public/data` and builds and deploys `web/dist` to GitHub
  Pages on `v*` tags.

### Security

- Bumped transitive `@babel/core` to 7.29.7 to clear GHSA-4x5r-pxfx-6jf8.

## [1.10.0] - 2026-06-19

### Added

- SPEC CPU2026 benchmark suite as a third selectable suite alongside CPU2017
  and JBB2015. Surfaces CPU2026's energy-efficiency metrics (Energy Peak/Base,
  sortable; the `0` "not measured" sentinel is normalized to null) plus
  cache-level, compiler, storage, and filesystem enrichment fields. CPU2017
  remains the default. See ADR-008.

### Fixed

- The MCP server wheel now bundles the CPU2026 data file
  (`cpu2026-results.csv.gz`); it was missing from the Hatchling
  `force-include` list, so a pip-installed package would have raised
  `FileNotFoundError` for `suite="cpu2026"`.

### Security

- Bumped transitive dependencies flagged by `pip-audit`: `starlette` ≥1.3.1,
  `python-multipart` ≥0.0.31, and `cryptography` ≥48.0.1 (FastMCP runtime
  deps), plus `pip` ≥26.1.2 in the dev/audit tooling.

## [1.9.1] - 2026-05-24

### Changed

- Bumped the npm `all-npm` group (#19): React / React-DOM 19.2.5 → 19.2.6,
  Vite 8.0.10 → 8.0.14, Vitest and `@vitest/coverage-v8` 4.1.5 → 4.1.7,
  `@biomejs/biome` 2.4.13 → 2.4.15, `@vitejs/plugin-react` 6.0.1 → 6.0.2,
  `@types/react` 19.2.14 → 19.2.15.

## [1.9.0] - 2026-05-24

### Added

- Installable PWA with offline support via `vite-plugin-pwa` (Workbox
  `generateSW`, auto-update). The app shell is precached (~662 KiB) and
  benchmark `data/*.json` is runtime-cached `NetworkFirst` (10s timeout, 7-day
  expiry) so the app works offline after first use without precaching the
  ~87 MB dataset.

### Changed

- The web manifest is now generated by `vite-plugin-pwa` as the single source of
  truth in `web/vite.config.js` (with a stable `id`); the static
  `web/public/manifest.json` and the manual `<link rel="manifest">` were
  removed. See ADR-007.

## [1.8.1] - 2026-05-24

### Added

- Midnight Executive theme shared with vatlas: Tailwind v4 `@theme` tokens as
  the single source of truth, mirrored to `web/src/theme/tokens.js` for charts
  and the PPTX export. 3-state dark mode (auto/light/dark) with FOUC-safe init.
- Monospace font (JetBrains Mono) for numeric values on web; Consolas for
  metric cells in the PPTX export.

### Changed

- Recolored the web app, comparison charts, PPTX export, favicon/logo/manifest
  to the navy/gold Midnight Executive palette (As-Is navy, To-Be gold; green/red
  confined to the delta column).
- Migrated the entire web UI from ~1000 lines of hand-written BEM CSS to
  idiomatic utility-first Tailwind v4 (`dark:`/responsive variants, a thin
  `@layer components` for `panel`/`btn`/`field`/`num`). `index.css` is now
  `@theme` + layers + reset + a small chart-SVG-internal block only; the legacy
  CSS-variable bridge is gone.
- Results table now uses full viewport width with roomier rows.
- Bumped npm dependencies (React 19.2, Vite 8.0.10, Biome 2.4.13) and pinned
  GitHub Actions versions (#15, #16).

### Fixed

- Dead `var(--primary)` reference in `.suite-btn` (hover/active color now works).
- Unlayered CSS reset was overriding Tailwind padding/margin utilities; moved it
  into `@layer base` so utilities apply (fixes collapsed table padding + layout).

### Security

- Refreshed both Python lockfiles via `uv lock --upgrade` to clear newly
  published pip-audit advisories blocking the release (urllib3 → 2.7.0,
  idna → 3.15, starlette → 1.1.0, lxml, python-multipart, pip, requests).

## [1.7.2] - 2026-04-17

### Security

- Cleared web-side npm audit advisories (Vite path traversal GHSA-4w7w-66w2-5vf9,
  Vite dev-server WebSocket read GHSA-p9ff-h696-f583, picomatch ReDoS
  GHSA-c2c7-rcm5-vvqj) via `npm audit fix`. 42 web tests still pass.

### Changed

- Bumped CI/Release workflows from Node 22 to Node 24 to drop the Node 20
  deprecation warnings on pinned JavaScript actions.

## [1.7.1] - 2026-04-17

### Security

- Upgraded dev dependencies to clear new pip-audit advisories blocking CI
  (pygments 2.19.2→2.20.0 / CVE-2026-4539, pytest 9.0.2→9.0.3 / CVE-2025-71176,
  requests 2.32.5→2.33.1 / CVE-2026-25645). No runtime impact on the MCP wheel.

## [1.7.0] - 2026-04-17

### Changed

- Refreshed CPU2017 dataset from spec.org (results through Oct-2025)
- Record count: 46,139 → 46,254 (+115 new results)
- Processor coverage: 623 → 625 (adds recent Intel/AMD/Arm server SKUs)
- Regenerated bundled `cpu2017-results.csv.gz` shipped in the MCP wheel

## [1.0.1] - 2026-03-15

### Fixed

- Table filtering broken due to 3,379 duplicate React keys causing stale DOM nodes
- Added unique `id` field to each record in the data pipeline

### Changed

- MCP server restructured as pip-installable package (`spec-search-mcp`)
- Install from GitHub: `pip install "spec-search-mcp @ git+https://github.com/fjacquet/spec-search.git#subdirectory=mcp_server"`
- Bundled CSV data as gzip (2.5MB wheel) for standalone installs
- Switched JS linting from ESLint to Biome (faster, simpler config)
- Updated all GitHub Actions to latest versions (checkout v6, setup-python v6, setup-node v6, setup-uv v7, upload-artifact v7)

## [1.0.0] - 2026-03-15

### Added

- Web application: filterable, sortable SPEC CPU2017 results browser (React 19 + Vite 6)
- Data pipeline: CSV-to-JSON converter with per-processor index generation (623 processors, 52 vendors)
- MCP server: FastMCP-based tool server with search, top results, compare, and statistics tools
- Static JSON API: per-processor files for lightweight lookups by external apps (cluster-sizer)
- CI/CD: GitHub Actions workflow with lint, test, build, security audit, SBOM, and GH Pages deploy
- Linting: Ruff for Python, Biome for JavaScript
- Security: pip-audit, npm audit, Dependabot for automated dependency updates
- SBOM: CycloneDX generation for both Python and JavaScript dependencies
- Documentation: README with badges, PRD, architecture, 4 ADRs, changelog
- 64 tests: 21 pipeline + 24 MCP server + 19 web app
