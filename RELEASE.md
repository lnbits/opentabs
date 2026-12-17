# Open Tabs 0.1.3

This Rust WASM migration of [Tabs](https://github.com/lnbits/tabs) handles merchant ledgers, partial and full payments, manual settlements and public Lightning checkout.

Approve the `ext.storage.transaction` permission. A change to a tab commits only if the stored ledger still matches the one used for validation. Invoice reservations, reconciliation and manual settlement share this check. A payment hash can only be recorded once per ledger. The storage schema is unchanged.

This patch raises the minimum LNbits version to **1.8.0-rc1** for atomic ledger updates and invoice status checks. Tested against core [b8e160f74](https://github.com/lnbits/lnbits/commit/b8e160f74de0118bc2e0e25f7b905000c059d0a8). Install `opentabs-0.1.3.zip` after verification with `SHA256SUMS`. Python ledger data is separate. Integrations such as TPoS must select the new ID and API base `/api/v1/ext/opentabs`.
