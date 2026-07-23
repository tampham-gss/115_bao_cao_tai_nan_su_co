import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mockPath = path.join(root, "src/data/accidentReportMockData.ts");
let mock = fs.readFileSync(mockPath, "utf8");

if (!mock.includes("YearlyMonthlyCases,\r\n} from \"../types\"")) {
  mock = mock.replace(
    "  MonthlyYoyPoint,\r\n} from \"../types\";\r\nimport { AREA_LABEL_BY_CODE } from \"../types\";",
    "  MonthlyYoyPoint,\r\n  YearlyMonthlyCases,\r\n} from \"../types\";\r\nimport { AREA_LABEL_BY_CODE } from \"../types\";\r\nimport { getAvailableYears } from \"./mockData\";"
  );
  fs.writeFileSync(mockPath, mock, "utf8");
  console.log("import fixed with CRLF");
} else {
  console.log("import already ok");
}
