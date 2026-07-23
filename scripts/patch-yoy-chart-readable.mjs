import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const chartFile = path.join(root, "src/chart/accidentChartBuilder.ts");

const newFunction = `/** Biểu đồ panel so sánh cùng kỳ theo tháng: 3 chỉ tiêu, mỗi chỉ tiêu 1 hàng cột nhóm */
export function buildYoyMonthlyMixedChartOption(config: YoyMonthlyMixedChartConfig): EChartsOption {
  const base = buildSupersetMixedChartBase();
  const prevLabel = \`Năm \${config.previousYear}\`;
  const currLabel = \`Năm \${config.year}\`;
  const prevColor = "#FF7F44";
  const currColor = "#1FA8C9";
  const axisLabel = (base.xAxis as { axisLabel?: object }).axisLabel;

  const casesMax = getMixedChartScaleMax([...config.casesCurrent, ...config.casesPrevious]);
  const amountMax = getMixedChartScaleMax([...config.amountCurrent, ...config.amountPrevious]);
  const stopMax = getMixedChartScaleMax([...config.stopDaysCurrent, ...config.stopDaysPrevious]);

  const formatMillion = (value: number) =>
    \`\${new Intl.NumberFormat("vi-VN").format(Math.round(value))} tr\`;

  const panelBars = (
    gridIndex: number,
    current: number[],
    previous: number[]
  ) => [
    {
      id: \`prev-\${gridIndex}\`,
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
      id: \`curr-\${gridIndex}\`,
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

        const lines = [\`<strong>\${monthLabel}</strong>\`];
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
          lines.push(\`<span style="opacity:.75">\${row.label}</span>\`);
          lines.push(\`\${prevLabel}: \${fmt(row.prev ?? 0)}\`);
          lines.push(\`\${currLabel}: \${fmt(row.curr ?? 0)}\`);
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
`;

let content = fs.readFileSync(chartFile, "utf8");
const fnStart = content.indexOf("export function buildYoyMonthlyMixedChartOption");
if (fnStart < 0) throw new Error("Could not find buildYoyMonthlyMixedChartOption");

const commentStart = content.lastIndexOf("/**", fnStart);
const bodyStart = content.indexOf("{", fnStart);
let depth = 0;
let fnEnd = -1;
for (let i = bodyStart; i < content.length; i += 1) {
  if (content[i] === "{") depth += 1;
  if (content[i] === "}") {
    depth -= 1;
    if (depth === 0) {
      fnEnd = i + 1;
      break;
    }
  }
}
if (fnEnd < 0) throw new Error("Could not find function end");

content = content.slice(0, commentStart) + newFunction + content.slice(fnEnd);
fs.writeFileSync(chartFile, content, "utf8");
console.log("patched buildYoyMonthlyMixedChartOption");
