/** @sf-module
 * {"id":"sf-augment.browser-capture-aura-errors","summary":"Capture and report Aura errors from a browser page","category":"browser","exports":["captureAuraErrors"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
export function captureAuraErrors(page, { maxEntries = 100 } = {}) {
  if (!page || typeof page.on !== "function" || typeof page.off !== "function") {
    throw new Error("A Playwright-compatible page is required.");
  }
  if (!Number.isInteger(maxEntries) || maxEntries < 1) throw new Error("maxEntries must be a positive integer.");
  const pending = [];
  const onResponse = response => {
    if (!/\/sfsites\/aura(?:\?|$)/.test(response.url()) || response.request().method() !== "POST") return;
    const capture = (async () => {
      const entry = { status: response.status(), errors: [], actionDescriptors: [], responseFields: [] };
      try {
        const requestPayload = JSON.parse(response.request().postData() || "");
        const collectDescriptors = value => {
          if (!value || typeof value !== "object") return;
          if (Array.isArray(value)) return value.forEach(collectDescriptors);
          if (typeof value.descriptor === "string") entry.actionDescriptors.push(value.descriptor);
          Object.values(value).forEach(collectDescriptors);
        };
        collectDescriptors(requestPayload);
      } catch {}

      try {
        const payload = JSON.parse(await response.text());
        const visit = (value, path = "$") => {
          if (!value || typeof value !== "object") return;
          if (Array.isArray(value)) return value.forEach((item, index) => visit(item, path + "[" + index + "]"));
          const summary = {};
          for (const key of ["state", "status", "type", "errorCode", "message", "exceptionMessage", "stackTrace"]) {
            if (typeof value[key] === "string" || typeof value[key] === "number") {
              summary[key] = String(value[key]).slice(0, 2000);
            }
          }
          if (Object.keys(summary).length) entry.responseFields.push({ path, ...summary });
          for (const [key, candidate] of Object.entries(value)) {
            if (["message", "exceptionMessage", "errorCode", "state"].includes(key) &&
                typeof candidate === "string" &&
                /error|exception|fail|invalid|denied|not enough|limit|required/i.test(candidate)) {
              entry.errors.push(key + ": " + candidate.slice(0, 1200));
            }
            visit(candidate, path + "." + key);
          }
        };
        visit(payload);
      } catch (error) {
        entry.parseError = String(error).slice(0, 300);
        entry.errors.push("Unable to parse Aura response: " + String(error).slice(0, 250));
      }
      return entry;
    })();
    pending.push(capture);
    if (pending.length > maxEntries) pending.shift();
  };
  page.on("response", onResponse);
  return {
    async snapshot() { return Promise.all(pending); },
    stop() { page.off("response", onResponse); }
  };
}
