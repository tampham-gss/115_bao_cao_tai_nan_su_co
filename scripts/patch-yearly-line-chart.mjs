import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function patchTypes() {
  const file = path.join(root, "src/types/index.ts");
  let content = fs.readFileSync(file, "utf8");
  if (content.includes("YearlyMonthlyCases")) return;

  content = content.replace(
    "export type MonthlyAreaData = {",
    `/** Số vụ theo tháng của một năm (dùng cho biểu đồ đường so sánh nhiều năm) */
export type YearlyMonthlyCases = {
  year: number;
  monthlyCases: number[];
};

export type MonthlyAreaData = {`
  );

  content = content.replace(
    "  yoyMonthlyTrend: MonthlyYoyPoint[];\n};",
    `  yoyMonthlyTrend: MonthlyYoyPoint[];
  /** Số vụ theo tháng của từng năm có dữ liệu */
  yearlyMonthlyCases: YearlyMonthlyCases[];
};`
  );

  fs.writeFileSync(file, content, "utf8");
  console.log("patched types");
}

function patchMockData() {
  const file = path.join(root, "src/data/accidentReportMockData.ts");
  let content = fs.readFileSync(file, "utf8");
  if (content.includes("YEARLY_MONTHLY_CASES_BASE")) return;

  content = content.replace(
    `  MonthlyYoyPoint,
} from "../types";`,
    `  MonthlyYoyPoint,
  YearlyMonthlyCases,
} from "../types";
import { getAvailableYears } from "./mockData";`
  );

  content = content.replace(
    "const MONTHLY_BY_AREA: MonthlyAreaData[] = [",
    `/** Số vụ theo tháng của từng năm (mock) */
const YEARLY_MONTHLY_CASES_BASE: Record<number, number[]> = {
  2024: [2, 3, 4, 5, 4, 3, 2, 1, 2, 1, 1, 2],
  2025: [3, 4, 4, 6, 5, 4, 3, 2, 2, 1, 2, 1],
  2026: [1, 2, 1, 3, 2, 6, 0, 0, 0, 0, 0, 0],
};

const MONTHLY_BY_AREA: MonthlyAreaData[] = [`
  );

  const fn = `
function buildYearlyMonthlyCases(
  areaId: AreaFilter,
  filterYear: number,
  filterMonth: number
): YearlyMonthlyCases[] {
  const scale = getAreaScale(areaId);
  const availableYears = getAvailableYears().filter((y) => y <= filterYear);

  return availableYears
    .map((year) => {
      const base = YEARLY_MONTHLY_CASES_BASE[year];
      if (!base) return null;

      const monthLimit = year === filterYear ? filterMonth : 12;
      const monthlyCases = scaleMonthlyByMonth(
        base.map((value) => Math.max(0, Math.round(value * scale))),
        monthLimit
      );

      return { year, monthlyCases };
    })
    .filter((item): item is YearlyMonthlyCases => item !== null && item.monthlyCases.some((v) => v > 0));
}

`;

  content = content.replace(
    "function buildYoyMonthlyTrend(areaId: AreaFilter)",
    fn + "function buildYoyMonthlyTrend(areaId: AreaFilter)"
  );

  content = content.replace(
    "    yoyMonthlyTrend: buildYoyMonthlyTrend(areaId),\n  };",
    `    yoyMonthlyTrend: buildYoyMonthlyTrend(areaId),
    yearlyMonthlyCases: buildYearlyMonthlyCases(areaId, year, month),
  };`
  );

  fs.writeFileSync(file, content, "utf8");
  console.log("patched mock data");
}

