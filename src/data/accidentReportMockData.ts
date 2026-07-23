import type {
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
import { getAvailableYears } from "./mockData";

const AREA_ROWS_BASE: AreaAccidentRow[] = [
  {
    areaId: "HCM",
    label: AREA_LABEL_BY_CODE.HCM,
    current: { cases: 12, amount: 890_450_000, stopDays: 32, deaths: 0, injuries: 3 },
    previousYear: { cases: 8, amount: 720_300_000, stopDays: 24, deaths: 0, injuries: 2 },
  },
  {
    areaId: "CLO",
    label: AREA_LABEL_BY_CODE.CLO,
    current: { cases: 4, amount: 198_123_040, stopDays: 10, deaths: 0, injuries: 1 },
    previousYear: { cases: 3, amount: 312_441_000, stopDays: 12, deaths: 0, injuries: 1 },
  },
  {
    areaId: "HPH",
    label: AREA_LABEL_BY_CODE.HPH,
    current: { cases: 3, amount: 165_000_000, stopDays: 8, deaths: 0, injuries: 1 },
    previousYear: { cases: 2, amount: 312_000_000, stopDays: 6, deaths: 0, injuries: 0 },
  },
];

/** Target toàn bộ xe - số vụ & số tiền theo năm và từng tháng */
const FLEET_TARGETS: FleetTargets = {
  yearly: { cases: 24, amount: 1_400_000_000, stopDays: 90 },
  monthly: [
    { cases: 2, amount: 100000000, stopDays: 8 },
    { cases: 2, amount: 110000000, stopDays: 7 },
    { cases: 2, amount: 115000000, stopDays: 8 },
    { cases: 2, amount: 120000000, stopDays: 9 },
    { cases: 2, amount: 118000000, stopDays: 8 },
    { cases: 3, amount: 125000000, stopDays: 10 },
    { cases: 2, amount: 120000000, stopDays: 7 },
    { cases: 2, amount: 122000000, stopDays: 8 },
    { cases: 2, amount: 118000000, stopDays: 6 },
    { cases: 2, amount: 116000000, stopDays: 5 },
    { cases: 2, amount: 118000000, stopDays: 6 },
    { cases: 1, amount: 98000000, stopDays: 5 },
  ],
};

const YOY_MONTHLY_BASE = [
  { month: 1, current: { cases: 2, amount: 180_000_000, stopDays: 8 }, previousYear: { cases: 1, amount: 150_000_000, stopDays: 6 } },
  { month: 2, current: { cases: 2, amount: 195_000_000, stopDays: 7 }, previousYear: { cases: 2, amount: 170_000_000, stopDays: 8 } },
  { month: 3, current: { cases: 3, amount: 210_000_000, stopDays: 9 }, previousYear: { cases: 2, amount: 200_000_000, stopDays: 7 } },
  { month: 4, current: { cases: 3, amount: 225_000_000, stopDays: 10 }, previousYear: { cases: 2, amount: 190_000_000, stopDays: 9 } },
  { month: 5, current: { cases: 2, amount: 200_000_000, stopDays: 8 }, previousYear: { cases: 3, amount: 220_000_000, stopDays: 10 } },
  { month: 6, current: { cases: 5, amount: 320_000_000, stopDays: 14 }, previousYear: { cases: 3, amount: 280_000_000, stopDays: 11 } },
  { month: 7, current: { cases: 2, amount: 185_000_000, stopDays: 7 }, previousYear: { cases: 2, amount: 160_000_000, stopDays: 6 } },
  { month: 8, current: { cases: 2, amount: 190_000_000, stopDays: 8 }, previousYear: { cases: 1, amount: 140_000_000, stopDays: 5 } },
  { month: 9, current: { cases: 2, amount: 175_000_000, stopDays: 6 }, previousYear: { cases: 2, amount: 165_000_000, stopDays: 7 } },
  { month: 10, current: { cases: 1, amount: 160_000_000, stopDays: 5 }, previousYear: { cases: 1, amount: 155_000_000, stopDays: 4 } },
  { month: 11, current: { cases: 2, amount: 170_000_000, stopDays: 6 }, previousYear: { cases: 2, amount: 168_000_000, stopDays: 6 } },
  { month: 12, current: { cases: 2, amount: 165_000_000, stopDays: 6 }, previousYear: { cases: 1, amount: 150_000_000, stopDays: 5 } },
];

/** Số vụ theo tháng của từng năm (mock) */
const YEARLY_MONTHLY_CASES_BASE: Record<number, number[]> = {
  2024: [2, 3, 4, 5, 4, 3, 2, 1, 2, 1, 1, 2],
  2025: [3, 4, 4, 6, 5, 4, 3, 2, 2, 1, 2, 1],
  2026: [1, 2, 1, 3, 2, 6, 0, 0, 0, 0, 0, 0],
};

const MONTHLY_BY_AREA: MonthlyAreaData[] = [
  { areaId: "HCM", label: AREA_LABEL_BY_CODE.HCM, color: "#5AC189", monthly: [1, 2, 1, 3, 2, 6, 0, 0, 0, 0, 0, 0] },
  { areaId: "HPH", label: AREA_LABEL_BY_CODE.HPH, color: "#A868B7", monthly: [0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0] },
  { areaId: "CLO", label: AREA_LABEL_BY_CODE.CLO, color: "#1FA8C9", monthly: [0, 0, 1, 0, 1, 2, 0, 0, 0, 0, 0, 0] },
];

function sumMetrics(rows: AreaAccidentRow[], key: keyof AccidentMetrics): number {
  return rows.reduce((sum, row) => sum + row.current[key], 0);
}

function sumPreviousMetrics(rows: AreaAccidentRow[], key: keyof AccidentMetrics): number {
  return rows.reduce((sum, row) => sum + row.previousYear[key], 0);
}

function filterAreaRows(areaId: AreaFilter): AreaAccidentRow[] {
  if (areaId === "all") return AREA_ROWS_BASE;
  return AREA_ROWS_BASE.filter((row) => row.areaId === areaId);
}

function filterMonthlyByArea(areaId: AreaFilter): MonthlyAreaData[] {
  if (areaId === "all") return MONTHLY_BY_AREA;
  return MONTHLY_BY_AREA.filter((item) => item.areaId === areaId);
}

function scaleMonthlyByMonth(monthly: number[], month: number): number[] {
  return monthly.map((value, index) => (index < month ? value : 0));
}

function getYtdYearlyTarget(month: number): FleetTargetMetrics {
  const factor = month / 12;
  return {
    cases: Math.round(FLEET_TARGETS.yearly.cases * factor),
    amount: Math.round(FLEET_TARGETS.yearly.amount * factor),
    stopDays: Math.round(FLEET_TARGETS.yearly.stopDays * factor),
  };
}


function getAreaScale(areaId: AreaFilter): number {
  const totalCases = sumMetrics(AREA_ROWS_BASE, "cases");
  if (totalCases === 0) return 1;
  return sumMetrics(filterAreaRows(areaId), "cases") / totalCases;
}


function buildYearlyMonthlyCases(
  areaId: AreaFilter,
  filterYear: number,
  filterMonth: number
): YearlyMonthlyCases[] {
  const scale = getAreaScale(areaId);
  const availableYears = getAvailableYears().filter((y) => y <= filterYear);

  return availableYears
    .map((year) => {
      const base = YEARLY_MONTHLY_CASES_BASE[year];
      if (!base) return null;

      const monthLimit = year === filterYear ? filterMonth : 12;
      const monthlyCases = scaleMonthlyByMonth(
        base.map((value) => Math.max(0, Math.round(value * scale))),
        monthLimit
      );

      return { year, monthlyCases };
    })
    .filter((item): item is YearlyMonthlyCases => item !== null && item.monthlyCases.some((v) => v > 0));
}

function buildYoyMonthlyTrend(areaId: AreaFilter): MonthlyYoyPoint[] {
  const scale = getAreaScale(areaId);
  return YOY_MONTHLY_BASE.map((point) => ({
    month: point.month,
    current: {
      cases: Math.max(0, Math.round(point.current.cases * scale)),
      amount: Math.round(point.current.amount * scale),
      stopDays: Math.max(0, Math.round(point.current.stopDays * scale)),
    },
    previousYear: {
      cases: Math.max(0, Math.round(point.previousYear.cases * scale)),
      amount: Math.round(point.previousYear.amount * scale),
      stopDays: Math.max(0, Math.round(point.previousYear.stopDays * scale)),
    },
  }));
}

function getCurrentMonthTarget(month: number): FleetTargetMetrics {
  return FLEET_TARGETS.monthly[month - 1] ?? { cases: 0, amount: 0, stopDays: 0 };
}

export function getAccidentReport(year: number, month: number, areaId: AreaFilter): AccidentReport {
  const areaRows = filterAreaRows(areaId);
  const monthlyByArea = filterMonthlyByArea(areaId).map((item) => ({
    ...item,
    monthly: scaleMonthlyByMonth(item.monthly, month),
  }));

  const summary: AccidentMetrics = {
    cases: sumMetrics(areaRows, "cases"),
    amount: sumMetrics(areaRows, "amount"),
    stopDays: sumMetrics(areaRows, "stopDays"),
    deaths: sumMetrics(areaRows, "deaths"),
    injuries: sumMetrics(areaRows, "injuries"),
  };

  const summaryPreviousYear: AccidentMetrics = {
    cases: sumPreviousMetrics(areaRows, "cases"),
    amount: sumPreviousMetrics(areaRows, "amount"),
    stopDays: sumPreviousMetrics(areaRows, "stopDays"),
    deaths: sumPreviousMetrics(areaRows, "deaths"),
    injuries: sumPreviousMetrics(areaRows, "injuries"),
  };

  return {
    year,
    previousYear: year - 1,
    month,
    area: areaId,
    summary,
    summaryPreviousYear,
    fleetTargets: FLEET_TARGETS,
    ytdYearlyTarget: getYtdYearlyTarget(month),
    currentMonthTarget: getCurrentMonthTarget(month),
    areaRows,
    causeBreakdown: [
      { id: "subjective", label: "Chủ quan", value: 67, color: "#E04355" },
      { id: "objective", label: "Khách quan", value: 33, color: "#1FA8C9" },
    ],
    subjectiveCauseBreakdown: [
      { id: "blind_spot", label: "Điểm mù", value: 50, color: "#FF7F44" },
      { id: "lack_of_focus", label: "Thiếu tập trung - quan sát", value: 25, color: "#454E7C" },
      { id: "lane_change", label: "Chuyển làn", value: 10, color: "#84A12F" },
      { id: "distance", label: "Khoảng cách", value: 8, color: "#5AC8FA" },
      { id: "speed", label: "Tốc độ", value: 7, color: "#A868B7" },
      { id: "alcohol", label: "Rượu Bia", value: 0, color: "#E04355" },
    ],
    locationBreakdown: [
      { id: "ql", label: "QL", percent: 43, color: "#E04355" },
      { id: "warehouse", label: "Kho/bãi", percent: 29, color: "#1FA8C9" },
      { id: "provincial", label: "Tỉnh lộ", percent: 21, color: "#5AC189" },
      { id: "inner_city", label: "Nội thành", percent: 7, color: "#A868B7" },
      { id: "highway", label: "Cao tốc", percent: 0, color: "#454E7C" },
    ],
    timeBreakdown: [
      { id: "day", label: "Ngày", percent: 64, color: "#A868B7" },
      { id: "night", label: "Đêm", percent: 36, color: "#1FA8C9" },
    ],
    monthlyByArea,
    yoyMonthlyTrend: buildYoyMonthlyTrend(areaId),
    yearlyMonthlyCases: buildYearlyMonthlyCases(areaId, year, month),
  };
}

export function calcPercentChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 100);
}

export function calcTargetAchievement(current: number, target: number): number | null {
  if (target === 0) return null;
  return Math.round((current / target) * 100);
}

const THOUSAND_FORMAT = new Intl.NumberFormat("en-US", {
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
  return `${formatNumber(millions)} Triệu đồng`;
}

export function formatShortMillion(value: number): string {
  return `${formatNumber(Math.round(value / 1_000_000))} tr`;
}

export function getAreaColor(areaId: AreaCode): string {
  const colors: Record<AreaCode, string> = {
    HCM: "#5AC189",
    HPH: "#A868B7",
    CLO: "#1FA8C9",
  };
  return colors[areaId];
}
