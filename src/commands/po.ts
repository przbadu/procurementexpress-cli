import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerPoCommands(program: Command): void {
  const po = program.command("purchase-order").alias("po").description("Purchase order management");

  po.command("list")
    .description("List purchase orders with pagination and filters")
    .option("--page <n>", "page number", "1")
    .option("--search <term>", "search term")
    .option("--status <status>", "filter: draft, pending, approved, rejected, cancelled, paid")
    .option("--delivery-status <status>", "filter: not_delivered, partially_delivered, complete_delivered")
    .option("--payment-status <status>", "filter: unpaid, partially_paid, paid, invoice_received")
    .option("--supplier-id <id>", "filter by supplier ID")
    .option("--requester-id <id>", "filter by requester ID")
    .option("--budget-id <id>", "filter by budget ID")
    .option("--department-id <id>", "filter by department ID")
    .option("--approver-id <id>", "filter by approver ID")
    .option("--archived", "include archived POs")
    .option("--date-filter <filter>", "current_month, current_year, last_month, last_year")
    .option("--from <date>", "date range start")
    .option("--to <date>", "date range end")
    .option("--updated-after <datetime>", "ISO datetime filter")
    .option("--sort <column>", "sort column")
    .option("--direction <dir>", "sort direction: asc, desc")
    .option("--requests", "include pending approval requests")
    .option("--bell", "show only bell notification items (with --requests)")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.page) params.set("orders_page", cmdOpts.page);
      if (cmdOpts.search) params.set("search", cmdOpts.search);
      if (cmdOpts.status) params.set("status", cmdOpts.status);
      if (cmdOpts.deliveryStatus) params.set("delivery_status", cmdOpts.deliveryStatus);
      if (cmdOpts.paymentStatus) params.set("payment_status", cmdOpts.paymentStatus);
      if (cmdOpts.supplierId) params.set("supplier_id", cmdOpts.supplierId);
      if (cmdOpts.requesterId) params.set("requester_id", cmdOpts.requesterId);
      if (cmdOpts.budgetId) params.set("budget_id", cmdOpts.budgetId);
      if (cmdOpts.departmentId) params.set("filter_dept_id", cmdOpts.departmentId);
      if (cmdOpts.approverId) params.set("approver_id", cmdOpts.approverId);
      if (cmdOpts.archived) params.set("archived", "true");
      if (cmdOpts.dateFilter) params.set("date_filter", cmdOpts.dateFilter);
      if (cmdOpts.from) params.set("from", cmdOpts.from);
      if (cmdOpts.to) params.set("to", cmdOpts.to);
      if (cmdOpts.updatedAfter) params.set("updated_after", cmdOpts.updatedAfter);
      if (cmdOpts.sort) params.set("sort", cmdOpts.sort);
      if (cmdOpts.direction) params.set("direction", cmdOpts.direction);
      if (cmdOpts.requests) params.set("requests", "true");
      if (cmdOpts.bell) params.set("bell", "true");
      const query = params.toString();
      const path = `${client.buildPath("/purchase_orders")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  po.command("show")
    .description("Show purchase order details")
    .argument("<id>", "PO ID, approval-key, or slug")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/purchase_orders/${id}`));
      output(result, resolveFormat(opts));
    });

  po.command("create")
    .description("Create a new purchase order")
    .requiredOption("--commit <action>", "Send or Draft")
    .requiredOption("--creator-id <id>", "creator user ID")
    .option("--department-id <id>", "department ID")
    .option("--supplier-id <id>", "supplier ID")
    .option("--supplier-name <name>", "supplier name (when no supplier-id)")
    .option("--new-supplier-name <name>", "create new supplier with this name")
    .option("--currency-id <id>", "currency ID")
    .option("--iso-code <code>", "currency ISO code (e.g., USD)")
    .option("--notes <notes>", "PO notes")
    .option("--submitted-on <date>", "submission date")
    .option("--on-behalf-of <id>", "create on behalf of user ID")
    .requiredOption("--line-items <json>", "line items as JSON array")
    .option("--approver-list <ids>", "comma-separated approver user IDs")
    .option("--custom-fields <json>", "custom field values as JSON array")
    .option("--aff-link <link>", "approval flow link")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const lineItems = JSON.parse(cmdOpts.lineItems);
      const poData: Record<string, unknown> = {
        purchase_order_items_attributes: lineItems,
      };
      if (cmdOpts.departmentId) poData.department_id = Number(cmdOpts.departmentId);
      poData.creator_id = Number(cmdOpts.creatorId);
      if (cmdOpts.supplierId) poData.supplier_id = Number(cmdOpts.supplierId);
      if (cmdOpts.supplierName) poData.supplier_name = cmdOpts.supplierName;
      if (cmdOpts.newSupplierName) poData.new_supplier_name = cmdOpts.newSupplierName;
      if (cmdOpts.currencyId) poData.currency_id = Number(cmdOpts.currencyId);
      if (cmdOpts.isoCode) poData.iso_code = cmdOpts.isoCode;
      if (cmdOpts.notes) poData.notes = cmdOpts.notes;
      if (cmdOpts.submittedOn) poData.submitted_on = cmdOpts.submittedOn;
      if (cmdOpts.onBehalfOf) poData.on_behalf_of = Number(cmdOpts.onBehalfOf);
      if (cmdOpts.approverList) poData.approver_list = cmdOpts.approverList.split(",").map(Number);
      if (cmdOpts.customFields) poData.custom_field_values_attributes = JSON.parse(cmdOpts.customFields);
      if (cmdOpts.affLink) poData.aff_link = cmdOpts.affLink;
      const body = { commit: cmdOpts.commit, purchase_order: poData };
      const result = await client.post(client.buildPath("/purchase_orders"), body);
      output(result, resolveFormat(opts));
    });

  po.command("update")
    .description("Update a purchase order")
    .argument("<id>", "PO ID, approval-key, or slug")
    .option("--commit <action>", "Send or Draft")
    .option("--department-id <id>", "department ID")
    .option("--supplier-id <id>", "supplier ID")
    .option("--supplier-name <name>", "supplier name")
    .option("--new-supplier-name <name>", "create new supplier")
    .option("--currency-id <id>", "currency ID")
    .option("--notes <notes>", "PO notes")
    .option("--submitted-on <date>", "submission date")
    .option("--line-items <json>", "line items as JSON array")
    .option("--approver-list <ids>", "comma-separated approver user IDs")
    .option("--custom-fields <json>", "custom field values as JSON array")
    .option("--aff-link <link>", "approval flow link")
    .action(async (id: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const poData: Record<string, unknown> = {};
      if (cmdOpts.departmentId) poData.department_id = Number(cmdOpts.departmentId);
      if (cmdOpts.supplierId) poData.supplier_id = Number(cmdOpts.supplierId);
      if (cmdOpts.supplierName) poData.supplier_name = cmdOpts.supplierName;
      if (cmdOpts.newSupplierName) poData.new_supplier_name = cmdOpts.newSupplierName;
      if (cmdOpts.currencyId) poData.currency_id = Number(cmdOpts.currencyId);
      if (cmdOpts.notes) poData.notes = cmdOpts.notes;
      if (cmdOpts.submittedOn) poData.submitted_on = cmdOpts.submittedOn;
      if (cmdOpts.lineItems) poData.purchase_order_items_attributes = JSON.parse(cmdOpts.lineItems);
      if (cmdOpts.approverList) poData.approver_list = cmdOpts.approverList.split(",").map(Number);
      if (cmdOpts.customFields) poData.custom_field_values_attributes = JSON.parse(cmdOpts.customFields);
      if (cmdOpts.affLink) poData.aff_link = cmdOpts.affLink;
      const body: Record<string, unknown> = { purchase_order: poData };
      if (cmdOpts.commit) body.commit = cmdOpts.commit;
      const result = await client.put(client.buildPath(`/purchase_orders/${id}`), body);
      output(result, resolveFormat(opts));
    });

  po.command("approve")
    .description("Approve a purchase order")
    .argument("<id>", "PO ID, approval-key, or slug")
    .requiredOption("--token <token>", "accept token from approver request")
    .action(async (id: string, cmdOpts: { token: string }) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(`${client.buildPath(`/purchase_orders/${id}/approve`)}?token=${cmdOpts.token}`);
      output(result, resolveFormat(opts));
    });

  po.command("reject")
    .description("Reject a purchase order")
    .argument("<id>", "PO ID, approval-key, or slug")
    .requiredOption("--token <token>", "reject token from approver request")
    .action(async (id: string, cmdOpts: { token: string }) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(`${client.buildPath(`/purchase_orders/${id}/reject`)}?token=${cmdOpts.token}`);
      output(result, resolveFormat(opts));
    });

  po.command("override")
    .description("Override and approve a purchase order (finance role required)")
    .argument("<id>", "PO ID, approval-key, or slug")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/purchase_orders/${id}/override_and_approve`));
      output(result, resolveFormat(opts));
    });

  po.command("cancel")
    .description("Cancel a purchase order")
    .argument("<id>", "PO ID, approval-key, or slug")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(client.buildPath(`/purchase_orders/${id}/cancel`));
      output(result, resolveFormat(opts));
    });

  po.command("archive")
    .description("Toggle archive status of a purchase order")
    .argument("<id>", "PO ID, approval-key, or slug")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(client.buildPath(`/purchase_orders/${id}/archive`));
      output(result, resolveFormat(opts));
    });

  po.command("delete")
    .description("Permanently delete a purchase order")
    .argument("<id>", "PO ID, approval-key, or slug")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.delete(client.buildPath(`/purchase_orders/${id}/delete`));
      output(result, resolveFormat(opts));
    });

  po.command("pdf")
    .description("Generate a PDF for a purchase order")
    .argument("<id>", "PO ID, approval-key, or slug")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/purchase_orders/${id}/generate_pdf`));
      output(result, resolveFormat(opts));
    });

  po.command("forward")
    .description("Forward a purchase order to supplier via email")
    .argument("<id>", "PO ID")
    .requiredOption("--emails <emails>", "comma-separated recipient emails")
    .option("--cc <cc>", "CC emails")
    .option("--note <note>", "email note")
    .option("--subject <subject>", "email subject")
    .action(async (id: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const body: Record<string, unknown> = { emails: cmdOpts.emails };
      if (cmdOpts.cc) body.cc = cmdOpts.cc;
      if (cmdOpts.note) body.note = cmdOpts.note;
      if (cmdOpts.subject) body.email_subject = cmdOpts.subject;
      const result = await client.post(client.buildPath(`/purchase_orders/${id}/forward`), body);
      output(result, resolveFormat(opts));
    });

  po.command("receive")
    .description("Mark line items as received")
    .argument("<id>", "PO ID, approval-key, or slug")
    .requiredOption("--items <json>", "items with received quantities as JSON: [{\"id\":1,\"quantity\":5}]")
    .requiredOption("--delivered-on <date>", "delivery date")
    .option("--notes <notes>", "delivery notes")
    .action(async (id: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const body: Record<string, unknown> = {
        purchase_order: {
          items: JSON.parse(cmdOpts.items),
          delivered_on: cmdOpts.deliveredOn,
          notes: cmdOpts.notes,
        },
      };
      const result = await client.post(client.buildPath(`/purchase_orders/${id}/receiving_items`), body);
      output(result, resolveFormat(opts));
    });

  po.command("cancel-receiving")
    .description("Cancel all received deliveries for a PO")
    .argument("<id>", "PO ID, approval-key, or slug")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(client.buildPath(`/purchase_orders/${id}/cancel_receiving_items`));
      output(result, resolveFormat(opts));
    });

  po.command("complete-delivery")
    .description("Mark a purchase order as fully delivered")
    .argument("<id>", "PO ID, approval-key, or slug")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(client.buildPath(`/purchase_orders/${id}/complete_delivery`));
      output(result, resolveFormat(opts));
    });

  po.command("pending-requests")
    .alias("pending")
    .description("List purchase orders pending your approval")
    .option("--page <n>", "page number", "1")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.page) params.set("page", cmdOpts.page);
      const query = params.toString();
      const path = `${client.buildPath("/purchase_orders/pending_requests")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  po.command("pending-count")
    .description("Get count of pending approval requests")
    .action(async () => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath("/purchase_orders/pending_request_count"));
      output(result, resolveFormat(opts));
    });

  po.command("mark-as-paid")
    .description("Mark a purchase order as paid")
    .argument("<id>", "PO ID, approval-key, or slug")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(client.buildPath(`/purchase_orders/${id}/mark_as_paid`));
      output(result, resolveFormat(opts));
    });
}
