import { specUrl } from "../hooks/useSearch";
import { useSuite } from "../hooks/useSuite.js";

export default function ResultCard({
  row,
  selected,
  disabled,
  onToggle,
  isTop = false,
}) {
  const suite = useSuite();
  const isSelected = selected;

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white text-inherit shadow-sm transition-[border-color,box-shadow] hover:border-primary-500 dark:border-surface-700 dark:bg-surface-800 dark:hover:border-primary-300 ${isSelected ? "ring-2 ring-primary-500 bg-primary-50 dark:ring-primary-300 dark:bg-surface-700" : ""} ${disabled ? "opacity-50 hover:border-slate-200 dark:hover:border-surface-700" : ""}`}
    >
      <button
        type="button"
        className={`block w-full rounded-xl p-3 text-left text-inherit ${disabled ? "cursor-default" : "cursor-pointer"}`}
        onClick={() => onToggle(row)}
        aria-pressed={isSelected}
        disabled={disabled}
      >
        <div className="mb-0.5 text-[0.95rem] font-bold">
          {row.processor ?? "—"}
          {isTop && (
            <span className="badge-top ml-2">
              <span aria-hidden="true">Top</span>
              <span className="sr-only">(top result)</span>
            </span>
          )}
        </div>
        <div className="mb-1.5 text-xs text-slate-500 dark:text-slate-400">
          {row.vendor ?? "—"} — {row.system ?? "—"}
        </div>
        <div className="mb-1 flex gap-4 text-sm">
          <span>
            {suite.peakLabel}:{" "}
            <strong className="text-base font-bold text-primary-600 dark:text-primary-300">
              {row.peakResult ?? "—"}
            </strong>
          </span>
          <span>
            {suite.baseLabel}:{" "}
            <strong className="text-base font-bold text-primary-600 dark:text-primary-300">
              {row.baseResult ?? "—"}
            </strong>
          </span>
        </div>
        <div className="mb-1 text-xs text-slate-500 dark:text-slate-400">
          {row.cores ?? "—"} cores · {row.chips ?? "—"} chips ·{" "}
          {row.processorMhz ?? "—"} MHz
        </div>
        <div className="flex gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span
            className="font-semibold text-slate-900 dark:text-slate-100"
            title={row.benchmark}
          >
            {suite.benchmarkLabels[row.benchmark] ?? row.benchmark ?? "—"}
          </span>
          <span>{row.hwAvail ?? "—"}</span>
        </div>
      </button>
      {row.resultUrl && (
        <div className="px-3 pb-3 text-xs">
          <a
            href={specUrl(row.resultUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block min-h-6 text-primary-500 no-underline hover:underline dark:text-primary-300"
          >
            View on spec.org
          </a>
        </div>
      )}
    </div>
  );
}
