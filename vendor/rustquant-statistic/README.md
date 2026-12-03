# RustQuant statistic WASM subset

The statistic.rs file is copied unchanged from the crates.io RustQuant_math 0.4.0 package. The upstream Cargo package pulls in Polars and native compression libraries even when only statistics are needed. This target-only wrapper compiles the same upstream Statistic implementation without those unrelated dependencies. Native builds use the full RustQuant_math package. Both upstream licenses and the published source revision are included.
