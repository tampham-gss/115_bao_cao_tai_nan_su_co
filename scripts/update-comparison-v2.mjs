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

// Restore base first via bootstrap if needed - write only changed files

write(
  "src/types/index.ts",
  `export type AreaCode = "HCM" | "CLO" | "HPH";

export type AreaFilter = AreaCode | "all";

export type ReportFilterState = {
  year: number;
  month: number;
  areaId: AreaFilter;
};

export type AccidentMetrics = {
  cases: number;
  amount: number;
  stopDays: number;
  deaths: number;
  injuries: number;
};

/** Target số vụ / số tiền cho toàn bộ xe */
export type FleetTargetMetrics = {
  cases: number;
  amount: number;
};

/** Target theo năm và theo tháng (toàn bộ xe) */
export type FleetTargets = {
  yearly: FleetTargetMetrics;
  monthly: FleetTargetMetrics[];
};

export type AreaAccidentRow = {
  areaId: AreaCode;
  label: string;
  current: AccidentMetrics;
  previousYear: AccidentMetrics;
};

export type CauseBreakdownItem = {
  id: string;
  label: string;
  value: number;
  color: string;
};

export type LocationBreakdownItem = {
  id: string;
  label: string;
  percent: number;
  color: string;
};

export type MonthlyAreaData = {
  areaId: AreaCode;
  label: string;
  color: string;
  monthly: number[];
};

export type AccidentReport = {
  year: number;
  previousYear: number;
  month: number;
  area: AreaFilter;
  summary: AccidentMetrics;
  summaryPreviousYear: AccidentMetrics;
  fleetTargets: FleetTargets;
  /** Target năm lũy kế đến tháng đang xem */
  ytdYearlyTarget: FleetTargetMetrics;
  /** Target tháng đang xem */
  currentMonthTarget: FleetTargetMetrics;
  areaRows: AreaAccidentRow[];
  causeBreakdown: CauseBreakdownItem[];
  locationBreakdown: LocationBreakdownItem[];
  timeBreakdown: { id: string; label: string; percent: number; color: string }[];
  monthlyByArea: MonthlyAreaData[];
};

export const AREA_OPTIONS: { id: AreaFilter; label: string }[] = [
  { id: "all", label: "Tất cả khu vực" },
  { id: "HCM", label: "Hồ Chí Minh" },
  { id: "CLO", label: "Cửa Lò" },
  { id: "HPH", label: "Hải Phòng" },
];

export const AREA_LABEL_BY_CODE: Record<AreaCode, string> = {
  HCM: "Hồ Chí Minh",
  CLO: "Cửa Lò",
  HPH: "Hải Phòng",
};

export const MONTH_OPTIONS = Array.from({ length: 12 }, (_, index) => ({
  id: index + 1,
  label: \`Tháng \${index + 1}\`,
}));

export const MONTH_LABELS = [
  "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6",
  "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12",
] as const;

export const MONTH_SHORT_LABELS = [
  "T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12",
] as const;
`
);

