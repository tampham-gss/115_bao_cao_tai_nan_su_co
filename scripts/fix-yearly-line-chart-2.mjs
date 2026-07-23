import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mockPath = path.join(root, "src/data/accidentReportMockData.ts");
let mock = fs.readFileSync(mockPath, "utf8");

const oldImport = `import type {
  AccidentMetrics,
  AccidentReport,
  AreaAccidentRow,
  AreaCode,
  AreaFilter,
  FleetTargetMetrics,
  FleetTargets,
  MonthlyAreaData,
  MonthlyYoyPoint,
} from "../types";
import { AREA_LABEL_BY_CODE } from "../types";`;

const newImport = `import type {
  AccidentMetrics,
  AccidentReport,
  AreaAccidentRow,
  AreaCode,
  AreaFilter,
  FleetTargetMetrics,
  FleetTargets,
  MonthlyAreaData,
  MonthlyYoyPoint,
  YearlyMonthlyCases,
} from "../types";
import { AREA_LABEL_BY_CODE } from "../types";
import { getAvailableYears } from "./mockData";`;

if (!mock.includes("YearlyMonthlyCases")) {
  if (!mock.includes(oldImport)) {
    throw new Error("Could not find import block in accidentReportMockData.ts");
  }
  mock = mock.replace(oldImport, newImport);
}

if (!mock.includes("yearlyMonthlyCases:")) {
  mock = mock.replace(
    "    yoyMonthlyTrend: buildYoyMonthlyTrend(areaId),",
    `    yoyMonthlyTrend: buildYoyMonthlyTrend(areaId),
    yearlyMonthlyCases: buildYearlyMonthlyCases(areaId, year, month),`
  );
}

fs.writeFileSync(mockPath, mock, "utf8");
console.log("mock fixed");

const chartPath = path.join(root, "src/chart/accidentChartBuilder.ts");
let chart = fs.readFileSync(chartPath, "utf8");
chart = chart.replace(
  /formatter: \(params: \{ value\?: number \| string \}\) => \{[\s\S]*?return value > 0 \? String\(value\) : "";\s*\},/,
  `formatter: (params: unknown) => {
          const value = Number((params as { value?: unknown }).value ?? 0);
          return value > 0 ? String(value) : "";
        },`
);
fs.writeFileSync(chartPath, chart, "utf8");
console.log("chart fixed");
