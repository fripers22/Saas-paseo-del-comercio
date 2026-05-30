import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TARGETS = ["backend", "pages/api", "src"];
const VALID_EXT = new Set([".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx"]);
const IGNORE_DIR = new Set(["node_modules", ".next", "artifacts", ".git", "dist", "build"]);

const SQL_KEYWORDS = ["select", "insert", "update", "delete", "join", "where", "from"];

function nowStamp() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function walkFiles(baseDir, acc = []) {
  if (!fs.existsSync(baseDir)) return acc;

  const entries = fs.readdirSync(baseDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    if (IGNORE_DIR.has(entry.name)) continue;

    const fullPath = path.join(baseDir, entry.name);

    if (entry.isDirectory()) {
      walkFiles(fullPath, acc);
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (VALID_EXT.has(ext)) {
      acc.push(fullPath);
    }
  }

  return acc;
}

function isLikelySqlLine(line) {
  const lower = line.toLowerCase();
  return SQL_KEYWORDS.some((k) => lower.includes(k));
}

function collectLineFindings(relPath, lineNumber, line, findings) {
  const trimmed = line.trim();
  const lower = trimmed.toLowerCase();

  if (!trimmed) return;

  if (lower.includes("rpc('exec_sql'") || lower.includes('rpc("exec_sql"')) {
    findings.push({
      severity: "high",
      type: "raw-sql-rpc",
      file: relPath,
      line: lineNumber,
      message: "Uso de exec_sql detectado; validar sanitizacion y privilegios.",
      sample: trimmed,
    });
  }

  if (/\.from\([^)]*\)\s*\.select\(\s*['\"]\*['\"]\s*\)/i.test(trimmed)) {
    findings.push({
      severity: "medium",
      type: "wildcard-select",
      file: relPath,
      line: lineNumber,
      message: "Wildcard select detectado; preferir columnas explicitas.",
      sample: trimmed,
    });
  }

  if (isLikelySqlLine(trimmed) && (trimmed.includes("${") || trimmed.includes(" + "))) {
    findings.push({
      severity: "high",
      type: "dynamic-sql-concat",
      file: relPath,
      line: lineNumber,
      message: "Construccion dinamica de SQL detectada; riesgo de inyeccion.",
      sample: trimmed,
    });
  }

  if (/\bjoin\b/i.test(trimmed) && !/\bon\b/i.test(trimmed)) {
    findings.push({
      severity: "medium",
      type: "join-without-on",
      file: relPath,
      line: lineNumber,
      message: "JOIN sin ON en la misma linea; revisar integridad del join.",
      sample: trimmed,
    });
  }

  if (/\.or\(.*\$\{.*\}/i.test(trimmed)) {
    findings.push({
      severity: "high",
      type: "dynamic-or-filter",
      file: relPath,
      line: lineNumber,
      message: "Filtro dinamico en .or(...) detectado; validar lista blanca y escape.",
      sample: trimmed,
    });
  }
}

function runAudit() {
  const allFiles = TARGETS.flatMap((t) => walkFiles(path.join(ROOT, t)));
  const findings = [];

  for (const filePath of allFiles) {
    const relPath = path.relative(ROOT, filePath).replace(/\\/g, "/");
    const content = fs.readFileSync(filePath, "utf8");
    const lines = content.split(/\r?\n/);

    lines.forEach((line, idx) => {
      collectLineFindings(relPath, idx + 1, line, findings);
    });
  }

  const summary = {
    scannedFiles: allFiles.length,
    totalFindings: findings.length,
    high: findings.filter((f) => f.severity === "high").length,
    medium: findings.filter((f) => f.severity === "medium").length,
    low: findings.filter((f) => f.severity === "low").length,
  };

  const runDir = path.join(ROOT, "artifacts", "sql-audit", nowStamp());
  ensureDir(runDir);

  const report = {
    createdAt: new Date().toISOString(),
    summary,
    findings,
  };

  fs.writeFileSync(path.join(runDir, "report.json"), JSON.stringify(report, null, 2), "utf8");

  const lines = [];
  lines.push("SQL query audit completed.");
  lines.push(`Scanned files: ${summary.scannedFiles}`);
  lines.push(`Total findings: ${summary.totalFindings}`);
  lines.push(`High: ${summary.high}`);
  lines.push(`Medium: ${summary.medium}`);
  lines.push(`Low: ${summary.low}`);
  lines.push(`Output: ${runDir.replace(/\\/g, "/")}`);

  if (summary.totalFindings > 0) {
    lines.push("Top findings:");
    findings.slice(0, 20).forEach((f) => {
      lines.push(`- [${f.severity}] ${f.type} at ${f.file}:${f.line}`);
    });
  }

  console.log(lines.join("\n"));

  process.exit(summary.high > 0 ? 1 : 0);
}

try {
  runAudit();
} catch (error) {
  console.error("sql-query-audit failed:", error);
  process.exit(1);
}
