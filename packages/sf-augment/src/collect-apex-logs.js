/** @sf-module
 * {"id":"sf-augment.collect-apex-logs","summary":"Collect Apex debug logs from a Salesforce org","category":"salesforce","exports":["collectApexLogs"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export function collectApexLogs({
  targetOrg, artifactDir, number = 20, command = "sf", spawn = spawnSync
} = {}) {
  if (!targetOrg) throw new Error("targetOrg is required.");
  if (!artifactDir) throw new Error("artifactDir is required.");
  if (!Number.isInteger(number) || number < 1 || number > 100) throw new Error("number must be an integer from 1 to 100.");
  const directory = path.join(artifactDir, "apex-logs");
  fs.mkdirSync(directory, { recursive: true });
  const result = spawn(command, ["apex", "log", "get", "--number", String(number), "--output-dir", directory, "--target-org", targetOrg], {
    encoding: "utf8", stdio: ["ignore", "pipe", "pipe"]
  });
  const output = [result.stdout, result.stderr].map(value => String(value || "")).filter(Boolean).join("\n");
  fs.writeFileSync(path.join(directory, "fetch-output.txt"), output);
  if (result.error || result.status !== 0) fs.writeFileSync(path.join(directory, "collection-error.txt"), "Apex log retrieval failed.");
  const count = fs.readdirSync(directory, { withFileTypes: true }).filter(entry => entry.isFile() && entry.name.endsWith(".log")).length;
  fs.mkdirSync(artifactDir, { recursive: true });
  fs.appendFileSync(path.join(artifactDir, "summary.md"), "\nApex debug logs collected: " + count + "\n");
  return { count, status: result.error || result.status === null ? 1 : result.status };
}
