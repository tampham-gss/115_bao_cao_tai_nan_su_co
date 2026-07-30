import type { EChartsOption } from "echarts";
import { useMemo } from "react";

import { buildPieChartOption, buildStackedBarChartOption } from "../chart/accidentChartBuilder";
import { formatNumber } from "../data/accidentReportMockData";
import type { AccidentReport } from "../types";
import { MONTH_SHORT_LABELS } from "../types";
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
        title: "Nguyên nhân tai nạn, sự cố",
        data: report.causeBreakdown.map((item) => ({
          id: item.id,
          name: item.label,
          value: item.value,
          color: item.color,
        })),
      }),
    [report.causeBreakdown]
  );

  const subjectiveCausePieOption = useMemo(
    () =>
      buildPieChartOption({
        title: "CHỦ QUAN",
        data: report.subjectiveCauseBreakdown.map((item) => ({
          id: item.id,
          name: item.label,
          value: item.value,
          color: item.color,
        })),
        preferOutsideLabels: true,
      }),
    [report.subjectiveCauseBreakdown]
  );

  const locationPieOption = useMemo(
    () =>
      buildPieChartOption({
        title: "Vị trí tai nạn, sự cố",
        data: report.locationBreakdown.map((item) => ({
          id: item.id,
          name: item.label,
          value: item.percent,
          color: item.color,
        })),
      }),
    [report.locationBreakdown]
  );

  const timePieOption = useMemo(
    () =>
      buildPieChartOption({
        title: "Thời gian tai nạn, sự cố",
        data: report.timeBreakdown.map((item) => ({
          id: item.id,
          name: item.label,
          value: item.percent,
          color: item.color,
        })),
      }),
    [report.timeBreakdown]
  );

  const monthlyStackedOption = useMemo(
    () =>
      buildStackedBarChartOption({
        title: `Tình hình tai nạn, sự cố giao thông tới tháng ${report.month} năm ${report.year}`,
        categories: MONTH_SHORT_LABELS.slice(0, report.month),
        series: report.monthlyByArea.map((area) => ({
          id: area.areaId,
          name: area.label,
          data: area.monthly.slice(0, report.month),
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
            Tình hình tai nạn, sự cố tháng {report.month} năm {report.year}
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">Nguyên nhân, vị trí và thời gian tai nạn, sự cố theo khu vực đang lọc</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <EChartPanel
            option={causePieOption}
            ariaLabel="Biểu đồ nguyên nhân tai nạn, sự cố"
            minHeightClass="min-h-[340px]"
          />
          <EChartPanel
            option={subjectiveCausePieOption}
            ariaLabel="Biểu đồ nguyên nhân chủ quan"
            minHeightClass="min-h-[420px]"
          />
          <EChartPanel
            option={locationPieOption}
            ariaLabel="Biểu đồ vị trí tai nạn, sự cố"
            minHeightClass="min-h-[360px]"
          />
          <EChartPanel
            option={timePieOption}
            ariaLabel="Biểu đồ thời gian tai nạn, sự cố"
            minHeightClass="min-h-[360px]"
          />
        </div>
      </section>

      <section className="space-y-4 rounded-md border border-gray-200 bg-white p-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Tình hình tai nạn, sự cố giao thông theo tháng</h2>
          <p className="mt-0.5 text-sm text-gray-500">Số vụ theo khu vực và tháng</p>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
          <EChartPanel option={monthlyStackedOption} ariaLabel="Biểu đồ cột chồng theo tháng" minHeightClass="min-h-[380px]" />
          <div className="overflow-x-auto rounded-md border border-gray-200">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 text-xs font-semibold text-gray-700">
                  <th className="border border-gray-200 px-3 py-2 text-left">Khu vực</th>
                  {MONTH_SHORT_LABELS.slice(0, report.month).map((m) => (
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
                    {area.monthly.slice(0, report.month).map((value, index) => (
                      <td key={index} className="border border-gray-200 px-2 py-2 text-center tabular-nums">{formatNumber(value)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <YoyComparisonSection report={report} />
      <TargetComparisonSection report={report} />
    </div>
  );
}
