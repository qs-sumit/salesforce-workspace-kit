/** @sf-module
 * {"id":"sf-augment.run-apex-tests","summary":"Run selected Apex tests in a Salesforce org","category":"salesforce","exports":["runApexTests"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
import { runSalesforceCli } from "./sf-run-cli.js";

export function runApexTests(selection, targetOrg, { wait = 60, resultFormat = "human", cliOptions = {} } = {}) {
  if (!selection || !["none", "local", "specified"].includes(selection.mode)) throw new Error("A valid Apex test selection is required.");
  if (selection.mode === "none") return;
  if (!targetOrg) throw new Error("targetOrg is required.");
  const args = ["apex", "run", "test"];
  if (selection.mode === "local") args.push("--test-level", "RunLocalTests");
  else {
    if (!Array.isArray(selection.classes) || !selection.classes.length) throw new Error("At least one Apex test class is required.");
    for (const name of selection.classes) args.push("--tests", name);
  }
  args.push("--target-org", targetOrg, "--result-format", resultFormat, "--wait", String(wait));
  return runSalesforceCli(args, cliOptions);
}