write(
  "src/data/accidentReportMockData.ts",
  `import type {
  AccidentMetrics,
  AccidentReport,
  AreaAccidentRow,
  AreaCode,
  AreaFilter,
  FleetTargetMetrics,
  FleetTargets,
  MonthlyAreaData,
} from "../types";
import { AREA_LABEL_BY_CODE } from "../types";

const AREA_ROWS_BASE: AreaAccidentRow[] = [
  {
    areaId: "HCM",
    label: AREA_LABEL_BY_CODE.HCM,
    current: { cases: 12, amount: 890_450_000, stopDays: 32, deaths: 0, injuries: 3 },
    previousYear: { cases: 8, amount: 720_300_000, stopDays: 24, deaths: 0, injuries: 2 },
  },
  {
    areaId: "CLO",
    label: AREA_LABEL_BY_CODE.CLO,
    current: { cases: 4, amount: 198_123_040, stopDays: 10, deaths: 0, injuries: 1 },
    previousYear: { cases: 3, amount: 312_441_000, stopDays: 12, deaths: 0, injuries: 1 },
  },
  {
    areaId: "HPH",
    label: AREA_LABEL_BY_CODE.HPH,
    current: { cases: 3, amount: 165_000_000, stopDays: 8, deaths: 0, injuries: 1 },
    previousYear: { cases: 2, amount: 312_000_000, stopDays: 6, deaths: 0, injuries: 0 },
  },
];

/** Target toàn bộ xe - số vụ & số tiền theo năm và từng tháng */
const FLEET_TARGETS: FleetTargets = {
  yearly: { cases: 24, amount: 1_400_000_000 },
  monthly: [
    { cases: 2, amount: 100_000_000 },
    { cases: 2, amount: 110_000_000 },
    { cases: 2, amount: 115_000_000 },
    { cases: 2, amount: 120_000_000 },
    { cases: 2, amount: 118_000_000 },
    { cases: 3, amount: 125_000_000 },
    { cases: 2, amount: 120_000_000 },
    { cases: 2, amount: 122_000_000 },
    { cases: 2, amount: 118_000_000 },
    { cases: 2, amount: 116_000_000 },
    { cases: 2, amount: 118_000_000 },
    { cases: 1, amount: 98_000_000 },
  ],
};

const MONTHLY_BY_AREA: MonthlyAreaData[] = [
  { areaId: "HCM", label: AREA_LABEL_BY_CODE.HCM, color: "#5AC189", monthly: [1, 2, 1, 3, 2, 6, 0, 0, 0, 0, 0, 0] },
  { areaId: "HPH", label: AREA_LABEL_BY_CODE.HPH, color: "#A868B7", monthly: [0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0] },
  { areaId: "CLO", label: AREA_LABEL_BY_CODE.CLO, color: "#1FA8C9", monthly: [0, 0, 1, 0, 1, 2, 0, 0, 0, 0, 0, 0] },
];

function sumMetrics(rows: AreaAccidentRow[], key: keyof AccidentMetrics): number {
  return rows.reduce((sum, row) => sum + row.current[key], 0);
}

function sumPreviousMetrics(rows: AreaAccidentRow[], key: keyof AccidentMetrics): number {
  return rows.reduce((sum, row) => sum + row.previousYear[key], 0);
}

function filterAreaRows(areaId: AreaFilter): AreaAccidentRow[] {
  if (areaId === "all") return AREA_ROWS_BASE;
  return AREA_ROWS_BASE.filter((row) => row.areaId === areaId);
}

function filterMonthlyByArea(areaId: AreaFilter): MonthlyAreaData[] {
  if (areaId === "all") return MONTHLY_BY_AREA;
  return MONTHLY_BY_AREA.filter((item) => item.areaId === areaId);
}

function scaleMonthlyByMonth(monthly: number[], month: number): number[] {
  return monthly.map((value, index) => (index < month ? value : 0));
}

function getYtdYearlyTarget(month: number): FleetTargetMetrics {
  const factor = month / 12;
  return {
    cases: Math.round(FLEET_TARGETS.yearly.cases * factor),
    amount: Math.round(FLEET_TARGETS.yearly.amount * factor),
  };
}

function getCurrentMonthTarget(month: number): FleetTargetMetrics {
  return FLEET_TARGETS.monthly[month - 1] ?? { cases: 0, amount: 0 };
}

export function getAccidentReport(year: number, month: number, areaId: AreaFilter): AccidentReport {
  const areaRows = filterAreaRows(areaId);
  const monthlyByArea = filterMonthlyByArea(areaId).map((item) => ({
    ...item,
    monthly: scaleMonthlyByMonth(item.monthly, month),
  }));

  const summary: AccidentMetrics = {
    cases: sumMetrics(areaRows, "cases"),
    amount: sumMetrics(areaRows, "amount"),
    stopDays: sumMetrics(areaRows, "stopDays"),
    deaths: sumMetrics(areaRows, "deaths"),
    injuries: sumMetrics(areaRows, "injuries"),
  };

  const summaryPreviousYear: AccidentMetrics = {
    cases: sumPreviousMetrics(areaRows, "cases"),
    amount: sumPreviousMetrics(areaRows, "amount"),
    stopDays: sumPreviousMetrics(areaRows, "stopDays"),
    deaths: sumPreviousMetrics(areaRows, "deaths"),
    injuries: sumPreviousMetrics(areaRows, "injuries"),
  };

  return {
    year,
    previousYear: year - 1,
    month,
    area: areaId,
    summary,
    summaryPreviousYear,
    fleetTargets: FLEET_TARGETS,
    ytdYearlyTarget: getYtdYearlyTarget(month),
    currentMonthTarget: getCurrentMonthTarget(month),
    areaRows,
    causeBreakdown: [
      { id: "subjective", label: "Chủ quan", value: 67, color: "#E04355" },
      { id: "objective", label: "Khách quan", value: 33, color: "#1FA8C9" },
    ],
    locationBreakdown: [
      { id: "ql", label: "QL", percent: 43, color: "#E04355" },
      { id: "warehouse", label: "Kho/bãi", percent: 29, color: "#1FA8C9" },
      { id: "provincial", label: "Tỉnh lộ", percent: 21, color: "#5AC189" },
      { id: "inner_city", label: "Nội thành", percent: 7, color: "#A868B7" },
      { id: "highway", label: "Cao tốc", percent: 0, color: "#454E7C" },
    ],
    timeBreakdown: [
      { id: "day", label: "Ngày", percent: 64, color: "#A868B7" },
      { id: "night", label: "Đêm", percent: 36, color: "#1FA8C9" },
    ],
    monthlyByArea,
  };
}

export function calcPercentChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 100);
}

export function calcTargetAchievement(current: number, target: number): number | null {
  if (target === 0) return null;
  return Math.round((current / target) * 100);
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("vi-VN").format(value);
}

export function formatMillionVnd(value: number): string {
  const millions = Math.round(value / 1_000_000);
  return \`\${new Intl.NumberFormat("vi-VN").format(millions)} Triệu đồng\`;
}

export function formatShortMillion(value: number): string {
  return \`\${new Intl.NumberFormat("vi-VN").format(Math.round(value / 1_000_000))} tr\`;
}

export function getAreaColor(areaId: AreaCode): string {
  const colors: Record<AreaCode, string> = {
    HCM: "#5AC189",
    HPH: "#A868B7",
    CLO: "#1FA8C9",
  };
  return colors[areaId];
}
`
);

