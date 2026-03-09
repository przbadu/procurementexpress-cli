import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerSupplementaryCommands(program: Command): void {
  // Chart of Accounts
  const chartOfAccount = program.command("chart-of-account").description("Chart of accounts management");

  chartOfAccount.command("list")
    .description("List chart of accounts")
    .option("--search <term>", "search term")
    .option("--page <n>", "page number")
    .option("--per-page <n>", "results per page")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.search) params.set("search", cmdOpts.search);
      if (cmdOpts.page) params.set("page", cmdOpts.page);
      if (cmdOpts.perPage) params.set("per_page", cmdOpts.perPage);
      const query = params.toString();
      const path = `${client.buildPath("/chart_of_accounts")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  chartOfAccount.command("show")
    .description("Show chart of account details")
    .argument("<id>", "chart of account ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/chart_of_accounts/${id}`));
      output(result, resolveFormat(opts));
    });

  // QBO Customers
  const qboCustomer = program.command("qbo-customer").description("QuickBooks customer management");

  qboCustomer.command("list")
    .description("List QuickBooks customers")
    .option("--search <term>", "search term")
    .option("--page <n>", "page number")
    .option("--per-page <n>", "results per page")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.search) params.set("search", cmdOpts.search);
      if (cmdOpts.page) params.set("page", cmdOpts.page);
      if (cmdOpts.perPage) params.set("per_page", cmdOpts.perPage);
      const query = params.toString();
      const path = `${client.buildPath("/qbo_customers")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  qboCustomer.command("show")
    .description("Show QuickBooks customer details")
    .argument("<id>", "QBO customer ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/qbo_customers/${id}`));
      output(result, resolveFormat(opts));
    });

  // QBO Classes
  const qboClass = program.command("qbo-class").description("QuickBooks class management");

  qboClass.command("list")
    .description("List QuickBooks classes")
    .option("--search <term>", "search term")
    .option("--page <n>", "page number")
    .option("--per-page <n>", "results per page")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.search) params.set("search", cmdOpts.search);
      if (cmdOpts.page) params.set("page", cmdOpts.page);
      if (cmdOpts.perPage) params.set("per_page", cmdOpts.perPage);
      const query = params.toString();
      const path = `${client.buildPath("/qbo_classes")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  qboClass.command("show")
    .description("Show QuickBooks class details")
    .argument("<id>", "QBO class ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/qbo_classes/${id}`));
      output(result, resolveFormat(opts));
    });

  // Currency
  const currency = program.command("currency").description("Currency management");

  currency.command("list")
    .description("List company currencies")
    .action(async () => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath("/currencies"));
      output(result, resolveFormat(opts));
    });

  currency.command("list-all")
    .description("List all available currencies")
    .action(async () => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath("/all_currencies"));
      output(result, resolveFormat(opts));
    });

  // Template
  const template = program.command("template").description("Send-to-supplier template management");

  template.command("list")
    .description("List send-to-supplier templates")
    .action(async () => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath("/send_to_supplier_templates"));
      output(result, resolveFormat(opts));
    });

  template.command("forward")
    .description("Forward a template to supplier")
    .argument("<id>", "template ID")
    .requiredOption("--emails <emails>", "comma-separated recipient emails")
    .option("--po-id <id>", "purchase order ID")
    .option("--note <note>", "additional note")
    .action(async (id: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const body: Record<string, unknown> = { emails: cmdOpts.emails };
      if (cmdOpts.poId) body.purchase_order_id = Number(cmdOpts.poId);
      if (cmdOpts.note) body.note = cmdOpts.note;
      const result = await client.post(client.buildPath(`/send_to_supplier_templates/${id}/forward`), body);
      output(result, resolveFormat(opts));
    });
}
