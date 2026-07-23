import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

fs.writeFileSync(
  path.join(root, "src/pages/AccidentReportPage.tsx"),
  `import { useMemo } from "react";
import { LuAmbulance, LuCircleDollarSign, LuSkull, LuTruck } from "react-icons/lu";

import { formatMillionVnd, getAccidentReport } from "../data/accidentReportMockData";
import { useReportFilter } from "../context/ReportFilterContext";
import AccidentReportView from "../components/AccidentReportView";

export default function AccidentReportPage() {
  const { filter, patchFilter } = useReportFilter();

  const report = useMemo(
    () => getAccidentReport(filter.year, filter.month, filter.areaId),
    [filter.year, filter.month, filter.areaId]
  );

  const kpiItems = useMemo(() => {
    const { summary } = report;

    return [
      {
        key: "deaths",
        label: "Tử vong",
        value: summary.deaths,
        icon: LuSkull,
        iconClass: "text-red-600",
      },
      {
        key: "injuries",
        label: "Bị thương",
        value: summary.injuries,
        icon: LuAmbulance,
        iconClass: "text-amber-500",
      },
      {
        key: "amount",
        label: "Chi phí",
        value: formatMillionVnd(summary.amount),
        icon: LuCircleDollarSign,
        iconClass: "text-gray-800",
        valueClass: "text-base",
      },
      {
        key: "stop-days",
        label: "Ngày dừng xe",
        value: summary.stopDays,
        icon: LuTruck,
        iconClass: "text-blue-600",
      },
      {
        key: "cases",
        label: "Số vụ",
        value: summary.cases,
        icon: LuTruck,
        iconClass: "text-emerald-600",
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
`,
  "utf8"
);

console.log("patched AccidentReportPage.tsx");
