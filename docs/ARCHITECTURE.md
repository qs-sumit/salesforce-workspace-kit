# Salesforce Workspace Kit — Architecture

**Status:** Proposed design, captured for review before implementation.

## 1. Goal

Provide a repeatable Salesforce project workspace that a ChatGPT coding session can operate end-to-end through GitHub. A generated project contains a standard Salesforce DX layout (including force-app/), project configuration, manifests, scripts, tests and an agent-facing capability contract. The kit supplies reusable implementation and automation; it must not become a second Salesforce CLI.

Primary outcomes:
- Bootstrap a valid Salesforce DX project with predictable conventions.
- Discover project structure, metadata and org context.
- Run safe, repeatable local and remote checks without interactive prompts.
- Retrieve, diff, deploy, test and inspect Salesforce metadata using supported tools.
- Execute narrowly scoped direct API operations where they outperform CLI subprocesses.
- Preserve auditability: source SHA, target org alias, command, result, logs and artifacts.
- Allow an AI agent to plan and execute a task through GitHub comments without users copying terminal output or running routine npm commands.

Non-goals:
- Reimplement Salesforce CLI commands, Metadata API, Tooling API, authentication protocols, source conversion or deployment orchestration.
- Embed Housie product code, object models, org aliases, business policy or credentials.
- Automatically deploy to Production or run destructive operations without a configured authorization boundary.
- Build a bespoke browser automation framework where Playwright or an existing browser service solves the need.

## 2. Repository and project boundary

The kit repository is reusable source/tooling. A consuming Salesforce project is generated from it or initialized through its bootstrap command.

Recommended generated project shape:
- .github/workflows/ — thin caller workflows; trusted definitions.
- config/project-scratch-def.json — optional scratch-org definition.
- force-app/main/default/ — Salesforce metadata source of truth.
- manifest/package.xml — explicit metadata selection.
- scripts/ — thin project-specific composition only.
- sfdx-project.json, package.json and package-lock.json.
- .gitignore and .forceignore.
- AGENTS.md — agent operating instructions.

The kit source remains outside generated force-app/. Do not install toolkit internals into a Salesforce org or place agent scripts under metadata directories.

## 3. Capability architecture

### 3.1 Existing tools are the implementation

| Concern | Primary tool | Kit responsibility |
|---|---|---|
| Project creation and structure | sf project generate | Validated defaults/templates and CLI invocation |
| Org login, aliases, display and selection | sf org commands | Non-interactive adapters, org context and safe output normalization |
| Metadata discovery, retrieve, deploy, validate, preview, report | sf project commands | Compose commands, normalize results, preserve deploy job IDs |
| Apex execution and tests | sf apex commands | Test selection, logs, structured reports |
| Package lifecycle | sf package commands | Thin workflows and project policy |
| Direct REST/Tooling/Metadata/Bulk operations | JSforce | Reusable authenticated connection and focused fast-path helpers |
| Browser acceptance and UI inspection | Playwright (optional) | Scenario contracts and diagnostics |
| Source control and review | GitHub | Branch/PR workflows, command reports and evidence artifacts |

Use supported CLI commands and JSON output wherever available. Prefer argument arrays and spawn without a shell. Never concatenate untrusted comment text into shell commands.

### 3.2 Layers

1. Project template/bootstrap creates the Salesforce DX project, force-app/, config, manifests, scripts and package setup using Salesforce CLI.
2. Generic Salesforce adapter package contains extracted, application-independent actions and small adapters. It owns no business domain.
3. Project-specific automation contains declarations, org aliases, metadata manifests, task-specific tests and policies owned by the consuming project.
4. GitHub workflow integration contains a thin event entry point and report publisher; it reuses Creator Workspace's trusted reusable npm workflow and actions.
5. ChatGPT operating contract explains discovery, command invocation, approval boundaries, reporting and recovery.

Keep modules single-purpose and expose deliberate package-root exports. Generated catalogs/registries derive from source declarations, not separately hand-maintained files.

### 3.3 Extract from HousieSalesforce / sf-augment

