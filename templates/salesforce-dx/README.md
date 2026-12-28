# Salesforce DX Project

This project was generated with Salesforce CLI and provisioned with Salesforce Workspace Kit utilities.

- Salesforce metadata: `force-app/main/default/`
- Project configuration: `sfdx-project.json`
- Metadata manifests: `manifest/`
- Scratch org definition: `config/project-scratch-def.json`
- Reusable generic Salesforce helpers: `.workspace-kit/sf-augment/`

## Common commands

- `sf org list --json`
- `sf org display --target-org <alias> --json`
- `sf project deploy preview --target-org <alias> --json`
- `sf project retrieve start --manifest manifest/package.xml --target-org <alias> --json`
- `sf project deploy validate --manifest manifest/package.xml --target-org <alias> --test-level RunLocalTests --json`
- `npm test`
- `npm run catalog:check`

Always select an explicit target org. Validate first and keep Production/destructive operations behind explicit approval.
