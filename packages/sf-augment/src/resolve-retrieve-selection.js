/** @sf-module
 * {"id":"sf-augment.resolve-retrieve-selection","summary":"Resolve the Salesforce metadata retrieval selection","category":"salesforce","exports":["resolveRetrieveSelection"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
import fs from "node:fs";
import path from "node:path";

const inside = (root, candidate) => {
  const relative = path.relative(root, candidate);
  return relative !== "" && relative !== ".." && !relative.startsWith(".." + path.sep) && !path.isAbsolute(relative);
};

export function resolveRetrieveSelection({
  pathsInput = "", manifest, root = process.cwd(), metadataRoot = "force-app", manifestDirectory = "manifest"
} = {}) {
  const paths = String(pathsInput).split(/\r?\n/).map(value => value.trim()).filter(Boolean);
  const metadataPrefix = metadataRoot.replace(/\\/g, "/").replace(/\/$/, "");
  const manifestPrefix = manifestDirectory.replace(/\\/g, "/").replace(/\/$/, "");
  if (paths.length) {
    if (manifest) throw new Error("Specify component paths OR a manifest XML path, not both.");
    const workspace = fs.realpathSync(root);
    const sourceRoot = fs.realpathSync(path.join(workspace, metadataPrefix));
    const selected = [];
    const seen = new Set();
    for (const item of paths) {
      if (!item.startsWith(metadataPrefix + "/") || !/^[A-Za-z0-9._/-]+$/.test(item.slice(metadataPrefix.length + 1)) || item.includes("..") || item.includes("//") || item.endsWith("/")) {
        throw new Error("Invalid component path: " + item);
      }
      const absolute = path.resolve(workspace, item);
      if (!inside(sourceRoot, absolute)) throw new Error("Component path escapes the configured metadata root: " + item);
      const relative = path.relative(sourceRoot, absolute);
      const segments = relative.split(path.sep);
      let current = sourceRoot;
      for (let index = 0; index < segments.length; index++) {
        current = path.join(current, segments[index]);
        let stat;
        try { stat = fs.lstatSync(current); }
        catch (error) {
          if (error.code === "ENOENT") break;
          throw error;
        }
        const real = fs.realpathSync(current);
        if (stat.isSymbolicLink() || !inside(sourceRoot, real) ||
            (index < segments.length - 1 && !stat.isDirectory()) ||
            (index === segments.length - 1 && !stat.isFile() && !stat.isDirectory())) {
          throw new Error("Component path escapes the configured metadata root: " + item);
        }
      }
      if (!seen.has(item)) { seen.add(item); selected.push(item); }
    }
    return { mode: "source", paths: selected };
  }
  if (typeof manifest !== "string" || !manifest.startsWith(manifestPrefix + "/") ||
      !/^[A-Za-z0-9._/-]+\.xml$/.test(manifest) || manifest.includes("..") || manifest.includes("//")) {
    throw new Error("Manifest must be a safe XML path under " + manifestPrefix + "/.");
  }
  const manifestRoot = fs.realpathSync(path.join(root, manifestPrefix));
  const absolute = path.resolve(root, manifest);
  const stat = fs.lstatSync(absolute);
  const real = fs.realpathSync(absolute);
  if (!stat.isFile() || stat.isSymbolicLink() || !inside(manifestRoot, real)) throw new Error("Retrieve manifest not found or outside " + manifestPrefix + "/: " + manifest);
  return { mode: "manifest", manifest };
}
