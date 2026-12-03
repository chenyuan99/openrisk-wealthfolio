## Design
Use native React elements with scoped inline styles so the Wealthfolio sandbox needs no extra CSS or dependencies. Present per-period and annualized metrics separately, display signed risk contributions on a common scale (including negatives), and preserve loading/error/empty states. Auto-load eligible accounts and retain selection on refresh. Existing data and WASM ABI remain unchanged.

Refinement (v0.1.2): use restrained neutral colors, compact header, integrated summary strip and an allocation-style risk table. The shared risk-bar scale spans at least 0-100%, extending for signed negative or greater-than-100% contributions.

Host theme tokens are used for background, cards, text, borders, primary action and chart colors. Verified v0.1.2 in Wealthfolio's dark appearance on the 760-observation test account; risk contribution reconciles to 100%.
