export type OutputFormat = "json" | "table" | "csv";

export function formatOutput(data: unknown, format: OutputFormat): string {
  switch (format) {
    case "json":
      return JSON.stringify(data, null, 2);
    case "table":
      return formatTable(data);
    case "csv":
      return formatCsv(data);
    default:
      return JSON.stringify(data, null, 2);
  }
}

function formatTable(data: unknown): string {
  if (Array.isArray(data)) {
    if (data.length === 0) return "(empty)";
    const keys = Object.keys(data[0] as Record<string, unknown>);
    const widths = keys.map((k) => {
      const values = data.map((row) => String((row as Record<string, unknown>)[k] ?? ""));
      return Math.max(k.length, ...values.map((v) => v.length));
    });
    const header = keys.map((k, i) => k.padEnd(widths[i])).join("  ");
    const separator = widths.map((w) => "-".repeat(w)).join("  ");
    const rows = data.map((row) =>
      keys
        .map((k, i) => String((row as Record<string, unknown>)[k] ?? "").padEnd(widths[i]))
        .join("  "),
    );
    return [header, separator, ...rows].join("\n");
  }

  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    // Check if it has a primary array key (e.g. purchase_orders, invoices)
    const arrayKey = Object.keys(obj).find((k) => Array.isArray(obj[k]));
    if (arrayKey && Array.isArray(obj[arrayKey])) {
      const result = formatTable(obj[arrayKey]);
      // Append meta info if present
      if (obj["meta"]) {
        const meta = obj["meta"] as Record<string, unknown>;
        return result + `\n\nPage ${meta.current_page}/${meta.total_pages} (${meta.total_count} total)`;
      }
      return result;
    }
    // Single object: key-value pairs
    const maxKeyLen = Math.max(...Object.keys(obj).map((k) => k.length));
    return Object.entries(obj)
      .map(([k, v]) => {
        const val = typeof v === "object" ? JSON.stringify(v) : String(v ?? "");
        return `${k.padEnd(maxKeyLen)}  ${val}`;
      })
      .join("\n");
  }

  return String(data);
}

function formatCsv(data: unknown): string {
  let rows: Record<string, unknown>[];

  if (Array.isArray(data)) {
    rows = data as Record<string, unknown>[];
  } else if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    const arrayKey = Object.keys(obj).find((k) => Array.isArray(obj[k]));
    if (arrayKey) {
      rows = obj[arrayKey] as Record<string, unknown>[];
    } else {
      rows = [obj];
    }
  } else {
    return String(data);
  }

  if (rows.length === 0) return "";

  const keys = Object.keys(rows[0]);
  const escape = (v: unknown): string => {
    const s = typeof v === "object" ? JSON.stringify(v) : String(v ?? "");
    return s.includes(",") || s.includes('"') || s.includes("\n")
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };

  const header = keys.join(",");
  const lines = rows.map((row) => keys.map((k) => escape(row[k])).join(","));
  return [header, ...lines].join("\n");
}

export function output(data: unknown, format: OutputFormat): void {
  process.stdout.write(formatOutput(data, format) + "\n");
}
