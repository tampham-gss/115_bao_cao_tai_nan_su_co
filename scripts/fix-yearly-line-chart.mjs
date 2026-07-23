import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const typesPath = path.join(root, "src/types/index.ts");
let types = fs.readFileSync(typesPath, "utf8");
if (!types.includes("yearlyMonthlyCases")) {
  types = types.replace(
    /yoyMonthlyTrend: MonthlyYoyPoint\[\];/,
    "yoyMonthlyTrend: MonthlyYoyPoint[];\n  yearlyMonthlyCases: YearlyMonthlyCases[];"
  );
  fs.writeFileSync(typesPath, types, "utf8");
  console.log("fixed types");
} else {
  console.log("types ok");
}

const mockPath = path.join(root, "src/data/accidentReportMockData.ts");
let mock = fs.readFileSync(mockPath, "utf8");
if (!mock.includes("YearlyMonthlyCases")) {
  mock = mock.replace(
    /MonthlyYoyPoint,\r?\n\} from "\.\.\/types";/,
    `MonthlyYoyPoint,
  YearlyMonthlyCases,
} from "../types";
import { getAvailableYears } from "./mockData";`
  );
}
if (!mock.includes("yearlyMonthlyCases:")) {
  mock = mock.replace(
    /yoyMonthlyTrend: buildYoyMonthlyTrend\(areaId\),/,
    `yoyMonthlyTrend: buildYoyMonthlyTrend(areaId),
    yearlyMonthlyCases: buildYearlyMonthlyCases(areaId, year, month),`
  );
}
fs.writeFileSync(mockPath, mock, "utf8");
console.log("mock YearlyMonthlyCases:", mock.includes("YearlyMonthlyCases"));
console.log("mock yearlyMonthlyCases:", mock.includes("yearlyMonthlyCases:"));

const chartPath = path.join(root, "src/chart/accidentChartBuilder.ts");
let chart = fs.readFileSync(chartPath, "utf8");
if (!chart.includes("export function getYearLineColor")) {
  chart = chart.replace("function getYearLineColor", "export function getYearLineColor");
}
chart = chart.replace(
  "formatter: (params) => {",
  "formatter: (params: { value?: number | string }) => {"
);
fs.writeFileSync(chartPath, chart, "utf8");
console.log("fixed chart");
