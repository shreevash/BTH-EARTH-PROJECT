import { readFileSync } from "node:fs";

const file = new URL("../ASSET_REGISTER.csv", import.meta.url);
const csv = readFileSync(file, "utf8").replace(/^\uFEFF/, "").trim();
const required = [
  "asset_id",
  "name",
  "source_url",
  "creator",
  "licence",
  "licence_url",
  "commercial_use",
  "modification_allowed",
  "redistribution_restrictions",
  "date_checked",
  "original_hash",
  "output_path",
];

function parseCsvLine(line) {
  const cells = [];
  let value = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"' && quoted && line[i + 1] === '"') {
      value += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      cells.push(value.trim());
      value = "";
    } else {
      value += char;
    }
  }
  if (quoted) throw new Error("Unclosed quote in CSV row");
  cells.push(value.trim());
  return cells;
}

if (!csv) {
  console.error("ASSET_REGISTER.csv is empty.");
  process.exit(1);
}

const lines = csv.split(/\r?\n/);
const headers = parseCsvLine(lines[0]);
const missingHeaders = required.filter((header) => !headers.includes(header));
if (missingHeaders.length) {
  console.error(`Missing required columns: ${missingHeaders.join(", ")}`);
  process.exit(1);
}

const rows = lines.slice(1).filter((line) => line.trim());
const errors = [];
const seenAssetIds = new Set();
for (const [index, line] of rows.entries()) {
  const values = parseCsvLine(line);
  const row = Object.fromEntries(headers.map((header, i) => [header, values[i] ?? ""]));
  const label = row.asset_id || `row ${index + 2}`;

  if (row.asset_id && seenAssetIds.has(row.asset_id)) {
    errors.push(`${label}: duplicate asset_id`);
  }
  if (row.asset_id) seenAssetIds.add(row.asset_id);
  if (values.length !== headers.length) {
    errors.push(`${label}: expected ${headers.length} CSV columns, found ${values.length}`);
  }

  for (const field of required) {
    if (!row[field]) errors.push(`${label}: missing ${field}`);
  }
  for (const field of ["source_url", "licence_url"]) {
    if (row[field]) {
      try {
        if (new URL(row[field]).protocol !== "https:") throw new Error();
      } catch {
        errors.push(`${label}: ${field} must be a valid HTTPS URL`);
      }
    }
  }
  for (const field of ["commercial_use", "modification_allowed"]) {
    const permission = row[field].toLowerCase();
    if (!["yes", "no", "conditional"].includes(permission)) {
      errors.push(`${label}: ${field} must be yes, no, or conditional`);
    } else if (permission !== "yes") {
      errors.push(`${label}: ${field} must be yes before this asset can ship`);
    }
  }
  if (row.date_checked && !/^\d{4}-\d{2}-\d{2}$/.test(row.date_checked)) {
    errors.push(`${label}: date_checked must use YYYY-MM-DD`);
  }
  if (row.original_hash && !/^[a-f0-9]{64}$/i.test(row.original_hash)) {
    errors.push(`${label}: original_hash must be a SHA-256 hex digest`);
  }
}

if (errors.length) {
  console.error("Asset provenance validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Asset provenance validation passed (${rows.length} registered asset(s)).`);
