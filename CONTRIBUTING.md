# Contributing to OpenRisk for Wealthfolio

Thank you for helping improve independent, local-first portfolio risk analytics. Bug reports, documentation, tests, accessibility improvements, and new risk capabilities are welcome.

## Getting started

1. Fork [the repository](https://github.com/chenyuan99/openrisk-wealthfolio) and clone your fork.
2. Install stable Rust, Node.js 22, pnpm (the CI version is 12.8.1), and Wealthfolio 3.13.0 or newer for integration testing.
3. On Ubuntu, install `pkg-config`, `libfontconfig1-dev` and `libfreetype6-dev` for native RustQuant builds.
4. Set up the project:

```sh
rustup target add wasm32-unknown-unknown
rustup component add rustfmt clippy
pnpm install --frozen-lockfile
```

## Development workflow

- Create a focused branch from `main`, for example `feat/portfolio-correlation` or `fix/quote-alignment`.
- Describe significant behavior changes under `openspec/changes/<change-name>/`, with proposal, design, tasks and capability specifications. Validate with `openspec validate <change-name>` if OpenSpec is installed.
- Add tests alongside the affected implementation. Keep calculation changes independent of presentation changes where possible.
- Run the checks below, then open a pull request with the rationale, testing results, limitations, and optionally screenshots for UI changes.

## Project structure

| Path | Responsibility |
| --- | --- |
| `src/lib.rs` | Rust portfolio risk calculation and WASM interface |
| `ui/portfolio.mjs` | Holdings validation, price alignment and weights |
| `ui/presentation.mjs` | Formatting and contribution chart helpers |
| `ui/addon.jsx` | Wealthfolio route and dashboard |
| `vendor/` | Pinned upstream RustQuant and stochastic-rs source subsets and licenses |
| `examples/` | Synthetic test portfolios |
| `openspec/` | Behavior specifications and change records |
| `scripts/` | WASM smoke tests, notices and packaging utilities |

## Testing and packaging

```sh
pnpm test
cargo fmt --check
cargo test --locked
cargo clippy --locked -- -D warnings
cargo build --locked --release --target wasm32-unknown-unknown
pnpm build
```

Copy `target/wasm32-unknown-unknown/release/openrisk_wealthfolio_engine.wasm` to `dist/assets/openrisk.wasm`. Then run:

```sh
node scripts/smoke-wasm.mjs
node scripts/license-notices.mjs
```

Follow the packaging steps in [CI](.github/workflows/ci.yml), including the license notices, to create an installable ZIP containing `manifest.json`, `dist/` and `LICENSE`. Install it from Settings → Add-ons → Install from File in Wealthfolio. Use a synthetic account from `examples/wealthfolio-test-accounts/` and verify both calculation results and light/dark appearance.

## Design principles

- Preserve local computation and minimal, read-only permissions. Do not add telemetry, remote computation, or new permissions without a documented rationale and review.
- Reuse RustQuant and stochastic-rs rather than duplicating existing risk estimators. Preserve upstream source provenance and licenses when updating vendored modules.
- Document return conventions, confidence levels, annualization and sample requirements. Do not silently substitute missing prices or treat unsupported holdings as valid.
- Verify Euler volatility contributions reconcile to the portfolio total, including negative contributions where applicable.
- Keep the dashboard compact, accessible, and consistent with Wealthfolio's theme. Do not display stale or fabricated risk results.
- Treat historical estimates as analytical outputs, not investment recommendations or guaranteed loss limits.

## Reporting issues and submitting PRs

For ordinary bugs, open a [GitHub issue](https://github.com/chenyuan99/openrisk-wealthfolio/issues) with the add-on and Wealthfolio versions, operating system, steps to reproduce, expected versus actual behavior, and sanitized logs or screenshots. For security or privacy concerns, use private GitHub vulnerability reporting if available, or request a private contact channel without including sensitive details in a public issue.

Never include real brokerage credentials, account identifiers, portfolio exports, personal holdings, or API keys in issues, commits or screenshots. Use synthetic fixtures.

Keep pull requests focused and include tests. Do not commit generated ZIPs, `target/`, `node_modules/`, `dist/`, or secrets. Releases and version tags are maintained separately by the project maintainer.

Original contributions are licensed under the project's Apache-2.0 [license](LICENSE). Third-party code retains its original licenses. Only contribute material you are authorized to share.
