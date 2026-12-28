/** @sf-module
 * {"id":"sf-augment.write-github-summary","summary":"Append a formatted summary to the GitHub Actions job summary","category":"github","exports":["writeGitHubSummary"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
import fs from "node:fs";

export function writeGitHubSummary(lines, file = process.env.GITHUB_STEP_SUMMARY) {
  if (!file) return false;
  fs.appendFileSync(file, lines.join("\n") + "\n");
  return true;
}
