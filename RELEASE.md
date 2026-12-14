# Open Tabs 0.1.1

This Rust WASM migration of [Tabs](https://github.com/lnbits/tabs) handles merchant ledgers, partial and full payments, manual settlements and public Lightning checkout.

Version 0.1.1 restores creation and update time filters on paginated ledgers. Merchant entries and settlements now accept up to 128 KiB of private metadata, enough for the tested 200-item TPoS cart. The dashboard omits this field when loading history. API clients can request `include_metadata=false` or reduce their page size if the response would exceed 1 MiB. No new permissions or schema changes are required.

Requires [LNbits dev d6c8ec177a5409874459ceaccc9b675a5bf65cfd](https://github.com/lnbits/lnbits/commit/d6c8ec177a5409874459ceaccc9b675a5bf65cfd). Stable v1.7.1 lacks required host APIs. Install `opentabs-0.1.1.zip` after verification with `SHA256SUMS`. Python ledger data is separate. Integrations such as TPoS must select the new ID and API base `/api/v1/ext/opentabs`.
