# Open Tabs 0.1.0

This Rust WASM migration of [Tabs](https://github.com/lnbits/tabs) handles merchant ledgers, partial and full payments, manual settlements and public Lightning checkout.

Requires [LNbits dev d6c8ec177a5409874459ceaccc9b675a5bf65cfd](https://github.com/lnbits/lnbits/commit/d6c8ec177a5409874459ceaccc9b675a5bf65cfd). Stable v1.7.1 lacks required host APIs. Install the fresh `opentabs-0.1.0.zip` after verification with `SHA256SUMS`. Python ledger data is separate. Integrations such as TPoS must select the new ID and API base `/api/v1/ext/opentabs`.
