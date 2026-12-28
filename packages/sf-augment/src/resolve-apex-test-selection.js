/** @sf-module
 * {"id":"sf-augment.resolve-apex-test-selection","summary":"Resolve the Apex test selection for a Salesforce operation","category":"salesforce","exports":["resolveApexTestSelection"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
export function resolveApexTestSelection(mode, input = "", { maxClasses = 30 } = {}) {
  if (!["none", "local", "specified"].includes(mode)) throw new Error("Unsupported test mode: " + mode);
  if (mode !== "specified") return { mode, classes: [] };
  const classes = String(input || "").split(/\r?\n/).map(value => value.trim()).filter(Boolean);
  if (!classes.length || classes.length > maxClasses || classes.some(name => !/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) || new Set(classes).size !== classes.length) {
    throw new Error("specified test mode requires 1-" + maxClasses + " unique Apex test class names.");
  }
  return { mode, classes };
}
