import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerTaxRateCommands(program: Command): void {
  const taxRate = program.command("tax-rate").description("Tax rate management");

  taxRate.command("list")
    .description("List tax rates")
    .option("--archived", "include archived tax rates")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.archived) params.set("archived", "true");
      const query = params.toString();
      const path = `${client.buildPath("/tax_rates")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  taxRate.command("show")
    .description("Show tax rate details")
    .argument("<id>", "tax rate ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/tax_rates/${id}`));
      output(result, resolveFormat(opts));
    });

  taxRate.command("create")
    .description("Create a new tax rate")
    .requiredOption("--name <name>", "tax rate name")
    .requiredOption("--value <value>", "tax rate value (percentage)")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(client.buildPath("/tax_rates"), {
        tax_rate: { name: cmdOpts.name, value: Number(cmdOpts.value) },
      });
      output(result, resolveFormat(opts));
    });

  taxRate.command("update")
    .description("Update a tax rate")
    .argument("<id>", "tax rate ID")
    .option("--name <name>", "tax rate name")
    .option("--value <value>", "tax rate value")
    .option("--archived", "archive tax rate")
    .action(async (id: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const data: Record<string, unknown> = {};
      if (cmdOpts.name) data.name = cmdOpts.name;
      if (cmdOpts.value) data.value = Number(cmdOpts.value);
      if (cmdOpts.archived) data.archived = true;
      const result = await client.put(client.buildPath(`/tax_rates/${id}`), { tax_rate: data });
      output(result, resolveFormat(opts));
    });
}
