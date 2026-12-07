#!/usr/bin/env node
// Prints the plugin names in the catalogue, one per line (used by CI).
import { fileURLToPath } from "node:url";
import { loadMarketplace, pluginNames } from "../lib/catalogue.mjs";

const file = fileURLToPath(new URL("../.claude-plugin/marketplace.json", import.meta.url));
console.log(pluginNames(loadMarketplace(file)).join("\n"));
