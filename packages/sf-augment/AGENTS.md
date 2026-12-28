# sf-augment contribution rules

- This repository is the canonical source for generic Salesforce/browser automation.
- Keep this package application-independent. Never add application-specific org aliases, credentials, project paths, URLs, business rules or imports from a consumer.
- Keep source modules flat and single-responsibility under `src/`.
- Every source module must declare the `@sf-module` metadata contract.
- Generate `src/index.js` and `module-catalog.json` with the package-local generator; do not hand-edit generated files.
- Add or update focused unit tests for behavior changes.
- Consumers must integrate changes through an approved subtree sync PR. Do not edit a consumer's embedded copy.
