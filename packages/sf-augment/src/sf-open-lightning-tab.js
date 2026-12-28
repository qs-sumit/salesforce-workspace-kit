/** @sf-module
 * {"id":"sf-augment.sf-open-lightning-tab","summary":"Open a Lightning tab in an authenticated Salesforce browser session","category":"browser","exports":["openLightningTab"],"inputs":"Defined by the exported function signature.","outputs":"Defined by the exported function result.","sideEffects":"context-dependent"}
 */
import { getFrontdoorUrl } from "./sf-get-frontdoor-url.js";
import { packageDefaults } from "../config/defaults.js";

export async function openLightningTab(page, lightningPath, options = {}) {
  if (!page || typeof page.goto !== "function") throw new Error("A Playwright-compatible page is required.");
  if (typeof lightningPath !== "string" || !lightningPath.startsWith("/lightning/")) {
    throw new Error("Expected a Lightning route beginning with /lightning/.");
  }
  const url = getFrontdoorUrl({ ...options, lightningPath });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: options.timeout ?? packageDefaults.timeouts.browserNavigation }).catch(error => {
    if (!String(error).includes("ERR_ABORTED")) throw error;
  });
}
