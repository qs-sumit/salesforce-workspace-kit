/** @sf-module
 * {"id":"sf-augment.resolve-manifest-path","summary":"Resolve a safe Salesforce manifest path","category":"salesforce","exports":["resolveManifestPath"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
import fs from "node:fs";
import path from "node:path";

export function resolveManifestPath(scope, customManifest, { root = process.cwd(), manifests = {}, manifestDirectory = "manifest" } = {}) {
  const selected = scope === "custom" ? String(customManifest || "") : manifests[scope];
  const prefix = manifestDirectory.replace(/\\/g, "/").replace(/\/$/, "");
  if (!selected || !selected.startsWith(prefix + "/") || !/^[A-Za-z0-9._/-]+\.xml$/.test(selected) || selected.includes("..") || selected.includes("//")) {
    throw new Error("Manifest must be a safe XML path under " + prefix + "/.");
  }
  const directory = fs.realpathSync(path.join(root, prefix));
  const absolute = path.resolve(root, selected);
  const stat = fs.lstatSync(absolute);
  const real = fs.realpathSync(absolute);
  const relative = path.relative(directory, real);
  if (!stat.isFile() || stat.isSymbolicLink() || !relative || relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Manifest not found or outside " + prefix + "/: " + selected);
  }
  return selected;
}
