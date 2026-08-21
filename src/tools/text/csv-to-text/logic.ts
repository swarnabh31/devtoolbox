export type CsvStyle = "bulleted" | "tab" | "semicolon" | "keyvalue";

export interface CsvFormatResult {
  output: string;
  rows: number;
  columns: number;
  error?: string;
}

export function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let field = "";
  let row: string[] = [];
  let inQuotes = false;
  const chars = input.split("");

  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (inQuotes) {
      if (c === '"') {
        if (chars[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && chars[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }

  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

export function formatCsv(input: string, style: CsvStyle, hasHeader: boolean): CsvFormatResult {
  const rows = parseCsv(input);
  if (rows.length === 0 || (rows.length === 1 && rows[0].every((c) => c === ""))) {
    return { output: "", rows: 0, columns: 0 };
  }

  const data = hasHeader ? rows.slice(1) : rows;
  const headers = hasHeader ? rows[0] : [];
  const lines: string[] = [];

  if (style === "keyvalue" && hasHeader && headers.length > 0) {
    const blocks = data.map((row) =>
      row.map((cell, i) => `${headers[i] ?? i + 1}: ${cell}`).join("\n")
    );
    return {
      output: blocks.join("\n\n"),
      rows: data.length,
      columns: headers.length,
    };
  }

  for (const row of data) {
    switch (style) {
      case "bulleted":
        lines.push(`- ${row.join(", ")}`);
        break;
      case "tab":
        lines.push(row.join("\t"));
        break;
      case "semicolon":
        lines.push(row.join("; "));
        break;
      case "keyvalue":
        lines.push(row.join(": "));
        break;
    }
  }

  return {
    output: lines.join("\n"),
    rows: data.length,
    columns: headers.length || rows[0].length,
  };
}