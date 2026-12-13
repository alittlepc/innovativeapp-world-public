# Demo creator profiles

This directory contains public, non-PII example profiles for the simulation. Profiles describe a display name, public payout address, preferred ledger, and default creator usage fee. They are illustrative only and are not identity, compliance, or payout verification.

## Add or update a profile

1. In the static app, enter a lowercase kebab-case slug, a synthetic display/entity name, a public XRPL/Xahau payout address, a preferred ledger, and a fee from 0% to 5%.
2. Do not include names tied to a private person, email addresses, phone numbers, wallet seeds, private keys, passwords, API keys, access tokens, or other secrets. The browser check catches common patterns but cannot guarantee PII detection.
3. Use **Validate & Download JSON**. The browser downloads `<slug>.json`; put the file in this directory as `profiles/<slug>.json`.
4. Review the JSON, then use GitHub's web interface to create a branch and pull request. Describe the change and have it reviewed before merging.
5. To request a change without submitting the file, open a GitHub issue with a synthetic slug and a description that contains no personal data or credentials.

The static website does not write to GitHub. Do not add a repository write token to public client-side JavaScript, profile JSON, an issue, or a pull request. Profile import/export runs locally; it does not persist data in browser storage or upload it.

`demo-creator.json` is a synthetic example. Its public-looking payout address is used as a simulation destination only.
