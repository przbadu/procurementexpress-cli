import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerDepartmentCommands(program: Command): void {
  const dept = program.command("department").description("Department management");

  dept.command("list")
    .description("List departments")
    .option("--archived", "include archived departments")
    .option("--company-specific", "company-specific departments only")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.archived) params.set("archived", "true");
      if (cmdOpts.companySpecific) params.set("company_specific", "true");
      const query = params.toString();
      const path = `${client.buildPath("/departments")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  dept.command("show")
    .description("Show department details")
    .argument("<id>", "department ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/departments/${id}`));
      output(result, resolveFormat(opts));
    });

  dept.command("create")
    .description("Create a new department")
    .requiredOption("--name <name>", "department name")
    .option("--contact-person <name>", "contact person")
    .option("--phone-number <phone>", "phone number")
    .option("--email <email>", "email")
    .option("--address <address>", "address")
    .option("--tax-number <number>", "tax number")
    .option("--budget-ids <ids>", "comma-separated budget IDs")
    .option("--user-ids <ids>", "comma-separated user IDs")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const data: Record<string, unknown> = { name: cmdOpts.name };
      if (cmdOpts.contactPerson) data.contact_person = cmdOpts.contactPerson;
      if (cmdOpts.phoneNumber) data.phone_number = cmdOpts.phoneNumber;
      if (cmdOpts.email) data.email = cmdOpts.email;
      if (cmdOpts.address) data.address = cmdOpts.address;
      if (cmdOpts.taxNumber) data.tax_number = cmdOpts.taxNumber;
      if (cmdOpts.budgetIds) data.budget_ids = cmdOpts.budgetIds.split(",").map(Number);
      if (cmdOpts.userIds) data.user_ids = cmdOpts.userIds.split(",").map(Number);
      const result = await client.post(client.buildPath("/departments"), { department: data });
      output(result, resolveFormat(opts));
    });

  dept.command("update")
    .description("Update a department")
    .argument("<id>", "department ID")
    .option("--name <name>", "department name")
    .option("--archived", "archive this department")
    .option("--contact-person <name>", "contact person")
    .option("--phone-number <phone>", "phone number")
    .option("--email <email>", "email")
    .option("--address <address>", "address")
    .option("--tax-number <number>", "tax number")
    .option("--budget-ids <ids>", "comma-separated budget IDs")
    .option("--user-ids <ids>", "comma-separated user IDs")
    .action(async (id: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const data: Record<string, unknown> = {};
      if (cmdOpts.name) data.name = cmdOpts.name;
      if (cmdOpts.archived) data.archived = true;
      if (cmdOpts.contactPerson) data.contact_person = cmdOpts.contactPerson;
      if (cmdOpts.phoneNumber) data.phone_number = cmdOpts.phoneNumber;
      if (cmdOpts.email) data.email = cmdOpts.email;
      if (cmdOpts.address) data.address = cmdOpts.address;
      if (cmdOpts.taxNumber) data.tax_number = cmdOpts.taxNumber;
      if (cmdOpts.budgetIds) data.budget_ids = cmdOpts.budgetIds.split(",").map(Number);
      if (cmdOpts.userIds) data.user_ids = cmdOpts.userIds.split(",").map(Number);
      const result = await client.put(client.buildPath(`/departments/${id}`), { department: data });
      output(result, resolveFormat(opts));
    });
}
