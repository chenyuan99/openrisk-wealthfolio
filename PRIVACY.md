# Privacy

OpenRisk requests read-only access to account names, current holdings and historical prices through the Wealthfolio SDK. It processes these values on the user's device in WebAssembly and displays the result in the add-on. OpenRisk does not store portfolio data, request external network access, transmit telemetry, or use remote computation. Wealthfolio itself may communicate with its configured market data providers independently of this add-on.

The add-on does not require a brokerage connection, external account, subscription or API key. Imported sample accounts are synthetic and are not real transactions.

Report issues using the public GitHub issue tracker, but do not attach personal holdings, financial account identifiers or private data.
