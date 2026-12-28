# Salesforce Workspace Kit — Implementation Plan

**Status:** Planned; this document is the implementation source of truth for follow-up work.

## Delivery approach

Implement in focused phases. Each phase should be a complete, reviewable PR (or one consolidated task commit when work is already in the same PR). Keep this design PR documentation-only. Do not add broad CI/workflow changes before runtime and trust boundaries are clear.

## Phase 0 — Design and source audit

- [x] Confirm target repository: qs-sumit/salesforce-workspace-kit (currently a minimal README-only shell).
- [x] Inspect HousieSalesforce package boundaries and repository instructions.
- [x] Identify standalone canonical qs-sumit/sf-augment; embedded Housie copy is a subtree snapshot.
- [x] Inspect Creator Workspace run-npm-command.yml and workflow governance documentation.
- [x] Record initial architecture and implementation plan.
- [ ] Review and approve architecture decisions and open questions in this PR.

## Phase 1 — Extract and package generic Salesforce capability layer

- [ ] Re-audit current qs-sumit/sf-augment main; do not treat the Housie subtree copy as canonical.
- [ ] Preserve source provenance and license/ownership requirements when moving modules into this kit.
- [ ] Select only application-independent modules: CLI runner, auth adapter, deploy/retrieve helpers, manifest/path resolution, Apex test/log helpers, tracked-file discovery, diagnostics and configuration.
- [ ] Exclude Housie-specific actions, configuration, metadata, issue grammar and business scenarios.
- [ ] Preserve @sf-module contracts, generated public exports/catalog and tests where they add value.
- [ ] Establish deliberate package-root APIs and Node.js support policy.
- [ ] Add tests for command construction, JSON parsing, errors, path safety, credential redaction and catalog generation.
- [ ] Verify package imports without a Salesforce org or credentials.

## Phase 2 — Salesforce project bootstrap

- [ ] Define project template/initializer that delegates project creation to sf project generate.
- [ ] Generate force-app/main/default, sfdx-project.json, .forceignore, .gitignore, manifest/package.xml and optional scratch-org config.
- [ ] Add a small root package.json with scripts for test, static validation, metadata inspection and agent command entry points.
- [ ] Keep generated project metadata and reusable toolkit source clearly separated.
- [ ] Include an agent-facing AGENTS.md with discovery order, safe commands, org selection, approval rules and report requirements.
- [ ] Verify initialization is idempotent and does not overwrite existing files without an explicit option.
- [ ] Add fixture-based tests for generated project shape and package scripts.

## Phase 3 — CLI-first Salesforce operations

- [ ] Implement one safe sf process adapter (argument array, no shell, timeout, cancellation, output capture and redaction).
- [ ] Add wrappers only where they provide consistent project context or structured results beyond native CLI.
- [ ] Support org list/display/target selection, project deploy preview, retrieve, deploy validate/start/report/resume, Apex test run/report and log collection.
- [ ] Prefer --json where supported and parse success and structured failure output.
- [ ] Preserve deployment job IDs and support resumable status checks.
- [ ] Require explicit target org alias on every remote operation.
- [ ] Add command contract tests; mock process execution rather than requiring an org for unit tests.

## Phase 4 — JSforce fast paths

- [ ] Inventory slow or missing CLI operations and benchmark candidates before adding JSforce.
- [ ] Add JSforce only for selected, measured use cases.
- [ ] Reuse a single connection/auth abstraction; do not maintain a second auth store.
- [ ] Implement focused helpers (for example describe/query or bounded Tooling API access) only when they materially improve workflows.
- [ ] Add pagination, limits, retry/backoff, API error normalization and secret redaction.
- [ ] Verify CLI and JSforce paths agree on org identity and do not mutate source-tracking state.

## Phase 5 — Agent workflow through GitHub PR comments

- [ ] Add a thin caller workflow using issue_comment and the exact Creator Workspace reusable workflow interface.
- [ ] Support only an allowlisted command grammar such as npm run <script-name>; do not accept arbitrary shell text or npm arguments.
- [ ] Resolve and checkout exact PR head SHA using trusted workflow code from Creator Workspace main.
- [ ] Keep checkout credentials disabled and transfer source as an artifact to a tokenless execution job.
- [ ] Verify the requested script exists in the checked-out root package.json before execution.
- [ ] Use Creator Workspace workspace preparation, runner and report actions; do not duplicate implementations.
- [ ] Add a caller-owned report publisher with only the permission needed to comment on the PR.
- [ ] Ensure npm execution has no secrets, no write token, no deployment Environment and permissions: {}.
- [ ] Add workflow contract tests and negative cases for malformed comments, untrusted actors, missing scripts and invalid PR state.
- [ ] Add a separate protected workflow only if authenticated Salesforce org operations are required; never pass credentials into arbitrary PR-controlled npm scripts.

