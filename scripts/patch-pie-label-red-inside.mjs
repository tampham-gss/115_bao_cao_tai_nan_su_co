import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const chartFile = path.join(root, "src/chart/accidentChartBuilder.ts");
let content = fs.readFileSync(chartFile, "utf8");

const colorHelper = `function colorNeedsWhiteText(hex: string): boolean {
  const normalized = hex.replace("#", "");
  if (normalized.length !== 6) return true;

  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance < 0.62;
}

`;

if (!content.includes("function colorNeedsWhiteText")) {
  content = content.replace(
    "type PieLabelLayoutParams = {",
    `${colorHelper}type PieLabelLayoutParams = {`
  );
}

const oldDataBlock =
  '        data: filtered.map((item) => ({\r\n' +
  '          id: item.id,\r\n' +
  '          name: item.name,\r\n' +
  '          value: item.value,\r\n' +
  '          itemStyle: { color: item.color },\r\n' +
  '        })),';

const newDataBlock =
  '        data: filtered.map((item) => {\r\n' +
  '          const labelInside = item.value >= 12;\r\n' +
  '          const useWhiteText = labelInside && colorNeedsWhiteText(item.color);\r\n' +
  '\r\n' +
  '          return {\r\n' +
  '            id: item.id,\r\n' +
  '            name: item.name,\r\n' +
  '            value: item.value,\r\n' +
  '            itemStyle: { color: item.color },\r\n' +
  '            label: {\r\n' +
  '              position: labelInside ? ("inside" as const) : ("outside" as const),\r\n' +
  '              color: useWhiteText ? "#ffffff" : SUPERSET_MIXED_CHART_THEME.titleColor,\r\n' +
  '              textBorderColor: useWhiteText ? "rgba(0, 0, 0, 0.35)" : undefined,\r\n' +
  '              textBorderWidth: useWhiteText ? 1 : 0,\r\n' +
  '            },\r\n' +
  '            labelLine: { show: !labelInside },\r\n' +
  '          };\r\n' +
  '        }),';

if (!content.includes("const labelInside = item.value >= 12")) {
  if (!content.includes(oldDataBlock)) {
    console.error("Could not find pie data block");
    process.exit(1);
  }
  content = content.replace(oldDataBlock, newDataBlock);
}

fs.writeFileSync(chartFile, content, "utf8");
console.log("patched pie inside labels with white text on dark slices");