function patchChartBuilder() {
  const file = path.join(root, "src/chart/accidentChartBuilder.ts");
  let content = fs.readFileSync(file, "utf8");
  if (content.includes("buildMultiYearMonthlyLineChartOption")) return;

  const append = `
const YEAR_LINE_COLORS: Record<number, string> = {
  2021: "#454E7C",
  2022: "#A868B7",
  2023: "#5AC189",
  2024: "#A868B7",
  2025: "#1FA8C9",
  2026: "#FF7F44",
};

export type MultiYearMonthlyLineSeries = {
  id: string;
  name: string;
  data: number[];
  color: string;
  isTotal?: boolean;
};

export type MultiYearMonthlyLineChartConfig = {
  categories: string[];
  series: MultiYearMonthlyLineSeries[];
};

function getYearLineColor(year: number, index: number): string {
  return YEAR_LINE_COLORS[year] ?? SUPERSET_COLORS[index % SUPERSET_COLORS.length];
}

function getLineSymbolSize(value: number, isTotal: boolean): number {
  if (value <= 0) return 0;
  if (isTotal) return value >= 10 ? 34 : 30;
  return value >= 10 ? 30 : 26;
}

/** Biểu đồ đường so sánh số vụ theo tháng của các năm */
export function buildMultiYearMonthlyLineChartOption(
  config: MultiYearMonthlyLineChartConfig
): EChartsOption {
  const base = buildSupersetMixedChartBase();
  const allValues = config.series.flatMap((s) => s.data);
  const scaleMax = getMixedChartScaleMax(allValues);
  const axisLabel = (base.xAxis as { axisLabel?: object }).axisLabel;

  return {
    ...base,
    title: {
      text: "Theo tháng",
      left: "center",
      top: 0,
      textStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontSize: 14, fontWeight: 600 },
    },
    grid: { ...base.grid, top: 48, bottom: 72, left: 48, right: 24 },
    legend: {
      ...base.legend,
      bottom: 0,
      left: "center",
      data: config.series.map((s) => s.name),
    },
    tooltip: {
      ...base.tooltip,
      trigger: "axis",
      axisPointer: { type: "line" },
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
          lines.push(\`\${item.marker ?? ""} \${item.seriesName ?? ""}: \${item.value ?? 0}\`);
        });
        return lines.join("<br/>");
      },
    },
    xAxis: {
      ...base.xAxis,
      data: config.categories,
      axisLabel: {
        ...axisLabel,
        interval: 0,
        fontSize: 10,
        fontWeight: 600,
        formatter: (value: string) => value.toUpperCase(),
      },
    },
    yAxis: {
      ...base.yAxis,
      min: 0,
      max: scaleMax,
      minInterval: 1,
      axisLabel: { color: SUPERSET_MIXED_CHART_THEME.textColor },
    },
    series: config.series.map((s) => ({
      id: s.id,
      name: s.name,
      type: "line" as const,
      smooth: true,
      data: s.data,
      connectNulls: false,
      symbol: "circle",
      symbolSize: (value: number) => getLineSymbolSize(value, Boolean(s.isTotal)),
      showSymbol: true,
      lineStyle: {
        width: s.isTotal ? 3 : 2,
        color: s.color,
      },
      itemStyle: {
        color: s.color,
        borderColor: "#fff",
        borderWidth: 2,
      },
      label: {
        show: true,
        position: "inside" as const,
        formatter: (params: { value?: number }) => {
          const value = Number(params.value ?? 0);
          return value > 0 ? String(value) : "";
        },
        color: "#ffffff",
        fontSize: 10,
        fontWeight: 700,
      },
      emphasis: { focus: "series" as const },
      z: s.isTotal ? 10 : 1,
    })),
  };
}
`;

  fs.writeFileSync(file, content.trimEnd() + append, "utf8");
  console.log("patched chart builder");
}

function patchYoySection() {
  const file = path.join(root, "src/components/YoyComparisonSection.tsx");
  const content = `import type { EChartsOption } from "echarts";
import { useMemo } from "react";

import {
  buildMultiYearMonthlyLineChartOption,
  getYearLineColor,
} from "../chart/accidentChartBuilder";
import { calcPercentChange, formatCurrency, formatNumber } from "../data/accidentReportMockData";
import { useECharts } from "../hooks/useECharts";
import type { AccidentReport } from "../types";
import { MONTH_LABELS } from "../types";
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
  const { previousYear, year, month } = report;

  const monthlyLineChart = useMemo(() => {
    const categories = MONTH_LABELS.slice(0, month).map((label) => label);
    const yearSeries = report.yearlyMonthlyCases.map((item, index) => ({
      id: \`year-\${item.year}\`,
      name: \`Năm \${item.year}\`,
      data: item.monthlyCases.slice(0, month),
      color: getYearLineColor(item.year, index),
    }));

    const totalData = Array.from({ length: month }, (_, monthIndex) =>
      yearSeries.reduce((sum, series) => sum + (series.data[monthIndex] ?? 0), 0)
    );

    const series =
      yearSeries.length > 1
        ? [
            ...yearSeries,
            {
              id: "total",
              name: "Tổng",
              data: totalData,
              color: "#333333",
              isTotal: true,
            },
          ]
        : yearSeries;

    return buildMultiYearMonthlyLineChartOption({ categories, series });
  }, [month, report.yearlyMonthlyCases]);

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
          So sánh số vụ, số tiền và ngày dừng xe theo khu vực năm {year} với cùng kỳ năm {previousYear}
        </p>
      </div>

      {report.yearlyMonthlyCases.length > 0 ? (
        <EChartPanel
          option={monthlyLineChart}
          ariaLabel="Biểu đồ đường so sánh số vụ theo tháng của các năm"
          minHeightClass="min-h-[380px]"
        />
      ) : null}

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
                  <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{formatNumber(row.previousYear.cases)}</td>
                  <td className="border border-gray-200 px-3 py-2 text-right tabular-nums">{formatCurrency(row.previousYear.amount)}</td>
                  <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{formatNumber(row.previousYear.stopDays)}</td>
                  <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{formatNumber(row.current.cases)}</td>
                  <td className="border border-gray-200 px-3 py-2 text-right tabular-nums">{formatCurrency(row.current.amount)}</td>
                  <td className="border border-gray-200 px-3 py-2 text-center tabular-nums">{formatNumber(row.current.stopDays)}</td>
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
`;

  fs.writeFileSync(file, content, "utf8");
  console.log("patched YoyComparisonSection");
}

patchTypes();
patchMockData();
patchChartBuilder();
patchYoySection();
