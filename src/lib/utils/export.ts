import { format } from "date-fns";

export function formatPickupTimestamp(date: Date) {
  return {
    formattedDate: format(date, "MMM d, yyyy"),
    formattedTime: format(date, "h:mm a"),
  };
}

export function exportLogsToCsv(logs: { headers: string[]; rows: (string | number)[][] }): string {
  const escape = (cell: string | number) => {
    const s = String(cell);
    if (/[",\n]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const lines = [logs.headers.map(escape).join(",")];
  for (const row of logs.rows) {
    lines.push(row.map(escape).join(","));
  }
  return lines.join("\n");
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
