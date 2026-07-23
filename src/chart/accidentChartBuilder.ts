import type { EChartsOption, PieSeriesOption } from "echarts";

import {
  SUPERSET_COLORS,
  SUPERSET_MIXED_CHART_THEME,
  buildSupersetMixedChartBase,
} from "./supersetMixedTheme";

export type StackedBarSeriesConfig = {
  id: string;
  name: string;
  data: number[];
  color?: string;
};

export type StackedBarChartConfig = {
  title: string;
  categories: string[];
  series: StackedBarSeriesConfig[];
  yAxisMax?: number;
};

export type GroupedBarSeriesConfig = {
  id: string;
  name: string;
  data: number[];
  color?: string;
};

export type GroupedBarChartConfig = {
  title: string;
  categories: string[];
  series: GroupedBarSeriesConfig[];
  valueFormatter?: (value: number) => string;
  yAxisMax?: number;
};

export function getMixedChartScaleMax(values: number[]): number {
  const peak = Math.max(...values, 1);
  return peak <= 5 ? Math.max(peak, 2) : Math.ceil(peak / 5) * 5;
}

export function buildStackedBarChartOption(config: StackedBarChartConfig): EChartsOption {
  const base = buildSupersetMixedChartBase();
  const monthlyTotals = config.categories.map((_, monthIndex) =>
    config.series.reduce((sum, s) => sum + (s.data[monthIndex] ?? 0), 0)
  );
  const scaleMax = config.yAxisMax ?? getMixedChartScaleMax(monthlyTotals);

  return {
    ...base,
    title: {
      text: config.title,
      left: "center",
      top: 0,
      textStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontSize: 14, fontWeight: 600 },
    },
    grid: { ...base.grid, top: 44, bottom: 72 },
    legend: { ...base.legend, data: config.series.map((s) => s.name) },
    xAxis: {
      ...base.xAxis,
      data: config.categories,
      axisLabel: { ...(base.xAxis as { axisLabel?: object }).axisLabel, margin: 14 },
    },
    yAxis: { ...base.yAxis, min: 0, max: scaleMax, minInterval: 1 },
    series: config.series.map((s) => ({
      id: s.id,
      name: s.name,
      type: "bar" as const,
      stack: "total",
      data: s.data,
      barMaxWidth: 32,
      itemStyle: { color: s.color, borderRadius: [0, 0, 0, 0] as [number, number, number, number] },
      emphasis: { focus: "series" as const },
    })),
  };
}

/** Biểu đồ cột nhóm cho so sánh cùng kỳ / target */
export function buildGroupedBarChartOption(config: GroupedBarChartConfig): EChartsOption {
  const base = buildSupersetMixedChartBase();
  const flatValues = config.series.flatMap((s) => s.data);
  const scaleMax = config.yAxisMax ?? getMixedChartScaleMax(flatValues);
  const formatter = config.valueFormatter ?? ((v: number) => String(v));

  return {
    ...base,
    title: {
      text: config.title,
      left: "center",
      top: 0,
      textStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontSize: 14, fontWeight: 600 },
    },
    grid: { ...base.grid, top: 44, bottom: 72 },
    legend: { ...base.legend, data: config.series.map((s) => s.name) },
    tooltip: {
      ...base.tooltip,
      trigger: "axis",
      axisPointer: { type: "shadow" },
      valueFormatter: (value) => formatter(Number(value)),
    },
    xAxis: {
      ...base.xAxis,
      data: config.categories,
      axisLabel: { ...(base.xAxis as { axisLabel?: object }).axisLabel, margin: 14 },
    },
    yAxis: { ...base.yAxis, min: 0, max: scaleMax, minInterval: 1 },
    series: config.series.map((s, index) => ({
      id: s.id,
      name: s.name,
      type: "bar" as const,
      data: s.data,
      barMaxWidth: 36,
      barGap: "20%",
      itemStyle: {
        color: s.color ?? SUPERSET_COLORS[index % SUPERSET_COLORS.length],
        borderRadius: [4, 4, 0, 0] as [number, number, number, number],
      },
      label: {
        show: true,
        position: "top" as const,
        fontSize: 10,
        fontWeight: 600,
        color: SUPERSET_MIXED_CHART_THEME.titleColor,
        formatter: (params: { value?: unknown }) => formatter(Number(params.value ?? 0)),
      },
      emphasis: { focus: "series" as const },
    })),
  };
}

export type PieSliceConfig = {
  id: string;
  name: string;
  value: number;
  color: string;
};

export type PieChartConfig = {
  title: string;
  data: PieSliceConfig[];
  showLegend?: boolean;
  preferOutsideLabels?: boolean;
};

