# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-03-09

### Added

- Initial CLI implementation with all ProcurementExpress API commands
- V1 token and V3 OAuth2 authentication with persistent config profiles
- 19 top-level commands: auth, config, company, purchase-order (po), invoice, budget, department, supplier, product, payment, approval-flow, tax-rate, webhook, comment, chart-of-account, qbo-customer, qbo-class, currency, template
- JSON, table, and CSV output formatters
- Profile-based config supporting staging/production environments
- 9 Claude Code skills (pex: namespaced) for AI agent integration
- Global options for format, profile, base-url, token, company-id, api-version
