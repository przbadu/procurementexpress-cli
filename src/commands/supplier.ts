import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerSupplierCommands(program: Command): void {
  const supplier = program.command("supplier").description("Supplier management");

  supplier.command("list")
    .description("List suppliers")
    .option("--page <n>", "page number")
    .option("--search <term>", "search term")
    .option("--department-id <id>", "filter by department ID")
    .option("--archived", "include archived suppliers")
    .option("--show-mappings", "include third-party ID mappings")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.page) params.set("page", cmdOpts.page);
      if (cmdOpts.search) params.set("search", cmdOpts.search);
      if (cmdOpts.departmentId) params.set("department_id", cmdOpts.departmentId);
      if (cmdOpts.archived) params.set("archived", "true");
      if (cmdOpts.showMappings) params.set("show_mappings", "true");
      const query = params.toString();
      const path = `${client.buildPath("/suppliers")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  supplier.command("show")
    .description("Show supplier details")
    .argument("<id>", "supplier ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/suppliers/${id}`));
      output(result, resolveFormat(opts));
    });

  supplier.command("create")
    .description("Create a new supplier")
    .requiredOption("--name <name>", "supplier name")
    .option("--email <email>", "email")
    .option("--address <address>", "address")
    .option("--notes <notes>", "notes")
    .option("--payment-details <details>", "payment details")
    .option("--phone-number <phone>", "phone number")
    .option("--tax-number <number>", "tax number")
    .option("--contact-person <name>", "contact person")
    .option("--department-ids <ids>", "comma-separated department IDs")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const data: Record<string, unknown> = { name: cmdOpts.name };
      if (cmdOpts.email) data.email = cmdOpts.email;
      if (cmdOpts.address) data.address = cmdOpts.address;
      if (cmdOpts.notes) data.notes = cmdOpts.notes;
      if (cmdOpts.paymentDetails) data.payment_details = cmdOpts.paymentDetails;
      if (cmdOpts.phoneNumber) data.phone_number = cmdOpts.phoneNumber;
      if (cmdOpts.taxNumber) data.tax_number = cmdOpts.taxNumber;
      if (cmdOpts.contactPerson) data.contact_person = cmdOpts.contactPerson;
      if (cmdOpts.departmentIds) data.department_ids = cmdOpts.departmentIds.split(",").map(Number);
      const result = await client.post(client.buildPath("/suppliers"), { supplier: data });
      output(result, resolveFormat(opts));
    });

  supplier.command("update")
    .description("Update a supplier")
    .argument("<id>", "supplier ID")
    .option("--name <name>", "supplier name")
    .option("--email <email>", "email")
    .option("--address <address>", "address")
    .option("--notes <notes>", "notes")
    .option("--payment-details <details>", "payment details")
    .option("--phone-number <phone>", "phone number")
    .option("--archived", "archive supplier")
    .option("--tax-number <number>", "tax number")
    .option("--contact-person <name>", "contact person")
    .option("--department-ids <ids>", "comma-separated department IDs")
    .action(async (id: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const data: Record<string, unknown> = {};
      if (cmdOpts.name) data.name = cmdOpts.name;
      if (cmdOpts.email) data.email = cmdOpts.email;
      if (cmdOpts.address) data.address = cmdOpts.address;
      if (cmdOpts.notes) data.notes = cmdOpts.notes;
      if (cmdOpts.paymentDetails) data.payment_details = cmdOpts.paymentDetails;
      if (cmdOpts.phoneNumber) data.phone_number = cmdOpts.phoneNumber;
      if (cmdOpts.archived) data.archived = true;
      if (cmdOpts.taxNumber) data.tax_number = cmdOpts.taxNumber;
      if (cmdOpts.contactPerson) data.contact_person = cmdOpts.contactPerson;
      if (cmdOpts.departmentIds) data.department_ids = cmdOpts.departmentIds.split(",").map(Number);
      const result = await client.put(client.buildPath(`/suppliers/${id}`), { supplier: data });
      output(result, resolveFormat(opts));
    });

  supplier.command("check-sam")
    .description("Run SAM.gov audit check on a supplier")
    .argument("<id>", "supplier ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(client.buildPath(`/suppliers/${id}/check_sam`));
      output(result, resolveFormat(opts));
    });

  supplier.command("sam-status")
    .description("Get SAM.gov status for a supplier")
    .argument("<id>", "supplier ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/suppliers/${id}/sam_gov_status`));
      output(result, resolveFormat(opts));
    });

  supplier.command("top")
    .description("Get top suppliers")
    .option("--top <n>", "number of top suppliers")
    .option("--archived", "include archived")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.top) params.set("top", cmdOpts.top);
      if (cmdOpts.archived) params.set("archived", "true");
      const query = params.toString();
      const path = `${client.buildPath("/suppliers/top")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });
}