function colorNeedsWhiteText(hex: string): boolean {
  const normalized = hex.replace("#", "");
  if (normalized.length !== 6) return true;

  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance < 0.62;
}

type PieLabelLayoutParams = {
  labelLinePoints?: number[][] | null;
  percent?: number;
};

function isPieLabelOutside(params: PieLabelLayoutParams): boolean {
  if (Array.isArray(params.labelLinePoints) && params.labelLinePoints.length > 0) {
    return true;
  }

  return (params.percent ?? 0) < 10;
}

function getPieSliceLabelStyle(isOutside: boolean) {
  if (isOutside) {
    return {
      color: SUPERSET_MIXED_CHART_THEME.titleColor,
      textBorderWidth: 0,
    };
  }

  return {
    color: "#ffffff",
    textBorderColor: "rgba(0, 0, 0, 0.35)",
    textBorderWidth: 1,
  };
}

export function buildPieChartOption(config: PieChartConfig): EChartsOption {
  const base = buildSupersetMixedChartBase();
  const filtered = config.data.filter((item) => item.value > 0);

  return {
    ...base,
    title: {
      text: config.title,
      left: "center",
      top: 0,
      textStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontSize: 14, fontWeight: 600 },
    },
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c}%",
      backgroundColor: SUPERSET_MIXED_CHART_THEME.tooltipBackground,
      borderColor: SUPERSET_MIXED_CHART_THEME.tooltipBorder,
      borderWidth: 1,
      textStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontSize: 12 },
      padding: [8, 12],
    },
    legend: config.showLegend
      ? { ...base.legend, orient: "vertical", right: 0, top: "middle", data: config.data.map((i) => i.name) }
      : { show: false },
    series: [
      {
        id: "pie",
        type: "pie",
        radius: config.preferOutsideLabels ? ["0%", "42%"] : ["0%", "62%"],
        center: config.showLegend ? ["42%", "55%"] : ["50%", config.preferOutsideLabels ? "54%" : "55%"],
        minShowLabelAngle: 0,
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 4, borderColor: "#fff", borderWidth: 2 },
        label: {
          show: true,
          formatter: "{b}\n{c}%",
          fontSize: 11,
          fontWeight: 600,
          color: SUPERSET_MIXED_CHART_THEME.titleColor,
          ...(config.preferOutsideLabels ? { position: "outside" as const, alignTo: "edge" as const, edgeDistance: 14, distanceToLabelLine: 6 } : {}),
        },
        labelLayout: config.preferOutsideLabels
          ? undefined
          : (((params) => {
              const isOutside = isPieLabelOutside(params as PieLabelLayoutParams);
              return {
                labelStyle: getPieSliceLabelStyle(isOutside),
              };
            }) as NonNullable<PieSeriesOption["labelLayout"]>),
        labelLine: {
          show: config.preferOutsideLabels ? true : undefined,
          length: config.preferOutsideLabels ? 18 : 12,
          length2: config.preferOutsideLabels ? 12 : 8,
          lineStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor },
        },
        data: filtered.map((item) => {
          const labelInside = !config.preferOutsideLabels && item.value >= 12;
          const useWhiteText = labelInside && colorNeedsWhiteText(item.color);

          return {
            id: item.id,
            name: item.name,
            value: item.value,
            itemStyle: { color: item.color },
            label: {
              position: labelInside ? ("inside" as const) : ("outside" as const),
              color: useWhiteText ? "#ffffff" : SUPERSET_MIXED_CHART_THEME.titleColor,
              textBorderColor: useWhiteText ? "rgba(0, 0, 0, 0.35)" : undefined,
              textBorderWidth: useWhiteText ? 1 : 0,
            },
            labelLine: { show: config.preferOutsideLabels ? true : !labelInside },
          };
        }),
      },
    ],
  };
}
export type YoyMonthlyMixedChartConfig = {
  year: number;
  previousYear: number;
  categories: string[];
  casesCurrent: number[];
  casesPrevious: number[];
  amountCurrent: number[];
  amountPrevious: number[];
  stopDaysCurrent: number[];
  stopDaysPrevious: number[];
};

