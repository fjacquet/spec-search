import { useRef, useState } from "react";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useSuite } from "../hooks/useSuite.js";
import BarChart, { prepareBarSvg } from "./BarChart.jsx";
import { exportToPptx } from "./exportPptx.js";
import RadarChart, { prepareRadarSvg } from "./RadarChart.jsx";

const BASE_FIELDS = [
  { key: "processor", label: "Processor" },
  { key: "vendor", label: "Vendor" },
  { key: "system", label: "System" },
  { key: "benchmark", label: "Benchmark" },
  { key: "peakResult", label: null, numeric: true },
  { key: "baseResult", label: null, numeric: true },
  { key: "cores", label: "Cores", numeric: true },
  { key: "chips", label: "Chips", numeric: true },
  { key: "threadsPerCore", label: "Threads/Core", numeric: true },
  { key: "processorMhz", label: "MHz", numeric: true },
  { key: "memory", label: "Memory" },
  { key: "os", label: "OS" },
  { key: "hwAvail", label: "HW Available" },
  { key: "published", label: "Published" },
];

function buildFields(suite) {
  const fields = BASE_FIELDS.map((f) => {
    if (f.key === "peakResult") return { ...f, label: suite.peakScoreLabel };
    if (f.key === "baseResult") return { ...f, label: suite.baseScoreLabel };
    return f;
  });
  const memIdx = fields.findIndex((f) => f.key === "memory");
  fields.splice(memIdx, 0, ...suite.extraComparisonFields);
  return fields;
}

function formatValue(field, val, suite) {
  if (val == null) return "\u2014";
  if (field.key === "benchmark") return suite.benchmarkLabels[val] ?? val;
  return val;
}

/** Compute delta as To-Be minus As-Is: positive = improvement. */
function formatDelta(toBeVal, asIsVal) {
  if (toBeVal == null || asIsVal == null) return null;
  const diff = toBeVal - asIsVal;
  const pct = asIsVal !== 0 ? ((diff / asIsVal) * 100).toFixed(1) : null;
  const sign = diff > 0 ? "+" : "";
  return { diff, sign, pct };
}

const GRID_COL_HEADER =
  "border-b-2 border-slate-200 bg-slate-50 px-3 py-3 text-[0.9rem] font-bold dark:border-surface-700 dark:bg-surface-800";
const GRID_LABEL =
  "border-b border-slate-200 bg-slate-50 px-3 py-2 text-[0.85rem] font-semibold text-slate-500 dark:border-surface-700 dark:bg-surface-800 dark:text-slate-400";
const GRID_VALUE =
  "border-b border-slate-200 px-3 py-2 text-[0.85rem] dark:border-surface-700";
const GRID_CHANGE =
  "border-b border-slate-200 px-3 py-2 text-center text-[0.85rem] font-mono tabular-nums text-slate-500 dark:border-surface-700 dark:text-slate-400";
const BETTER = " font-semibold text-util-low";
const WORSE = " text-util-high";

