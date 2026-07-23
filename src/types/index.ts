export type AreaCode = "HCM" | "CLO" | "HPH";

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

/** Target số vụ / số tiền / ngày dừng cho toàn bộ xe */
export type FleetTargetMetrics = {
  cases: number;
  amount: number;
  stopDays: number;
};

/** Target theo năm và theo tháng (toàn bộ xe) */
export type FleetTargets = {
  yearly: FleetTargetMetrics;
  monthly: FleetTargetMetrics[];
};

export type AreaAccidentRow = {
  areaId: AreaCode;
  label: string;
  current: AccidentMetrics;
  previousYear: AccidentMetrics;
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

export type MonthlyYoyMetrics = Pick<AccidentMetrics, "cases" | "amount" | "stopDays">;

export type MonthlyYoyPoint = {
  month: number;
  current: MonthlyYoyMetrics;
  previousYear: MonthlyYoyMetrics;
};

/** Số vụ theo tháng của một năm (dùng cho biểu đồ đường so sánh nhiều năm) */
export type YearlyMonthlyCases = {
  year: number;
  monthlyCases: number[];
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
  fleetTargets: FleetTargets;
  /** Target năm lũy kế đến tháng đang xem */
  ytdYearlyTarget: FleetTargetMetrics;
  /** Target tháng đang xem */
  currentMonthTarget: FleetTargetMetrics;
  areaRows: AreaAccidentRow[];
  causeBreakdown: CauseBreakdownItem[];
  subjectiveCauseBreakdown: CauseBreakdownItem[];
  locationBreakdown: LocationBreakdownItem[];
  timeBreakdown: { id: string; label: string; percent: number; color: string }[];
  monthlyByArea: MonthlyAreaData[];
  yoyMonthlyTrend: MonthlyYoyPoint[];
  yearlyMonthlyCases: YearlyMonthlyCases[];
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
  label: `Tháng ${index + 1}`,
}));

export const MONTH_LABELS = [
  "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6",
  "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12",
] as const;

export const MONTH_SHORT_LABELS = [
  "T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12",
] as const;
