# Salesforce Workspace Kit — Agent Instructions

## Operating rules
- Read README.md, docs/ARCHITECTURE.md and docs/IMPLEMENTATION_PLAN.md before changing kit architecture.
- Keep the kit application-independent. Never add org aliases, credentials, customer metadata or business policy.
- Use GitHub branches and PRs. Never commit to main or merge without explicit approval.
- Keep each assigned task in one consolidated commit unless the task explicitly requires a separate prerequisite.
- Preserve provenance for extracted sf-augment modules and regenerate its catalog/exports through the package script.
- Prefer Salesforce CLI for project, org, metadata, Apex, test and package operations. Do not recreate CLI functionality.
- Use JSforce only for a measured API fast path; do not add it speculatively.
- Every remote Salesforce operation must name an explicit target org. Never rely on the default org.
- Do not expose credentials to PR-comment npm execution. Production/destructive operations need separate protected authorization.
- Do not claim tests passed unless the exact checks ran successfully.

## Repository map
- packages/sf-augment/: application-independent actions extracted from qs-sumit/sf-augment.
- templates/salesforce-dx/: files overlaid on Salesforce CLI-generated consumer projects.
- scripts/create-project.mjs: invokes sf project generate and provisions the reusable package.
- .github/workflows/run-command.yml: PR-comment and manual npm command entry point.
- docs/: architecture, implementation progress and operating contract.

## Validation
- npm test
- npm run catalog:check
- npm run project:validate
- GitHub Actions workflow runs on the PR head.
