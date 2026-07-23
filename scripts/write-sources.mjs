import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function write(rel, content) {
  const full = path.join(base, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
}

write(
  "src/types/index.ts",
  `export type AreaCode = "HCM" | "CLO" | "HPH";

export type AreaFilter = AreaCode | "all";

export type ReportFilterState = {
  year: number;
  month: number;
  areaId: AreaFilter;
};

export type AccidentMetrics = {
  cases: number;
  amount: number;
  stopDays: number;
  deaths: number;
  injuries: number;
};

export type AreaAccidentRow = {
  areaId: AreaCode;
  label: string;
  current: AccidentMetrics;
  previousYear: AccidentMetrics;
  target: Pick<AccidentMetrics, "cases" | "amount" | "stopDays">;
};

export type CauseBreakdownItem = {
  id: string;
  label: string;
  value: number;
  color: string;
};

export type LocationBreakdownItem = {
  id: string;
  label: string;
  percent: number;
  color: string;
};

export type MonthlyAreaData = {
  areaId: AreaCode;
  label: string;
  color: string;
  monthly: number[];
};

export type AccidentReport = {
  year: number;
  previousYear: number;
  month: number;
  area: AreaFilter;
  summary: AccidentMetrics;
  summaryPreviousYear: AccidentMetrics;
  summaryTarget: Pick<AccidentMetrics, "cases" | "amount" | "stopDays">;
  areaRows: AreaAccidentRow[];
  causeBreakdown: CauseBreakdownItem[];
  locationBreakdown: LocationBreakdownItem[];
  timeBreakdown: { id: string; label: string; percent: number; color: string }[];
  monthlyByArea: MonthlyAreaData[];
};

export const AREA_OPTIONS: { id: AreaFilter; label: string }[] = [
  { id: "all", label: "Tất cả khu vực" },
  { id: "HCM", label: "Hồ Chí Minh" },
  { id: "CLO", label: "Cửa Lò" },
  { id: "HPH", label: "Hải Phòng" },
];

export const AREA_LABEL_BY_CODE: Record<AreaCode, string> = {
  HCM: "Hồ Chí Minh",
  CLO: "Cửa Lò",
  HPH: "Hải Phòng",
};

export const MONTH_OPTIONS = Array.from({ length: 12 }, (_, index) => ({
  id: index + 1,
  label: \`Tháng \${index + 1}\`,
}));

export const MONTH_LABELS = [
  "Tháng 1",
  "Tháng 2",
  "Tháng 3",
  "Tháng 4",
  "Tháng 5",
  "Tháng 6",
  "Tháng 7",
  "Tháng 8",
  "Tháng 9",
  "Tháng 10",
  "Tháng 11",
  "Tháng 12",
] as const;

export const MONTH_SHORT_LABELS = [
  "T1",
  "T2",
  "T3",
  "T4",
  "T5",
  "T6",
  "T7",
  "T8",
  "T9",
  "T10",
  "T11",
  "T12",
] as const;
`
);

console.log("Wrote source files");
