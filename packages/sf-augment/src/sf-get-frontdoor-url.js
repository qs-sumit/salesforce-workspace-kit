/** @sf-module
 * {"id":"sf-augment.sf-get-frontdoor-url","summary":"Get a Salesforce frontdoor URL for an authenticated org","category":"salesforce","exports":["getFrontdoorUrl"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { extractFrontdoorUrl } from "./sf-extract-frontdoor-url.js";
import { packageDefaults } from "../config/defaults.js";

export function getFrontdoorUrl({
  targetOrg, projectRoot, lightningPath, timeout = packageDefaults.timeouts.cli, command = "sf", run = execFileSync
} = {}) {
  if (typeof targetOrg !== "string" || !targetOrg.trim()) throw new Error("targetOrg is required.");
  if (typeof projectRoot !== "string" || !projectRoot.trim()) throw new Error("projectRoot is required.");
  const args = ["org", "open", "--url-only"];
  if (lightningPath !== undefined) {
    if (typeof lightningPath !== "string" || !lightningPath.startsWith("/lightning/")) {
      throw new Error("Expected a Lightning route beginning with /lightning/.");
    }
    args.push("--path", lightningPath);
  }
  args.push("--target-org", targetOrg.trim(), "--json");
  const output = run(command, args, { cwd: path.resolve(projectRoot), encoding: "utf8", timeout, stdio: ["ignore", "pipe", "pipe"] });
  return extractFrontdoorUrl(output);
}
