# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **Skill users:** When you see skill updates in a release, re-sync your local copies:
> ```bash
> cp -r /path/to/procurementexpress-cli/.claude/skills/pex-* /path/to/your-project/.claude/skills/
> ```

## [Unreleased]

### Added

- `pex po pending-requests` (alias: `pex po pending`) — list POs awaiting your approval
- `pex po mark-as-paid` — mark a purchase order as paid
- `pex compliance check|justify|memo|audit-trail` — compliance checks, violation justification, memo generation, and audit trail
- `pex upload po|comment|status` — file uploads to POs and comments with multipart support
- `pex supplier check-sam|sam-status` — SAM.gov supplier audit checks
- `pex template forward` — forward send-to-supplier templates via email
- `pex auth update-profile` — update current user profile (name, phone, approver name)
- Multipart file upload support in API client (`upload()` method)

### Fixed

- Auth login option merging now falls back to parent opts when subcommand opts are empty

### Changed (Skills)

- **pex-purchase-orders** — Added "Requests vs Purchase Orders" terminology guide, pending requests workflow, compliance section, file uploads section, mark-as-paid
- **pex-suppliers** — Added SAM.gov supplier audit commands
- **pex-settings** — Added template forward command
- **pex-setup** — Added `auth update-profile` command
- **pex-invoices** — Clarified that `--line-items` is required for both standalone and PO-linked invoices; added separate examples for each; documented all create/update options and line item fields including `tax_exception` and `custom_field_values_attributes`

## [0.1.0] - 2026-03-09

### Added

- Initial CLI implementation with all ProcurementExpress API commands
- V1 token and V3 OAuth2 authentication with persistent config profiles
- 19 top-level commands: auth, config, company, purchase-order (po), invoice, budget, department, supplier, product, payment, approval-flow, tax-rate, webhook, comment, chart-of-account, qbo-customer, qbo-class, currency, template
- JSON, table, and CSV output formatters
- Profile-based config supporting staging/production environments
- 9 Claude Code skills (pex: namespaced) for AI agent integration
- Global options for format, profile, base-url, token, company-id, api-version
