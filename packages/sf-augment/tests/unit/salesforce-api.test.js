import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  deployMetadata, retrieveMetadata, runApexTests, resolveApexTestSelection,
  resolveMetadataPaths, resolveRetrieveSelection, enableApexTrace, splitSelections
} from "sf-augment";

test("generic Salesforce CLI operations validate invocation inputs", () => {
  assert.throws(() => deployMetadata({ paths: [], targetOrg: "dev" }), /either source paths or one manifest/);
  assert.throws(() => deployMetadata({ paths: ["force-app"], manifest: "manifest/package.xml", targetOrg: "dev" }), /either source paths or one manifest/);
  assert.throws(() => retrieveMetadata({ mode: "invalid" }, "dev"), /Invalid retrieve selection/);
  assert.throws(() => runApexTests({ mode: "specified", classes: [] }, "dev"), /At least one Apex test class/);
  assert.equal(runApexTests({ mode: "none", classes: [] }, "dev"), undefined);
});

test("generic Apex selection and metadata selection accept consumer-specific roots", () => {
  assert.deepEqual(resolveApexTestSelection("specified", "SampleTest"), { mode: "specified", classes: ["SampleTest"] });
  assert.deepEqual(splitSelections("src/main, src/test\nsrc/util"), ["src/main", "src/test", "src/util"]);
  assert.throws(() => resolveMetadataPaths("src/../outside", { metadataRoot: "src", root: process.cwd() }), /Rejected path/);
});

test("generic retrieve selection accepts explicit metadata and manifest roots", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "generic-retrieve-"));
  fs.mkdirSync(path.join(root, "app-src"), { recursive: true });
  fs.mkdirSync(path.join(root, "deployment"), { recursive: true });
  fs.writeFileSync(path.join(root, "app-src/Example.cls"), "class Example {}");
  fs.writeFileSync(path.join(root, "deployment/retrieve.xml"), "<Package/>");
  try {
    assert.deepEqual(resolveRetrieveSelection({
      pathsInput: "app-src/Example.cls", root, metadataRoot: "app-src"
    }), { mode: "source", paths: ["app-src/Example.cls"] });
    assert.deepEqual(resolveRetrieveSelection({
      root, metadataRoot: "app-src", manifestDirectory: "deployment", manifest: "deployment/retrieve.xml"
    }), { mode: "manifest", manifest: "deployment/retrieve.xml" });
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test("Apex trace setup is configurable and replaces an existing trace flag", () => {
  const calls = [];
  const userId = "005000000000001AAA";
  const written = [];
  const result = enableApexTrace({
    username: "developer@example.test", targetOrg: "staging",
    run(args) {
      calls.push(args);
      if (args[0] === "data") return { result: { records: [{ Id: userId }] } };
      if (args[0] === "apex" && args[1] === "trace" && args[2] === "list") {
        return { result: [{ tracedEntityId: userId, id: "7" }] };
      }
      return { result: {} };
    },
    writeEnv: value => written.push(value)
  });
  assert.equal(result, userId);
  assert.ok(calls.some(args => args.includes("--trace-flag-id") && args.includes("7")));
  assert.ok(calls.some(args => args.includes("--debug-level") && args.includes("SFDC_DevConsole")));
  assert.deepEqual(written, ["APEX_DEBUG_ENABLED=true"]);
});