/** Biểu đồ panel so sánh cùng kỳ theo tháng: 3 chỉ tiêu, mỗi chỉ tiêu 1 hàng cột nhóm */
export function buildYoyMonthlyMixedChartOption(config: YoyMonthlyMixedChartConfig): EChartsOption {
  const base = buildSupersetMixedChartBase();
  const prevLabel = `Năm ${config.previousYear}`;
  const currLabel = `Năm ${config.year}`;
  const prevColor = "#FF7F44";
  const currColor = "#1FA8C9";
  const axisLabel = (base.xAxis as { axisLabel?: object }).axisLabel;

  const casesMax = getMixedChartScaleMax([...config.casesCurrent, ...config.casesPrevious]);
  const amountMax = getMixedChartScaleMax([...config.amountCurrent, ...config.amountPrevious]);
  const stopMax = getMixedChartScaleMax([...config.stopDaysCurrent, ...config.stopDaysPrevious]);

  const formatMillion = (value: number) =>
    `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(value))} tr`;

  const panelBars = (
    gridIndex: number,
    current: number[],
    previous: number[]
  ) => [
    {
      id: `prev-${gridIndex}`,
      name: prevLabel,
      type: "bar" as const,
      xAxisIndex: gridIndex,
      yAxisIndex: gridIndex,
      data: previous,
      barMaxWidth: 14,
      barGap: "20%",
      itemStyle: { color: prevColor, borderRadius: [4, 4, 0, 0] as [number, number, number, number] },
    },
    {
      id: `curr-${gridIndex}`,
      name: currLabel,
      type: "bar" as const,
      xAxisIndex: gridIndex,
      yAxisIndex: gridIndex,
      data: current,
      barMaxWidth: 14,
      itemStyle: { color: currColor, borderRadius: [4, 4, 0, 0] as [number, number, number, number] },
    },
  ];

  return {
    ...base,
    title: {
      text: "So sánh cùng kỳ theo tháng",
      left: "center",
      top: 0,
      textStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontSize: 14, fontWeight: 600 },
    },
    axisPointer: { link: [{ xAxisIndex: [0, 1, 2] }] },
    grid: [
      { left: 72, right: 20, top: 52, height: 118 },
      { left: 72, right: 20, top: 188, height: 118 },
      { left: 72, right: 20, top: 324, height: 118 },
    ],
    legend: {
      ...base.legend,
      top: 26,
      data: [prevLabel, currLabel],
    },
    tooltip: {
      ...base.tooltip,
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params: unknown) => {
        const items = (Array.isArray(params) ? params : [params]) as Array<{ axisValue?: string }>;
        const monthLabel = items[0]?.axisValue ?? "";
        const monthIndex = config.categories.indexOf(monthLabel);
        if (monthIndex < 0) return monthLabel;

        const lines = [`<strong>${monthLabel}</strong>`];
        const rows = [
          { label: "Số vụ", prev: config.casesPrevious[monthIndex], curr: config.casesCurrent[monthIndex] },
          {
            label: "Số tiền",
            prev: config.amountPrevious[monthIndex],
            curr: config.amountCurrent[monthIndex],
            fmt: formatMillion,
          },
          { label: "Ngày dừng", prev: config.stopDaysPrevious[monthIndex], curr: config.stopDaysCurrent[monthIndex] },
        ];

        rows.forEach((row) => {
          const fmt = row.fmt ?? ((v: number) => String(v));
          lines.push(`<span style="opacity:.75">${row.label}</span>`);
          lines.push(`${prevLabel}: ${fmt(row.prev ?? 0)}`);
          lines.push(`${currLabel}: ${fmt(row.curr ?? 0)}`);
        });
        return lines.join("<br/>");
      },
    },
    xAxis: [
      {
        type: "category",
        gridIndex: 0,
        data: config.categories,
        axisLabel: { show: false },
        axisTick: { show: false },
      },
      {
        type: "category",
        gridIndex: 1,
        data: config.categories,
        axisLabel: { show: false },
        axisTick: { show: false },
      },
      {
        type: "category",
        gridIndex: 2,
        data: config.categories,
        axisLabel: { ...axisLabel, margin: 10, interval: 0 },
        axisTick: { alignWithLabel: true },
      },
    ],
    yAxis: [
      {
        type: "value",
        gridIndex: 0,
        name: "Số vụ",
        min: 0,
        max: casesMax,
        minInterval: 1,
        nameTextStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontWeight: 600, fontSize: 11 },
        axisLabel: { color: SUPERSET_MIXED_CHART_THEME.textColor, fontSize: 11 },
        splitLine: { lineStyle: { type: "dashed", color: "#ececec" } },
      },
      {
        type: "value",
        gridIndex: 1,
        name: "Triệu VNĐ",
        min: 0,
        max: amountMax,
        minInterval: 1,
        nameTextStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontWeight: 600, fontSize: 11 },
        axisLabel: { color: SUPERSET_MIXED_CHART_THEME.textColor, fontSize: 11 },
        splitLine: { lineStyle: { type: "dashed", color: "#ececec" } },
      },
      {
        type: "value",
        gridIndex: 2,
        name: "Ngày dừng",
        min: 0,
        max: stopMax,
        minInterval: 1,
        nameTextStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontWeight: 600, fontSize: 11 },
        axisLabel: { color: SUPERSET_MIXED_CHART_THEME.textColor, fontSize: 11 },
        splitLine: { lineStyle: { type: "dashed", color: "#ececec" } },
      },
    ],
    series: [
      ...panelBars(0, config.casesCurrent, config.casesPrevious),
      ...panelBars(1, config.amountCurrent, config.amountPrevious),
      ...panelBars(2, config.stopDaysCurrent, config.stopDaysPrevious),
    ],
  };
}
const YEAR_LINE_COLORS: Record<number, string> = {
  2021: "#454E7C",
  2022: "#A868B7",
  2023: "#5AC189",
  2024: "#A868B7",
  2025: "#1FA8C9",
  2026: "#FF7F44",
};

