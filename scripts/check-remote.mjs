#!/usr/bin/env node
// Confirms that every plugin in the catalogue really exists on GitHub and
// carries a manifest with the same name. Needs network access.
//
//   node scripts/check-remote.mjs
//
// Exit 0 when every plugin resolves, 1 when any does not.
import { fileURLToPath } from "node:url";
import { loadMarketplace } from "../lib/catalogue.mjs";

const file = fileURLToPath(new URL("../.claude-plugin/marketplace.json", import.meta.url));
const marketplace = loadMarketplace(file);
let bad = 0;

for (const plugin of marketplace.plugins) {
  const ref = plugin.source.ref || "HEAD";
  const url = `https://raw.githubusercontent.com/${plugin.source.repo}/${ref}/.claude-plugin/plugin.json`;
  let line;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) {
      bad++;
      line = `✗ ${plugin.name}: ${url} answered ${res.status}`;
    } else {
      const manifest = JSON.parse(await res.text());
      if (manifest.name !== plugin.name) {
        bad++;
        line = `✗ ${plugin.name}: its plugin.json is named "${manifest.name}"`;
      } else {
        line = `✓ ${plugin.name} ${manifest.version || "(no version: uses the commit)"}`;
      }
    }
  } catch (error) {
    bad++;
    line = `✗ ${plugin.name}: ${error.message}`;
  }
  console.log(line);
}

console.log(bad ? `\n${bad} of ${marketplace.plugins.length} plugins did not resolve.` : `\nAll ${marketplace.plugins.length} plugins resolve.`);
process.exit(bad ? 1 : 0);
