# stochastic-rs historical risk WASM subset

The VaR and Expected Shortfall modules are unmodified source files from stochastic-rs-quant 2.6.2. The wrapper re-exports the original FloatExt trait from stochastic-rs-distributions 2.6.2. The full quant crate includes desktop Plotly calls which do not compile for wasm32-unknown-unknown. Native builds continue using the full quant crate. Upstream license and commit provenance are included.
