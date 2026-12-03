# AGENTS.md

## Scope and project

These instructions apply throughout the OpenRisk for Wealthfolio repository unless a more specific AGENTS.md applies. Read README.md, CONTRIBUTING.md, PRIVACY.md and relevant OpenSpec files before changing behavior.

OpenRisk is an independent, local-first Wealthfolio add-on. Keep changes focused on portfolio market risk analytics, not brokerage execution or account management.

## Architecture

- `src/lib.rs`: Rust risk calculations and WASM ABI.
- `ui/portfolio.mjs`: validate holdings, align adjusted prices and derive weights.
- `ui/presentation.mjs`: formatting and chart helpers.
- `ui/addon.jsx`: Wealthfolio integration and theme-aware dashboard.
- `vendor/`: pinned upstream RustQuant and stochastic-rs WASM-compatible subsets; preserve provenance and licenses.
- `openspec/`: requirements, designs and change tasks.
- `examples/wealthfolio-test-accounts/`: synthetic integration fixtures.
- `scripts/` and `.github/workflows/ci.yml`: smoke tests, notices, packaging and release automation.

Use RustQuant for statistics and stochastic-rs for historical tail estimators. Prefer upstream functionality over duplicate implementations. Native and WASM results must agree within documented numerical tolerances. Do not introduce a backend or another calculation engine without an approved design.

## OpenSpec workflow

For new features or changes to observable behavior, inspect existing specifications and create or update a focused change under `openspec/changes/<change-id>/` with a proposal, design, tasks and applicable specification deltas. Include measurable acceptance criteria and error cases. Validate the change with OpenSpec when available. Implement and test before marking tasks complete. Documentation-only edits do not require a new proposal.

## Calculation and data contracts

- Use current portfolio weights and aligned adjusted-price daily returns. The existing model is long-only, single-account and single-currency; cash, FX, shorts and derivatives are outside the current scope.
- Preserve row-major return ordering, normalized weights, finite values and existing sample and confidence bounds unless explicitly changing the contract.
- Annualized sample volatility uses 252 trading days; VaR and Expected Shortfall are historical one-day loss estimates. Keep units, confidence levels and sign conventions explicit.
- Signed Euler volatility contribution shares should sum to one for nonzero portfolio volatility. Preserve negative contributions and represent undefined zero-volatility contributions honestly.
- Preserve the WASM export contract (`reset`, `push_weight`, `push_return`, `run`, `metric`), output ordering and failure handling unless migrating both Rust and UI together.
- Never silently fill missing prices, mix currencies, fabricate results or present estimates as guarantees. Historical calculations must remain deterministic; do not substitute fake randomness.

## Privacy and UI

Use only the existing read-only account, holdings and historical-quote APIs. Do not add telemetry, external data transfer, credential collection or broader permissions without explicit approval. Use synthetic fixtures, never real account records or secrets.

Use the Wealthfolio SDK and host theme; keep the dashboard accessible, responsive and consistent across light/dark modes. Show clear loading, empty and error states. Prevent stale results after input changes. Document limitations and avoid investment recommendations.

## Development and verification

Run commands from the add-on repository root. Use stable Rust with rustfmt and clippy, the wasm32-unknown-unknown target, Node.js 22 and pnpm 12.8.1 (CI baseline). Ubuntu native builds need pkg-config, libfontconfig1-dev and libfreetype6-dev.

```sh
pnpm install --frozen-lockfile
pnpm test
cargo fmt --check
cargo test --locked
cargo clippy --locked -- -D warnings
cargo build --locked --release --target wasm32-unknown-unknown
pnpm build
```

After the build, copy `target/wasm32-unknown-unknown/release/openrisk_wealthfolio_engine.wasm` to `dist/assets/openrisk.wasm`, then run:

```sh
node scripts/smoke-wasm.mjs
node scripts/license-notices.mjs
```

Use the CI workflow as the authoritative packaging recipe. Add deterministic Rust tests for numerical changes and JavaScript tests for validation and presentation changes. Verify native/WASM parity and invalid input cases when changing calculations. For visual changes, test the installed add-on with synthetic accounts in both themes. Report which checks actually ran and any blockers; never claim unrun checks passed.

## Git and releases

- Preserve unrelated edits. Keep commits and pull requests small, describe the rationale and tests, and link the relevant issue or OpenSpec change.
- Do not commit generated ZIPs, target/, node_modules/, dist/ or secrets. Keep lockfiles consistent with intentional dependency changes.
- Preserve Apache-2.0 licensing for original code and third-party notices for reused code.
- Do not change manifest versions, publish releases, create tags or submit to the Wealthfolio directory unless requested. Release tags must match the manifest version.
