# Salesforce Workspace Kit

An agent-operable Salesforce DX workspace foundation for creating, developing, validating and maintaining Salesforce projects (including force-app) with minimal routine user intervention.

This repository is the toolkit and project bootstrap, not a replacement for Salesforce CLI. It composes proven tools and reusable automation so a ChatGPT session can inspect a project, make changes, run checks, retrieve/deploy metadata when authorized, and report exact outcomes through GitHub.

## Design

- [Architecture](docs/ARCHITECTURE.md) — boundaries, tool reuse, security and workflow model.
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md) — phased delivery, extraction inventory and acceptance checklist.

## Core principles

1. Salesforce CLI is authoritative for project, org, metadata, Apex, test, package and deployment operations.
2. Reuse before writing. Extract and adapt application-independent mechanisms from sf-augment, developed alongside HousieSalesforce.
3. JSforce is an optimization adapter for direct Salesforce API operations where it materially improves speed or ergonomics.
4. Keep generated Salesforce projects clean. Product metadata belongs in force-app; reusable agent tooling and workflow integration belong outside it.
5. Make routine inspect/test/retrieve/validate operations non-interactive. Gate destructive or Production-impacting actions through explicit policy and protected environments.
6. GitHub is the source of truth. Work on branches and PRs, execute commands against an exact revision, and report evidence.

## Status

This PR records the design and implementation plan. It does not yet migrate source modules, add dependencies, or add executable workflows. See docs/IMPLEMENTATION_PLAN.md and the PR description for delivery status.
