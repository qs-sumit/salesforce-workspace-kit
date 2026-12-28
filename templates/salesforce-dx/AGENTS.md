# Salesforce Project Agent Instructions

## Discover first
1. Read this file and the root README.
2. Inspect sfdx-project.json, package.json, manifest/ and force-app/.
3. Inspect the explicit target org policy in project documentation. Never assume the Salesforce CLI default org.
4. Use `sf org list --json` and `sf org display --target-org <alias> --json` to inspect an explicitly selected org.

## Salesforce operations
- Use `sf` for project generation, org auth/selection, metadata retrieve/deploy/preview, Apex tests and package lifecycle.
- Use the bundled `sf-augment` package for its existing generic helpers. Import from `sf-augment`; do not duplicate those utilities.
- Use JSforce only when a measured direct API fast path is justified and shares the same authenticated org context.
- Keep Salesforce metadata under force-app/main/default/.
- Keep explicit metadata selection in manifest/package.xml or additional named manifests.
- Prefer JSON CLI output for machine-readable operations.
- Always pass `--target-org <alias>` for remote operations.

## Safety
- Read-only inspection and local tests may run routinely.
- Retrieve operations modify the local workspace; explain their scope in the task report.
- Validate deployments before starting a deployment when supported.
- Do not deploy to Production, run destructive changes, create/delete orgs or mutate access/security settings without explicit authorization and the project's protected approval policy.
- Never print or commit access tokens, refresh tokens, JWT private keys, auth URLs, cookies or local CLI state.
- PR-comment npm scripts run without Salesforce credentials. Authenticated Salesforce automation must use a separately protected workflow.

## Reporting
For each task report changed metadata, exact npm/sf commands, source revision, target org alias (never credentials), Apex test results, deploy job IDs and remaining risks. Do not report success without command output confirming it.