export type MultiYearMonthlyLineSeries = {
  id: string;
  name: string;
  data: number[];
  color: string;
  isTotal?: boolean;
};

export type MultiYearMonthlyLineChartConfig = {
  categories: string[];
  series: MultiYearMonthlyLineSeries[];
};

export function getYearLineColor(year: number, index: number): string {
  return YEAR_LINE_COLORS[year] ?? SUPERSET_COLORS[index % SUPERSET_COLORS.length];
}

function getLineSymbolSize(value: number, isTotal: boolean): number {
  if (value <= 0) return 0;
  if (isTotal) return value >= 10 ? 34 : 30;
  return value >= 10 ? 30 : 26;
}

/** Biểu đồ đường so sánh số vụ theo tháng của các năm */
export function buildMultiYearMonthlyLineChartOption(
  config: MultiYearMonthlyLineChartConfig
): EChartsOption {
  const base = buildSupersetMixedChartBase();
  const allValues = config.series.flatMap((s) => s.data);
  const scaleMax = getMixedChartScaleMax(allValues);
  const axisLabel = (base.xAxis as { axisLabel?: object }).axisLabel;

  return {
    ...base,
    title: {
      text: "Theo tháng",
      left: "center",
      top: 0,
      textStyle: { color: SUPERSET_MIXED_CHART_THEME.titleColor, fontSize: 14, fontWeight: 600 },
    },
    grid: { ...base.grid, top: 48, bottom: 72, left: 48, right: 24 },
    legend: {
      ...base.legend,
      bottom: 0,
      left: "center",
      data: config.series.map((s) => s.name),
    },
    tooltip: {
      ...base.tooltip,
      trigger: "axis",
      axisPointer: { type: "line" },
      formatter: (params: unknown) => {
        const items = (Array.isArray(params) ? params : [params]) as Array<{
          axisValue?: string;
          seriesName?: string;
          value?: number;
          marker?: string;
        }>;
        if (items.length === 0) return "";
        const lines = [`<strong>${items[0].axisValue ?? ""}</strong>`];
        items.forEach((item) => {
          lines.push(`${item.marker ?? ""} ${item.seriesName ?? ""}: ${item.value ?? 0}`);
        });
        return lines.join("<br/>");
      },
    },
    xAxis: {
      ...base.xAxis,
      data: config.categories,
      axisLabel: {
        ...axisLabel,
        interval: 0,
        fontSize: 10,
        fontWeight: 600,
        formatter: (value: string | number) => String(value).toUpperCase(),
      },
    },
    yAxis: {
      ...base.yAxis,
      min: 0,
      max: scaleMax,
      minInterval: 1,
      axisLabel: { color: SUPERSET_MIXED_CHART_THEME.textColor },
    },
    series: config.series.map((s) => ({
      id: s.id,
      name: s.name,
      type: "line" as const,
      smooth: true,
      data: s.data,
      connectNulls: false,
      symbol: "circle",
      symbolSize: (value: number) => getLineSymbolSize(value, Boolean(s.isTotal)),
      showSymbol: true,
      lineStyle: {
        width: s.isTotal ? 3 : 2,
        color: s.color,
      },
      itemStyle: {
        color: s.color,
        borderColor: "#fff",
        borderWidth: 2,
      },
      label: {
        show: true,
        position: "inside" as const,
        formatter: (params: unknown) => {
          const value = Number((params as { value?: unknown }).value ?? 0);
          return value > 0 ? String(value) : "";
        },
        color: "#ffffff",
        fontSize: 10,
        fontWeight: 700,
      },
      emphasis: { focus: "series" as const },
      z: s.isTotal ? 10 : 1,
    })),
  };
}
