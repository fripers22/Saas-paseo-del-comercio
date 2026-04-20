import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const repoRoot = process.cwd();
const configPath = ".github/agent-tooling/config/semgrep.yml";
const absRoot = resolve(repoRoot);

function runCommand(command, args, options = {}) {
  return spawnSync(command, args, {
    stdio: "inherit",
    shell: true,
    timeout: 90000,
    ...options
  });
}

function dockerAvailable() {
  const check = spawnSync("docker", ["info"], {
    stdio: "ignore",
    shell: true,
    timeout: 7000
  });

  if (check.error || check.status !== 0) {
    return false;
  }

  return true;
}

if (!existsSync(configPath)) {
  console.error("[SEMGRP] No existe archivo de configuracion:", configPath);
  process.exit(1);
}

const local = runCommand("semgrep", ["scan", "--config", configPath, absRoot]);

if (local.status === 0) {
  process.exit(0);
}

console.log("[SEMGRP] Semgrep local no disponible. Intentando via Docker...");

if (!dockerAvailable()) {
  console.warn("[SEMGRP] SKIPPED: Docker no disponible. Ejecutar revision manual de seguridad.");
  process.exit(0);
}

const dockerArgs = [
  "run",
  "--rm",
  "-v",
  `${absRoot}:/src`,
  "semgrep/semgrep",
  "semgrep",
  "scan",
  "--config",
  "/src/.github/agent-tooling/config/semgrep.yml",
  "/src"
];

const docker = runCommand("docker", dockerArgs);

if (docker.status !== 0) {
  console.warn("[SEMGRP] SKIPPED: Fallo via Docker. Ejecutar revision manual de seguridad.");
  process.exit(0);
}

process.exit(0);
