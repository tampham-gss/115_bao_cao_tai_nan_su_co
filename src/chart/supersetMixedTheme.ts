import type { EChartsOption } from "echarts";

/** Superset default categorical palette */
export const SUPERSET_COLORS = [
  "#1FA8C9",
  "#454E7C",
  "#5AC189",
  "#FF7F44",
  "#666666",
  "#E04355",
  "#FCC700",
  "#A868B7",
  "#3CCCCB",
  "#A38F79",
] as const;

export const SUPERSET_MIXED_CHART_THEME = {
  textColor: "#666666",
  axisLineColor: "#cccccc",
  splitLineColor: "#eeeeee",
  titleColor: "#333333",
  tooltipBackground: "rgba(255, 255, 255, 0.96)",
  tooltipBorder: "#e0e0e0",
  fontFamily:
    'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
} as const;

export function buildSupersetMixedChartBase(): Pick<
  EChartsOption,
  "textStyle" | "tooltip" | "legend" | "grid" | "xAxis" | "yAxis"
> {
  const theme = SUPERSET_MIXED_CHART_THEME;

  return {
    textStyle: {
      fontFamily: theme.fontFamily,
      color: theme.textColor,
    },
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "cross",
        crossStyle: { color: theme.axisLineColor },
        lineStyle: { color: theme.axisLineColor, type: "dashed" },
      },
      backgroundColor: theme.tooltipBackground,
      borderColor: theme.tooltipBorder,
      borderWidth: 1,
      textStyle: {
        color: theme.titleColor,
        fontSize: 12,
      },
      padding: [8, 12],
    },
    legend: {
      type: "scroll",
      bottom: 0,
      left: "center",
      itemWidth: 14,
      itemHeight: 10,
      itemGap: 20,
      textStyle: {
        color: theme.textColor,
        fontSize: 12,
      },
    },
    grid: {
      left: 12,
      right: 12,
      top: 16,
      bottom: 48,
      containLabel: true,
    },
    xAxis: {
      type: "category",
      boundaryGap: true,
      axisLine: {
        lineStyle: { color: theme.axisLineColor },
      },
      axisTick: {
        alignWithLabel: true,
        lineStyle: { color: theme.axisLineColor },
      },
      axisLabel: {
        color: theme.textColor,
        fontSize: 11,
        margin: 10,
      },
    },
    yAxis: {
      type: "value",
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: theme.textColor,
        fontSize: 11,
      },
      splitLine: {
        lineStyle: {
          color: theme.splitLineColor,
          type: "dashed",
        },
      },
    },
  };
}
