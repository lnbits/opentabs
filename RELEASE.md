# Open Tabs 0.1.2

This Rust WASM migration of [Tabs](https://github.com/lnbits/tabs) handles merchant ledgers, partial and full payments, manual settlements and public Lightning checkout.

Approve the new `ext.storage.transaction` permission. A change to a tab now commits only if the stored ledger still matches the one used for validation. Invoice reservations, reconciliation and manual settlement share this check. A payment hash can only be recorded once per ledger. The storage schema is unchanged.

Requires [LNbits dev 2b9cbbbd4a6a179c1669b3efc7d209251c32fa5d](https://github.com/lnbits/lnbits/commit/2b9cbbbd4a6a179c1669b3efc7d209251c32fa5d). Stable v1.7.1 lacks required host APIs. Install `opentabs-0.1.2.zip` after verification with `SHA256SUMS`. Python ledger data is separate. Integrations such as TPoS must select the new ID and API base `/api/v1/ext/opentabs`.
