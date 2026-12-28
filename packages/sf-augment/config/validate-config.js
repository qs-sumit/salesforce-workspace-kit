export function validateConfig(config, { required = [] } = {}) {
  for (const keyPath of required) {
    const value = String(keyPath).split(".").reduce((current, key) => current?.[key], config);
    if (value === undefined || value === null || (typeof value === "string" && !value.trim())) {
      throw new Error("Missing required configuration value: " + keyPath);
    }
  }
  return config;
}
