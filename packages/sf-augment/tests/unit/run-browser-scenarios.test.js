import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runBrowserScenarios } from "../../src/run-browser-scenarios.js";

test("rejects an empty browser scenario selection", () => {
  assert.throws(() => runBrowserScenarios([], {
    testDirectory: "scenarios", artifactDirectory: "artifacts", playwrightConfig: "playwright.config.js"
  }), /1-10 unique/);
});

test("runs selected scenarios and records execution plus caller metadata", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "sf-browser-runner-"));
  try {
    fs.mkdirSync(path.join(root, "scenarios"), { recursive: true });
    fs.mkdirSync(path.join(root, "artifacts"), { recursive: true });
    fs.writeFileSync(path.join(root, "scenarios", "inspect.script.js"), "export {};");
    const env = { ...process.env };
    const scenarioMetadata = [{
      path: "scenarios/inspect.script.js",
      sideEffects: "read-only",
      cleanup: "No cleanup expected."
    }];
    const exitCode = runBrowserScenarios(["scenarios/inspect.script.js"], {
      cwd: root,
      testDirectory: "scenarios",
      artifactDirectory: "artifacts",
      playwrightConfig: "playwright.config.js",
      scenarioMetadata,
      env,
      spawn: (_command, args) => {
        assert.ok(args.includes("inspect.script.js"));
        fs.writeFileSync(path.join(root, "artifacts", "playwright-report.json"), JSON.stringify({
          suites: [{ specs: [{ title: "inspection", file: "inspect.script.js", tests: [{ results: [{ status: "passed" }] }] }] }]
        }));
        return { status: 0 };
      }
    });
    assert.equal(exitCode, 0);
    const summary = fs.readFileSync(path.join(root, "artifacts", "summary.md"), "utf8");
    assert.match(summary, /side effects=read-only/);
    assert.match(summary, /No cleanup expected/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("rejects a scenario outside the configured test directory", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "sf-browser-path-"));
  try {
    fs.mkdirSync(path.join(root, "scenarios"));
    fs.writeFileSync(path.join(root, "outside.script.js"), "export {};");
    assert.throws(() => runBrowserScenarios(["outside.script.js"], {
      cwd: root,
      testDirectory: "scenarios",
      artifactDirectory: "artifacts",
      playwrightConfig: "playwright.config.js"
    }), /outside the configured test directory/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
