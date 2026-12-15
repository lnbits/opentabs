# Open Tabs

> This extension is a Rust WASM migration of [Tabs](https://github.com/lnbits/tabs/tree/9ca262c6b47d66ddca69055001dd10e600615937) by talvasconcelos and the LNbits community.

Track running balances for customers, teams and tables. Record charges, credits, signed adjustments and notes. Accept full or partial Lightning payments, record manual settlements or write off balances. Each ledger retains its own history.

![Merchant desktop](docs/desktop.png)
![Public settlement](docs/public-desktop.png)
<img src="docs/mobile.png" alt="Merchant on mobile" width="300">
<img src="docs/public-mobile.png" alt="Customer on mobile" width="300">

## Compatibility and installation

The minimum verified core is [LNbits dev 2b9cbbbd4a6a179c1669b3efc7d209251c32fa5d](https://github.com/lnbits/lnbits/commit/2b9cbbbd4a6a179c1669b3efc7d209251c32fa5d). The manifest carries its project version 1.7.1. **The released v1.7.1 tag lacks storage transactions, synchronized exports, source-bound invoice status, HTTP response handling and the CSV and theme bridge.** Use the exact development build until those APIs ship.

Download `opentabs-0.1.2.zip` and `SHA256SUMS` from [Releases](https://github.com/lnbits/opentabs/releases). Use `shasum -a 256 -c SHA256SUMS` to verify the ZIP. On that development build, add a WASM manifest referencing the verified release URL and checksum in extension sources. Select Open Tabs in Extensions, review permissions, install, activate and enable for your account. The public development registry entry awaits a compatible core release. This is a fresh installation. Existing Python data remains separate.

| Permission | Purpose |
| --- | --- |
| `ext.storage.read` and `ext.storage.write` | Read and update owner-scoped ledgers |
| `ext.storage.transaction` | Verify each ledger and save or delete it atomically under its owner’s lock |
| `wallet.list` | Select an owned Lightning wallet |
| `wallet.create_invoice_public` | Issue receivable invoices using the chosen tab wallet |
| `wallet.invoice_status` | Verify invoice ownership, binding, amount and settlement |
| `utils.basic` | List supported fiat currencies |

## Merchant workflow

1. Choose **New Tab**, select your wallet, a name and a currency. Optional customer, reference and hard limit fields help identify and restrict orders.
2. Use **Add charge** for entries. Expand a row to inspect activity. Keep a unique idempotency key for each new action and reuse it only to retry the same request.
3. **Settle tab** records cash, card, bank transfer, other payments and write-offs or creates a Lightning invoice. Paid balances close automatically. Suspended tabs reject new charges. Only empty tabs can be deleted. Archive settled tabs to retain history.
4. Share the public link from the launch button. Anyone with this capability can inspect the customer name, amounts, quantities and descriptions and request a Lightning invoice. Keep private details out of those fields. Internal references, order metadata and wallet IDs stay private.
5. The public page shows a QR code and updates after the server verifies settlement. A pending invoice reserves its balance. Opening the public payment page again and entering the same amount retrieves that invoice.

## API and compatibility

Authenticated API requests use an account bearer token and the base path `/api/v1/ext/opentabs`. Public checkout uses `/ext/opentabs/{tab_id}`. The following operations also support integrations.

- `GET /tabs` lists tabs. Use `POST /tabs` to create one and `GET /tabs/{id}` for the balance.
- `POST /tabs/{id}/entries` supports a summarized point-of-sale charge including source, source ID, action, idempotency key and JSON-encoded metadata for items, tax and staff notes.
- `POST /tabs/{id}/settlements` accepts a method, amount and idempotency key.
- `POST /tabs/{id}/status`, `POST /tabs/{id}/archive` and `DELETE /tabs/{id}` manage lifecycle.

Date filters apply before pagination. Use `created_at` on `/tabs/paginated`, `/tabs/{id}/entries/paginated` and `/tabs/{id}/settlements/paginated`. Tabs and settlements also accept `updated_at`. An unqualified field matches exactly. For example, `?created_at[ge]=2026-01-01&created_at[lt]=2026-02-01` selects January in UTC. Numeric timestamps may use Unix seconds or milliseconds. ISO dates and timestamps support UTC and explicit offsets. Encode `+` as `%2B` in positive offsets. For multiple values use a comma-separated `[in]` or `[ex]` filter. Malformed timestamps return HTTP 400.

Order and settlement metadata is private and can contain up to 128 KiB of UTF-8 text, with a 256 KiB maximum after JSON string encoding. To keep list responses small, the merchant UI requests `include_metadata=false` for entries and settlements. Authenticated API clients receive metadata by default. If a result exceeds the default 1 MiB host response limit, retry with a smaller page or omit metadata. Public pages never include it.

The original TPoS caller [checks the old ID and route](https://github.com/lnbits/tpos/blob/main/services_tabs.py). It must select `opentabs` and call the new API base before it can book charges here. The integration tests exercise this API over HTTP with a 200-item cart. The unchanged TPoS UI still uses Python Tabs. The existing Python TPoS repository is unchanged. Current WASM callers cannot use the host’s Python-only extension API dispatcher for this route.

## Safety and operating limits

Keep one LNbits server process per database. Synchronized exports serialize actions per owner. Wallet calls run outside storage transactions. Each update checks the saved ledger inside a transaction before committing its balance, entries, settlement reservations and invoice bindings together. If another action changed the ledger, reload it before retrying with the same idempotency key. Unconfirmed payments stay reserved. Reads reconcile against core even after a missed event. Event replay cannot create a second settlement. An interruption before storing an invoice may leave an unreturned invoice in the receiving wallet. Do not distribute those invoices manually. No spending permission is requested.

At most eight invoices may be pending per tab. Ledger history and tab scans must fit the server's WASM memory, call and response budgets. Use whole sats or fiat rounded to two decimal places. Timestamps are Unix seconds. The iframe follows parent theme colors and dark mode and uses the default LNbits card styling.

## Development and verification

Use Rust 1.96.1, Node 24, Python 3.12 and uv. Set absolute paths to clean checkouts of the pinned core above and the [registry validator](https://github.com/lnbits/lnbits-extensions-wasm/tree/f8fc89e69dd1ee6c6a90f42f33405ddf7cf25687).

```sh
export LNBITS_CORE_PATH=/path/to/lnbits
export LNBITS_REGISTRY_PATH=/path/to/lnbits-extensions-wasm
export PYTHON="$LNBITS_CORE_PATH/.venv/bin/python"
(cd "$LNBITS_CORE_PATH" && uv sync --locked && npm ci && npx playwright install chromium)
rustup target add wasm32-wasip2
rustup component add clippy rustfmt
npm ci --ignore-scripts
make check
make build
make package
make test-integration
```

`make check` checks formatting, runs Clippy on native and WASM targets and runs the ledger, idempotency and recovery tests. The build compiles the Vue template at build time to comply with CSP. Edit the JS and Vue files under `dev/`, then rebuild `static/app.js`. The bridge derives from [Nostr Tipbot](https://github.com/lnbits/nostr-tipbot) under [MIT](LICENSE.bridge). Tabs’ original license and copyright are in [LICENSE](LICENSE).

The integration target installs the ZIP through a temporary FakeWallet server and tests approval, reactivation, account isolation, concurrent duplicate requests, ledger transitions and FakeWallet settlement. Chromium expands ledger entries, opens public checkout and pays a test invoice in light desktop and dark mobile layouts and checks console and CSP errors. Set `CAPTURE` to an absolute directory to save screenshots. Use `TEST_PUBLISHED=1` after registry publication to test the hosted release.

## Release

Check versions in Cargo, npm and the manifest. Run the checks and review the resulting ZIP and screenshots. After main CI passes, create and push a new matching version tag such as `v0.1.2`. The release job uses the verified workflow artifact and publishes the ZIP, checksum and [release notes](RELEASE.md). Verify the downloaded ZIP with `shasum -a 256 -c SHA256SUMS`. Never replace an existing release or tag.
