# Salesforce Workspace Kit — Implementation Plan

**Status:** Baseline implementation completed in this task. Remaining items are environment-dependent acceptance and optional capability decisions.

## Completed in this implementation

- [x] Establish a Salesforce DX kit repository with root npm workspace and Node.js 20+ policy.
- [x] Extract generic `sf-augment` modules, tests, config, catalog generator and module catalog from standalone `qs-sumit/sf-augment`.
- [x] Preserve the source `@sf-module` contracts and public package exports.
- [x] Add upstream provenance and exclude Housie-specific business behavior/configuration.
- [x] Harden the shared CLI runner with argument-array/no-shell execution, timeout/output bounds and injectable process execution.
- [x] Add a Salesforce DX project template for ignore rules, agent instructions, scratch-org config and metadata manifest.
- [x] Add a bootstrap script that delegates skeleton creation to `sf project generate`, provisions the helper package and installs the local dependency.
- [x] Add template validation and root npm scripts.
- [x] Add PR-comment npm command workflow using Creator Workspace's reusable workflow and report publisher.
- [x] Implement source revision split: PR comments resolve and run exact PR head code; workflow_dispatch is restricted to main and runs main.
- [x] Keep npm execution tokenless, environment-free and credential-free.
- [x] Record architecture, source boundaries, workflow trust model, auth policy and completion criteria.

## Files and responsibilities

| Path | Responsibility |
|---|---|
| `packages/sf-augment/` | Extracted generic actions, unit tests, config, module catalog and provenance |
| `templates/salesforce-dx/` | Consumer project overlays; Salesforce CLI remains the skeleton generator |
| `scripts/create-project.mjs` | Safe, non-overwriting CLI bootstrap and helper provisioning |
| `scripts/validate-project-template.mjs` | Static template contract validation |
| `.github/workflows/run-command.yml` | Thin PR-comment/manual npm entry point and report publisher |
| `AGENTS.md` | Kit contributor/agent operating contract |
| `docs/ARCHITECTURE.md` | System boundaries, trust model and operational policy |

## Root commands

- `npm ci`
- `npm test`
- `npm run catalog:check`
- `npm run project:validate`
- `npm run project:create -- --name ExampleProject --output-dir ../`

Generated consumer projects expose:
- `npm test` — runs bundled helper unit tests;
- `npm run catalog:check` — checks generated helper exports/catalog;
- `npm run sf:orgs` — `sf org list --json`;
- `npm run sf:project` — `sf project list --json`;
- `npm run sf:metadata:preview` — `sf project deploy preview --json`.

Always pass explicit `--target-org <alias>` to remote Salesforce operations; scripts that need an org should be added only with a clear target argument.

## Workflow source policy

- PR comment: trusted workflow/action definitions load from default branch; trusted Creator Workspace resolver reads PR metadata and checks out exact PR head SHA as untrusted runtime source.
- Manual dispatch: allowed only from `main`; resolver uses `GITHUB_SHA`, so the main revision is executed.
- Execution: no GitHub token scopes, no Salesforce secrets, no Environment.
- Publishing: only the PR-comment publisher receives `pull-requests: write`.
- Supported public command shape: `npm run <declared-root-script>`; arbitrary shell, npm arguments and secret-bearing commands are not exposed.

## Remaining acceptance / follow-up

- [ ] Run `npm ci`, `npm test`, `npm run catalog:check` and `npm run project:validate` in GitHub Actions and review exact results.
- [ ] Verify the project bootstrap against a runner with Salesforce CLI installed; confirm the generated layout and lockfile.
- [ ] Complete one sandbox-backed ChatGPT acceptance task (inspect, edit metadata, run Apex/local tests, validate/retrieve and report) using an explicitly configured non-production org.
- [ ] Decide whether `sf-augment` should remain vendored in consumer projects or move to a versioned npm release.
- [ ] Add JSforce only if a measured API operation justifies it.
- [ ] Add optional Playwright dependency/config only for projects that require browser acceptance.
- [ ] Design a separate protected workflow before allowing authenticated Salesforce operations, Production deployment or destructive changes.

## Definition of done

- [x] New projects are generated through Salesforce CLI and receive a standard `force-app/` workspace.
- [x] Generic reusable Salesforce helpers are included without Housie business logic.
- [x] Agent instructions define discovery, CLI-first operations, explicit org selection, approvals and reporting.
- [x] PR comments run against exact PR code; manual dispatch runs main.
- [x] PR-controlled npm code receives no secrets or GitHub write permissions.
- [ ] All CI checks pass on the final commit.
- [ ] Sandbox end-to-end acceptance is completed and documented.

## Validation honesty

This change was authored through GitHub repository operations. No local shell/terminal execution was used in this session. Unit tests and workflow execution must be confirmed by the PR's GitHub Actions run; the checkboxes above intentionally distinguish implementation from validation.
