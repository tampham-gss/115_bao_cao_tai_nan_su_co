import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const file = path.join(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."),
  "src/components/AccidentReportSection.tsx"
);

let content = fs.readFileSync(file, "utf8");

const oldGrid = `<div className="grid grid-cols-1 gap-4 xl:grid-cols-2">\r\n          <EChartPanel\r\n            option={causePieOption}\r\n            ariaLabel="Biểu đồ nguyên nhân tai nạn"\r\n            minHeightClass="min-h-[340px]"\r\n          />\r\n          <EChartPanel\r\n            option={subjectiveCausePieOption}\r\n            ariaLabel="Biểu đồ nguyên nhân chủ quan"\r\n            minHeightClass="min-h-[420px]"\r\n          />\r\n        </div>`;

const newGrid = `<div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">\r\n          <EChartPanel\r\n            option={causePieOption}\r\n            ariaLabel="Biểu đồ nguyên nhân tai nạn"\r\n            minHeightClass="min-h-[340px]"\r\n          />\r\n          <EChartPanel\r\n            option={subjectiveCausePieOption}\r\n            ariaLabel="Biểu đồ nguyên nhân chủ quan"\r\n            minHeightClass="min-h-[420px]"\r\n          />\r\n          <EChartPanel\r\n            option={locationPieOption}\r\n            ariaLabel="Biểu đồ vị trí tai nạn"\r\n            minHeightClass="min-h-[360px]"\r\n          />\r\n          <EChartPanel\r\n            option={timePieOption}\r\n            ariaLabel="Biểu đồ thời gian tai nạn"\r\n            minHeightClass="min-h-[360px]"\r\n          />\r\n        </div>`;

if (!content.includes(oldGrid)) {
  throw new Error("grid block not found");
}

content = content.replace(oldGrid, newGrid);
content = content.replace(
  "Nguyên nhân tai nạn theo khu vực đang lọc",
  "Nguyên nhân, vị trí và thời gian tai nạn theo khu vực đang lọc"
);

const detailSection =
  /\r\n\r\n      <section className="space-y-4 rounded-md border border-gray-200 bg-white p-4">\r\n        <div>\r\n          <h2 className="text-lg font-semibold text-gray-900">Đặc điểm chi tiết về tai nạn<\/h2>\r\n          <p className="mt-0.5 text-sm text-gray-500">Vị trí và thời gian xảy ra tai nạn<\/p>\r\n        <\/div>\r\n        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">\r\n          <EChartPanel option=\{locationPieOption\} ariaLabel="Biểu đồ vị trí tai nạn" minHeightClass="min-h-\[360px\]" \/>\r\n          <EChartPanel option=\{timePieOption\} ariaLabel="Biểu đồ thời gian tai nạn" minHeightClass="min-h-\[360px\]" \/>\r\n        <\/div>\r\n      <\/section>/;

if (!detailSection.test(content)) {
  throw new Error("detail section not found");
}

content = content.replace(detailSection, "");
fs.writeFileSync(file, content, "utf8");
console.log("layout updated");
