
import XLSX from "xlsx";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Excel унших
const workbook = XLSX.readFile(
  path.join(__dirname, "CookingDB.xlsx")
);

// 1. Traditional Mongolian Meals
const traditionalSheet = workbook.Sheets["Traditional Mongolian Meals"];
const traditionalData = XLSX.utils.sheet_to_json(traditionalSheet);

fs.writeFileSync(
  path.join(__dirname, "traditionalMeals.json"),
  JSON.stringify(traditionalData, null, 2)
);

// 2. Mongolian Dairy Products
const dairySheet = workbook.Sheets["Mongolian Dairy Products"];
const dairyData = XLSX.utils.sheet_to_json(dairySheet);

fs.writeFileSync(
  path.join(__dirname, "dairyProducts.json"),
  JSON.stringify(dairyData, null, 2)
);

console.log("CookingDB successfully converted to JSON!");
