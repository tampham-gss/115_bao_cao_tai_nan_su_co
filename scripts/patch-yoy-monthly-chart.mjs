import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function write(rel, content) {
  const target = path.join(root, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, "utf8");
  console.log("wrote", rel);
}

function patchTypes() {
  const file = path.join(root, "src/types/index.ts");
  let content = fs.readFileSync(file, "utf8");
  if (content.includes("MonthlyYoyPoint")) return;

  content = content.replace(
    "export type MonthlyAreaData = {",
    `export type MonthlyYoyMetrics = Pick<AccidentMetrics, "cases" | "amount" | "stopDays">;

export type MonthlyYoyPoint = {
  month: number;
  current: MonthlyYoyMetrics;
  previousYear: MonthlyYoyMetrics;
};

export type MonthlyAreaData = {`
  );

  content = content.replace(
    "  monthlyByArea: MonthlyAreaData[];\n};",
    "  monthlyByArea: MonthlyAreaData[];\n  yoyMonthlyTrend: MonthlyYoyPoint[];\n};"
  );

  fs.writeFileSync(file, content, "utf8");
  console.log("patched types");
}

function patchMockData() {
  const file = path.join(root, "src/data/accidentReportMockData.ts");
  let content = fs.readFileSync(file, "utf8");
  if (content.includes("YOY_MONTHLY_BASE")) return;

  const yoyBlock = `const YOY_MONTHLY_BASE = [
  { month: 1, current: { cases: 2, amount: 180_000_000, stopDays: 8 }, previousYear: { cases: 1, amount: 150_000_000, stopDays: 6 } },
  { month: 2, current: { cases: 2, amount: 195_000_000, stopDays: 7 }, previousYear: { cases: 2, amount: 170_000_000, stopDays: 8 } },
  { month: 3, current: { cases: 3, amount: 210_000_000, stopDays: 9 }, previousYear: { cases: 2, amount: 200_000_000, stopDays: 7 } },
  { month: 4, current: { cases: 3, amount: 225_000_000, stopDays: 10 }, previousYear: { cases: 2, amount: 190_000_000, stopDays: 9 } },
  { month: 5, current: { cases: 2, amount: 200_000_000, stopDays: 8 }, previousYear: { cases: 3, amount: 220_000_000, stopDays: 10 } },
  { month: 6, current: { cases: 5, amount: 320_000_000, stopDays: 14 }, previousYear: { cases: 3, amount: 280_000_000, stopDays: 11 } },
  { month: 7, current: { cases: 2, amount: 185_000_000, stopDays: 7 }, previousYear: { cases: 2, amount: 160_000_000, stopDays: 6 } },
  { month: 8, current: { cases: 2, amount: 190_000_000, stopDays: 8 }, previousYear: { cases: 1, amount: 140_000_000, stopDays: 5 } },
  { month: 9, current: { cases: 2, amount: 175_000_000, stopDays: 6 }, previousYear: { cases: 2, amount: 165_000_000, stopDays: 7 } },
  { month: 10, current: { cases: 1, amount: 160_000_000, stopDays: 5 }, previousYear: { cases: 1, amount: 155_000_000, stopDays: 4 } },
  { month: 11, current: { cases: 2, amount: 170_000_000, stopDays: 6 }, previousYear: { cases: 2, amount: 168_000_000, stopDays: 6 } },
  { month: 12, current: { cases: 2, amount: 165_000_000, stopDays: 6 }, previousYear: { cases: 1, amount: 150_000_000, stopDays: 5 } },
];

`;

  content = content.replace("const MONTHLY_BY_AREA: MonthlyAreaData[] = [", yoyBlock + "const MONTHLY_BY_AREA: MonthlyAreaData[] = [");

  if (!content.includes("MonthlyYoyPoint")) {
    content = content.replace("  MonthlyAreaData,", "  MonthlyAreaData,\n  MonthlyYoyPoint,");
  }

  const fnBlock = `
function getAreaScale(areaId: AreaFilter): number {
  const totalCases = sumMetrics(AREA_ROWS_BASE, "cases");
  if (totalCases === 0) return 1;
  return sumMetrics(filterAreaRows(areaId), "cases") / totalCases;
}

function buildYoyMonthlyTrend(areaId: AreaFilter): MonthlyYoyPoint[] {
  const scale = getAreaScale(areaId);
  return YOY_MONTHLY_BASE.map((point) => ({
    month: point.month,
    current: {
      cases: Math.max(0, Math.round(point.current.cases * scale)),
      amount: Math.round(point.current.amount * scale),
      stopDays: Math.max(0, Math.round(point.current.stopDays * scale)),
    },
    previousYear: {
      cases: Math.max(0, Math.round(point.previousYear.cases * scale)),
      amount: Math.round(point.previousYear.amount * scale),
      stopDays: Math.max(0, Math.round(point.previousYear.stopDays * scale)),
    },
  }));
}

`;

  content = content.replace(
    "function getCurrentMonthTarget(month: number): FleetTargetMetrics {",
    fnBlock + "function getCurrentMonthTarget(month: number): FleetTargetMetrics {"
  );

  content = content.replace(
    "    monthlyByArea,",
    "    monthlyByArea,\n    yoyMonthlyTrend: buildYoyMonthlyTrend(areaId),"
  );

  fs.writeFileSync(file, content, "utf8");
  console.log("patched mock data");
}

