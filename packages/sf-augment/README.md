# sf-augment

Reusable, application-independent Salesforce and browser automation actions.

## Package structure

- `src/`: flat, single-responsibility Salesforce CLI, metadata, Apex, browser and GitHub action modules.
- `config/`: generic defaults and configuration resolution/validation.
- `tests/unit/`: package unit tests.
- `scripts/`: package-local generation and validation utilities.
- `module-catalog.json`: generated action inventory.

Each source module declares its public API and metadata using the `@sf-module` contract. The package entry point and module catalog are generated from those declarations.

## Usage

```js
import { deployMetadata, loginWithJwt, captureBrowserDiagnostics } from "sf-augment";
```

Consumers provide org aliases, project paths, URLs, credentials and application policy through function arguments or configuration. This package must never import or hard-code a consuming application.

## Development

- Node.js 20+
- Run tests: `npm test`
- Verify generated files: `npm run catalog:check`
- Regenerate exports and catalog: `npm run catalog:generate`

Do not edit `src/index.js` or `module-catalog.json` by hand.
