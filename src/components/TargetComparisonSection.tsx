import {
  calcTargetAchievement,
  formatCurrency,
  formatNumber,
} from "../data/accidentReportMockData";
import type { AccidentReport } from "../types";
import { MONTH_LABELS } from "../types";
import { ComparisonBadge, cn } from "./ui";

type TargetComparisonSectionProps = {
  report: AccidentReport;
};

type MetricRow = {
  label: string;
  target: number;
  actual: number;
  format: (value: number) => string;
  align: "left" | "center" | "right";
};

function MetricTable({
  title,
  subtitle,
  rows,
}: {
  title: string;
  subtitle?: string;
  rows: MetricRow[];
}) {
  return (
    <div className="overflow-x-auto rounded-md border border-gray-200">
      <div className="border-b border-gray-200 bg-gray-50 px-3 py-2">
        <p className="text-xs font-semibold text-gray-700">{title}</p>
        {subtitle ? <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p> : null}
      </div>
      <table className="min-w-full border-collapse text-sm">
        <thead>
          <tr className="bg-gray-50 text-xs font-semibold text-gray-700">
            <th className="border border-gray-200 px-3 py-2 text-left">Chỉ tiêu</th>
            <th className="border border-gray-200 bg-violet-50 px-3 py-2 text-center">Target</th>
            <th className="border border-gray-200 bg-sky-50 px-3 py-2 text-center">Thực tế</th>
            <th className="border border-gray-200 px-3 py-2 text-center">% so target</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const pct = calcTargetAchievement(row.actual, row.target);
            return (
              <tr key={row.label}>
                <td className="border border-gray-200 px-3 py-2 font-medium">{row.label}</td>
                <td
                  className={cn(
                    "border border-gray-200 px-3 py-2 tabular-nums",
                    row.align === "right" ? "text-right" : "text-center"
                  )}
                >
                  {row.format(row.target)}
                </td>
                <td
                  className={cn(
                    "border border-gray-200 px-3 py-2 tabular-nums",
                    row.align === "right" ? "text-right" : "text-center"
                  )}
                >
                  {row.format(row.actual)}
                </td>
                <td className="border border-gray-200 px-3 py-2 text-center">
                  <ComparisonBadge label="" percent={pct !== null ? pct - 100 : null} invertColors />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function TargetComparisonSection({ report }: TargetComparisonSectionProps) {
  const { summary, fleetTargets, currentMonthTarget, month, year, yoyMonthlyTrend } = report;

  const currentMonthRows: MetricRow[] = [
    {
      label: "Số vụ",
      target: currentMonthTarget.cases,
      actual: summary.cases,
      format: formatNumber,
      align: "center",
    },
    {
      label: "Số tiền",
      target: currentMonthTarget.amount,
      actual: summary.amount,
      format: formatCurrency,
      align: "right",
    },
    {
      label: "Ngày dừng",
      target: currentMonthTarget.stopDays,
      actual: summary.stopDays,
      format: formatNumber,
      align: "center",
    },
  ];

  const monthlyRows = fleetTargets.monthly.map((target, index) => {
    const monthNumber = index + 1;
    const actual = monthNumber <= month ? yoyMonthlyTrend[index]?.current : null;
    return {
      monthNumber,
      monthLabel: MONTH_LABELS[index],
      target,
      actual,
      isCurrentMonth: monthNumber === month,
    };
  });

  return (
    <section className="space-y-4 rounded-md border border-gray-200 bg-white p-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">So sánh target</h2>
        <p className="mt-0.5 text-sm text-gray-500">
          Target toàn bộ xe · Năm {year}: {formatNumber(fleetTargets.yearly.cases)} vụ /{" "}
          {formatCurrency(fleetTargets.yearly.amount)} VND / {formatNumber(fleetTargets.yearly.stopDays)} ngày dừng
        </p>
      </div>

      <MetricTable
        title={`Tháng ${month}/${year}`}
        subtitle="So sánh target và thực tế của tháng hiện tại"
        rows={currentMonthRows}
      />

      <div className="overflow-x-auto rounded-md border border-gray-200">
        <div className="border-b border-gray-200 bg-gray-50 px-3 py-2">
          <p className="text-xs font-semibold text-gray-700">Target và thực tế theo tháng — năm {year}</p>
          <p className="mt-0.5 text-xs text-gray-500">Dữ liệu thực tế hiển thị đến tháng {month}</p>
        </div>
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-50 text-xs font-semibold text-gray-700">
              <th rowSpan={2} className="border border-gray-200 px-3 py-2 text-left">Tháng</th>
              <th colSpan={3} className="border border-gray-200 bg-violet-50 px-3 py-2 text-center">Target</th>
              <th colSpan={3} className="border border-gray-200 bg-sky-50 px-3 py-2 text-center">Thực tế</th>
              <th colSpan={3} className="border border-gray-200 bg-gray-100 px-3 py-2 text-center">% so target</th>
            </tr>
            <tr className="text-xs font-medium text-gray-600">
              {["Số vụ", "Số tiền", "Ngày dừng", "Số vụ", "Số tiền", "Ngày dừng", "% Số vụ", "% Số tiền", "% Ngày dừng"].map(
                (label) => (
                  <th key={label} className="border border-gray-200 bg-white px-2 py-1.5 text-center">
                    {label}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {monthlyRows.map((row) => {
              const actual = row.actual;
              const casesPct = actual ? calcTargetAchievement(actual.cases, row.target.cases) : null;
              const amountPct = actual ? calcTargetAchievement(actual.amount, row.target.amount) : null;
              const stopDaysPct = actual ? calcTargetAchievement(actual.stopDays, row.target.stopDays) : null;

              return (
                <tr key={row.monthNumber} className={row.isCurrentMonth ? "bg-sky-50/60" : undefined}>
                  <td className={cn("border border-gray-200 px-3 py-2 font-medium", row.isCurrentMonth && "text-sky-900")}>
                    {row.monthLabel}
                  </td>
                  <td className="border border-gray-200 px-2 py-1.5 text-center tabular-nums">{formatNumber(row.target.cases)}</td>
                  <td className="border border-gray-200 px-2 py-1.5 text-right tabular-nums">{formatCurrency(row.target.amount)}</td>
                  <td className="border border-gray-200 px-2 py-1.5 text-center tabular-nums">{formatNumber(row.target.stopDays)}</td>
                  <td className="border border-gray-200 px-2 py-1.5 text-center tabular-nums">
                    {actual ? formatNumber(actual.cases) : "—"}
                  </td>
                  <td className="border border-gray-200 px-2 py-1.5 text-right tabular-nums">
                    {actual ? formatCurrency(actual.amount) : "—"}
                  </td>
                  <td className="border border-gray-200 px-2 py-1.5 text-center tabular-nums">
                    {actual ? formatNumber(actual.stopDays) : "—"}
                  </td>
                  <td className="border border-gray-200 px-2 py-1.5 text-center">
                    {casesPct !== null ? (
                      <ComparisonBadge label="" percent={casesPct - 100} invertColors />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="border border-gray-200 px-2 py-1.5 text-center">
                    {amountPct !== null ? (
                      <ComparisonBadge label="" percent={amountPct - 100} invertColors />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="border border-gray-200 px-2 py-1.5 text-center">
                    {stopDaysPct !== null ? (
                      <ComparisonBadge label="" percent={stopDaysPct - 100} invertColors />
                    ) : (
                      "—"
                    )}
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
