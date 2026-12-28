import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const template = path.join(root, "templates/salesforce-dx");
const required = [
  ".forceignore",
  ".gitignore",
  "AGENTS.md",
  "README.md",
  "sfdx-project.json",
  "config/project-scratch-def.json",
  "manifest/package.xml",
  "force-app/main/default/.gitkeep"
];
for (const file of required) {
  assert.ok(fs.existsSync(path.join(template, file)), "Missing Salesforce DX template file: " + file);
}
const project = JSON.parse(fs.readFileSync(path.join(template, "sfdx-project.json"), "utf8"));
assert.ok(project.packageDirectories.some(item => item.path === "force-app" && item.default === true));
const scratch = JSON.parse(fs.readFileSync(path.join(template, "config/project-scratch-def.json"), "utf8"));
assert.ok(scratch.orgName && scratch.edition);
const manifest = fs.readFileSync(path.join(template, "manifest/package.xml"), "utf8");
assert.match(manifest, /<Package xmlns="http:\/\/soap\.sforce\.com\/2006\/04\/metadata">/);
assert.match(manifest, /<version>66\.0<\/version>/);
process.stdout.write("Salesforce DX template structure is valid.\n");
