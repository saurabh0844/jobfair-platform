
import ExcelJS from "exceljs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const exportFolder = path.join(__dirname, "..", "exports");
const excelFile = path.join(exportFolder, "JobFair_Data.xlsx");

const sheetColumns = {
  Candidates: [
    "Record ID", "Job Fair ID", "Full Name", "Mobile",
    "Email", "College", "Qualification", "Skills",
    "Created At"
  ],
  Companies: [
    "Record ID", "Job Fair ID", "Company Name", "Contact Person",
    "Mobile", "Email", "Industry", "Job Roles", "Vacancies",
    "Created At"
  ],
  JobCards: [
    "Record ID", "Full Name", "Mobile", "Email", "College",
    "Qualification", "Skills", "Address", "Is Active",
    "Created At", "Updated At"
  ],
  Organizers: [
    "Record ID", "Name", "Email", "Created At"
  ],
  JobFairs: [
    "Record ID", "Organizer ID", "Name", "Date", "Venue",
    "City", "Description", "Created At"
  ],
  Vacancies: [
    "Record ID", "Company ID", "Job Fair ID", "Job Title",
    "Description", "Skills", "Location", "Salary",
    "Vacancies", "Created At"
  ],
  Stalls: [
    "Record ID", "Job Fair ID", "Stall Number",
    "Company ID", "Status", "Created At", "Updated At"
  ]
};

let writeQueue = Promise.resolve();

function safeValue(value) {
  if (value === null || value === undefined) return "";

  if (Array.isArray(value)) {
    value = value.join(", ");
  }

  if (typeof value === "object" && !(value instanceof Date)) {
    value = value.toString();
  }

  if (typeof value === "string" && /^[=+\-@]/.test(value)) {
    return "'" + value;
  }

  return value;
}

async function getWorkbook() {
  await fs.promises.mkdir(exportFolder, { recursive: true });

  const workbook = new ExcelJS.Workbook();

  if (fs.existsSync(excelFile)) {
    await workbook.xlsx.readFile(excelFile);
  }

  for (const [sheetName, columns] of Object.entries(sheetColumns)) {
    let sheet = workbook.getWorksheet(sheetName);

    if (!sheet) {
      sheet = workbook.addWorksheet(sheetName);
      sheet.addRow(columns);
      sheet.getRow(1).font = { bold: true };
      sheet.views = [{ state: "frozen", ySplit: 1 }];
    }
  }

  return workbook;
}

export function appendToExcel(sheetName, data) {
  const operation = writeQueue.then(async () => {
    const columns = sheetColumns[sheetName];

    if (!columns) {
      throw new Error(`Unknown Excel sheet: ${sheetName}`);
    }

    const workbook = await getWorkbook();
    const sheet = workbook.getWorksheet(sheetName);

    const row = columns.map((column) =>
      safeValue(data[column] ?? "")
    );

    sheet.addRow(row);

    await workbook.xlsx.writeFile(excelFile);
  });

  writeQueue = operation.catch((error) => {
    console.error("Excel write failed:", error);
  });

  return operation;
}

export function updateExcelRow(sheetName, recordId, updates) {
  const operation = writeQueue.then(async () => {
    const columns = sheetColumns[sheetName];

    if (!columns) {
      throw new Error(`Unknown Excel sheet: ${sheetName}`);
    }

    const workbook = await getWorkbook();
    const sheet = workbook.getWorksheet(sheetName);

    const idColumn = columns.indexOf("Record ID") + 1;

    let foundRow = null;

    for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber++) {
      if (String(sheet.getCell(rowNumber, idColumn).value) === String(recordId)) {
        foundRow = sheet.getRow(rowNumber);
        break;
      }
    }

    if (!foundRow) {
      console.warn(`Excel record not found: ${sheetName} / ${recordId}`);
      return;
    }

    for (const [column, value] of Object.entries(updates)) {
      const columnIndex = columns.indexOf(column) + 1;

      if (columnIndex > 0) {
        foundRow.getCell(columnIndex).value = safeValue(value);
      }
    }

    await workbook.xlsx.writeFile(excelFile);
  });

  writeQueue = operation.catch((error) => {
    console.error("Excel update failed:", error);
  });

  return operation;
}
