import { useState } from "react";
import { useSuite } from "../hooks/useSuite.js";

export default function FilterBar({
  facets,
  filters,
  onChange,
  onClear,
  collapsible,
}) {
  const suite = useSuite();
  const [expanded, setExpanded] = useState(false);
  const update = (key, value) => onChange({ ...filters, [key]: value });

  const activeCount = Object.values(filters).filter((v) => v !== "").length;

  const grp = "flex items-center gap-2 max-[767px]:w-full";
  const lbl = "text-xs text-slate-500 dark:text-slate-400";
  const mob = "max-[767px]:min-h-11 max-[767px]:text-base";

  const filterContent = (
    <>
      <div className="relative w-full">
        <label htmlFor="filter-processor" className="sr-only">
          Processor
        </label>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
        >
          <circle cx="9" cy="9" r="6" />
          <path d="m14 14 4 4" />
        </svg>
        <input
          id="filter-processor"
          type="text"
          autoComplete="off"
          placeholder="Search processor, e.g. Xeon Gold 6526Y"
          value={filters.processor}
          onChange={(e) => update("processor", e.target.value)}
          className={`field-search ${mob}`}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className={grp}>
          <label htmlFor="filter-benchmark" className={lbl}>
            Benchmark
          </label>
          <select
            id="filter-benchmark"
            value={filters.benchmark}
            onChange={(e) => update("benchmark", e.target.value)}
            className={`pill max-[767px]:flex-1 max-[767px]:min-w-0 ${mob}`}
          >
            <option value="">All</option>
            {facets.benchmarks.map((b) => (
              <option key={b} value={b}>
                {suite.benchmarkLabels[b] ?? b} ({b})
              </option>
            ))}
          </select>
        </div>

        <div className={grp}>
          <label htmlFor="filter-vendor" className={lbl}>
            Vendor
          </label>
          <select
            id="filter-vendor"
            value={filters.vendor}
            onChange={(e) => update("vendor", e.target.value)}
            className={`pill max-[767px]:flex-1 max-[767px]:min-w-0 ${mob}`}
          >
            <option value="">All</option>
            {facets.vendors.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div className={grp}>
          <label htmlFor="filter-system" className={lbl}>
            System
          </label>
          <input
            id="filter-system"
            type="text"
            autoComplete="off"
            placeholder="e.g. R770"
            value={filters.system}
            onChange={(e) => update("system", e.target.value)}
            className={`pill w-[140px] max-[767px]:w-auto max-[767px]:flex-1 max-[767px]:min-w-0 ${mob}`}
          />
        </div>

        <div className={grp}>
          <label
            id="filter-cores-label"
            htmlFor="filter-min-cores"
            className={lbl}
          >
            Cores
          </label>
          <input
            id="filter-min-cores"
            type="number"
            inputMode="numeric"
            placeholder="Min"
            value={filters.minCores}
            onChange={(e) => update("minCores", e.target.value)}
            className={`pill w-[80px] max-[767px]:w-auto max-[767px]:flex-1 max-[767px]:min-w-0 ${mob}`}
          />
          <span aria-hidden="true">-</span>
          <span id="filter-max-cores-name" className="sr-only">
            Max
          </span>
          <input
            id="filter-max-cores"
            type="number"
            inputMode="numeric"
            aria-labelledby="filter-cores-label filter-max-cores-name"
            placeholder="Max"
            value={filters.maxCores}
            onChange={(e) => update("maxCores", e.target.value)}
            className={`pill w-[80px] max-[767px]:w-auto max-[767px]:flex-1 max-[767px]:min-w-0 ${mob}`}
          />
        </div>

        <div className={grp}>
          <label htmlFor="filter-min-peak" className={lbl}>
            Min {suite.peakLabel}
          </label>
          <input
            id="filter-min-peak"
            type="number"
            inputMode="decimal"
            placeholder="0"
            value={filters.minPeak}
            onChange={(e) => update("minPeak", e.target.value)}
            className={`pill w-[80px] max-[767px]:w-auto max-[767px]:flex-1 max-[767px]:min-w-0 ${mob}`}
          />
        </div>

        <div className={grp}>
          <label htmlFor="filter-min-base" className={lbl}>
            Min {suite.baseLabel}
          </label>
          <input
            id="filter-min-base"
            type="number"
            inputMode="decimal"
            placeholder="0"
            value={filters.minBase}
            onChange={(e) => update("minBase", e.target.value)}
            className={`pill w-[80px] max-[767px]:w-auto max-[767px]:flex-1 max-[767px]:min-w-0 ${mob}`}
          />
        </div>

        <button
          type="button"
          className="cursor-pointer border-none bg-transparent px-2 text-sm text-primary-500 hover:underline dark:text-primary-300 max-[767px]:min-h-11 max-[767px]:w-full max-[767px]:text-base"
          onClick={onClear}
        >
          Clear Filters
        </button>
      </div>
    </>
  );

  return (
    <div className="panel mb-4 flex flex-col gap-3 p-3 md:p-4">
      {collapsible && (
        <button
          type="button"
          className="flex min-h-11 w-full cursor-pointer items-center justify-between border-none bg-transparent px-3 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-controls="filter-content"
        >
          <span>
            Filters
            {activeCount > 0 && (
              <span className="ml-2 rounded-[10px] bg-primary-500 px-1.5 py-0.5 text-[0.7rem] text-white dark:bg-primary-300 dark:text-surface-900">
                {activeCount}
              </span>
            )}
          </span>
          <span
            className={`transition-transform ${expanded ? "" : "-rotate-90"}`}
          >
            {"▼"}
          </span>
        </button>
      )}
      {collapsible ? (
        <div
          className={`flex flex-col gap-2 overflow-hidden transition-all ${expanded ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"}`}
          id="filter-content"
          inert={!expanded}
        >
          {filterContent}
        </div>
      ) : (
        filterContent
      )}
    </div>
  );
}
