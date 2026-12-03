# OpenRisk for Wealthfolio — Roadmap

## Vision

Make institutional-style portfolio risk analytics accessible to individual investors, directly inside Wealthfolio. Help users understand how much risk they hold, which assets drive it, and how their portfolios might respond to adverse market scenarios.

OpenRisk remains free, independent, read-only and local-first. RustQuant and stochastic-rs are the primary calculation libraries; WebAssembly keeps analytics on the user's device.

## Current release: v0.1.2

- [x] Account selection and aligned historical adjusted-price returns.
- [x] Annualized sample volatility, one-day historical VaR and Expected Shortfall (95% and 99%).
- [x] Signed Euler volatility risk contributions and portfolio weight comparison.
- [x] Theme-aware Wealthfolio dashboard and local WASM execution.
- [x] Automated Rust, JavaScript and WASM checks, release packaging and synthetic account fixtures.
- [x] Community add-on directory submission ([PR #40](https://github.com/wealthfolio/wealthfolio-addons/pull/40)); acceptance is tracked separately.

Current scope: one long-only account of base-currency securities, excluding cash, FX and derivatives. Historical estimates are not predictions or maximum loss limits.

## Next — v0.2: Risk diagnostics

Priority: high. Improve interpretability and reliability before adding complex models.

- [ ] Configurable historical lookback and data coverage diagnostics, including missing observations and tail sample counts.
- [ ] Asset correlation matrix and concentration diagnostics (largest weights, effective number of holdings).
- [ ] Rolling portfolio volatility and maximum drawdown on a clearly labeled current-weight historical simulation.
- [ ] Explain diversification and negative risk contributions with concise metric definitions.
- [ ] Expand deterministic edge-case tests and native/WASM numerical parity checks.

Exit criteria: reproducible values against independent reference fixtures, clear unsupported-data states, and successful light/dark integration testing.

## Later — v0.3: Stress testing and scenarios

Priority: high. Help investors explore adverse outcomes without making trades.

- [ ] User-defined asset price shocks with portfolio and per-asset P&L attribution.
- [ ] Historical stress replay for selected, available market windows, explicitly reporting gaps and proxy assumptions.
- [ ] Scenario comparison and contribution breakdown with transparent assumptions.
- [ ] Evaluate stochastic-rs simulation models for correlated Monte Carlo scenarios, including covariance validation, reproducible seeds and a supported WASM RNG.
- [ ] If simulation validation succeeds, introduce simulated loss distributions as an optional, clearly labeled alternative to historical estimates.

Exit criteria: scenario P&L reconciles to asset contributions; zero and known shocks have predictable results. Simulation, if included, has documented model assumptions, repeatability and convergence tests. No invented market history.

## Later — v0.4: Portfolio-level insights

Priority: medium; depends on available Wealthfolio SDK data and appropriate data contracts.

- [ ] Consolidated analysis across selected accounts, avoiding double counting.
- [ ] Benchmark-relative risk (beta, tracking error) with aligned benchmark data.
- [ ] Cash-aware and multi-currency valuation with explicit FX sources, date alignment and missing-rate handling.
- [ ] Hypothetical weight changes and before/after risk comparison, without transactions or investment recommendations.
- [ ] Local export of risk summaries, assumptions and diagnostics, initiated by the user.

Exit criteria: totals reconcile across accounts; FX and cash policies are documented and tested; unavailable data produces explicit errors rather than misleading risk figures.

## Future research

- Factor exposures and factor-based stress scenarios.
- VaR backtesting where actual historical holdings or suitable P&L series are available; avoid treating current-weight replay as realized P&L.
- Risk budgeting and optimization as exploratory analysis.
- Support for shorts and derivatives only once instrument valuation, leverage and exposure conventions are defined.

These are research candidates, not committed release features.

## Engineering principles

- Reuse and contribute improvements upstream to RustQuant and stochastic-rs rather than maintaining competing risk engines.
- Prefer deterministic, independently verified calculations, explicit assumptions and tests for invalid or insufficient inputs.
- Keep the UI consistent with Wealthfolio's existing theme and accessible to non-quants.
- No telemetry, brokerage execution, mandatory backend, or external transmission of holdings.
- Keep upstream licenses and provenance intact; review WASM compatibility and dependency impact.

## How we deliver

This roadmap is directional; version labels are proposed milestones, not deadlines or promises. Priorities may change based on community feedback, SDK capabilities and numerical validation.

Each behavior change should have a GitHub issue or a focused [OpenSpec](openspec/) proposal, design, requirements, acceptance tests and tasks before implementation. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md) for development conventions. Track actual releases in [CHANGELOG.md](CHANGELOG.md).

Suggestions and contributions are welcome in [GitHub Issues](https://github.com/chenyuan99/openrisk-wealthfolio/issues).