function patchChartBuilder() {
  const file = path.join(root, "src/chart/accidentChartBuilder.ts");
  let content = fs.readFileSync(file, "utf8");
  if (content.includes("buildYoyMonthlyMixedChartOption")) return;

  const append = `
export type YoyMonthlyMixedChartConfig = {
  year: number;
  previousYear: number;
  categories: string[];
  casesCurrent: number[];
  casesPrevious: number[];
  amountCurrent: number[];
  amountPrevious: number[];
  stopDaysCurrent: number[];
  stopDaysPrevious: number[];
};

/** Biểu đồ hỗn hợp so sánh cùng kỳ theo từng tháng */
export function buildYoyMonthlyMixedChartOption(config: YoyMonthlyMixedChartConfig): EChartsOption {
  const base = buildSupersetMixedChartBase();
  const countMax = getMixedChartScaleMax([
    ...config.casesCurrent,
    ...config.casesPrevious,
    ...config.stopDaysCurrent,
    ...config.stopDaysPrevious,
  ]);
  const amountMax = getMixedChartScaleMax([
    ...config.amountCurrent,
    ...config.amountPrevious,
  ]);
  const formatMillion = (value: number) =>
    \`\${new Intl.NumberFormat("vi-VN").format(Math.round(value))} tr\`;

  return {
    ...base,
    title: {
      text: "So sánh cùng kỳ theo tháng",
      left: "center",
      top: 0,
      textStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontSize: 14, fontWeight: 600 },
    },
    grid: { ...base.grid, top: 72, bottom: 88, right: 72 },
    legend: {
      ...base.legend,
      top: 28,
      type: "scroll",
      data: [
        \`Số vụ \${config.year}\`,
        \`Số vụ \${config.previousYear}\`,
        \`Ngày dừng \${config.year}\`,
        \`Ngày dừng \${config.previousYear}\`,
        \`Số tiền \${config.year}\`,
        \`Số tiền \${config.previousYear}\`,
      ],
    },
    tooltip: {
      ...base.tooltip,
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params: unknown) => {
        const items = (Array.isArray(params) ? params : [params]) as Array<{
          axisValue?: string;
          seriesName?: string;
          value?: number;
          marker?: string;
        }>;
        if (items.length === 0) return "";
        const lines = [\`<strong>\${items[0].axisValue ?? ""}</strong>\`];
        items.forEach((item) => {
          const value = Number(item.value ?? 0);
          const formatted = item.seriesName?.includes("Số tiền") ? formatMillion(value) : String(value);
          lines.push(\`\${item.marker ?? ""} \${item.seriesName ?? ""}: \${formatted}\`);
        });
        return lines.join("<br/>");
      },
    },
    xAxis: {
      ...base.xAxis,
      data: config.categories,
      axisLabel: { ...(base.xAxis as { axisLabel?: object }).axisLabel, margin: 14 },
    },
    yAxis: [
      {
        ...(base.yAxis as object),
        type: "value",
        name: "Số vụ / Ngày dừng",
        min: 0,
        max: countMax,
        minInterval: 1,
        axisLabel: { color: SUPERSET_MIXED_CHART_THEME.textColor },
      },
      {
        ...(base.yAxis as object),
        type: "value",
        name: "Triệu VNĐ",
        min: 0,
        max: amountMax,
        minInterval: 1,
        axisLabel: { color: SUPERSET_MIXED_CHART_THEME.textColor },
      },
    ],
    series: [
      {
        id: "cases-curr",
        name: \`Số vụ \${config.year}\`,
        type: "bar",
        yAxisIndex: 0,
        data: config.casesCurrent,
        barMaxWidth: 14,
        itemStyle: { color: "#1FA8C9", borderRadius: [3, 3, 0, 0] },
      },
      {
        id: "cases-prev",
        name: \`Số vụ \${config.previousYear}\`,
        type: "bar",
        yAxisIndex: 0,
        data: config.casesPrevious,
        barMaxWidth: 14,
        itemStyle: { color: "#FF7F44", borderRadius: [3, 3, 0, 0] },
      },
      {
        id: "stop-curr",
        name: \`Ngày dừng \${config.year}\`,
        type: "line",
        yAxisIndex: 0,
        data: config.stopDaysCurrent,
        smooth: true,
        symbol: "circle",
        symbolSize: 6,
        lineStyle: { width: 2, color: "#5AC189" },
        itemStyle: { color: "#5AC189" },
      },
      {
        id: "stop-prev",
        name: \`Ngày dừng \${config.previousYear}\`,
        type: "line",
        yAxisIndex: 0,
        data: config.stopDaysPrevious,
        smooth: true,
        symbol: "circle",
        symbolSize: 6,
        lineStyle: { width: 2, type: "dashed", color: "#A868B7" },
        itemStyle: { color: "#A868B7" },
      },
      {
        id: "amount-curr",
        name: \`Số tiền \${config.year}\`,
        type: "bar",
        yAxisIndex: 1,
        data: config.amountCurrent,
        barMaxWidth: 14,
        itemStyle: { color: "#454E7C", borderRadius: [3, 3, 0, 0] },
      },
      {
        id: "amount-prev",
        name: \`Số tiền \${config.previousYear}\`,
        type: "bar",
        yAxisIndex: 1,
        data: config.amountPrevious,
        barMaxWidth: 14,
        itemStyle: { color: "#FCC700", borderRadius: [3, 3, 0, 0] },
      },
    ],
  };
}
`;

  fs.writeFileSync(file, content.trimEnd() + append, "utf8");
  console.log("patched chart builder");
}

