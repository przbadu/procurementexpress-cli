import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerInvoiceCommands(program: Command): void {
  const invoice = program.command("invoice").description("Invoice management");

  invoice.command("list")
    .description("List invoices with pagination and filters")
    .option("--page <n>", "page number")
    .option("--per-page <n>", "results per page (10, 20, 50, 100)")
    .option("--search <term>", "search term")
    .option("--status <status>", "filter: awaiting_review, outstanding, ready_to_pay, settled, cancelled")
    .option("--archived", "show archived invoices")
    .option("--supplier-id <id>", "filter by supplier ID")
    .option("--requester-id <id>", "filter by requester ID")
    .option("--approver-id <id>", "filter by approver ID")
    .option("--department-id <id>", "filter by department ID")
    .option("--date-filter <filter>", "predefined date range filter")
    .option("--sage-exported", "filter by Sage export status")
    .option("--sort <column>", "sort column")
    .option("--direction <dir>", "sort direction: asc, desc")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.page) params.set("page", cmdOpts.page);
      if (cmdOpts.perPage) params.set("per_page", cmdOpts.perPage);
      if (cmdOpts.search) params.set("search[query]", cmdOpts.search);
      if (cmdOpts.status) params.set("invoice_statuses_filter", cmdOpts.status);
      if (cmdOpts.archived) params.set("archived", "true");
      if (cmdOpts.supplierId) params.set("supplier_id", cmdOpts.supplierId);
      if (cmdOpts.requesterId) params.set("requester_id", cmdOpts.requesterId);
      if (cmdOpts.approverId) params.set("approver_id", cmdOpts.approverId);
      if (cmdOpts.departmentId) params.set("department_id", cmdOpts.departmentId);
      if (cmdOpts.dateFilter) params.set("invoice_date_filter", cmdOpts.dateFilter);
      if (cmdOpts.sageExported) params.set("sage_exported", "true");
      if (cmdOpts.sort) params.set("sort", cmdOpts.sort);
      if (cmdOpts.direction) params.set("direction", cmdOpts.direction);
      const query = params.toString();
      const path = `${client.buildPath("/invoices")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  invoice.command("show")
    .description("Show invoice details")
    .argument("<id>", "invoice ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/invoices/${id}`));
      output(result, resolveFormat(opts));
    });

  invoice.command("create")
    .description("Create a new invoice")
    .option("--invoice-number <number>", "invoice number/reference")
    .option("--issue-date <date>", "issue date")
    .option("--validation-date <date>", "validation date")
    .option("--uploaded-date <date>", "upload date")
    .option("--received-date <date>", "received date")
    .option("--due-date <date>", "due date")
    .option("--gross-amount <amount>", "gross amount")
    .option("--currency-id <id>", "currency ID")
    .option("--supplier-id <id>", "supplier ID")
    .option("--standalone", "standalone invoice (not linked to PO)")
    .option("--payment-term-id <id>", "payment term ID")
    .option("--sage-exported", "mark as exported to Sage")
    .option("--confidence-score <score>", "AI extraction confidence score")
    .option("--digital-invoice", "mark as digital invoice")
    .option("--po-ids <ids>", "comma-separated PO IDs to link")
    .option("--line-items <json>", "line items as JSON array")
    .option("--custom-fields <json>", "custom field values as JSON array")
    .option("--uploads <json>", "supplier invoice uploads as JSON array")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const invoiceData: Record<string, unknown> = {};
      if (cmdOpts.invoiceNumber) invoiceData.invoice_number = cmdOpts.invoiceNumber;
      if (cmdOpts.issueDate) invoiceData.issue_date = cmdOpts.issueDate;
      if (cmdOpts.validationDate) invoiceData.validation_date = cmdOpts.validationDate;
      if (cmdOpts.uploadedDate) invoiceData.uploaded_date = cmdOpts.uploadedDate;
      if (cmdOpts.receivedDate) invoiceData.received_date = cmdOpts.receivedDate;
      if (cmdOpts.dueDate) invoiceData.due_date = cmdOpts.dueDate;
      if (cmdOpts.grossAmount) invoiceData.gross_amount = Number(cmdOpts.grossAmount);
      if (cmdOpts.currencyId) invoiceData.currency_id = Number(cmdOpts.currencyId);
      if (cmdOpts.supplierId) invoiceData.supplier_id = Number(cmdOpts.supplierId);
      if (cmdOpts.standalone) invoiceData.standalone_invoice = true;
      if (cmdOpts.paymentTermId) invoiceData.payment_term_id = Number(cmdOpts.paymentTermId);
      if (cmdOpts.sageExported) invoiceData.sage_exported = true;
      if (cmdOpts.confidenceScore) invoiceData.confidence_score = Number(cmdOpts.confidenceScore);
      if (cmdOpts.digitalInvoice) invoiceData.digital_invoice = true;
      if (cmdOpts.poIds) invoiceData.selected_purchase_order_ids = cmdOpts.poIds.split(",").map(Number);
      if (cmdOpts.lineItems) invoiceData.invoice_line_items_attributes = JSON.parse(cmdOpts.lineItems);
      if (cmdOpts.customFields) invoiceData.custom_field_values_attributes = JSON.parse(cmdOpts.customFields);
      if (cmdOpts.uploads) invoiceData.supplier_invoice_uploads_attributes = JSON.parse(cmdOpts.uploads);
      const result = await client.post(client.buildPath("/invoices"), { invoice: invoiceData });
      output(result, resolveFormat(opts));
    });

  invoice.command("update")
    .description("Update an existing invoice")
    .argument("<id>", "invoice ID")
    .option("--invoice-number <number>", "invoice number")
    .option("--issue-date <date>", "issue date")
    .option("--validation-date <date>", "validation date")
    .option("--uploaded-date <date>", "upload date")
    .option("--received-date <date>", "received date")
    .option("--due-date <date>", "due date")
    .option("--gross-amount <amount>", "gross amount")
    .option("--currency-id <id>", "currency ID")
    .option("--supplier-id <id>", "supplier ID")
    .option("--standalone", "standalone invoice flag")
    .option("--payment-term-id <id>", "payment term ID")
    .option("--sage-exported", "mark as exported to Sage")
    .option("--confidence-score <score>", "AI extraction confidence score")
    .option("--digital-invoice", "mark as digital invoice")
    .option("--po-ids <ids>", "comma-separated PO IDs to link")
    .option("--line-items <json>", "line items as JSON array")
    .option("--custom-fields <json>", "custom field values as JSON array")
    .option("--uploads <json>", "supplier invoice uploads as JSON array")
    .action(async (id: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const invoiceData: Record<string, unknown> = {};
      if (cmdOpts.invoiceNumber) invoiceData.invoice_number = cmdOpts.invoiceNumber;
      if (cmdOpts.issueDate) invoiceData.issue_date = cmdOpts.issueDate;
      if (cmdOpts.validationDate) invoiceData.validation_date = cmdOpts.validationDate;
      if (cmdOpts.uploadedDate) invoiceData.uploaded_date = cmdOpts.uploadedDate;
      if (cmdOpts.receivedDate) invoiceData.received_date = cmdOpts.receivedDate;
      if (cmdOpts.dueDate) invoiceData.due_date = cmdOpts.dueDate;
      if (cmdOpts.grossAmount) invoiceData.gross_amount = Number(cmdOpts.grossAmount);
      if (cmdOpts.currencyId) invoiceData.currency_id = Number(cmdOpts.currencyId);
      if (cmdOpts.supplierId) invoiceData.supplier_id = Number(cmdOpts.supplierId);
      if (cmdOpts.standalone) invoiceData.standalone_invoice = true;
      if (cmdOpts.paymentTermId) invoiceData.payment_term_id = Number(cmdOpts.paymentTermId);
      if (cmdOpts.sageExported) invoiceData.sage_exported = true;
      if (cmdOpts.confidenceScore) invoiceData.confidence_score = Number(cmdOpts.confidenceScore);
      if (cmdOpts.digitalInvoice) invoiceData.digital_invoice = true;
      if (cmdOpts.poIds) invoiceData.selected_purchase_order_ids = cmdOpts.poIds.split(",").map(Number);
      if (cmdOpts.lineItems) invoiceData.invoice_line_items_attributes = JSON.parse(cmdOpts.lineItems);
      if (cmdOpts.customFields) invoiceData.custom_field_values_attributes = JSON.parse(cmdOpts.customFields);
      if (cmdOpts.uploads) invoiceData.supplier_invoice_uploads_attributes = JSON.parse(cmdOpts.uploads);
      const result = await client.put(client.buildPath(`/invoices/${id}`), { invoice: invoiceData });
      output(result, resolveFormat(opts));
    });

  // Simple action commands
  for (const [cmd, method, desc] of [
    ["accept", "put", "Accept an invoice in awaiting_review status"],
    ["approve", "put", "Approve an invoice"],
    ["reject", "put", "Reject an invoice"],
    ["cancel", "put", "Cancel an invoice"],
    ["archive", "put", "Archive an invoice"],
    ["dearchive", "put", "Restore an archived invoice"],
  ] as const) {
    invoice.command(cmd)
      .description(desc)
      .argument("<id>", "invoice ID")
      .action(async (id: string) => {
        const opts = program.opts<GlobalOptions>();
        const client = createApiClient(opts);
        const result = await client[method](client.buildPath(`/invoices/${id}/${cmd}`));
        output(result, resolveFormat(opts));
      });
  }

  invoice.command("rerun-flow")
    .description("Rerun the approval flow for an invoice")
    .argument("<id>", "invoice ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(client.buildPath(`/invoices/${id}/rerun_approval_flow`));
      output(result, resolveFormat(opts));
    });
}
