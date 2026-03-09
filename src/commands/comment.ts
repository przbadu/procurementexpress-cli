import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerCommentCommands(program: Command): void {
  const comment = program.command("comment").description("Comment management");

  comment.command("add-purchase-order")
    .description("Add a comment to a purchase order")
    .argument("<id>", "purchase order ID")
    .requiredOption("--comment <text>", "comment text")
    .action(async (id: string, cmdOpts: { comment: string }) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(
        client.buildPath(`/purchase_orders/${id}/comments`),
        { purchase_order_comment: { comment: cmdOpts.comment } },
      );
      output(result, resolveFormat(opts));
    });

  comment.command("add-invoice")
    .description("Add a comment to an invoice")
    .argument("<id>", "invoice ID")
    .requiredOption("--comment <text>", "comment text")
    .action(async (id: string, cmdOpts: { comment: string }) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(
        client.buildPath(`/invoices/${id}/create_comment`),
        { invoice_comment: { comment: cmdOpts.comment } },
      );
      output(result, resolveFormat(opts));
    });
}