write(
  "src/components/YoyComparisonSection.tsx",
  `import type { EChartsOption } from "echarts";
import { useMemo } from "react";

import { buildYoyMonthlyMixedChartOption } from "../chart/accidentChartBuilder";
import { calcPercentChange, formatCurrency } from "../data/accidentReportMockData";
import { useECharts } from "../hooks/useECharts";
import type { AccidentReport } from "../types";
import { MONTH_SHORT_LABELS } from "../types";
import { ComparisonBadge, cn } from "./ui";

type EChartPanelProps = {
  option: EChartsOption;
  ariaLabel: string;
  minHeightClass?: string;
};

function EChartPanel({ option, ariaLabel, minHeightClass = "min-h-[420px]" }: EChartPanelProps) {
  const containerRef = useECharts(option);
  return (
    <div className="overflow-hidden rounded-md border border-gray-100 bg-white p-3">
      <div ref={containerRef} className={cn("h-full w-full", minHeightClass)} role="img" aria-label={ariaLabel} />
    </div>
  );
}

type YoyComparisonSectionProps = {
  report: AccidentReport;
};

export default function YoyComparisonSection({ report }: YoyComparisonSectionProps) {
  const { previousYear, year } = report;

  const monthlyChart = useMemo(
    () =>
      buildYoyMonthlyMixedChartOption({
        year,
        previousYear,
        categories: [...MONTH_SHORT_LABELS],
        casesCurrent: report.yoyMonthlyTrend.map((p) => p.current.cases),
        casesPrevious: report.yoyMonthlyTrend.map((p) => p.previousYear.cases),
        amountCurrent: report.yoyMonthlyTrend.map((p) => Math.round(p.current.amount / 1_000_000)),
        amountPrevious: report.yoyMonthlyTrend.map((p) => Math.round(p.previousYear.amount / 1_000_000)),
        stopDaysCurrent: report.yoyMonthlyTrend.map((p) => p.current.stopDays),
        stopDaysPrevious: report.yoyMonthlyTrend.map((p) => p.previousYear.stopDays),
      }),
    [report.yoyMonthlyTrend, previousYear, year]
  );

  const rows = [
    ...report.areaRows,
    {
      areaId: "TOTAL" as const,
      label: "Tổng",
      current: report.summary,
      previousYear: report.summaryPreviousYear,
    },
  ];

  return (
    <section className="space-y-4 rounded-md border border-gray-200 bg-white p-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">So sánh cùng kỳ</h2>
        <p className="mt-0.5 text-sm text-gray-500">
          So sánh số vụ, số tiền và ngày dừng xe từng tháng năm {year} với cùng kỳ năm {previousYear}
        </p>
      </div>

      <EChartPanel
        option={monthlyChart}
        ariaLabel="Biểu đồ so sánh cùng kỳ theo tháng"
        minHeightClass="min-h-[440px]"
      />

      <div className="overflow-x-auto rounded-md border border-gray-200">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="text-xs font-semibold text-gray-700">
              <th rowSpan={2} className="border border-gray-200 bg-emerald-100 px-3 py-2 text-left">Tháng</th>
              <th colSpan={3} className="border border-gray-200 bg-amber-100 px-3 py-2 text-center">Năm {previousYear}</th>
              <th colSpan={3} className="border border-gray-200 bg-sky-100 px-3 py-2 text-center">Năm {year}</th>
              <th colSpan={3} className="border border-gray-200 bg-gray-100 px-3 py-2 text-center">Tăng/giảm</th>
            </tr>
            <tr className="text-xs font-medium text-gray-600">
              {["Số vụ", "Số tiền", "Ngày dừng", "Số vụ", "Số tiền", "Ngày dừng", "% Số vụ", "% Số tiền", "% Ngày dừng"].map(
                (label) => (
                  <th key={label} className="border border-gray-200 bg-white px-2 py-1.5 text-center">{label}</th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {report.yoyMonthlyTrend.map((point) => (
              <tr key={point.month}>
                <td className="border border-gray-200 px-3 py-2">Tháng {point.month}</td>
                <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{point.previousYear.cases}</td>
                <td className="border border-gray-200 px-3 py-2 text-right tabular-nums">{formatCurrency(point.previousYear.amount)}</td>
                <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{point.previousYear.stopDays}</td>
                <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{point.current.cases}</td>
                <td className="border border-gray-200 px-3 py-2 text-right tabular-nums">{formatCurrency(point.current.amount)}</td>
                <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{point.current.stopDays}</td>
                <td className="border border-gray-200 px-3 py-2 text-center">
                  <ComparisonBadge label="" percent={calcPercentChange(point.current.cases, point.previousYear.cases)} invertColors />
                </td>
                <td className="border border-gray-200 px-3 py-2 text-center">
                  <ComparisonBadge label="" percent={calcPercentChange(point.current.amount, point.previousYear.amount)} invertColors />
                </td>
                <td className="border border-gray-200 px-3 py-2 text-center">
                  <ComparisonBadge label="" percent={calcPercentChange(point.current.stopDays, point.previousYear.stopDays)} invertColors />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="overflow-x-auto rounded-md border border-gray-200">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="text-xs font-semibold text-gray-700">
              <th rowSpan={2} className="border border-gray-200 bg-emerald-100 px-3 py-2 text-left">Khu vực</th>
              <th colSpan={3} className="border border-gray-200 bg-amber-100 px-3 py-2 text-center">Năm {previousYear}</th>
              <th colSpan={3} className="border border-gray-200 bg-sky-100 px-3 py-2 text-center">Năm {year}</th>
              <th colSpan={3} className="border border-gray-200 bg-gray-100 px-3 py-2 text-center">Tăng/giảm</th>
            </tr>
            <tr className="text-xs font-medium text-gray-600">
              {["Số vụ", "Số tiền", "Ngày dừng", "Số vụ", "Số tiền", "Ngày dừng", "% Số vụ", "% Số tiền", "% Ngày dừng"].map(
                (label) => (
                  <th key={label} className="border border-gray-200 bg-white px-2 py-1.5 text-center">{label}</th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isTotal = row.areaId === "TOTAL";
              return (
                <tr key={row.areaId} className={isTotal ? "bg-gray-50 font-semibold" : ""}>
                  <td className="border border-gray-200 px-3 py-2">{row.label}</td>
                  <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{row.previousYear.cases}</td>
                  <td className="border border-gray-200 px-3 py-2 text-right tabular-nums">{formatCurrency(row.previousYear.amount)}</td>
                  <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{row.previousYear.stopDays}</td>
                  <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{row.current.cases}</td>
                  <td className="border border-gray-200 px-3 py-2 text-right tabular-nums">{formatCurrency(row.current.amount)}</td>
                  <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{row.current.stopDays}</td>
                  <td className="border border-gray-200 px-3 py-2 text-center">
                    <ComparisonBadge label="" percent={calcPercentChange(row.current.cases, row.previousYear.cases)} invertColors />
                  </td>
                  <td className="border border-gray-200 px-3 py-2 text-center">
                    <ComparisonBadge label="" percent={calcPercentChange(row.current.amount, row.previousYear.amount)} invertColors />
                  </td>
                  <td className="border border-gray-200 px-3 py-2 text-center">
                    <ComparisonBadge label="" percent={calcPercentChange(row.current.stopDays, row.previousYear.stopDays)} invertColors />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
`
);

patchTypes();
patchMockData();
patchChartBuilder();
