import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerProductCommands(program: Command): void {
  const product = program.command("product").description("Product management");

  product.command("list")
    .description("List products")
    .option("--page <n>", "page number")
    .option("--per-page <n>", "results per page")
    .option("--supplier-id <id>", "filter by supplier ID")
    .option("--archived", "include archived products")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.page) params.set("page", cmdOpts.page);
      if (cmdOpts.perPage) params.set("per_page", cmdOpts.perPage);
      if (cmdOpts.supplierId) params.set("supplier_id", cmdOpts.supplierId);
      if (cmdOpts.archived) params.set("archived", "true");
      const query = params.toString();
      const path = `${client.buildPath("/products")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  product.command("show")
    .description("Show product details")
    .argument("<id>", "product ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/products/${id}`));
      output(result, resolveFormat(opts));
    });

  product.command("create")
    .description("Create a new product")
    .requiredOption("--description <desc>", "product description")
    .requiredOption("--supplier-id <id>", "supplier ID")
    .option("--sku <sku>", "SKU")
    .option("--unit-price <price>", "unit price")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const data: Record<string, unknown> = {
        description: cmdOpts.description,
        supplier_id: Number(cmdOpts.supplierId),
      };
      if (cmdOpts.sku) data.sku = cmdOpts.sku;
      if (cmdOpts.unitPrice) data.unit_price = Number(cmdOpts.unitPrice);
      const result = await client.post(client.buildPath("/products"), { product: data });
      output(result, resolveFormat(opts));
    });

  product.command("update")
    .description("Update a product")
    .argument("<id>", "product ID")
    .option("--description <desc>", "product description")
    .option("--sku <sku>", "SKU")
    .option("--unit-price <price>", "unit price")
    .option("--supplier-id <id>", "supplier ID")
    .action(async (id: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const data: Record<string, unknown> = {};
      if (cmdOpts.description) data.description = cmdOpts.description;
      if (cmdOpts.sku) data.sku = cmdOpts.sku;
      if (cmdOpts.unitPrice) data.unit_price = Number(cmdOpts.unitPrice);
      if (cmdOpts.supplierId) data.supplier_id = Number(cmdOpts.supplierId);
      const result = await client.put(client.buildPath(`/products/${id}`), { product: data });
      output(result, resolveFormat(opts));
    });
}