function DesktopGrid({ systems, fields, suite }) {
  const [asIs, toBe] = systems;

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-surface-700">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">
          Side-by-side comparison of As-Is and To-Be systems
        </caption>
        <thead>
          <tr>
            <th scope="col" className={`w-[140px] ${GRID_COL_HEADER}`}>
              <span className="sr-only">Field</span>
            </th>
            <th scope="col" className={GRID_COL_HEADER}>
              As-Is: {asIs.processor ?? "System A"}
            </th>
            <th scope="col" className={GRID_COL_HEADER}>
              To-Be: {toBe.processor ?? "System B"}
            </th>
            <th scope="col" className={`w-[120px] ${GRID_COL_HEADER}`}>
              Change
            </th>
          </tr>
        </thead>
        <tbody>
          {fields.map((field) => {
            const valAsIs = asIs[field.key];
            const valToBe = toBe[field.key];
            const delta = field.numeric ? formatDelta(valToBe, valAsIs) : null;

            let classAsIs = GRID_VALUE;
            let classToBe = GRID_VALUE;
            let changeClass = GRID_CHANGE;
            if (delta && delta.diff > 0) {
              classToBe += BETTER;
              classAsIs += WORSE;
              changeClass += BETTER;
            } else if (delta && delta.diff < 0) {
              classToBe += WORSE;
              classAsIs += BETTER;
              changeClass += WORSE;
            }

            return (
              <tr key={field.key}>
                <th scope="row" className={`text-left ${GRID_LABEL}`}>
                  {field.label}
                </th>
                <td className={classAsIs}>
                  {formatValue(field, valAsIs, suite)}
                </td>
                <td className={classToBe}>
                  {formatValue(field, valToBe, suite)}
                </td>
                <td className={changeClass}>
                  {delta && delta.diff !== 0
                    ? `${delta.sign}${delta.diff}${delta.pct ? ` (${delta.sign}${delta.pct}%)` : ""}`
                    : "\u2014"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function MobileComparison({ systems, fields, suite }) {
  const [asIs, toBe] = systems;
  const roles = ["As-Is", "To-Be"];
  const numericFields = fields.filter((f) => f.numeric);

  return (
    <div>
      {systems.map((sys, i) => (
        <div
          key={sys.id}
          className="mb-3 rounded-lg border border-slate-200 p-3 dark:border-surface-700"
        >
          <h3 className="mb-2 border-b border-slate-200 pb-1.5 text-[0.95rem] dark:border-surface-700">
            {roles[i]}: {sys.processor ?? "Unknown"}
          </h3>
          {fields.map((field) => (
            <div
              key={field.key}
              className="flex justify-between py-1 text-[0.85rem]"
            >
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                {field.label}
              </span>
              <span>{formatValue(field, sys[field.key], suite)}</span>
            </div>
          ))}
        </div>
      ))}

      <div className="rounded-lg border border-primary-500 bg-primary-50 p-3 dark:border-primary-300 dark:bg-surface-800">
        <h3 className="mb-2 text-[0.9rem] text-primary-500 dark:text-primary-300">
          Changes (To-Be vs As-Is)
        </h3>
        {numericFields.map((field) => {
          const delta = formatDelta(toBe[field.key], asIs[field.key]);
          if (!delta || delta.diff === 0) return null;
          return (
            <div
              key={field.key}
              className="flex justify-between py-1 text-[0.85rem]"
            >
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                {field.label}
              </span>
              <span
                className={
                  delta.diff > 0
                    ? "font-semibold text-util-low"
                    : "text-util-high"
                }
              >
                {delta.sign}
                {delta.diff}
                {delta.pct ? ` (${delta.sign}${delta.pct}%)` : ""}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function exportToCsv(systems, fields, suite) {
  const [asIs, toBe] = systems;
  const header = [
    "Field",
    `As-Is: ${asIs.processor ?? "System A"}`,
    `To-Be: ${toBe.processor ?? "System B"}`,
  ];
  const rows = fields.map((f) => [
    f.label,
    f.key === "benchmark"
      ? (suite.benchmarkLabels[asIs[f.key]] ?? asIs[f.key] ?? "")
      : (asIs[f.key] ?? ""),
    f.key === "benchmark"
      ? (suite.benchmarkLabels[toBe[f.key]] ?? toBe[f.key] ?? "")
      : (toBe[f.key] ?? ""),
  ]);
  const csv = [header, ...rows]
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download =
    `comparison-${asIs.processor ?? "A"}-vs-${toBe.processor ?? "B"}.csv`.replace(
      /\s+/g,
      "_",
    );
  anchor.click();
  URL.revokeObjectURL(url);
}

function exportBothCharts(containerEl, filename) {
  const svgEls = containerEl.querySelectorAll("svg");
  if (svgEls.length < 2) return;
  const PAD = 16;

  const prepared = [prepareRadarSvg(svgEls[0]), prepareBarSvg(svgEls[1])];

  const totalW =
    prepared.reduce((s, p) => s + p.w, 0) + PAD * (prepared.length + 1);
  const totalH = Math.max(...prepared.map((p) => p.h)) + PAD * 2;

  const canvas = document.createElement("canvas");
  canvas.width = totalW;
  canvas.height = totalH;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, totalW, totalH);

  let loaded = 0;
  let x = PAD;
  prepared.forEach((p) => {
    const url = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(p.clone)], {
        type: "image/svg+xml",
      }),
    );
    const img = new Image();
    const offsetX = x;
    x += p.w + PAD;
    img.onload = () => {
      ctx.drawImage(img, offsetX, PAD);
      URL.revokeObjectURL(url);
      loaded += 1;
      if (loaded === prepared.length) {
        const anchor = document.createElement("a");
        anchor.href = canvas.toDataURL("image/png");
        anchor.download = filename;
        anchor.click();
      }
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  });
}

export default function ComparisonView({ systems, onClose, onSwap }) {
  const suite = useSuite();
  const fields = buildFields(suite);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [copied, setCopied] = useState(false);
  const chartsRef = useRef(null);

  const [asIs, toBe] = systems;
  const asIsLabel = `As-Is: ${asIs.processor ?? "System A"}`;
  const toBeLabel = `To-Be: ${toBe.processor ?? "System B"}`;

  function copyTsv() {
    const header = ["Field", asIsLabel, toBeLabel];
    const rows = fields.map((f) => [
      f.label,
      f.key === "benchmark"
        ? (suite.benchmarkLabels[asIs[f.key]] ?? asIs[f.key] ?? "")
        : (asIs[f.key] ?? ""),
      f.key === "benchmark"
        ? (suite.benchmarkLabels[toBe[f.key]] ?? toBe[f.key] ?? "")
        : (toBe[f.key] ?? ""),
    ]);
    const tsv = [header, ...rows].map((r) => r.join("\t")).join("\n");
    navigator.clipboard
      .writeText(tsv)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      // Clipboard can be denied (permissions, insecure context): fail quietly.
      .catch(() => {});
  }

  return (
    <div className="py-4">
      <div className="mb-6 flex items-center justify-between border-b-2 border-slate-200 pb-4 dark:border-surface-700">
        <h2 className="text-xl">System Comparison</h2>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="cursor-pointer rounded border border-primary-500 bg-transparent px-4 py-2 text-sm text-primary-500 hover:bg-primary-500 hover:text-white dark:border-primary-300 dark:text-primary-300 dark:hover:bg-primary-300 dark:hover:text-surface-900"
            onClick={onSwap}
            title="Swap As-Is and To-Be"
          >
            {"\u21C4"} Swap
          </button>
          <button type="button" className="btn px-4" onClick={copyTsv}>
            {copied ? "Copied!" : "Copy TSV"}
          </button>
          <button
            type="button"
            className="btn px-4"
            onClick={() => exportToCsv(systems, fields, suite)}
          >
            Download CSV
          </button>
          <button
            type="button"
            className="btn px-4"
            onClick={() =>
              exportBothCharts(
                chartsRef.current,
                `charts-${asIs.processor ?? "A"}-vs-${toBe.processor ?? "B"}.png`.replace(
                  /\s+/g,
                  "_",
                ),
              )
            }
          >
            Export Charts PNG
          </button>
          <button
            type="button"
            className="btn px-4"
            onClick={() =>
              exportToPptx({
                systemA: asIs,
                systemB: toBe,
                chartsContainerEl: chartsRef.current,
                prepareRadarSvg,
                prepareBarSvg,
                suite,
              })
            }
          >
            Export PPTX
          </button>
          <button type="button" className="btn px-4" onClick={onClose}>
            Back to Results
          </button>
        </div>
      </div>

      <div
        className="mb-8 grid grid-cols-2 gap-6 rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-surface-700 dark:bg-surface-800 max-[767px]:grid-cols-1 max-[767px]:gap-4 max-[767px]:p-4"
        ref={chartsRef}
      >
        <RadarChart systems={systems} labelA={asIsLabel} labelB={toBeLabel} />
        <BarChart systems={systems} labelA={asIsLabel} labelB={toBeLabel} />
      </div>

      {isDesktop ? (
        <DesktopGrid systems={systems} fields={fields} suite={suite} />
      ) : (
        <MobileComparison systems={systems} fields={fields} suite={suite} />
      )}
    </div>
  );
}
