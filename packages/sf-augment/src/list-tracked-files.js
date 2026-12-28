/** @sf-module
 * {"id":"sf-augment.list-tracked-files","summary":"List tracked project files under a configured repository root","category":"filesystem","exports":["listTrackedFiles"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
import { execFileSync } from "node:child_process";

export function listTrackedFiles({ root = process.cwd() } = {}) {
  return execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" })
    .split("\0").filter(Boolean);
}