## Phase 6 — Project quality and operational readiness

- [ ] Add unit tests and a fixture Salesforce project for generated files.
- [ ] Add static validation for metadata XML/JSON and project configuration.
- [ ] Add optional Apex tests and Playwright browser acceptance, installed only when needed.
- [ ] Add structured reports with source SHA, org alias, command, status, test summary, deploy job ID and artifact links.
- [ ] Add credential/session redaction tests and artifact retention policy.
- [ ] Document recovery for failed deploys, timed-out jobs and failed tests.
- [ ] Validate end-to-end against a disposable Developer/Sandbox org using preconfigured non-interactive auth.
- [ ] Demonstrate a ChatGPT session can discover, edit, test, retrieve/validate and report a project task without user terminal interaction.
- [ ] Keep Production deployment and destructive operations disabled until explicit protected authorization is designed and reviewed.

## Proposed package layout

- docs/ARCHITECTURE.md
- docs/IMPLEMENTATION_PLAN.md
- packages/sf-agent-kit/ — generic reusable actions; no project policy; config/, src/, tests/unit/, scripts/, package.json and README.md.
- templates/salesforce-dx/ — generated consumer project scaffold.
- scripts/create-project.js — thin wrapper around sf project generate.
- .github/workflows/ — thin caller/publisher only.
- AGENTS.md — kit development instructions.
- package.json — workspace/test entry points.

This is a target shape, not a requirement to create empty directories. Final package naming and whether the extracted library remains a separate package should follow source audit and package ownership decisions.

## Extraction inventory

| Existing source | Proposed disposition | Rationale |
|---|---|---|
| sf-augment/src/sf-run-cli.js | Reuse/refine | Shared CLI process boundary |
| sf-augment/src/sf-login-with-jwt.js | Reuse/refine | Existing non-interactive auth adapter; review secret injection/redaction |
| sf-augment/src/deploy-metadata.js and retrieve-metadata.js | Reuse selectively | Thin wrappers around native CLI |
| resolve-manifest-path.js, resolve-metadata-paths.js, resolve-retrieve-selection.js | Reuse selectively | Safe selection and path handling |
| run-apex-tests.js, resolve-apex-test-selection.js, collect-apex-logs.js, enable-apex-trace.js | Reuse selectively | Apex validation and diagnostics |
| list-tracked-files.js | Reuse if source tracking is required | Avoid bespoke tracking implementation |
| sf-get-frontdoor-url.js and sf-extract-frontdoor-url.js | Optional reuse | Browser session bridge; strict secret handling |
| run-browser-scenarios.js and browser diagnostics modules | Optional add-on | Only for UI acceptance use cases |
| config and @sf-module catalog generator | Reuse if agent discovery needs it | Explicit capability inventory and stable public API |
| Housie package source modules/config | Exclude | Product-specific behavior and policy |

Before copying a module, inspect its current implementation, imports, test coverage, generated contract and dependency footprint in [qs-sumit/sf-augment](https://github.com/qs-sumit/sf-augment). The list is a candidate inventory, not a claim that every module is production-ready.

## Validation strategy

Validation is recorded against the exact commit being reviewed:
1. Package unit tests.
2. Generated catalog/export consistency.
3. Project-template fixture tests and idempotency.
4. CLI command contract tests (mocked process; no live org needed).
5. Workflow YAML and reusable-workflow contract validation.
6. Security tests: shell injection, path traversal, untrusted PR command, secret leakage and report redaction.
7. End-to-end run against a disposable sandbox/Developer org with preconfigured auth.
8. ChatGPT acceptance: agent discovers project, edits metadata, runs tests/validation and publishes actionable evidence without user terminal interaction.

Do not claim live Salesforce validation based only on mocked CLI tests. Do not run Production or destructive operations as ordinary CI.

## Definition of done

- [ ] A new Salesforce DX project initializes reproducibly with force-app/.
- [ ] The agent discovers the project and available operations from committed instructions/catalogs.
- [ ] Native Salesforce CLI remains primary for supported Salesforce workflows.
- [ ] JSforce is limited to measured fast paths and shares the same org identity.
- [ ] Routine safe commands run through a PR comment against the exact PR head SHA without user terminal intervention.
- [ ] PR-controlled npm execution receives no credentials or GitHub write permissions.
- [ ] Reports include exact revision, command, result and diagnostics.
- [ ] Sandbox end-to-end acceptance passes and is documented.
- [ ] Production/destructive actions remain protected and explicitly authorized.
