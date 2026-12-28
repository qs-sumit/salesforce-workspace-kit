# Salesforce Workspace Kit

An agent-operable Salesforce DX workspace foundation for creating, developing, validating and maintaining Salesforce projects (`force-app`) with minimal routine user intervention.

The kit composes Salesforce CLI, extracted generic Salesforce helpers and GitHub automation. It is not a replacement CLI or a parallel Salesforce platform.

## Quick start

Requirements: Node.js 20+, npm and Salesforce CLI (`sf`) available on PATH.

```bash
npm ci
npm test
npm run catalog:check
npm run project:validate
npm run project:create -- --name MySalesforceProject --output-dir ../
```

The bootstrap delegates project generation to `sf project generate`, then provisions:
- standard Salesforce DX `force-app/`, project config and manifest;
- an agent-facing `AGENTS.md` operating contract;
- the reusable `sf-augment` package under `.workspace-kit/`;
- npm scripts and a local file dependency;
- an npm lockfile and installed dependencies.

## Architecture and delivery

- [Architecture](docs/ARCHITECTURE.md)
- [Implementation plan and checklist](docs/IMPLEMENTATION_PLAN.md)
- [sf-augment extraction provenance](packages/sf-augment/UPSTREAM.md)

## GitHub command workflow

Comment on a pull request with `npm run <declared-script>` to run the exact PR head code. Only repository owners, members and collaborators are accepted by Creator Workspace's trusted resolver. The execution job is tokenless and receives no Salesforce credentials.

Use `workflow_dispatch` only on `main`; it executes the main revision, not a PR head. Both entry paths reuse `quriospace/creator-workspace/.github/workflows/run-npm-command.yml@main`. The caller's separate publisher job alone has `pull-requests: write`.

This workflow is for routine npm checks. It is not a Salesforce deployment authorization mechanism.

## Reuse policy

- Salesforce CLI owns project, org, metadata, Apex, test, package and deployment semantics.
- `sf-augment` contains application-independent wrappers and utilities extracted from its standalone upstream repository.
- JSforce is not included by default. Add it only for a benchmarked direct API fast path that shares the CLI org identity.
- Housie-specific code, configuration, metadata and business scenarios are excluded.
- Production and destructive operations require a separately protected workflow and explicit authorization.
