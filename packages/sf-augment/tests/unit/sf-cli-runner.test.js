import test from "node:test";
import assert from "node:assert/strict";
import { runSalesforceCli } from "../../src/sf-run-cli.js";

test("runs CLI with argument arrays and shell execution disabled", () => {
  let actual;
  const result = runSalesforceCli(["org", "list", "--json"], {
    cwd: "/workspace",
    env: { CI: "true" },
    spawn(command, args, options) {
      actual = { command, args, options };
      return { status: 0, stdout: "{}", stderr: "" };
    }
  });
  assert.equal(actual.command, "sf");
  assert.deepEqual(actual.args, ["org", "list", "--json"]);
  assert.equal(actual.options.cwd, "/workspace");
  assert.equal(actual.options.shell, false);
  assert.equal(actual.options.timeout, 60000);
  assert.equal(result.stdout, "{}");
});

test("validates arguments, timeout and failed process without echoing command data", () => {
  assert.throws(() => runSalesforceCli("org list"), /array of strings/);
  assert.throws(() => runSalesforceCli(["org"], { timeout: 0 }), /positive integer/);
  assert.throws(() => runSalesforceCli(["org", "login", "--password", "secret"], {
    spawn: () => ({ status: 1, stderr: "secret" })
  }), /exit code 1/);
  assert.throws(() => runSalesforceCli(["org"], {
    spawn: () => ({ error: Object.assign(new Error("spawn failed"), { code: "ENOENT" }) })
  }), /ENOENT/);
});
