import { packageDefaults } from "./defaults.js";

function merge(target, source) {
  const result = { ...target };
  for (const [key, value] of Object.entries(source || {})) {
    const previous = result[key];
    result[key] = value && typeof value === "object" && !Array.isArray(value)
      ? merge(previous && typeof previous === "object" ? previous : {}, value)
      : value;
  }
  return result;
}

function environmentLayer(env, mapping) {
  const result = {};
  for (const [variable, keyPath] of Object.entries(mapping || {})) {
    const value = env?.[variable];
    if (value === undefined || value === "") continue;
    const keys = keyPath.split(".");
    let cursor = result;
    for (const key of keys.slice(0, -1)) cursor = cursor[key] ||= {};
    cursor[keys.at(-1)] = value;
  }
  return result;
}

export function resolveConfig(appOverrides = {}, {
  env = process.env,
  environment = {},
  overrides = {}
} = {}) {
  return merge(merge(merge(packageDefaults, appOverrides), environmentLayer(env, environment)), overrides);
}
