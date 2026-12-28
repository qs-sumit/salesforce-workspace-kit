/** @sf-module
 * {"id":"sf-augment.retrieve-metadata","summary":"Retrieve Salesforce metadata using the Salesforce CLI","category":"salesforce","exports":["retrieveMetadata"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
import { runSalesforceCli } from "./sf-run-cli.js";

export function retrieveMetadata(selection, targetOrg, { wait = 60, cliOptions = {} } = {}) {
  if (!selection || !targetOrg) throw new Error("A retrieve selection and target org are required.");
  const args = ["project", "retrieve", "start"];
  if (selection.mode === "manifest" && selection.manifest) args.push("--manifest", selection.manifest);
  else if (selection.mode === "source" && Array.isArray(selection.paths) && selection.paths.length) {
    for (const item of selection.paths) args.push("--source-dir", item);
  } else throw new Error("Invalid retrieve selection.");
  args.push("--target-org", targetOrg, "--wait", String(wait));
  return runSalesforceCli(args, { cwd: cliOptions.cwd, command: cliOptions.command, env: cliOptions.env, stdio: cliOptions.stdio });
}
