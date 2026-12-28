/** @sf-module
 * {"id":"sf-augment.sf-run-cli","summary":"Run a Salesforce CLI command with normalized results","category":"salesforce","exports":["runSalesforceCli"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
import { spawnSync } from "node:child_process";

export function runSalesforceCli(args, {
  command = "sf",
  cwd = process.cwd(),
  env = process.env,
  stdio = "inherit",
  timeout = 60000,
  maxBuffer = 10 * 1024 * 1024,
  spawn = spawnSync
} = {}) {
  if (!Array.isArray(args) || args.some(value => typeof value !== "string")) {
    throw new Error("Salesforce CLI arguments must be an array of strings.");
  }
  if (typeof command !== "string" || !command.trim()) throw new Error("A Salesforce CLI executable is required.");
  if (!Number.isInteger(timeout) || timeout < 1) throw new Error("timeout must be a positive integer.");
  const result = spawn(command, args, {
    cwd,
    env,
    stdio,
    encoding: "utf8",
    timeout,
    maxBuffer,
    shell: false,
    windowsHide: true
  });
  if (result.error) throw new Error("Unable to complete Salesforce CLI command (" + result.error.code + ").");
  if (result.status !== 0) {
    const reason = result.signal ? "signal " + result.signal : "exit code " + (result.status ?? "unknown");
    throw new Error("Salesforce CLI command failed (" + reason + ").");
  }
  return result;
}
