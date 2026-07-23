import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const chartFile = path.join(root, "src/chart/accidentChartBuilder.ts");
let content = fs.readFileSync(chartFile, "utf8");

content = content.replace(
  'import type { EChartsOption } from "echarts";',
  'import type { EChartsOption, PieSeriesOption } from "echarts";'
);

const helper = `type PieLabelLayoutParams = {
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

`;

if (!content.includes("function isPieLabelOutside")) {
  content = content.replace(
    "export function buildPieChartOption(config: PieChartConfig): EChartsOption {",
    `${helper}export function buildPieChartOption(config: PieChartConfig): EChartsOption {`
  );
}

const oldLabel =
  '        label: {\r\n' +
  '          show: true,\r\n' +
  '          formatter: "{b}\\n{c}%",\r\n' +
  '          fontSize: 11,\r\n' +
  '          fontWeight: 600,\r\n' +
  '          color: SUPERSET_MIXED_CHART_THEME.titleColor,\r\n' +
  '        },\r\n' +
  '        labelLine: { length: 12, length2: 8 },';

const newLabel =
  '        label: {\r\n' +
  '          show: true,\r\n' +
  '          formatter: "{b}\\n{c}%",\r\n' +
  '          fontSize: 11,\r\n' +
  '          fontWeight: 600,\r\n' +
  '          color: SUPERSET_MIXED_CHART_THEME.titleColor,\r\n' +
  '        },\r\n' +
  '        labelLayout: ((params) => {\r\n' +
  '          const isOutside = isPieLabelOutside(params as PieLabelLayoutParams);\r\n' +
  '          return {\r\n' +
  '            labelStyle: getPieSliceLabelStyle(isOutside),\r\n' +
  '          };\r\n' +
  '        }) as NonNullable<PieSeriesOption["labelLayout"]>,\r\n' +
  '        labelLine: { length: 12, length2: 8 },';

if (!content.includes('labelLayout: ((params) =>')) {
  if (!content.includes(oldLabel)) {
    console.error("Could not find pie label block");
    process.exit(1);
  }
  content = content.replace(oldLabel, newLabel);
}

fs.writeFileSync(chartFile, content, "utf8");
console.log("patched pie label white inside slices");
