import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packageName = "sf-augment";
const directory = root;
const sourceDirectory = path.join(directory, "src");
const check = process.argv.includes("--check");
const allowedSideEffects = new Set(["none", "read-only", "mutating", "context-dependent"]);
let failed = false;

function readModule(file, source) {
  const match = source.match(/\/\*\*\s*@sf-module\s*\n\s*\*\s*(\{[^\n]+\})\s*\n\s*\*\//);
  if (!match) throw new Error(file + ": missing @sf-module contract declaration");
  let metadata;
  try { metadata = JSON.parse(match[1]); }
  catch (error) { throw new Error(file + ": invalid @sf-module JSON: " + error.message); }
  for (const key of ["id", "summary", "category", "exports", "inputs", "outputs", "sideEffects"]) {
    if (metadata[key] === undefined || metadata[key] === null || metadata[key] === "") {
      throw new Error(file + ": missing metadata field " + key);
    }
  }
  if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(metadata.id)) throw new Error(file + ": invalid stable module id");
  if (!Array.isArray(metadata.exports) || metadata.exports.some(name =>
    typeof name !== "string" || !/^[A-Za-z_$][\w$]*$/.test(name)) ||
    new Set(metadata.exports).size !== metadata.exports.length) {
    throw new Error(file + ": exports must be unique JavaScript identifiers");
  }
  if (!/^[a-z][a-z0-9-]*$/.test(metadata.category)) throw new Error(file + ": invalid catalog category");
  if (!allowedSideEffects.has(metadata.sideEffects)) throw new Error(file + ": invalid sideEffects classification");

  const actual = new Set();
  for (const item of source.matchAll(/^\s*export\s+(?:async\s+)?(?:function|class|const|let|var)\s+([A-Za-z_$][\w$]*)/gm)) actual.add(item[1]);
  for (const item of source.matchAll(/^\s*export\s*\{([^}]+)\}/gm)) {
    for (const specifier of item[1].split(",")) actual.add(specifier.trim().split(/\s+as\s+/).at(-1));
  }
  for (const name of metadata.exports) {
    if (!actual.has(name)) throw new Error(file + ": contract declares non-existent export " + name);
  }
  return metadata;
}

const entries = fs.readdirSync(sourceDirectory, { withFileTypes: true });
const nested = entries.filter(entry => entry.isDirectory());
if (nested.length) throw new Error("src/ must remain flat; nested directories found: " + nested.map(entry => entry.name).join(", "));
const sourceFiles = entries.filter(entry => entry.isFile() && entry.name !== "index.js");
const unsupported = sourceFiles.filter(entry => !entry.name.endsWith(".js"));
if (unsupported.length) throw new Error("Every source file must be a JavaScript module: " + unsupported.map(entry => entry.name).join(", "));
const modules = sourceFiles.map(entry => {
  const source = fs.readFileSync(path.join(sourceDirectory, entry.name), "utf8");
  if (/(?:from\s*|import\s*\()(["'])[^"']*(?:^|\/)packages\/[^"']*\1/.test(source)) {
    throw new Error("sf-augment modules must not import application package paths: " + entry.name);
  }
  return { file: entry.name, ...readModule("src/" + entry.name, source) };
}).sort((a, b) => a.file.localeCompare(b.file));

if (!modules.length) throw new Error("No source modules found.");
const ids = new Set();
const exports = new Set();
for (const module of modules) {
  if (ids.has(module.id)) throw new Error("Duplicate module id: " + module.id);
  ids.add(module.id);
  for (const name of module.exports) {
    if (exports.has(name)) throw new Error("Duplicate package export: " + name);
    exports.add(name);
  }
}

const index = modules.map(module =>
  `export { ${module.exports.join(", ")} } from "./${module.file}";`
).concat([
  'export { packageDefaults } from "../config/defaults.js";',
  'export { resolveConfig } from "../config/resolve-config.js";',
  'export { validateConfig } from "../config/validate-config.js";'
]).join("\n") + "\n";
const catalog = JSON.stringify({ package: packageName, modules }, null, 2) + "\n";
for (const [file, content] of [["src/index.js", index], ["module-catalog.json", catalog]]) {
  const target = path.join(directory, file);
  const current = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";
  if (current !== content) {
    if (check) { console.error("Generated file is stale: " + file); failed = true; }
    else fs.writeFileSync(target, content);
  }
}
if (failed) process.exitCode = 1;
