import type { EChartsOption } from "echarts";
import { useMemo } from "react";

import {
  buildMultiYearMonthlyLineChartOption,
  getYearLineColor,
} from "../chart/accidentChartBuilder";
import { calcPercentChange, formatCurrency, formatNumber } from "../data/accidentReportMockData";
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
  const { previousYear, year, month } = report;

  const monthlyLineChart = useMemo(() => {
    const trend = report.yoyMonthlyTrend.slice(0, month);
    const categories = MONTH_SHORT_LABELS.slice(0, month).map((label) => label);
    const yearSeries = [
      {
        id: `year-${previousYear}`,
        name: `Năm ${previousYear}`,
        data: trend.map((point) => point.previousYear.cases),
        color: getYearLineColor(previousYear, 0),
      },
      {
        id: `year-${year}`,
        name: `Năm ${year}`,
        data: trend.map((point) => point.current.cases),
        color: getYearLineColor(year, 1),
      },
    ];

    const totalData = Array.from({ length: trend.length }, (_, monthIndex) =>
      yearSeries.reduce((sum, item) => sum + (item.data[monthIndex] ?? 0), 0)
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
  }, [month, previousYear, report.yoyMonthlyTrend, year]);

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

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
        {report.yoyMonthlyTrend.length > 0 ? (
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
                      <ComparisonBadge label="" percent={calcPercentChange(row.current.cases, row.previousYear.cases)} />
                    </td>
                    <td className="border border-gray-200 px-3 py-2 text-center">
                      <ComparisonBadge label="" percent={calcPercentChange(row.current.amount, row.previousYear.amount)} />
                    </td>
                    <td className="border border-gray-200 px-3 py-2 text-center">
                      <ComparisonBadge label="" percent={calcPercentChange(row.current.stopDays, row.previousYear.stopDays)} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
