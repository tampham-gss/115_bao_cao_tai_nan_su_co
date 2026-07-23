import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

execSync("node scripts/bootstrap-all.mjs", { cwd: root, stdio: "inherit" });
execSync("node scripts/update-comparison-v2.mjs", { cwd: root, stdio: "inherit" });
execSync("node scripts/patch-kpi-no-compare.mjs", { cwd: root, stdio: "inherit" });

const comparisonTable = path.join(root, "src/components/AccidentComparisonTable.tsx");
if (fs.existsSync(comparisonTable)) fs.unlinkSync(comparisonTable);

const uiPath = path.join(root, "src/components/ui.tsx");
let ui = fs.readFileSync(uiPath, "utf8");

ui = ui.replace(
  `function kpiGridColumnsClass(itemCount: number): string {
  if (itemCount <= 2) return "grid-cols-2";
  if (itemCount === 3) return "grid-cols-2 lg:grid-cols-3";
  return "grid-cols-2 lg:grid-cols-4";
}`,
  `function kpiGridColumnsClass(itemCount: number): string {
  const columns: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
    5: "grid-cols-5",
  };
  return columns[itemCount] ?? "grid-cols-2 lg:grid-cols-4";
}`
);

ui = ui.replace(
  '<div className="flex flex-1 justify-center gap-2 px-4 py-3">',
  '<div className="flex flex-1 justify-center gap-2 px-3 py-2.5">'
);

ui = ui.replace(
  'item.valueClass?.includes("text-base") ? "text-base" : "text-xl",',
  'item.valueClass?.includes("text-base") ? "text-base" : "text-lg",'
);

ui = ui.replace(
  '<Icon className={cn("h-6 w-6 shrink-0", item.iconClass ?? "text-blue-600")} aria-hidden />',
  '<Icon className={cn("h-5 w-5 shrink-0", item.iconClass ?? "text-blue-600")} aria-hidden />'
);

fs.writeFileSync(uiPath, ui, "utf8");
console.log("patched KpiCardsGrid single row");

const chartPath = path.join(root, "src/chart/accidentChartBuilder.ts");
let chart = fs.readFileSync(chartPath, "utf8");
chart = chart.replace(
  "formatter: (params: { value?: number }) => formatter(params.value ?? 0),",
  "formatter: (params: { value?: unknown }) => formatter(Number(params.value ?? 0)),"
);
fs.writeFileSync(chartPath, chart, "utf8");

const targetPath = path.join(root, "src/components/TargetComparisonSection.tsx");
let target = fs.readFileSync(targetPath, "utf8");
target = target.replace("  calcPercentChange,\n", "");
fs.writeFileSync(targetPath, target, "utf8");
