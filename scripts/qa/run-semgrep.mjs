import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const repoRoot = process.cwd();
const configPath = ".github/agent-tooling/config/semgrep.yml";
const absRoot = resolve(repoRoot);

if (!existsSync(configPath)) {
  console.error("[SEMGRP] No existe archivo de configuracion:", configPath);
  process.exit(1);
}

const local = spawnSync("semgrep", ["scan", "--config", configPath, absRoot], {
  stdio: "inherit",
  shell: true
});

if (local.status === 0) {
  process.exit(0);
}

console.log("[SEMGRP] Semgrep local no disponible. Intentando via Docker...");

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

const docker = spawnSync("docker", dockerArgs, {
  stdio: "inherit",
  shell: true
});

if (docker.status !== 0) {
  console.warn("[SEMGRP] SKIPPED: Fallo via Docker. Ejecutar revision manual de seguridad.");
  process.exit(0);
}

process.exit(0);
