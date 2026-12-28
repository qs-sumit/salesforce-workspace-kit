# Upstream provenance

This package is extracted from the standalone generic Salesforce automation package:

- Repository: https://github.com/qs-sumit/sf-augment
- Source branch at extraction: main
- Source tree: a15bcd5db79d3c647e246279805b5e5074a59642

The HousieSalesforce embedded package was treated as a subtree snapshot, not as the source of truth. Generic modules and their existing unit tests are retained here with their module contracts and generated catalog. The Salesforce CLI runner has been hardened in this kit with explicit no-shell execution, bounded timeout/output and injectable process execution for contract tests.

Keep future generic improvements in this kit's package and synchronize upstream deliberately, or move the canonical ownership decision to a versioned package release. Do not make application-specific changes here.
