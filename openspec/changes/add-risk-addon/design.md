## Decisions
RustQuant sample volatility/covariance and Euler contribution; stochastic-rs-quant historical VaR/ES. Align adjusted prices, current fixed weights, 252 annualization. Restrict to positive base-currency securities, no network. Separate public plugin from private engine. WASM build and host testing are release gates.

WASM uses the pinned, unmodified RustQuant Statistic module rather than the full native Polars dependency graph. Deterministic estimators refuse randomness.


The WASM stochastic-rs wrapper uses the unchanged risk modules from 2.6.2 and the original distributions crate; desktop Plotly is excluded. Node smoke test confirms zero imports and Euler reconciliation.

