/** @sf-module
 * {"id":"sf-augment.deploy-metadata","summary":"Deploy Salesforce metadata using the Salesforce CLI","category":"salesforce","exports":["deployMetadata"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
import { runSalesforceCli } from "./sf-run-cli.js";

export function deployMetadata({ paths, manifest, targetOrg, dryRun = false, testLevel = "NoTestRun", wait = 60, cliOptions = {} }) {
  if (!targetOrg) throw new Error("targetOrg is required.");
  const hasPaths = Array.isArray(paths) && paths.length > 0;
  const hasManifest = typeof manifest === "string" && manifest.length > 0;
  if (hasPaths === hasManifest) throw new Error("Specify either source paths or one manifest.");
  const args = ["project", "deploy", "start", ...(dryRun ? ["--dry-run"] : [])];
  if (manifest) args.push("--manifest", manifest);
  else for (const item of paths) args.push("--source-dir", item);
  args.push("--target-org", targetOrg, "--test-level", testLevel, "--wait", String(wait));
  return runSalesforceCli(args, cliOptions);
}
