import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function patchTypes() {
  const file = path.join(root, "src/types/index.ts");
  let content = fs.readFileSync(file, "utf8");
  if (content.includes("subjectiveCauseBreakdown")) return;

  content = content.replace(
    "  causeBreakdown: CauseBreakdownItem[];\r\n  locationBreakdown:",
    "  causeBreakdown: CauseBreakdownItem[];\r\n  subjectiveCauseBreakdown: CauseBreakdownItem[];\r\n  locationBreakdown:"
  );
  fs.writeFileSync(file, content, "utf8");
  console.log("patched types");
}

function patchMock() {
  const file = path.join(root, "src/data/accidentReportMockData.ts");
  let content = fs.readFileSync(file, "utf8");
  if (content.includes("subjectiveCauseBreakdown")) return;

  const subjectiveBlock = `    subjectiveCauseBreakdown: [
      { id: "blind_spot", label: "Điểm mù", value: 50, color: "#FF7F44" },
      { id: "lack_of_focus", label: "Thiếu tập trung - quan sát", value: 25, color: "#454E7C" },
      { id: "lane_change", label: "Chuyển làn", value: 10, color: "#84A12F" },
      { id: "distance", label: "Khoảng cách", value: 8, color: "#5AC8FA" },
      { id: "speed", label: "Tốc độ", value: 7, color: "#A868B7" },
      { id: "alcohol", label: "Rượu Bia", value: 0, color: "#E04355" },
    ],
`;

  content = content.replace(
    /    causeBreakdown: \[[\s\S]*?\],\r\n    locationBreakdown:/,
    (match) => match.replace("    locationBreakdown:", `${subjectiveBlock}    locationBreakdown:`)
  );
  fs.writeFileSync(file, content, "utf8");
  console.log("patched mock data");
}

function patchComponent() {
  const file = path.join(root, "src/components/AccidentReportSection.tsx");
  let content = fs.readFileSync(file, "utf8");
  if (content.includes("subjectiveCausePieOption")) return;

  const subjectiveOption = `  const subjectiveCausePieOption = useMemo(
    () =>
      buildPieChartOption({
        title: "CHỦ QUAN",
        data: report.subjectiveCauseBreakdown.map((item) => ({
          id: item.id,
          name: item.label,
          value: item.value,
          color: item.color,
        })),
      }),
    [report.subjectiveCauseBreakdown]
  );

`;

  content = content.replace(
    /    \[report\.causeBreakdown\]\r\n  \);\r\n\r\n  const locationPieOption = useMemo\(/,
    `    [report.causeBreakdown]\r\n  );\r\n\r\n${subjectiveOption}  const locationPieOption = useMemo(`
  );

  content = content.replace(
    /        <EChartPanel\r\n          option=\{causePieOption\}\r\n          ariaLabel="Biểu đồ nguyên nhân tai nạn"\r\n          minHeightClass="min-h-\[340px\]"\r\n          className="max-w-xl"\r\n        \/>\r\n      <\/section>/,
    `        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">\r\n          <EChartPanel\r\n            option={causePieOption}\r\n            ariaLabel="Biểu đồ nguyên nhân tai nạn"\r\n            minHeightClass="min-h-[340px]"\r\n          />\r\n          <EChartPanel\r\n            option={subjectiveCausePieOption}\r\n            ariaLabel="Biểu đồ nguyên nhân chủ quan"\r\n            minHeightClass="min-h-[340px]"\r\n          />\r\n        </div>\r\n      </section>`
  );

  fs.writeFileSync(file, content, "utf8");
  console.log("patched component");
}

patchTypes();
patchMock();
patchComponent();
