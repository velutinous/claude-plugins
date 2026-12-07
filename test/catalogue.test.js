import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { checkMarketplace, loadMarketplace, pluginNames } from "../lib/catalogue.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const marketplace = loadMarketplace(root + ".claude-plugin/marketplace.json");
const readme = readFileSync(root + "README.md", "utf8");

const valid = () => ({
  name: "velutinous",
  description: "d",
  owner: { name: "Luca" },
  plugins: [
    {
      name: "demo",
      source: { source: "github", repo: "velutinous/demo" },
      description: "A description that is long enough to say what the plugin does.",
      homepage: "https://github.com/velutinous/demo",
    },
  ],
});

test("the published catalogue keeps every rule", () => {
  assert.deepEqual(checkMarketplace(marketplace), []);
});

test("the README lists every plugin in the catalogue, with its install line", () => {
  for (const name of pluginNames(marketplace)) {
    assert.ok(readme.includes(`https://github.com/velutinous/${name}`), `README has no link for ${name}`);
    assert.ok(readme.includes(`/plugin install ${name}@velutinous`), `README has no install line for ${name}`);
  }
});

test("the README does not advertise a plugin that is not in the catalogue", () => {
  const names = new Set(pluginNames(marketplace));
  for (const match of readme.matchAll(/\/plugin install ([a-z0-9-]+)@velutinous/g)) {
    assert.ok(names.has(match[1]), `README installs ${match[1]}, which the catalogue does not list`);
  }
});

test("a valid marketplace has no problems", () => {
  assert.deepEqual(checkMarketplace(valid()), []);
});

test("the marketplace name is fixed, because installs are written against it", () => {
  const m = valid();
  m.name = "something-else";
  assert.match(checkMarketplace(m).join("\n"), /must stay "velutinous"/);
});

test("duplicate plugin names are reported", () => {
  const m = valid();
  m.plugins.push({ ...m.plugins[0] });
  assert.match(checkMarketplace(m).join("\n"), /duplicate name/);
});

test("a source that points at another repository is reported", () => {
  const m = valid();
  m.plugins[0].source.repo = "someone/demo";
  assert.match(checkMarketplace(m).join("\n"), /source\.repo must be "velutinous\/demo"/);
});

test("a relative or string source is reported", () => {
  const m = valid();
  m.plugins[0].source = "./plugins/demo";
  assert.match(checkMarketplace(m).join("\n"), /github source object/);
});

test("a version on an entry is reported", () => {
  const m = valid();
  m.plugins[0].version = "1.0.0";
  assert.match(checkMarketplace(m).join("\n"), /do not set version here/);
});

test("a missing description or homepage is reported", () => {
  const m = valid();
  delete m.plugins[0].description;
  delete m.plugins[0].homepage;
  const text = checkMarketplace(m).join("\n");
  assert.match(text, /description is missing/);
  assert.match(text, /homepage must be/);
});

test("an empty plugin list is reported", () => {
  const m = valid();
  m.plugins = [];
  assert.match(checkMarketplace(m).join("\n"), /non-empty array/);
});
