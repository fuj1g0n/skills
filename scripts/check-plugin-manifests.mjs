import { readFileSync } from "node:fs";
import { deepStrictEqual, strictEqual } from "node:assert";

const root = JSON.parse(readFileSync("plugin.json", "utf8"));
const claude = JSON.parse(readFileSync(".claude-plugin/plugin.json", "utf8"));

strictEqual(
  root.$schema,
  "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "plugin.json must declare the Agent Plugins 1.0.0 schema",
);

for (const key of ["name", "version", "description", "author", "repository"]) {
  deepStrictEqual(
    claude[key],
    root[key],
    `Manifest mismatch between plugin.json and .claude-plugin/plugin.json on field "${key}"`,
  );
}

console.log("Plugin manifest parity check passed.");
