import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
type DownloadRow = Record<string, unknown>;

export async function downloadChartAsImage(
  elementId: string,
  filename: string,
): Promise<void> {
  const el = document.getElementById(elementId);
  if (!el) return;
  const canvas = await html2canvas(el, { backgroundColor: null, scale: 2 });
  canvas.toBlob((blob) => {
    if (blob) saveAs(blob, `${filename}.png`);
  });
}

export async function downloadChartAsPDF(
  elementId: string,
  filename: string,
): Promise<void> {
  const el = document.getElementById(elementId);
  if (!el) return;
  const canvas = await html2canvas(el, {
    backgroundColor: "#ffffff",
    scale: 2,
  });
  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF("landscape", "mm", "a4");
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
  pdf.addImage(imgData, "PNG", 0, 10, pdfWidth, pdfHeight);
  pdf.save(`${filename}.pdf`);
}

export function downloadTableAsExcel(
  data: object[],
  filename: string,
): void {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Data");
  const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  saveAs(blob, `${filename}.xlsx`);
}

export function downloadTableAsCSV(
  data: object[],
  filename: string,
): void {
  if (!data || data.length === 0) return;
  const ws = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  saveAs(blob, `${filename}.csv`);
}

export function downloadTableAsPDF(
  data: object[],
  filename: string,
): void {
  const pdf = new jsPDF("landscape", "mm", "a4");
  pdf.setFontSize(14);
  pdf.text(filename, 14, 15);
  pdf.setFontSize(10);

  const headers = Object.keys(data[0] || {});
  const startY = 25;
  const cellWidth = (pdf.internal.pageSize.getWidth() - 28) / headers.length;
  const cellHeight = 8;

  // Header row
  pdf.setFillColor(71, 110, 174);
  pdf.setTextColor(255, 255, 255);
  headers.forEach((h, i) => {
    pdf.rect(14 + i * cellWidth, startY, cellWidth, cellHeight, "F");
    pdf.text(h, 14 + i * cellWidth + 2, startY + 5.5);
  });

  // Data rows
  pdf.setTextColor(30, 41, 59);
  data.forEach((row, rowIdx) => {
    const y = startY + (rowIdx + 1) * cellHeight;
    if (y > pdf.internal.pageSize.getHeight() - 20) {
      pdf.addPage();
    }
    const actualY =
      y > pdf.internal.pageSize.getHeight() - 20
        ? 25 +
          (((rowIdx + 1) * cellHeight) %
            (pdf.internal.pageSize.getHeight() - 45))
        : y;

    if (rowIdx % 2 === 0) {
      pdf.setFillColor(241, 245, 249);
      pdf.rect(14, actualY, cellWidth * headers.length, cellHeight, "F");
    }

    headers.forEach((h, i) => {
      const val = String((row as unknown as Record<string, unknown>)[h] ?? "");
      pdf.text(val, 14 + i * cellWidth + 2, actualY + 5.5);
    });
  });

  pdf.save(`${filename}.pdf`);
}

function sanitizeCsvRows(data: unknown[]): DownloadRow[] {
  return data
    .map((row) => {
      if (row === null || row === undefined) return null;
      if (typeof row !== "object") return { value: row };

      const sanitized: DownloadRow = {};
      for (const [key, value] of Object.entries(row as DownloadRow)) {
        if (value === undefined || typeof value === "function") continue;
        if (
          value === null ||
          typeof value === "string" ||
          typeof value === "number" ||
          typeof value === "boolean"
        ) {
          sanitized[key] = value;
          continue;
        }
        if (value instanceof Date) {
          sanitized[key] = value.toISOString();
          continue;
        }
        sanitized[key] = JSON.stringify(value);
      }

      return Object.keys(sanitized).length > 0 ? sanitized : null;
    })
    .filter((row): row is DownloadRow => row !== null);
}

export function downloadRowsAsCSV(data: unknown[], filename: string): void {
  const rows = sanitizeCsvRows(data);
  if (rows.length === 0) return;
  downloadTableAsCSV(rows, filename);
}
