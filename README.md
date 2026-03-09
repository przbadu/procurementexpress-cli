# ProcurementExpress CLI (`pex`)

A lightweight CLI for the [ProcurementExpress](https://procurementexpress.com) API. Designed for AI coding tools (Claude Code, opencode) to use via skills instead of MCP — getting precise API responses with minimal context overhead.

## Requirements

- Node.js >= 20

## Installation

### CLI

```bash
# Install globally (when published to npm)
npm install -g @procurementexpress/cli

# Or from source
git clone https://github.com/przbadu/procurementexpress-cli.git
cd procurementexpress-cli
npm install
npm run build
npm link
```

### Claude Code Skills

The CLI ships with 9 skills that teach AI agents how to use `pex` commands. Copy them into any project:

```bash
# Copy all pex skills into your project
cp -r /path/to/procurementexpress-cli/.claude/skills/pex-* /path/to/your-project/.claude/skills/

# Or if installed globally, from the npm package location
cp -r $(npm root -g)/@procurementexpress/cli/.claude/skills/pex-* .claude/skills/
```

**Skills included:**
- `pex:setup` — authentication, company selection, config profiles
- `pex:purchase-orders` — full PO lifecycle (create, approve, reject, deliver, PDF, forward)
- `pex:invoices` — invoice lifecycle (create, accept, approve, archive)
- `pex:budgets` — budget/cost center management
- `pex:departments` — department management
- `pex:suppliers` — supplier and product catalog management
- `pex:payments` — payments for invoices and POs
- `pex:approval-flows` — approval flow configuration and runs
- `pex:settings` — tax rates, webhooks, currencies, GL codes, QuickBooks integration

> Once published to npm, skills installation will be automated via `npx @procurementexpress/cli install-skills`.

## Quick Start

```bash
# Authenticate with V1 token
pex auth login --token=YOUR_TOKEN --company-id=YOUR_COMPANY_ID

# Verify authentication
pex auth status
pex auth whoami

# List purchase orders
pex purchase-order list --status=pending

# Show a specific PO
pex purchase-order show 12345

# Create a purchase order
pex purchase-order create \
  --commit=Send \
  --creator-id=1 \
  --supplier-id=10 \
  --line-items='[{"description":"Laptops","quantity":5,"unit_price":1200}]'
```

## Authentication

### V1 Token Auth (simple)

```bash
pex auth login --token=<TOKEN> --company-id=<ID>
```

### V3 OAuth2 Auth (email/password)

```bash
pex auth login \
  --email=user@company.com \
  --password=secret \
  --client-id=<CLIENT_ID> \
  --client-secret=<CLIENT_SECRET> \
  --api-version=v3
```

### Priority Order (highest wins)

1. CLI flags (`--token`, `--base-url`, `--company-id`)
2. Environment variables (`PROCUREMENTEXPRESS_AUTH_TOKEN`, `PROCUREMENTEXPRESS_API_BASE_URL`, `PROCUREMENTEXPRESS_COMPANY_ID`)
3. Active profile in config file

## Configuration Profiles

Manage multiple environments (production, staging) with profiles:

```bash
# Add a staging profile
pex config add-profile staging --base-url=https://staging.procurementexpress.com

# Switch profiles
pex config use staging
pex auth login --token=STAGING_TOKEN --company-id=STAGING_COMPANY_ID

# Switch back
pex config use production

# View config (tokens are redacted)
pex config show

# Set default output format
pex config set defaultFormat table

# Reset to defaults
pex config reset
```

Config is stored at `~/.config/procurementexpress.com/config.json`.

## Global Options

```
--format <format>        Output format: json, table, csv (default: json)
--profile <name>         Config profile to use
--base-url <url>         API base URL override
--token <token>          Authentication token override
--company-id <id>        Company ID override
--api-version <version>  API version: v1 or v3
--verbose                Verbose output
```

## Commands

| Command | Alias | Description |
|---------|-------|-------------|
| `purchase-order` | `po` | Purchase order management |
| `invoice` | | Invoice management |
| `budget` | | Budget management |
| `department` | | Department management |
| `supplier` | | Supplier management |
| `product` | | Product management |
| `payment` | | Payment management |
| `approval-flow` | | Approval flow management |
| `tax-rate` | | Tax rate management |
| `webhook` | | Webhook management |
| `comment` | | Comment management |
| `company` | | Company management |
| `auth` | | Authentication commands |
| `config` | | Configuration management |
| `chart-of-account` | | Chart of accounts (GL codes) |
| `qbo-customer` | | QuickBooks customers |
| `qbo-class` | | QuickBooks classes |
| `currency` | | Currency management |
| `template` | | Send-to-supplier templates |

### Purchase Orders

```bash
pex purchase-order list [options]        # List with filters & pagination
pex purchase-order show <id>             # Show details (accepts ID, approval-key, or slug)
pex purchase-order create [options]      # Create new PO
pex purchase-order update <id> [options] # Update existing PO
pex purchase-order approve <id> --token  # Approve with accept token
pex purchase-order reject <id> --token   # Reject with reject token
pex purchase-order override <id>         # Override and approve (finance role)
pex purchase-order cancel <id>           # Cancel PO
pex purchase-order archive <id>          # Toggle archive status
pex purchase-order delete <id>           # Permanently delete
pex purchase-order pdf <id>              # Generate PDF download link
pex purchase-order forward <id>          # Forward to supplier via email
pex purchase-order receive <id>          # Mark items as received
pex purchase-order cancel-receiving <id> # Cancel all deliveries
pex purchase-order complete-delivery <id># Mark fully delivered
pex purchase-order pending-count         # Pending approval count
```

### Invoices

```bash
pex invoice list [options]          # List with filters & pagination
pex invoice show <id>               # Show invoice details
pex invoice create [options]        # Create new invoice
pex invoice update <id> [options]   # Update invoice
pex invoice accept <id>             # Accept (awaiting_review -> outstanding)
pex invoice approve <id>            # Approve invoice
pex invoice reject <id>             # Reject invoice
pex invoice cancel <id>             # Cancel invoice
pex invoice archive <id>            # Archive invoice
pex invoice dearchive <id>          # Restore archived invoice
pex invoice rerun-flow <id>         # Rerun approval flow
```

### Budgets

```bash
pex budget list [--department-id] [--archived] [--show-mappings]
pex budget show <id>
pex budget create --name "Q1 Marketing" --amount 50000 [options]
pex budget update <id> [options]
```

### Suppliers

```bash
pex supplier list [--search] [--department-id] [--archived]
pex supplier show <id>
pex supplier create --name "Acme Corp" [--email] [--phone-number] ...
pex supplier update <id> [options]
pex supplier top [--top 10]
```

### Departments

```bash
pex department list [--archived] [--company-specific]
pex department show <id>
pex department create --name "Engineering" [options]
pex department update <id> [options]
```

### Company

```bash
pex company list                    # List all companies
pex company show <id>               # Show company
pex company details                 # Full details with settings, custom fields, currencies
pex company set <id>                # Set active company in profile
pex company employees               # List employees
pex company approvers               # List approvers
pex company all-approvers           # All approvers across departments
pex company invite [options]        # Invite user
pex company invite-limit            # Remaining invite count
pex company pending-invites         # List pending invitations
pex company cancel-invite <token>   # Cancel invitation
pex company resend-invite <token>   # Resend invitation
```

### Other Resources

```bash
# Products
pex product list|show|create|update

# Payments
pex payment show <id>
pex payment create --supplier-id --ptype --date --currency-id --amount
pex payment create-po-payment <po-id> [--amount] [--note]

# Approval Flows
pex approval-flow list|show|create|update|delete|archive|publish|unpublish
pex approval-flow runs <id>            # List flow runs
pex approval-flow entity <id>          # Entity details
pex approval-flow versions <id>        # Version history
pex approval-flow version-details <id> # Specific version
pex approval-flow rerun                # Rerun flows for POs/invoices

# Tax Rates
pex tax-rate list|show|create|update

# Webhooks
pex webhook list|show|create|update|delete

# Comments
pex comment add-purchase-order <id> --comment "text"
pex comment add-invoice <id> --comment "text"

# Supplementary
pex chart-of-account list|show
pex qbo-customer list|show
pex qbo-class list|show
pex currency list|list-all
pex template list
```

## Output Formats

```bash
# JSON (default) — best for AI agents and piping to jq
pex purchase-order list --format=json

# Table — human-readable
pex purchase-order list --format=table

# CSV — for spreadsheets
pex supplier list --format=csv
```

## Complex Data (JSON flags)

For commands that need structured data (line items, custom fields, approval steps), pass JSON strings:

```bash
# PO with line items
pex purchase-order create \
  --commit=Send \
  --creator-id=1 \
  --supplier-id=10 \
  --line-items='[
    {"description":"Widget A","quantity":100,"unit_price":9.99,"budget_id":5},
    {"description":"Widget B","quantity":50,"unit_price":19.99,"tax_rate_id":3}
  ]'

# Invoice with line items linked to a PO
pex invoice create \
  --supplier-id=10 \
  --po-ids=123,456 \
  --line-items='[
    {"description":"Widget A","unit_price":9.99,"quantity":100,"purchase_order_id":123}
  ]'

# Approval flow with steps and conditions
pex approval-flow create \
  --name="Standard PO Approval" \
  --document-type=0 \
  --steps='[
    {"step_no":1,"all_should_approve":false,"approver_user_ids":[10,20]},
    {"step_no":2,"all_should_approve":true,"approver_user_ids":[30]}
  ]' \
  --conditions='[
    {"property":"gross_amount","operator":"greater_than","value":"1000"}
  ]'
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PROCUREMENTEXPRESS_AUTH_TOKEN` | Authentication token |
| `PROCUREMENTEXPRESS_API_BASE_URL` | API base URL |
| `PROCUREMENTEXPRESS_COMPANY_ID` | Company ID |
| `PROCUREMENTEXPRESS_API_VERSION` | API version (v1 or v3) |
| `PROCUREMENTEXPRESS_CLIENT_ID` | OAuth2 client ID (V3 only) |
| `PROCUREMENTEXPRESS_CLIENT_SECRET` | OAuth2 client secret (V3 only) |

## Development

```bash
npm install          # Install dependencies
npm run build        # Compile TypeScript
npm run dev          # Watch mode
npm test             # Run tests
npm run lint         # Type-check without emitting
```

## Release Process

Releases are automated via GitHub Actions. Every PR must:

1. **Bump the version** in `package.json` (CI will reject if unchanged)
2. **Update `CHANGELOG.md`** with a new version section (CI will reject if missing)

When a PR is merged to `main`:

1. The release workflow builds, tests, and creates a GitHub release with the changelog notes
2. A git tag `vX.Y.Z` is created
3. The package is published to npm (requires `NPM_TOKEN` secret)

### Setting up npm publishing

Add `NPM_TOKEN` as a repository secret in GitHub:

```
Settings → Secrets and variables → Actions → New repository secret
Name: NPM_TOKEN
Value: <your npm access token>
```

## Project Structure

```
src/
  bin.ts              # Entry point (#!/usr/bin/env node)
  cli.ts              # Root Commander program + global options
  config.ts           # Profile-based config (production/staging)
  api-client.ts       # HTTP client with dual auth (V1 token / V3 OAuth2)
  auth.ts             # AuthManager (V1 + V3 authentication)
  types.ts            # TypeScript interfaces for all API responses
  output.ts           # JSON/table/CSV formatters
  commands/
    auth.ts           # pex auth login|logout|status|whoami
    config-cmd.ts     # pex config show|set|reset|use|add-profile
    company.ts        # pex company list|show|details|set|employees|...
    po.ts             # pex purchase-order list|show|create|update|...
    invoice.ts        # pex invoice list|show|create|update|accept|...
    budget.ts         # pex budget list|show|create|update
    department.ts     # pex department list|show|create|update
    supplier.ts       # pex supplier list|show|create|update|top
    product.ts        # pex product list|show|create|update
    payment.ts        # pex payment show|create|create-po-payment
    approval-flow.ts  # pex approval-flow list|show|create|update|...
    tax-rate.ts       # pex tax-rate list|show|create|update
    webhook.ts        # pex webhook list|show|create|update|delete
    comment.ts        # pex comment add-purchase-order|add-invoice
    supplementary.ts  # chart-of-account, qbo-customer, qbo-class, currency, template
```

## License

MIT
