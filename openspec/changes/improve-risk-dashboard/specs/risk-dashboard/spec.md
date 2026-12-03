## ADDED Requirements
### Requirement: Risk dashboard presentation
The add-on SHALL display clearly labeled metrics and compare asset allocation with signed volatility contributions without changing the calculation engine.
#### Scenario: Analysis succeeds
- **WHEN** the report is available
- **THEN** the dashboard displays currency, sample count, volatility, VaR, ES, asset weights and signed risk shares.
#### Scenario: Analysis is unavailable
- **WHEN** loading fails or no account is chosen
- **THEN** the dashboard presents a meaningful status without stale risk numbers.