HousieSalesforce contains a reusable package called sf-augment. Its canonical standalone repository is [qs-sumit/sf-augment](https://github.com/qs-sumit/sf-augment); the copy embedded in HousieSalesforce is a subtree snapshot. Treat the standalone repository as the source of truth when migrating or fixing generic modules.

Initial reusable inventory, subject to API and test review:
- CLI process execution and JSON/error handling (sf-run-cli).
- JWT-based CLI login adapter and frontdoor URL helpers.
- Metadata deploy/retrieve wrappers.
- Manifest and metadata path resolution; retrieve selection.
- Apex test selection and execution; Apex log collection and trace setup.
- Tracked-file discovery.
- Browser scenario runner and diagnostics capture, including Aura errors.
- Big Object query helper as an optional specialty, not a default project primitive.
- Config defaults/resolution/validation.
- @sf-module source contract, generated package entry point, module catalog and catalog verification.
- Unit tests and workflow protected-file declarations.

These are candidates for direct reuse or small compatibility changes, not a mandate to preserve every abstraction. Re-check the current standalone package before copying; do not fork a stale embedded snapshot.

Housie-specific code stays out: game/ticket/account workflows, Housie org configuration, metadata manifests, issue command grammar, Housie-specific Apex scripts, business acceptance scenarios and application policy.

### 3.4 JSforce strategy

Do not add JSforce merely because it is available. First inventory CLI/API coverage and measure the operation that needs a fast path.

Use JSforce only when:
- The operation is a focused API call or small batch and the relevant API is supported.
- A direct call materially reduces latency or enables a capability not exposed cleanly by sf.
- The same authenticated org context can be reused safely.
- The helper has validated inputs, bounded retries, rate-limit handling and tests.

Use Salesforce CLI for source-format conversion, project-aware retrieve/deploy, source tracking, package lifecycle, org login and workflows already supported by CLI plugins. JSforce must not silently replace CLI semantics or maintain a competing source-tracking model.

Authentication is supplied by the caller's established Salesforce CLI auth or a secure injected credential provider. Never store access tokens, refresh tokens, JWT private keys or auth URLs in source, PR comments, logs, artifacts or generated project files.

## 4. Agent operating model

1. Discover: read project instructions, sfdx-project.json, package scripts, manifests, module catalog and current Git/PR state.
2. Plan: identify metadata scope, target org, required tests, risks and whether the action is read-only, reversible or destructive.
3. Change: modify only requested project files, normally within force-app/ plus required tests/manifests.
4. Validate locally: run syntax/static checks and focused unit tests; use sf project deploy preview where appropriate.
5. Validate remotely: retrieve/describe/query or validate-only deploy against an explicitly selected non-production org. Preserve job IDs and JSON output.
6. Review: commit one coherent task change to a branch and create/update a PR with exact verification evidence.
7. Report: publish source SHA, command, target, result, failed tests/errors and artifact links.
8. Recover: resume deploy jobs, collect Apex logs and re-run idempotent checks without repeating unsafe mutations.

Never infer the target org from whichever org happened to be the CLI default. Every remote action resolves an explicit project policy alias or requires explicit target selection.

## 5. GitHub PR-comment npm command workflow

Use Creator Workspace's implementation as the reference and reuse it rather than creating a competing workflow framework:
- Reusable workflow: quriospace/creator-workspace/.github/workflows/run-npm-command.yml@main.
- The caller entry point accepts the documented command family npm run <script-name> and uses issue_comment on PR conversations.
- Trusted resolver code runs from Creator Workspace main, resolves the exact PR head SHA, and validates the comment/PR context.
- Checkout the resolved source revision as untrusted runtime source with persisted credentials disabled; transfer it as a short-lived artifact.
- Prepare dependencies in the execution job, verify the requested script exists in the root package.json scripts map, and invoke it with an argument array (no shell).
- Execution job has permissions: {}, no GitHub token scopes, no GitHub Environment and no deployment credentials.
- A separate caller-owned publisher job with narrowly scoped pull-requests: write publishes the structured report. The command runner itself must not receive write credentials.
- Keep reusable workflow/action references on trusted @main; never load workflow/action definitions from the PR head.
- The workflow is for npm commands, tests and safe automation. A PR comment is not approval for Production deployment, destructive metadata operations or credential release.

For authenticated Salesforce operations, add a distinct protected execution path only after the auth model is designed. Use a protected GitHub Environment and explicit minimum secret mapping. Do not pass Salesforce credentials to arbitrary PR-controlled npm scripts. A protected workflow is an authorization boundary, not a sandbox for untrusted code.

The caller workflow stays thin. Do not copy Creator Workspace's resolver, workspace preparation, command runner or report renderer. Add only the event adapter/publisher required by the consuming repository, and verify the reusable workflow interface against its current revision before implementation.

## 6. Security and safety

- Use least-privilege GitHub permissions per job; default to permissions: {}.
- Resolve source SHA from GitHub metadata, not arbitrary user-provided refs or comment text.
- Separate trusted workflow definitions from untrusted PR source code.
- Do not persist Git credentials in source checkouts.
- Do not expose secrets to the npm execution job.
- Mask sensitive CLI output and redact tokens, auth URLs, cookies, session IDs and private keys.
- Require explicit environment policy for Production; use protected GitHub Environment approvals where applicable.
- Classify operations as read-only, local write, sandbox mutation, destructive mutation or Production mutation.
- Require explicit authorization for destructive and Production operations.
- Make retries idempotent or detect already-completed operations; never blindly retry non-idempotent API calls.
- Keep generated project auth state and local CLI caches ignored by Git.

## 7. Observability and result contract

Every command emits a versioned JSON report containing:
- Command family and normalized script/operation name.
- Repository, PR/issue number and exact source SHA.
- Start/end timestamps and duration.
- Selected org alias and environment (never credentials).
- Exit code and success/failure/cancelled status.
- Structured CLI/API errors, test summary and deployment job ID when present.
- Log/artifact references and redaction status.

A failed command must preserve enough diagnostics to act without asking the user to paste terminal logs. Do not report a deployment successful until CLI/API confirms its final status.

## 8. Architecture decisions

| Decision | Direction |
|---|---|
| Salesforce CLI | Reuse @salesforce/cli; no custom CLI |
| Direct API | JSforce only for proven fast paths |
| Generic helpers | Extract from canonical qs-sumit/sf-augment |
| Housie behavior | Exclude from kit |
| Project source | Standard Salesforce DX force-app/ |
| Workflow | Reuse Creator Workspace reusable npm workflow |
| PR command trust | Trusted main workflow + exact PR SHA as untrusted source |
| Deployment credentials | Never in generic npm command job |
| Production | Separate explicit protected authorization path |
| Browser automation | Playwright only for actual UI acceptance requirements |

## 9. Open design questions

1. Should the generic helper package be published as a private npm package or consumed as a pinned Git dependency initially? Prefer a stable package release once API and ownership are settled.
2. Which authentication mode is the supported unattended baseline (JWT connected app, org auth URL, or pre-authorized CLI state supplied by a secure runner)? Decide based on deployment environment and Salesforce policy; do not bake one secret model into the template.
3. Is Playwright a core optional capability or an add-on installed only by projects with UI acceptance tests?
4. What exact project creation contract should bootstrap expose: sf project generate options, template files, or both?
5. Which read-only and sandbox operations may run directly from PR comments, and which require a separate protected dispatch?

Resolve these in implementation docs/tests before enabling privileged workflows.
