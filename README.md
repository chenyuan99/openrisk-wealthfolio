# OpenRisk for Wealthfolio

Independent, free, local-first market-risk analytics add-on for Wealthfolio 3.13.0 or newer. It is not affiliated with or endorsed by Wealthfolio.

## Install

1. Download the ZIP from [GitHub Releases](https://github.com/chenyuan99/openrisk-wealthfolio/releases).
2. Open Wealthfolio → Settings → Add-ons → Install from File (+).
3. Select the ZIP, review the requested read-only permissions, and enable OpenRisk.
4. Open Market Risk, select an investment account and confidence level, then Analyze.

## Features

- Annualized sample volatility using RustQuant 0.4.0.
- Historical one-day VaR and expected shortfall using stochastic-rs 2.6.2.
- Signed Euler volatility risk contribution, portfolio weights and reconciliation.
- Native theme-aware light/dark dashboard.
- All computation inside a local WASM module; no backend, API keys, telemetry or network permission.

Current-weight scenarios apply today's asset weights to aligned adjusted-price daily returns. Results are historical estimates, not investment advice or maximum loss limits. The first version supports one long-only, base-currency securities account with sufficient price history (at least 21 common dates). Cash, FX, shorts, derivatives, and Monte Carlo are not supported. Small samples provide unreliable tail estimates, especially at 99%.

## Build and test

Requirements: Rust (stable), wasm32-unknown-unknown, Node.js 22 and pnpm. 

```sh
rustup target add wasm32-unknown-unknown
pnpm install --frozen-lockfile
pnpm test
cargo test --locked
cargo fmt --check
cargo build --locked --release --target wasm32-unknown-unknown
pnpm build
```

Use the CI workflow's packaging steps to copy the WASM and notices to dist/assets, run the WASM smoke test, and archive manifest.json, dist/, and LICENSE. Build and test with a synthetic account before using personal data.

Native Rust builds use the full RustQuant_math and stochastic-rs-quant packages. WASM builds reuse their unchanged Statistic and VaR/Expected Shortfall modules, with pinned upstream revision and license notices in vendor/. This avoids unrelated Polars compression and desktop Plotly dependencies. Deterministic browser calculations refuse entropy requests; future Monte Carlo requires a dedicated RNG integration.

See [Wealthfolio add-on documentation](https://wealthfolio.app/docs/addons/), [Privacy](PRIVACY.md), and [Changelog](CHANGELOG.md).

## License

Apache-2.0 for original OpenRisk add-on code. Third-party components retain their original licenses; see vendor/ and packaged notices. 