write(
  "src/chart/accidentChartBuilder.ts",
  `import type { EChartsOption } from "echarts";

import {
  SUPERSET_COLORS,
  SUPERSET_MIXED_CHART_THEME,
  buildSupersetMixedChartBase,
} from "./supersetMixedTheme";

export type StackedBarSeriesConfig = {
  id: string;
  name: string;
  data: number[];
  color?: string;
};

export type StackedBarChartConfig = {
  title: string;
  categories: string[];
  series: StackedBarSeriesConfig[];
  yAxisMax?: number;
};

export type GroupedBarSeriesConfig = {
  id: string;
  name: string;
  data: number[];
  color?: string;
};

export type GroupedBarChartConfig = {
  title: string;
  categories: string[];
  series: GroupedBarSeriesConfig[];
  valueFormatter?: (value: number) => string;
  yAxisMax?: number;
};

export function getMixedChartScaleMax(values: number[]): number {
  const peak = Math.max(...values, 1);
  return peak <= 5 ? Math.max(peak, 2) : Math.ceil(peak / 5) * 5;
}

export function buildStackedBarChartOption(config: StackedBarChartConfig): EChartsOption {
  const base = buildSupersetMixedChartBase();
  const monthlyTotals = config.categories.map((_, monthIndex) =>
    config.series.reduce((sum, s) => sum + (s.data[monthIndex] ?? 0), 0)
  );
  const scaleMax = config.yAxisMax ?? getMixedChartScaleMax(monthlyTotals);

  return {
    ...base,
    title: {
      text: config.title,
      left: "center",
      top: 0,
      textStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontSize: 14, fontWeight: 600 },
    },
    grid: { ...base.grid, top: 44, bottom: 72 },
    legend: { ...base.legend, data: config.series.map((s) => s.name) },
    xAxis: {
      ...base.xAxis,
      data: config.categories,
      axisLabel: { ...(base.xAxis as { axisLabel?: object }).axisLabel, margin: 14 },
    },
    yAxis: { ...base.yAxis, min: 0, max: scaleMax, minInterval: 1 },
    series: config.series.map((s) => ({
      id: s.id,
      name: s.name,
      type: "bar" as const,
      stack: "total",
      data: s.data,
      barMaxWidth: 32,
      itemStyle: { color: s.color, borderRadius: [0, 0, 0, 0] as [number, number, number, number] },
      emphasis: { focus: "series" as const },
    })),
  };
}

/** Biểu đồ cột nhóm cho so sánh cùng kỳ / target */
export function buildGroupedBarChartOption(config: GroupedBarChartConfig): EChartsOption {
  const base = buildSupersetMixedChartBase();
  const flatValues = config.series.flatMap((s) => s.data);
  const scaleMax = config.yAxisMax ?? getMixedChartScaleMax(flatValues);
  const formatter = config.valueFormatter ?? ((v: number) => String(v));

  return {
    ...base,
    title: {
      text: config.title,
      left: "center",
      top: 0,
      textStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontSize: 14, fontWeight: 600 },
    },
    grid: { ...base.grid, top: 44, bottom: 72 },
    legend: { ...base.legend, data: config.series.map((s) => s.name) },
    tooltip: {
      ...base.tooltip,
      trigger: "axis",
      axisPointer: { type: "shadow" },
      valueFormatter: (value) => formatter(Number(value)),
    },
    xAxis: {
      ...base.xAxis,
      data: config.categories,
      axisLabel: { ...(base.xAxis as { axisLabel?: object }).axisLabel, margin: 14 },
    },
    yAxis: { ...base.yAxis, min: 0, max: scaleMax, minInterval: 1 },
    series: config.series.map((s, index) => ({
      id: s.id,
      name: s.name,
      type: "bar" as const,
      data: s.data,
      barMaxWidth: 36,
      barGap: "20%",
      itemStyle: {
        color: s.color ?? SUPERSET_COLORS[index % SUPERSET_COLORS.length],
        borderRadius: [4, 4, 0, 0] as [number, number, number, number],
      },
      label: {
        show: true,
        position: "top" as const,
        fontSize: 10,
        fontWeight: 600,
        color: SUPERSET_MIXED_CHART_THEME.titleColor,
        formatter: (params: { value?: number }) => formatter(params.value ?? 0),
      },
      emphasis: { focus: "series" as const },
    })),
  };
}

export type PieSliceConfig = {
  id: string;
  name: string;
  value: number;
  color: string;
};

export type PieChartConfig = {
  title: string;
  data: PieSliceConfig[];
  showLegend?: boolean;
};

export function buildPieChartOption(config: PieChartConfig): EChartsOption {
  const base = buildSupersetMixedChartBase();
  const filtered = config.data.filter((item) => item.value > 0);

  return {
    ...base,
    title: {
      text: config.title,
      left: "center",
      top: 0,
      textStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontSize: 14, fontWeight: 600 },
    },
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c}%",
      backgroundColor: SUPERSET_MIXED_CHART_THEME.tooltipBackground,
      borderColor: SUPERSET_MIXED_CHART_THEME.tooltipBorder,
      borderWidth: 1,
      textStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontSize: 12 },
      padding: [8, 12],
    },
    legend: config.showLegend
      ? { ...base.legend, orient: "vertical", right: 0, top: "middle", data: config.data.map((i) => i.name) }
      : { show: false },
    series: [
      {
        id: "pie",
        type: "pie",
        radius: ["0%", "62%"],
        center: config.showLegend ? ["42%", "55%"] : ["50%", "55%"],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 4, borderColor: "#fff", borderWidth: 2 },
        label: {
          show: true,
          formatter: "{b}\\n{c}%",
          fontSize: 11,
          fontWeight: 600,
          color: SUPERSET_MIXED_CHART_THEME.titleColor,
        },
        labelLine: { length: 12, length2: 8 },
        data: filtered.map((item) => ({
          id: item.id,
          name: item.name,
          value: item.value,
          itemStyle: { color: item.color },
        })),
      },
    ],
  };
}
`
);

