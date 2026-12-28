export const packageDefaults = Object.freeze({
  apiVersion: "66.0",
  timeouts: Object.freeze({
    cli: 60000,
    bulkQuery: 180000,
    browserNavigation: 60000
  }),
  artifacts: Object.freeze({
    browserDirectory: "artifacts/browser"
  })
});
