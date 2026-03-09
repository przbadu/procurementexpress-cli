import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerPaymentCommands(program: Command): void {
  const payment = program.command("payment").description("Payment management");

  payment.command("show")
    .description("Show payment details")
    .argument("<id>", "payment ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/npayments/${id}`));
      output(result, resolveFormat(opts));
    });

  payment.command("create")
    .description("Create a new payment")
    .requiredOption("--supplier-id <id>", "supplier ID")
    .requiredOption("--ptype <type>", "payment type: payment, refund, credit_note")
    .requiredOption("--date <date>", "payment date")
    .requiredOption("--currency-id <id>", "currency ID")
    .requiredOption("--amount <amount>", "payment amount")
    .option("--reference <ref>", "reference")
    .option("--payment-mode <mode>", "payment mode")
    .option("--status <status>", "payment status")
    .option("--invoices <json>", "invoices as JSON array")
    .option("--purchase-orders <json>", "purchase orders as JSON array")
    .option("--comments <json>", "comments as JSON array")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const data: Record<string, unknown> = {
        supplier_id: Number(cmdOpts.supplierId),
        ptype: cmdOpts.ptype,
        date: cmdOpts.date,
        currency_id: Number(cmdOpts.currencyId),
        amount: Number(cmdOpts.amount),
      };
      if (cmdOpts.reference) data.reference = cmdOpts.reference;
      if (cmdOpts.paymentMode) data.payment_mode = cmdOpts.paymentMode;
      if (cmdOpts.status) data.status = cmdOpts.status;
      if (cmdOpts.invoices) data.invoices = JSON.parse(cmdOpts.invoices);
      if (cmdOpts.purchaseOrders) data.purchase_orders = JSON.parse(cmdOpts.purchaseOrders);
      if (cmdOpts.comments) data.comments = JSON.parse(cmdOpts.comments);
      const result = await client.post(client.buildPath("/npayments"), { npayment: data });
      output(result, resolveFormat(opts));
    });

  payment.command("create-po-payment")
    .description("Create a payment for a specific purchase order")
    .argument("<po-id>", "purchase order ID")
    .option("--amount <amount>", "payment amount")
    .option("--note <note>", "payment note")
    .option("--item-payments <json>", "item payments as JSON array")
    .action(async (poId: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const data: Record<string, unknown> = {};
      if (cmdOpts.amount) data.amount = Number(cmdOpts.amount);
      if (cmdOpts.note) data.note = cmdOpts.note;
      if (cmdOpts.itemPayments) data.item_payments = JSON.parse(cmdOpts.itemPayments);
      const result = await client.post(client.buildPath(`/purchase_orders/${poId}/payments`), data);
      output(result, resolveFormat(opts));
    });
}
