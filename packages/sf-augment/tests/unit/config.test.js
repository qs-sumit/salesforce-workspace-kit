import test from "node:test";
import assert from "node:assert/strict";
import { packageDefaults } from "../../config/defaults.js";
import { resolveConfig } from "../../config/resolve-config.js";
import { validateConfig } from "../../config/validate-config.js";

test("package defaults are project-independent", () => {
  assert.equal(packageDefaults.apiVersion, "66.0");
  assert.equal(packageDefaults.timeouts.bulkQuery, 180000);
  assert.equal(Object.hasOwn(packageDefaults, "targetOrgAlias"), false);
});

test("application configuration can extend or replace nested defaults", () => {
  const resolved = resolveConfig({ apiVersion: "67.0", timeouts: { cli: 90000 } });
  assert.equal(resolved.apiVersion, "67.0");
  assert.equal(resolved.timeouts.cli, 90000);
  assert.equal(resolved.timeouts.browserNavigation, packageDefaults.timeouts.browserNavigation);
});

test("required configuration values are validated with actionable paths", () => {
  const config = { salesforce: { targetOrgAlias: "dev" }, metadata: { root: "force-app" } };
  assert.equal(validateConfig(config, { required: ["salesforce.targetOrgAlias", "metadata.root"] }), config);
  assert.throws(() => validateConfig(config, { required: ["salesforce.browserOrgAlias"] }), /salesforce.browserOrgAlias/);
  assert.throws(() => validateConfig({ value: " " }, { required: ["value"] }), /value/);
});

test("environment mappings are resolved centrally with explicit overrides taking precedence", () => {
  const resolved = resolveConfig({ salesforce: { targetOrgAlias: "default" } }, {
    env: { SF_TARGET_ORG_ALIAS: "ci" },
    environment: { SF_TARGET_ORG_ALIAS: "salesforce.targetOrgAlias" },
    overrides: { salesforce: { targetOrgAlias: "explicit" } }
  });
  assert.equal(resolved.salesforce.targetOrgAlias, "explicit");
});
