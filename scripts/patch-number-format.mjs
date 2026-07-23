import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = path.join(root, "src/data/accidentReportMockData.ts");

const formatBlock = `const THOUSAND_FORMAT = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

const DECIMAL_FORMAT = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** Hàng nghìn: dấu phẩy, thập phân: dấu chấm */
export function formatNumber(value: number): string {
  return THOUSAND_FORMAT.format(value);
}

export function formatDecimal(value: number): string {
  return DECIMAL_FORMAT.format(value);
}

export function formatCurrency(value: number): string {
  return formatNumber(value);
}

export function formatMillionVnd(value: number): string {
  const millions = Math.round(value / 1_000_000);
  return \`\${formatNumber(millions)} Triệu đồng\`;
}

export function formatShortMillion(value: number): string {
  return \`\${formatNumber(Math.round(value / 1_000_000))} tr\`;
}`;

let content = fs.readFileSync(file, "utf8");
const start = content.indexOf("const THOUSAND_FORMAT");
const end = content.indexOf("export function getAreaColor");
if (start >= 0 && end > start) {
  content = `${content.slice(0, start)}${formatBlock}\n\n${content.slice(end)}`;
  fs.writeFileSync(file, content, "utf8");
  console.log("fixed format functions");
}

const sectionFile = path.join(root, "src/components/AccidentReportSection.tsx");
let section = fs.readFileSync(sectionFile, "utf8");
if (!section.includes("formatNumber")) {
  section = section.replace(
    'import { buildPieChartOption, buildStackedBarChartOption } from "../chart/accidentChartBuilder";',
    'import { buildPieChartOption, buildStackedBarChartOption } from "../chart/accidentChartBuilder";\nimport { formatNumber } from "../data/accidentReportMockData";'
  );
  section = section.replace(
    'tabular-nums">{value}</td>',
    'tabular-nums">{formatNumber(value)}</td>'
  );
  fs.writeFileSync(sectionFile, section, "utf8");
  console.log("patched AccidentReportSection");
}

const chartFile = path.join(root, "src/chart/accidentChartBuilder.ts");
let chart = fs.readFileSync(chartFile, "utf8");
chart = chart.replace(
  '`${new Intl.NumberFormat("vi-VN").format(Math.round(value))} tr`',
  '`${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(value))} tr`'
);
fs.writeFileSync(chartFile, chart, "utf8");
console.log("patched accidentChartBuilder");

const pageFile = path.join(root, "src/pages/AccidentReportPage.tsx");
const pageContent = `import { useMemo } from "react";
import { LuAmbulance, LuCircleDollarSign, LuSkull, LuTruck } from "react-icons/lu";

import { formatMillionVnd, formatNumber, getAccidentReport } from "../data/accidentReportMockData";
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
        value: formatNumber(summary.deaths),
        icon: LuSkull,
        iconClass: "text-red-600",
      },
      {
        key: "injuries",
        label: "Bị thương",
        value: formatNumber(summary.injuries),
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
        value: formatNumber(summary.stopDays),
        icon: LuTruck,
        iconClass: "text-blue-600",
      },
      {
        key: "cases",
        label: "Số vụ",
        value: formatNumber(summary.cases),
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
`;
fs.writeFileSync(pageFile, pageContent, "utf8");
console.log("rewrote AccidentReportPage");
