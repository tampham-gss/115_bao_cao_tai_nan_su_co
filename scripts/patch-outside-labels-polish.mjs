import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const builder = path.join(root, "src/chart/accidentChartBuilder.ts");
const comp = path.join(root, "src/components/AccidentReportSection.tsx");

let b = fs.readFileSync(builder, "utf8");
b = b.replace(
  'radius: config.preferOutsideLabels ? ["0%", "46%"] : ["0%", "62%"],',
  'radius: config.preferOutsideLabels ? ["0%", "42%"] : ["0%", "62%"],'
);
b = b.replace(
  '...(config.preferOutsideLabels ? { position: "outside" as const, alignTo: "labelLine" as const } : {}),',
  '...(config.preferOutsideLabels ? { position: "outside" as const, alignTo: "edge" as const, edgeDistance: 14, distanceToLabelLine: 6 } : {}),'
);
b = b.replace(
  "length: config.preferOutsideLabels ? 18 : 12,\r\n          length2: config.preferOutsideLabels ? 12 : 8,",
  "length: config.preferOutsideLabels ? 22 : 12,\r\n          length2: config.preferOutsideLabels ? 16 : 8,"
);
fs.writeFileSync(builder, b, "utf8");

let c = fs.readFileSync(comp, "utf8");
c = c.replace(
  'minHeightClass="min-h-[340px]"\r\n          />\r\n        </div>\r\n      </section>\r\n\r\n      <YoyComparisonSection',
  'minHeightClass="min-h-[420px]"\r\n          />\r\n        </div>\r\n      </section>\r\n\r\n      <YoyComparisonSection'
);
c = c.replace(
  'option={subjectiveCausePieOption}\r\n            ariaLabel="Biểu đồ nguyên nhân chủ quan"\r\n            minHeightClass="min-h-[340px]"',
  'option={subjectiveCausePieOption}\r\n            ariaLabel="Biểu đồ nguyên nhân chủ quan"\r\n            minHeightClass="min-h-[420px]"'
);
fs.writeFileSync(comp, c, "utf8");

console.log("polish applied");
