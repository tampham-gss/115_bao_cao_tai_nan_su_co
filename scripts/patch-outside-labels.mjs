import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const builder = path.join(root, "src/chart/accidentChartBuilder.ts");
const comp = path.join(root, "src/components/AccidentReportSection.tsx");

let b = fs.readFileSync(builder, "utf8");
if (!b.includes("radius: config.preferOutsideLabels")) {
  b = b.replace(
    /        radius: \["0%", "62%"\],\r\n        center: config\.showLegend \? \["42%", "55%"\] : \["50%", "55%"\],\r\n        avoidLabelOverlap: true,/,
    `        radius: config.preferOutsideLabels ? ["0%", "46%"] : ["0%", "62%"],
        center: config.showLegend ? ["42%", "55%"] : ["50%", config.preferOutsideLabels ? "54%" : "55%"],
        minShowLabelAngle: 0,
        avoidLabelOverlap: true,`
  );

  b = b.replace(
    /        label: \{\r\n          show: true,\r\n          formatter: "\{b\}\\n\{c\}%",\r\n          fontSize: 11,\r\n          fontWeight: 600,\r\n          color: SUPERSET_MIXED_CHART_THEME\.titleColor,\r\n        \},/,
    `        label: {
          show: true,
          formatter: "{b}\\n{c}%",
          fontSize: 11,
          fontWeight: 600,
          color: SUPERSET_MIXED_CHART_THEME.titleColor,
          ...(config.preferOutsideLabels ? { position: "outside" as const, alignTo: "labelLine" as const } : {}),
        },`
  );

  b = b.replace(
    /        labelLayout: \(\(params\) => \{\r\n          const isOutside = isPieLabelOutside\(params as PieLabelLayoutParams\);\r\n          return \{\r\n            labelStyle: getPieSliceLabelStyle\(isOutside\),\r\n          \};\r\n        \}\) as NonNullable<PieSeriesOption\["labelLayout"\]>,\r\n        labelLine: \{ length: 12, length2: 8 \},/,
    `        labelLayout: config.preferOutsideLabels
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
        },`
  );

  b = b.replace(
    "            labelLine: { show: !labelInside },",
    "            labelLine: { show: config.preferOutsideLabels ? true : !labelInside },"
  );

  fs.writeFileSync(builder, b, "utf8");
  console.log("builder updated");
} else {
  console.log("builder already updated");
}

let c = fs.readFileSync(comp, "utf8");
if (!c.includes("preferOutsideLabels")) {
  const updated = c.replace(
    /(buildPieChartOption\(\{\r\n        title: "CHỦ QUAN",\r\n        data: report\.subjectiveCauseBreakdown\.map\(\(item\) => \(\{\r\n          id: item\.id,\r\n          name: item\.label,\r\n          value: item\.value,\r\n          color: item\.color,\r\n        \}\)\),)\r\n      \}\)/,
    "$1\r\n        preferOutsideLabels: true,\r\n      })"
  );

  if (updated === c) {
    throw new Error("component pattern not found");
  }

  fs.writeFileSync(comp, updated, "utf8");
  console.log("component updated");
} else {
  console.log("component already updated");
}
