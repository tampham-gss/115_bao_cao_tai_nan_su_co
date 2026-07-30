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

export default function TargetComparisonSection({ report }: TargetComparisonSectionProps) {
  const { fleetTargets, month, year, yoyMonthlyTrend } = report;

  const lastActualMonth = yoyMonthlyTrend.reduce((last, point, index) => {
    const { cases, amount, stopDays } = point.current;
    if (cases > 0 || amount > 0 || stopDays > 0) return index + 1;
    return last;
  }, 0);

  const monthlyRows = fleetTargets.monthly.slice(0, month).map((target, index) => {
    const monthNumber = index + 1;
    const actual = monthNumber <= lastActualMonth ? yoyMonthlyTrend[index]?.current ?? null : null;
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

      <div className="overflow-x-auto rounded-md border border-gray-200">
        <div className="border-b border-gray-200 bg-gray-50 px-3 py-2">
          <p className="text-xs font-semibold text-gray-700">Target và thực tế theo tháng — năm {year}</p>
          <p className="mt-0.5 text-xs text-gray-500">
            {lastActualMonth > 0
              ? `Dữ liệu thực tế hiển thị đến tháng ${lastActualMonth}`
              : "Chưa có dữ liệu thực tế trong năm"}
          </p>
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
                      <ComparisonBadge label="" percent={casesPct - 100} />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="border border-gray-200 px-2 py-1.5 text-center">
                    {amountPct !== null ? (
                      <ComparisonBadge label="" percent={amountPct - 100} />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="border border-gray-200 px-2 py-1.5 text-center">
                    {stopDaysPct !== null ? (
                      <ComparisonBadge label="" percent={stopDaysPct - 100} />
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
