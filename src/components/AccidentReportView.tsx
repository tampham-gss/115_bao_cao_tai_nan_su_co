import type { AccidentReport, ReportFilterState } from "../types";
import { AREA_LABEL_BY_CODE } from "../types";
import AccidentReportSection from "./AccidentReportSection";
import ReportFilterCard from "./ReportFilterCard";
import type { KpiItem } from "./ui";
import { KpiCardsGrid } from "./ui";

type AccidentReportViewProps = {
  filter: ReportFilterState;
  report: AccidentReport;
  kpiItems: KpiItem[];
  onFilterChange: (patch: Partial<ReportFilterState>) => void;
};

export default function AccidentReportView({
  filter,
  report,
  kpiItems,
  onFilterChange,
}: AccidentReportViewProps) {
  const areaLabel =
    filter.areaId === "all" ? "Tất cả khu vực" : AREA_LABEL_BY_CODE[filter.areaId];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
      <section className="space-y-3 rounded-md border border-gray-200 bg-white p-4">
        <ReportFilterCard filter={filter} onChange={onFilterChange} />

        <p className="text-sm text-gray-500">
          Đang xem:{" "}
          <span className="font-medium text-gray-700">
            Tháng {filter.month}/{filter.year}
          </span>
          {" · "}
          <span className="font-medium text-gray-700">{areaLabel}</span>
        </p>

        <KpiCardsGrid items={kpiItems} />
      </section>

      <AccidentReportSection report={report} />
    </div>
  );
}
