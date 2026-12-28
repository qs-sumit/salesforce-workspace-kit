/** @sf-module
 * {"id":"sf-augment.run-browser-scenarios","summary":"Execute selected browser automation files and collect evidence","category":"browser","exports":["runBrowserScenarios"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export function runBrowserScenarios(scenarios, {
  testDirectory,
  artifactDirectory,
  playwrightConfig,
  scenarioMetadata = [],
  cwd = process.cwd(),
  env = process.env,
  spawn = spawnSync
} = {}) {
  if (!Array.isArray(scenarios) || scenarios.length < 1 || scenarios.length > 10 ||
      new Set(scenarios).size !== scenarios.length ||
      scenarios.some(file => typeof file !== "string" || !file.trim())) {
    throw new Error("Provide 1-10 unique browser scenario paths.");
  }
  if (!testDirectory || !artifactDirectory || !playwrightConfig) {
    throw new Error("testDirectory, artifactDirectory and playwrightConfig are required.");
  }

  const root = path.resolve(cwd);
  const testRoot = path.resolve(root, testDirectory);
  const realTestRoot = fs.realpathSync(testRoot);
  const files = scenarios.map(file => {
    const absolute = path.resolve(root, file);
    const relative = path.relative(testRoot, absolute);
    if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) {
      throw new Error("Scenario path is outside the configured test directory: " + file);
    }
    const stat = fs.lstatSync(absolute);
    const real = fs.realpathSync(absolute);
    const realRelative = path.relative(realTestRoot, real);
    if (!stat.isFile() || stat.isSymbolicLink() || !realRelative ||
        realRelative.startsWith("..") || path.isAbsolute(realRelative)) {
      throw new Error("Scenario must be a regular file inside the configured test directory: " + file);
    }
    return relative;
  });

  const artifacts = path.resolve(root, artifactDirectory);
  fs.mkdirSync(artifacts, { recursive: true });
  const cli = path.resolve(root, "node_modules/@playwright/test/cli.js");
  const config = path.resolve(root, playwrightConfig);
  const result = spawn(process.execPath, [cli, "test", "--config", config, ...files], {
    cwd: root, stdio: "inherit", env
  });
  const exitCode = result.error || result.status === null ? 1 : result.status;
  if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, "test_exit=" + exitCode + "\n");

  let report = { suites: [] };
  try { report = JSON.parse(fs.readFileSync(path.join(artifacts, "playwright-report.json"), "utf8")); } catch {}
  const specs = [];
  const visit = suites => (suites || []).forEach(suite => {
    (suite.specs || []).forEach(spec => (spec.tests || []).forEach(test => specs.push({
      title: spec.title, file: spec.file, status: test.results?.at(-1)?.status || "unknown"
    })));
    visit(suite.suites);
  });
  visit(report.suites);

  const summary = [
    "# Browser scenario execution summary", "",
    "- Tests observed: " + specs.length,
    "- Passed: " + specs.filter(item => item.status === "passed").length,
    "- Failed: " + specs.filter(item => ["failed", "timedOut"].includes(item.status)).length,
    "- Playwright exit code: " + exitCode,
    ...scenarioMetadata.map(item => "- " + item.path + ": side effects=" + item.sideEffects + "; cleanup=" + item.cleanup),
    ""
  ].join("\n");
  fs.writeFileSync(path.join(artifacts, "summary.md"), summary);
  fs.writeFileSync(path.join(artifacts, "execution-summary.json"), JSON.stringify({
    specs, scenarios: scenarioMetadata, exitCode
  }, null, 2));
  return exitCode;
}
