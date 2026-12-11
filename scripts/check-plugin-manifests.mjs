import { readdirSync, readFileSync } from "node:fs";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { join } from "node:path";

const AGENT_PLUGINS_SCHEMA =
  "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";

const root = JSON.parse(readFileSync("plugin.json", "utf8"));
const claude = JSON.parse(readFileSync(".claude-plugin/plugin.json", "utf8"));

strictEqual(
  root.$schema,
  AGENT_PLUGINS_SCHEMA,
  `plugin.json must declare $schema "${AGENT_PLUGINS_SCHEMA}"`,
);
ok(
  typeof root.name === "string" && root.name.length > 0,
  "plugin.json must declare a non-empty name",
);

const { $schema: _schema, extensions: _extensions, ...portable } = root;
deepStrictEqual(
  claude,
  portable,
  ".claude-plugin/plugin.json must match plugin.json (excluding $schema and extensions)",
);

const skillDirs = readdirSync("skills", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

ok(skillDirs.length > 0, "skills/ must contain at least one skill directory");

for (const dir of skillDirs) {
  const skillPath = join("skills", dir, "SKILL.md");
  const text = readFileSync(skillPath, "utf8").replace(/\r\n/g, "\n");
  const match = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  ok(match, `${skillPath} must start with YAML frontmatter`);
  const frontmatter = match[1];
  ok(
    new RegExp(`^name:\\s*${dir.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "m").test(
      frontmatter,
    ),
    `${skillPath} frontmatter name must match directory "${dir}"`,
  );
  ok(
    /^description:\s*\S+/m.test(frontmatter),
    `${skillPath} frontmatter must include a non-empty description`,
  );
}

console.log(
  `Plugin manifest parity and ${skillDirs.length} skill frontmatter check(s) passed.`,
);
