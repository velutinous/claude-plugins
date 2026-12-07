// Reads the marketplace file and checks the rules this catalogue keeps.
// Pure: give it the parsed JSON, get back a list of problems (empty = fine).
import { readFileSync } from "node:fs";

export const OWNER = "velutinous";
export const MARKETPLACE = "velutinous";
const NAME = /^[a-z0-9][a-z0-9-]*$/;

export function loadMarketplace(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

export function pluginNames(marketplace) {
  return (marketplace.plugins || []).map((p) => p.name);
}

export function checkMarketplace(marketplace) {
  const problems = [];
  if (marketplace.name !== MARKETPLACE) {
    problems.push(`marketplace name must stay "${MARKETPLACE}" (installs use <plugin>@${MARKETPLACE}); got "${marketplace.name}"`);
  }
  if (!marketplace.owner || !marketplace.owner.name) problems.push("owner.name is required");
  if (!marketplace.description) problems.push("description is missing");
  const plugins = marketplace.plugins;
  if (!Array.isArray(plugins) || plugins.length === 0) {
    problems.push("plugins must be a non-empty array");
    return problems;
  }
  const seen = new Set();
  for (const [i, p] of plugins.entries()) {
    const at = `plugins[${i}]${p && p.name ? ` (${p.name})` : ""}`;
    if (!p || typeof p !== "object") { problems.push(`${at}: not an object`); continue; }
    if (!NAME.test(p.name || "")) problems.push(`${at}: name must be kebab-case`);
    if (seen.has(p.name)) problems.push(`${at}: duplicate name`);
    seen.add(p.name);
    const s = p.source;
    if (!s || s.source !== "github") {
      problems.push(`${at}: source must be a github source object`);
    } else if (s.repo !== `${OWNER}/${p.name}`) {
      problems.push(`${at}: source.repo must be "${OWNER}/${p.name}"; got "${s.repo}"`);
    }
    if (typeof p.description !== "string" || p.description.length < 40) {
      problems.push(`${at}: description is missing or too short to be useful in /plugin listings`);
    }
    if (p.homepage !== `https://github.com/${OWNER}/${p.name}`) {
      problems.push(`${at}: homepage must be https://github.com/${OWNER}/${p.name}`);
    }
    // plugin.json in the plugin's own repository is the one place a version
    // lives. A second copy here would be ignored at install and go stale.
    if ("version" in p) problems.push(`${at}: do not set version here; the plugin's own plugin.json carries it`);
  }
  return problems;
}
