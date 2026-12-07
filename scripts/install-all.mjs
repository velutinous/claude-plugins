#!/usr/bin/env node
// Installs every plugin in the catalogue with the real Claude Code CLI, into a
// throwaway config directory, and fails if any plugin does not load.
//
//   node scripts/install-all.mjs [marketplace-source]
//
// marketplace-source defaults to this checkout. Pass velutinous/claude-plugins
// to test what is published. Needs `claude` on PATH and network access; it
// does not need a signed-in account and never touches your own configuration.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { MARKETPLACE, loadMarketplace, pluginNames } from "../lib/catalogue.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const source = process.argv[2] || root;
const names = pluginNames(loadMarketplace(join(root, ".claude-plugin", "marketplace.json")));
const configDir = mkdtempSync(join(tmpdir(), "claude-plugins-check-"));
const env = { ...process.env, CLAUDE_CONFIG_DIR: configDir };

function claude(args) {
  return execFileSync("claude", args, { env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

let failed = 0;
try {
  console.log(`claude ${claude(["--version"]).trim()}`);
  claude(["plugin", "marketplace", "add", source]);
  console.log(`added marketplace from ${source}`);

  for (const name of names) {
    try {
      claude(["plugin", "install", `${name}@${MARKETPLACE}`]);
    } catch (error) {
      failed++;
      console.log(`✗ ${name}: install failed\n${String(error.stderr || error.message).trim()}`);
    }
  }

  const installed = JSON.parse(claude(["plugin", "list", "--json"]));
  for (const name of names) {
    const entry = installed.find((p) => p.id === `${name}@${MARKETPLACE}`);
    if (!entry) {
      failed++;
      console.log(`✗ ${name}: not in the installed list`);
    } else if (!entry.enabled || (entry.errors && entry.errors.length)) {
      failed++;
      console.log(`✗ ${name} ${entry.version}: ${(entry.errors || ["not enabled"]).join("; ")}`);
    } else {
      console.log(`✓ ${name} ${entry.version}${entry.notes && entry.notes.length ? `  (note: ${entry.notes.join("; ")})` : ""}`);
    }
  }
} finally {
  rmSync(configDir, { recursive: true, force: true });
}

console.log(failed ? `\n${failed} of ${names.length} plugins did not install and load.` : `\nAll ${names.length} plugins install and load.`);
process.exit(failed ? 1 : 0);
