# Changelog

## 0.1.2

- Compact, theme-aware market risk dashboard that follows the Wealthfolio appearance.
- Portfolio value, annualized volatility, historical one-day VaR and expected shortfall at 95% or 99% confidence.
- Signed volatility risk contribution with a weight comparison and reconciliation check.
- Read-only portfolio and historical quote integration, local WebAssembly computation.
- Tested in Wealthfolio 3.13.1 on a synthetic three-asset account with 760 aligned daily observations.
- Current limitations: one account, long-only base-currency securities, adjusted historical prices required; no FX, cash or derivatives risk.
