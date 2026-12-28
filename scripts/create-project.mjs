import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const template = path.join(root, "templates/salesforce-dx");

function option(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

function requiredName(value) {
  if (!/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(value || "")) {
    throw new Error("Provide --name with a Salesforce project name (letters, numbers, _ and -; 1-40 characters).");
  }
  return value;
}

function writeMissing(source, destination) {
  if (fs.existsSync(destination)) return;
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(source, destination);
}

const name = requiredName(option("--name", ""));
const parent = path.resolve(option("--output-dir", process.cwd()));
fs.mkdirSync(parent, { recursive: true });
const project = path.join(parent, name);
if (fs.existsSync(project)) throw new Error("Refusing to overwrite an existing project directory: " + project);

const generated = spawnSync("sf", [
  "project", "generate", "--name", name, "--output-dir", parent, "--template", "standard", "--json"
], { cwd: parent, stdio: "inherit", encoding: "utf8", timeout: 120000, shell: false, windowsHide: true });
if (generated.error || generated.status !== 0) {
  throw new Error("Salesforce CLI project generation failed" + (generated.status === null ? " or timed out." : " (exit code " + generated.status + ")."));
}
if (!fs.existsSync(path.join(project, "sfdx-project.json")) ||
    !fs.existsSync(path.join(project, "force-app"))) {
  throw new Error("Salesforce CLI completed without producing a valid Salesforce DX project.");
}

for (const relative of [".forceignore", ".gitignore", "AGENTS.md", "README.md", "config/project-scratch-def.json", "manifest/package.xml"]) {
  writeMissing(path.join(template, relative), path.join(project, relative));
}
fs.cpSync(path.join(root, "packages/sf-augment"), path.join(project, ".workspace-kit/sf-augment"), { recursive: true });

const packageFile = path.join(project, "package.json");
const manifest = fs.existsSync(packageFile) ? JSON.parse(fs.readFileSync(packageFile, "utf8")) : {
  name, private: true, version: "1.0.0", type: "module"
};
manifest.name ||= name;
manifest.private = true;
manifest.type ||= "module";
manifest.scripts = {
  ...(manifest.scripts || {}),
  test: "node --test .workspace-kit/sf-augment/tests/unit/*.test.js",
  "catalog:check": "node .workspace-kit/sf-augment/scripts/generate-module-catalog.js --check",
  "sf:orgs": "sf org list --json",
  "sf:project": "sf project list --json",
  "sf:metadata:preview": "sf project deploy preview --json"
};
manifest.dependencies = { ...(manifest.dependencies || {}), "sf-augment": "file:./.workspace-kit/sf-augment" };
fs.writeFileSync(packageFile, JSON.stringify(manifest, null, 2) + "\n");

const install = spawnSync("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund"], {
  cwd: project, stdio: "inherit", encoding: "utf8", timeout: 180000, shell: false, windowsHide: true
});
if (install.error || install.status !== 0) {
  throw new Error("Project was generated, but npm dependency installation failed. Re-run npm install in " + project + ".");
}
process.stdout.write("Salesforce project created: " + project + "\n");
process.stdout.write("Metadata root: " + path.join(project, "force-app") + "\n");
process.stdout.write("Reusable helpers: " + path.join(project, ".workspace-kit/sf-augment") + "\n");
