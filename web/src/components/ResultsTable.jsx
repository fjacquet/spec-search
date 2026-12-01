import { specUrl } from "../hooks/useSearch";
import { useSuite } from "../hooks/useSuite.js";

const BASE_COLUMNS = [
  { key: "benchmark", label: "Benchmark" },
  { key: "vendor", label: "Vendor" },
  { key: "system", label: "System" },
  { key: "processor", label: "Processor" },
  { key: "peakResult", label: null, numeric: true },
  { key: "baseResult", label: null, numeric: true },
  { key: "cores", label: "Cores", numeric: true },
  { key: "chips", label: "Chips", numeric: true },
  { key: "processorMhz", label: "MHz", numeric: true },
  { key: "hwAvail", label: "HW Avail" },
  { key: "published", label: "Published" },
];

function buildColumns(suite) {
  const cols = BASE_COLUMNS.map((col) => {
    if (col.key === "peakResult") return { ...col, label: suite.peakLabel };
    if (col.key === "baseResult") return { ...col, label: suite.baseLabel };
    return col;
  });
  // Insert extra columns before hwAvail
  const hwIdx = cols.findIndex((c) => c.key === "hwAvail");
  cols.splice(hwIdx, 0, ...suite.extraColumns);
  return cols;
}

const TH_BASE =
  "sticky top-0 border-b border-slate-200 bg-slate-100/80 text-[0.7rem] font-semibold uppercase tracking-wide text-slate-600 dark:border-surface-700 dark:bg-surface-800 dark:text-slate-400";
const TH = `${TH_BASE} whitespace-nowrap px-3 py-3 max-[479px]:px-2 max-[479px]:py-2`;

export default function ResultsTable({
  data,
  sortConfig,
  onSort,
  selected = [],
  onToggleSelection,
  topId = null,
}) {
  const suite = useSuite();
  const COLUMNS = buildColumns(suite);
  const selectedIds = new Set(selected.map((s) => s.id));
  const selectedBenchmark = selected.length > 0 ? selected[0].benchmark : null;

  const handleSort = (key) => {
    if (sortConfig.key === key) {
      onSort({
        key,
        direction: sortConfig.direction === "asc" ? "desc" : "asc",
      });
    } else {
      const col = COLUMNS.find((c) => c.key === key);
      onSort({ key, direction: col?.numeric ? "desc" : "asc" });
    }
  };

  const sortIndicator = (key) => {
    if (sortConfig.key !== key) return "";
    return sortConfig.direction === "asc" ? "▲" : "▼";
  };

  const ariaSort = (key) =>
    sortConfig.key !== key
      ? undefined
      : sortConfig.direction === "asc"
        ? "ascending"
        : "descending";

  const isDisabled = (row) => {
    if (selectedIds.has(row.id)) return false;
    if (selected.length >= 2) return true;
    if (selectedBenchmark !== null && row.benchmark !== selectedBenchmark)
      return true;
    return false;
  };

  return (
    <section
      aria-labelledby="results-caption"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard-focusable
      tabIndex={0}
      className="panel overflow-x-auto focus-visible:outline-2 focus-visible:outline-primary-500"
    >
      <table className="w-full border-collapse text-sm max-[479px]:text-xs">
        <caption id="results-caption" className="sr-only">
          SPEC benchmark results
        </caption>
        <thead>
          <tr>
            <th scope="col" className={`w-10 text-center ${TH}`}>
              <span className="sr-only">Select for comparison</span>
            </th>
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                scope="col"
                aria-sort={ariaSort(col.key)}
                className={`p-0 text-left ${TH_BASE}`}
              >
                <button
                  type="button"
                  onClick={() => handleSort(col.key)}
                  className="min-h-6 w-full cursor-pointer select-none whitespace-nowrap px-3 py-3 text-left font-semibold hover:text-primary-500 focus-visible:outline-2 focus-visible:outline-primary-500 dark:hover:text-primary-300 max-[479px]:px-2 max-[479px]:py-2"
                >
                  {col.label}
                  <span aria-hidden="true" className="ml-1 text-[0.7rem]">
                    {sortIndicator(col.key)}
                  </span>
                </button>
              </th>
            ))}
            <th scope="col" className={`text-left ${TH}`}>
              Link
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => {
            const checked = selectedIds.has(row.id);
            const disabled = isDisabled(row);
            return (
              <tr
                key={row.id}
                className={`${checked ? "bg-primary-50 dark:bg-surface-700" : "hover:bg-slate-50 dark:hover:bg-surface-700"}`}
              >
                <td className="w-10 text-center whitespace-nowrap border-b border-slate-100 px-3 py-3 dark:border-surface-700 max-[479px]:px-2 max-[479px]:py-2">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => onToggleSelection(row)}
                    aria-label={`Compare ${row.processor ?? "system"}`}
                    title={
                      disabled &&
                      selectedBenchmark &&
                      row.benchmark !== selectedBenchmark
                        ? "Same benchmark required"
                        : undefined
                    }
                    className="h-[18px] w-[18px] cursor-pointer accent-primary-500"
                  />
                </td>
                {COLUMNS.map((col) => (
                  <td
                    key={col.key}
                    className={`whitespace-nowrap border-b border-slate-100 px-3 py-3 dark:border-surface-700 max-[479px]:px-2 max-[479px]:py-2 ${col.numeric ? "num" : ""} ${col.key === "peakResult" || col.key === "baseResult" ? "font-semibold text-primary-600 dark:text-primary-300" : ""}`}
                  >
                    {col.key === "benchmark" ? (
                      <span title={row[col.key]}>
                        {suite.benchmarkLabels[row[col.key]] ??
                          row[col.key] ??
                          "—"}
                      </span>
                    ) : (
                      (row[col.key] ?? "—")
                    )}
                    {col.key === "processor" && row.id === topId && (
                      <span className="badge-top ml-2">
                        <span aria-hidden="true">Top</span>
                        <span className="sr-only">(top result)</span>
                      </span>
                    )}
                  </td>
                ))}
                <td className="whitespace-nowrap border-b border-slate-100 px-3 py-3 dark:border-surface-700 max-[479px]:px-2 max-[479px]:py-2">
                  {row.resultUrl ? (
                    <a
                      href={specUrl(row.resultUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-500 no-underline hover:underline dark:text-primary-300"
                    >
                      View
                    </a>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