write(
  "src/components/YoyComparisonSection.tsx",
  `import type { EChartsOption } from "echarts";
import { useMemo } from "react";

import { buildGroupedBarChartOption } from "../chart/accidentChartBuilder";
import { calcPercentChange, formatCurrency, formatShortMillion } from "../data/accidentReportMockData";
import { useECharts } from "../hooks/useECharts";
import type { AccidentReport } from "../types";
import { ComparisonBadge, cn } from "./ui";

type EChartPanelProps = {
  option: EChartsOption;
  ariaLabel: string;
  minHeightClass?: string;
};

function EChartPanel({ option, ariaLabel, minHeightClass = "min-h-[300px]" }: EChartPanelProps) {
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
  const { summary, summaryPreviousYear, previousYear, year } = report;

  const casesChart = useMemo(
    () =>
      buildGroupedBarChartOption({
        title: "Số vụ",
        categories: ["Số vụ"],
        series: [
          { id: "prev", name: \`Năm \${previousYear}\`, data: [summaryPreviousYear.cases], color: "#FF7F44" },
          { id: "curr", name: \`Năm \${year}\`, data: [summary.cases], color: "#1FA8C9" },
        ],
      }),
    [summary, summaryPreviousYear, previousYear, year]
  );

  const amountChart = useMemo(
    () =>
      buildGroupedBarChartOption({
        title: "Số tiền",
        categories: ["Số tiền"],
        series: [
          { id: "prev", name: \`Năm \${previousYear}\`, data: [summaryPreviousYear.amount], color: "#FF7F44" },
          { id: "curr", name: \`Năm \${year}\`, data: [summary.amount], color: "#1FA8C9" },
        ],
        valueFormatter: formatShortMillion,
      }),
    [summary, summaryPreviousYear, previousYear, year]
  );

  const stopDaysChart = useMemo(
    () =>
      buildGroupedBarChartOption({
        title: "Ngày dừng xe",
        categories: ["Ngày dừng"],
        series: [
          { id: "prev", name: \`Năm \${previousYear}\`, data: [summaryPreviousYear.stopDays], color: "#FF7F44" },
          { id: "curr", name: \`Năm \${year}\`, data: [summary.stopDays], color: "#1FA8C9" },
        ],
      }),
    [summary, summaryPreviousYear, previousYear, year]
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
          Tháng {report.month}/{report.year} so với cùng kỳ năm {report.previousYear}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <EChartPanel option={casesChart} ariaLabel="Biểu đồ so sánh cùng kỳ số vụ" />
        <EChartPanel option={amountChart} ariaLabel="Biểu đồ so sánh cùng kỳ số tiền" />
        <EChartPanel option={stopDaysChart} ariaLabel="Biểu đồ so sánh cùng kỳ ngày dừng xe" />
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

write(
  "src/components/TargetComparisonSection.tsx",
  `import type { EChartsOption } from "echarts";
import { useMemo } from "react";

import { buildGroupedBarChartOption } from "../chart/accidentChartBuilder";
import {
  calcPercentChange,
  calcTargetAchievement,
  formatCurrency,
  formatShortMillion,
} from "../data/accidentReportMockData";
import { useECharts } from "../hooks/useECharts";
import type { AccidentReport } from "../types";
import { ComparisonBadge, cn } from "./ui";

type EChartPanelProps = {
  option: EChartsOption;
  ariaLabel: string;
  minHeightClass?: string;
};

function EChartPanel({ option, ariaLabel, minHeightClass = "min-h-[300px]" }: EChartPanelProps) {
  const containerRef = useECharts(option);
  return (
    <div className="overflow-hidden rounded-md border border-gray-100 bg-white p-3">
      <div ref={containerRef} className={cn("h-full w-full", minHeightClass)} role="img" aria-label={ariaLabel} />
    </div>
  );
}

type TargetComparisonSectionProps = {
  report: AccidentReport;
};

export default function TargetComparisonSection({ report }: TargetComparisonSectionProps) {
  const { summary, fleetTargets, ytdYearlyTarget, currentMonthTarget, month } = report;

  const casesChart = useMemo(
    () =>
      buildGroupedBarChartOption({
        title: "Số vụ (toàn bộ xe)",
        categories: ["Số vụ"],
        series: [
          { id: "actual", name: "Thực tế", data: [summary.cases], color: "#1FA8C9" },
          { id: "ytd", name: "Target năm (lũy kế)", data: [ytdYearlyTarget.cases], color: "#5AC189" },
          { id: "month", name: \`Target tháng \${month}\`, data: [currentMonthTarget.cases], color: "#A868B7" },
        ],
      }),
    [summary.cases, ytdYearlyTarget.cases, currentMonthTarget.cases, month]
  );

  const amountChart = useMemo(
    () =>
      buildGroupedBarChartOption({
        title: "Số tiền (toàn bộ xe)",
        categories: ["Số tiền"],
        series: [
          { id: "actual", name: "Thực tế", data: [summary.amount], color: "#1FA8C9" },
          { id: "ytd", name: "Target năm (lũy kế)", data: [ytdYearlyTarget.amount], color: "#5AC189" },
          { id: "month", name: \`Target tháng \${month}\`, data: [currentMonthTarget.amount], color: "#A868B7" },
        ],
        valueFormatter: formatShortMillion,
      }),
    [summary.amount, ytdYearlyTarget.amount, currentMonthTarget.amount, month]
  );

  const ytdCasesPct = calcTargetAchievement(summary.cases, ytdYearlyTarget.cases);
  const ytdAmountPct = calcTargetAchievement(summary.amount, ytdYearlyTarget.amount);
  const monthCasesPct = calcTargetAchievement(summary.cases, currentMonthTarget.cases);
  const monthAmountPct = calcTargetAchievement(summary.amount, currentMonthTarget.amount);

  return (
    <section className="space-y-4 rounded-md border border-gray-200 bg-white p-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">So sánh target</h2>
        <p className="mt-0.5 text-sm text-gray-500">
          Target toàn bộ xe · Năm {report.year}: {fleetTargets.yearly.cases} vụ / {formatCurrency(fleetTargets.yearly.amount)} VND
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <EChartPanel option={casesChart} ariaLabel="Biểu đồ so sánh target số vụ" minHeightClass="min-h-[320px]" />
        <EChartPanel option={amountChart} ariaLabel="Biểu đồ so sánh target số tiền" minHeightClass="min-h-[320px]" />
      </div>

      <div className="overflow-x-auto rounded-md border border-gray-200">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-50 text-xs font-semibold text-gray-700">
              <th className="border border-gray-200 px-3 py-2 text-left">Chỉ tiêu</th>
              <th className="border border-gray-200 px-3 py-2 text-center">Thực tế</th>
              <th className="border border-gray-200 bg-violet-50 px-3 py-2 text-center">Target năm (lũy kế)</th>
              <th className="border border-gray-200 bg-violet-50 px-3 py-2 text-center">Target tháng {month}</th>
              <th className="border border-gray-200 px-3 py-2 text-center">% so target năm</th>
              <th className="border border-gray-200 px-3 py-2 text-center">% so target tháng</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-gray-200 px-3 py-2 font-medium">Số vụ</td>
              <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{summary.cases}</td>
              <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{ytdYearlyTarget.cases}</td>
              <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{currentMonthTarget.cases}</td>
              <td className="border border-gray-200 px-3 py-2 text-center">
                <ComparisonBadge label="" percent={ytdCasesPct !== null ? ytdCasesPct - 100 : null} invertColors />
              </td>
              <td className="border border-gray-200 px-3 py-2 text-center">
                <ComparisonBadge label="" percent={monthCasesPct !== null ? monthCasesPct - 100 : null} invertColors />
              </td>
            </tr>
            <tr>
              <td className="border border-gray-200 px-3 py-2 font-medium">Số tiền</td>
              <td className="border border-gray-200 px-3 py-2 text-right tabular-nums">{formatCurrency(summary.amount)}</td>
              <td className="border border-gray-200 px-3 py-2 text-right tabular-nums">{formatCurrency(ytdYearlyTarget.amount)}</td>
              <td className="border border-gray-200 px-3 py-2 text-right tabular-nums">{formatCurrency(currentMonthTarget.amount)}</td>
              <td className="border border-gray-200 px-3 py-2 text-center">
                <ComparisonBadge label="" percent={ytdAmountPct !== null ? ytdAmountPct - 100 : null} invertColors />
              </td>
              <td className="border border-gray-200 px-3 py-2 text-center">
                <ComparisonBadge label="" percent={monthAmountPct !== null ? monthAmountPct - 100 : null} invertColors />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="overflow-x-auto rounded-md border border-gray-200">
        <p className="border-b border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700">
          Target theo tháng (toàn bộ xe) — năm {report.year}
        </p>
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-50 text-xs font-medium text-gray-600">
              <th className="border border-gray-200 px-2 py-1.5 text-left">Chỉ tiêu</th>
              {report.fleetTargets.monthly.map((_, i) => (
                <th key={i} className={cn("border border-gray-200 px-2 py-1.5 text-center", i + 1 === month && "bg-sky-50 font-semibold")}>
                  T{i + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-gray-200 px-2 py-1.5 font-medium">Số vụ</td>
              {report.fleetTargets.monthly.map((t, i) => (
                <td key={i} className={cn("border border-gray-200 px-2 py-1.5 text-center tabular-nums", i + 1 === month && "bg-sky-50")}>
                  {t.cases}
                </td>
              ))}
            </tr>
            <tr>
              <td className="border border-gray-200 px-2 py-1.5 font-medium">Số tiền (tr)</td>
              {report.fleetTargets.monthly.map((t, i) => (
                <td key={i} className={cn("border border-gray-200 px-2 py-1.5 text-center tabular-nums", i + 1 === month && "bg-sky-50")}>
                  {Math.round(t.amount / 1_000_000)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
`
);

write(
  "src/components/AccidentReportSection.tsx",
  `import type { EChartsOption } from "echarts";
import { useMemo } from "react";

import { buildPieChartOption, buildStackedBarChartOption } from "../chart/accidentChartBuilder";
import type { AccidentReport } from "../types";
import { MONTH_LABELS } from "../types";
import { useECharts } from "../hooks/useECharts";
import TargetComparisonSection from "./TargetComparisonSection";
import YoyComparisonSection from "./YoyComparisonSection";
import { cn } from "./ui";

type EChartPanelProps = {
  option: EChartsOption;
  ariaLabel: string;
  minHeightClass?: string;
  className?: string;
};

function EChartPanel({ option, ariaLabel, minHeightClass = "min-h-[320px]", className }: EChartPanelProps) {
  const containerRef = useECharts(option);
  return (
    <div className={cn("overflow-hidden rounded-md border border-gray-100 bg-white p-3", className)}>
      <div ref={containerRef} className={cn("h-full w-full", minHeightClass)} role="img" aria-label={ariaLabel} />
    </div>
  );
}

type AccidentReportSectionProps = {
  report: AccidentReport;
};

export default function AccidentReportSection({ report }: AccidentReportSectionProps) {
  const causePieOption = useMemo(
    () =>
      buildPieChartOption({
        title: "Nguyên nhân tai nạn",
        data: report.causeBreakdown.map((item) => ({
          id: item.id,
          name: item.label,
          value: item.value,
          color: item.color,
        })),
      }),
    [report.causeBreakdown]
  );

  const locationPieOption = useMemo(
    () =>
      buildPieChartOption({
        title: "Vị trí tai nạn",
        data: report.locationBreakdown.map((item) => ({
          id: item.id,
          name: item.label,
          value: item.percent,
          color: item.color,
        })),
        showLegend: true,
      }),
    [report.locationBreakdown]
  );

  const timePieOption = useMemo(
    () =>
      buildPieChartOption({
        title: "Thời gian tai nạn",
        data: report.timeBreakdown.map((item) => ({
          id: item.id,
          name: item.label,
          value: item.percent,
          color: item.color,
        })),
        showLegend: true,
      }),
    [report.timeBreakdown]
  );

  const monthlyStackedOption = useMemo(
    () =>
      buildStackedBarChartOption({
        title: \`Tình hình tai nạn giao thông tới tháng \${report.month} năm \${report.year}\`,
        categories: [...MONTH_LABELS],
        series: report.monthlyByArea.map((area) => ({
          id: area.areaId,
          name: area.label,
          data: area.monthly,
          color: area.color,
        })),
      }),
    [report]
  );

  return (
    <div className="flex shrink-0 flex-col gap-4">
      <section className="space-y-4 rounded-md border border-gray-200 bg-white p-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Tình hình tai nạn tháng {report.month} năm {report.year}
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">Nguyên nhân tai nạn theo khu vực đang lọc</p>
        </div>
        <EChartPanel
          option={causePieOption}
          ariaLabel="Biểu đồ nguyên nhân tai nạn"
          minHeightClass="min-h-[340px]"
          className="max-w-xl"
        />
      </section>

      <YoyComparisonSection report={report} />
      <TargetComparisonSection report={report} />

      <section className="space-y-4 rounded-md border border-gray-200 bg-white p-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Tình hình tai nạn giao thông theo tháng</h2>
          <p className="mt-0.5 text-sm text-gray-500">Số vụ theo khu vực và tháng</p>
        </div>
        <EChartPanel option={monthlyStackedOption} ariaLabel="Biểu đồ cột chồng theo tháng" minHeightClass="min-h-[380px]" />
        <div className="overflow-x-auto rounded-md border border-gray-200">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs font-semibold text-gray-700">
                <th className="border border-gray-200 px-3 py-2 text-left">Khu vực</th>
                {MONTH_LABELS.map((m) => (
                  <th key={m} className="border border-gray-200 px-2 py-2 text-center">{m}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.monthlyByArea.map((area) => (
                <tr key={area.areaId}>
                  <td className="border border-gray-200 px-3 py-2">
                    <span className="inline-flex items-center gap-2">
                      <span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: area.color }} aria-hidden />
                      {area.label}
                    </span>
                  </td>
                  {area.monthly.map((value, index) => (
                    <td key={index} className="border border-gray-200 px-2 py-2 text-center tabular-nums">{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4 rounded-md border border-gray-200 bg-white p-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Đặc điểm chi tiết về tai nạn</h2>
          <p className="mt-0.5 text-sm text-gray-500">Vị trí và thời gian xảy ra tai nạn</p>
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <EChartPanel option={locationPieOption} ariaLabel="Biểu đồ vị trí tai nạn" minHeightClass="min-h-[360px]" />
          <EChartPanel option={timePieOption} ariaLabel="Biểu đồ thời gian tai nạn" minHeightClass="min-h-[360px]" />
        </div>
      </section>
    </div>
  );
}
`
);

write(
  "src/pages/AccidentReportPage.tsx",
  `import { useMemo } from "react";
import { LuAmbulance, LuCircleDollarSign, LuSkull, LuTruck } from "react-icons/lu";

import {
  calcPercentChange,
  calcTargetAchievement,
  formatMillionVnd,
  getAccidentReport,
} from "../data/accidentReportMockData";
import { useReportFilter } from "../context/ReportFilterContext";
import AccidentReportView from "../components/AccidentReportView";

export default function AccidentReportPage() {
  const { filter, patchFilter } = useReportFilter();

  const report = useMemo(
    () => getAccidentReport(filter.year, filter.month, filter.areaId),
    [filter.year, filter.month, filter.areaId]
  );

  const kpiItems = useMemo(() => {
    const { summary, summaryPreviousYear, ytdYearlyTarget } = report;

    return [
      {
        key: "deaths",
        label: "Tử vong",
        value: summary.deaths,
        icon: LuSkull,
        iconClass: "text-red-600",
        yoyPercent: calcPercentChange(summary.deaths, summaryPreviousYear.deaths),
        invertColors: true,
      },
      {
        key: "injuries",
        label: "Bị thương",
        value: summary.injuries,
        icon: LuAmbulance,
        iconClass: "text-amber-500",
        yoyPercent: calcPercentChange(summary.injuries, summaryPreviousYear.injuries),
        invertColors: true,
      },
      {
        key: "amount",
        label: "Chi phí",
        value: formatMillionVnd(summary.amount),
        icon: LuCircleDollarSign,
        iconClass: "text-gray-800",
        valueClass: "text-base",
        yoyPercent: calcPercentChange(summary.amount, summaryPreviousYear.amount),
        targetPercent: calcTargetAchievement(summary.amount, ytdYearlyTarget.amount),
        invertColors: true,
      },
      {
        key: "stop-days",
        label: "Ngày dừng xe",
        value: summary.stopDays,
        icon: LuTruck,
        iconClass: "text-blue-600",
        yoyPercent: calcPercentChange(summary.stopDays, summaryPreviousYear.stopDays),
        invertColors: true,
      },
      {
        key: "cases",
        label: "Số vụ",
        value: summary.cases,
        icon: LuTruck,
        iconClass: "text-emerald-600",
        yoyPercent: calcPercentChange(summary.cases, summaryPreviousYear.cases),
        targetPercent: calcTargetAchievement(summary.cases, ytdYearlyTarget.cases),
        invertColors: true,
      },
    ];
  }, [report]);

  return (
    <AccidentReportView
      filter={filter}
      report={report}
      kpiItems={kpiItems}
      onFilterChange={patchFilter}
    />
  );
}
`
);

console.log("Done updating comparison sections.");
