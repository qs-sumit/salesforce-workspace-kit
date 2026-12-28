# Salesforce Workspace Kit — Architecture

**Status:** Implemented baseline; privileged Salesforce automation remains intentionally out of scope.

## Goal

Create standard Salesforce DX projects that a ChatGPT coding session can operate through GitHub: inspect source, edit metadata, run checks, retrieve or validate metadata against an explicitly selected org, and report exact results without asking the user to run routine terminal commands.

## Existing tools are the implementation

| Concern | Primary tool | Kit responsibility |
|---|---|---|
| Project creation | `sf project generate` | Invoke CLI, validate output and add agent/tooling defaults |
| Org lifecycle and auth | `sf org` | Existing CLI auth, explicit aliases, safe wrappers |
| Metadata retrieve/deploy/preview | `sf project` | Thin composition, manifest/path selection and job reporting |
| Apex execution/tests/logs | `sf apex` | Test selection and diagnostics helpers |
| Package lifecycle | `sf package` | Keep CLI as implementation |
| Direct REST/Tooling/Bulk | JSforce (optional) | Add only for measured, focused fast paths |
| Browser acceptance | Playwright (optional) | Reuse browser diagnostics only where needed |
| Source control and review | GitHub | Branches, PR comments, exact-revision command runs and reports |

The kit does not reimplement Metadata API, Tooling API, source conversion, org authentication or deployment orchestration. CLI calls use argument arrays and no shell.

## Layers and repository boundaries

- `templates/salesforce-dx/`: small files overlaid on a CLI-generated project.
- `packages/sf-augment/`: generic Salesforce/browser helpers, their unit tests, generated catalog and source contract.
- `scripts/`: project bootstrap and template validation.
- Consumer project `force-app/main/default/`: Salesforce metadata source of truth.
- Consumer project `.workspace-kit/sf-augment/`: self-contained copy of the generic helper package, imported as `sf-augment`.
- Consumer project `AGENTS.md`: agent discovery, command, org and approval contract.
- `.github/workflows/run-command.yml`: thin event entry point and PR report publisher; Creator Workspace owns reusable execution and composite actions.

The bootstrap uses `sf project generate` for the canonical project skeleton. It adds the kit's generic package as a local file dependency so a generated project is self-contained and does not depend on an unpublished npm package.

## Extracted capabilities

The reusable package was extracted from [qs-sumit/sf-augment](https://github.com/qs-sumit/sf-augment), the standalone generic source referenced by the HousieSalesforce repository instructions. The embedded Housie copy was treated as a subtree snapshot, not the canonical source.

Included modules cover:
- CLI process execution;
- JWT CLI login with a temporary private key file;
- metadata deploy/retrieve wrappers;
- safe manifest, metadata and retrieve selection;
- Apex test selection, execution, trace setup and log collection;
- tracked-file discovery;
- frontdoor URL extraction and Lightning navigation;
- Big Object Bulk API query;
- browser/Aura diagnostics and scenario runner;
- config resolution/validation and generated module catalog.

Housie-specific workflows, game/account business logic, org aliases, metadata manifests, command grammar and acceptance scenarios are excluded. The upstream package's browser helpers are optional; projects that use them must install/configure Playwright. The kit does not install a browser stack into every consumer.

The CLI runner was tightened during extraction to use argument arrays with `shell: false`, bounded timeout/output and injectable process execution. Generic helpers retain the `@sf-module` metadata contract and generated package exports/catalog.

## Project bootstrap

`npm run project:create -- --name <Name> --output-dir <parent>`:
1. validates the requested name and refuses to overwrite an existing directory;
2. invokes `sf project generate --template standard`;
3. verifies the generated `sfdx-project.json` and `force-app/`;
4. overlays missing kit project instructions, manifest, scratch-org definition and ignore files;
5. copies `sf-augment` into `.workspace-kit/sf-augment/`;
6. adds npm scripts and the local `sf-augment` file dependency;
7. runs `npm install --ignore-scripts` to create the lockfile and install dependencies without running package lifecycle scripts.

The generated project is separate from the kit repository. No credentials or org auth state are copied.

## GitHub PR-comment command workflow

The caller workflow delegates execution to Creator Workspace's reusable workflow and actions. It does not duplicate command parsing, checkout, workspace preparation, npm execution or report rendering.

**Source revision policy:**
- `workflow_dispatch` is accepted only when `github.ref == refs/heads/main`. Creator Workspace resolves `GITHUB_SHA`, so the manually dispatched command runs the repository's `main` revision.
- `issue_comment` is triggered on PR conversations. The workflow definition itself is loaded by GitHub from the default branch; the trusted Creator Workspace resolver fetches PR metadata and resolves the exact PR head SHA. That SHA is checked out as runtime source and the npm script runs against the PR code.
- The PR head is never used as workflow/action definitions. Reusable workflow and composite actions are pinned to trusted Creator Workspace `@main`.

**Job boundaries:**
1. Resolver job has read-only contents/PR permissions. It checks the commenter association, rejects fork-head PRs, resolves source SHA and transfers source without `.git` credentials.
2. Execution job has `permissions: {}`, no GitHub Environment and no Salesforce credentials. It prepares workspace dependencies and runs only a named root `package.json` script through the trusted npm runner.
3. Caller-owned publisher job has only `pull-requests: write`; it downloads the report and publishes it. It runs only for PR comments, never manual dispatch.

The command runner's name allowlist constrains the invocation interface, not the behavior of PR-controlled scripts. Therefore no credentials or write tokens are available to that code. This is not a sandbox for secret-bearing operations.

## Salesforce auth and mutation policy

- Local CLI auth is owned by Salesforce CLI.
- JWT helper accepts credentials at invocation time, writes the key to a mode-0600 temporary file and removes it after the command.
- Never commit auth state, key files, access/refresh tokens, cookies or frontdoor URLs.
- Every remote operation must specify an explicit target org alias; never rely on CLI default org.
- Routine PR-comment npm jobs cannot access Salesforce orgs because they have no credentials.
- Production deployment, destructive changes and security/access mutations are not enabled by this kit. If needed, add a separate protected workflow with environment approvals and a narrowly scoped auth provider after review.

## JSforce decision

JSforce is intentionally not a dependency in the baseline. Native CLI already covers project-aware source conversion, metadata, org authentication, package lifecycle and tests. Add JSforce only after benchmarking a specific direct API operation, and reuse the same org identity/auth context. Do not create a second auth store or source-tracking model.

## Observability

The reusable npm workflow records the command, exact source SHA, workflow URL, result and report artifact. Salesforce-specific reports must additionally include explicit org alias, deploy job ID, Apex test summary, exit status and redacted diagnostics. Never report a deployment complete until the CLI/API confirms final status.
