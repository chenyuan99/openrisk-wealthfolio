## ADDED Requirements
### Requirement: Local portfolio risk
The addon SHALL compute current-weight historical risk from aligned adjusted prices, without network access.
#### Scenario: Valid portfolio
- **WHEN** the user selects supported holdings with sufficient aligned quotes
- **THEN** the addon displays volatility, VaR, expected shortfall and signed Euler volatility contributions.
#### Scenario: Invalid data
- **WHEN** prices are missing, weights invalid or holdings unsupported
- **THEN** the addon displays an error rather than a partial risk estimate.
