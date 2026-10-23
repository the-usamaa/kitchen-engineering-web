/**
 * RFC 4180 CSV. Cells that a spreadsheet would treat as a formula (=, +, -, @, tab, CR,
 * also after leading spaces, which some spreadsheets trim) are prefixed with an
 * apostrophe so exported enquiry text can't run in Excel.
 */
const FORMULA_START = /^(?:[\t\r]|\s*[=+\-@])/;

export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let text = value instanceof Date ? value.toISOString() : String(value);
  if (FORMULA_START.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  // BOM so Excel opens UTF-8 (Urdu names, ₨, em dashes) correctly.
  return "﻿" + [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
