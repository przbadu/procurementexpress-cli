import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerBudgetCommands(program: Command): void {
  const budget = program.command("budget").description("Budget management");

  budget.command("list")
    .description("List budgets")
    .option("--department-id <id>", "filter by department ID")
    .option("--archived", "include archived budgets")
    .option("--show-mappings", "include third-party ID mappings")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.departmentId) params.set("department_id", cmdOpts.departmentId);
      if (cmdOpts.archived) params.set("archived", "true");
      if (cmdOpts.showMappings) params.set("show_mappings", "true");
      const query = params.toString();
      const path = `${client.buildPath("/budgets")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  budget.command("show")
    .description("Show budget details")
    .argument("<id>", "budget ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/budgets/${id}`));
      output(result, resolveFormat(opts));
    });

  budget.command("create")
    .description("Create a new budget")
    .requiredOption("--name <name>", "budget name")
    .requiredOption("--amount <amount>", "budget amount")
    .option("--currency-id <id>", "currency ID")
    .option("--creator-id <id>", "creator user ID")
    .option("--cost-code <code>", "cost code")
    .option("--cost-type <type>", "cost type")
    .option("--start-date <date>", "start date")
    .option("--end-date <date>", "end date")
    .option("--allow-anyone-to-approve", "allow anyone to approve POs")
    .option("--chart-of-account-id <id>", "chart of account ID")
    .option("--qbo-class <class>", "QuickBooks class")
    .option("--approver-ids <ids>", "comma-separated approver IDs")
    .option("--department-ids <ids>", "comma-separated department IDs")
    .option("--custom-fields <json>", "custom field values as JSON array")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const budgetData: Record<string, unknown> = {
        name: cmdOpts.name,
        amount: Number(cmdOpts.amount),
      };
      if (cmdOpts.currencyId) budgetData.currency_id = Number(cmdOpts.currencyId);
      if (cmdOpts.creatorId) budgetData.creator_id = Number(cmdOpts.creatorId);
      if (cmdOpts.costCode) budgetData.cost_code = cmdOpts.costCode;
      if (cmdOpts.costType) budgetData.cost_type = cmdOpts.costType;
      if (cmdOpts.startDate) budgetData.start_date = cmdOpts.startDate;
      if (cmdOpts.endDate) budgetData.end_date = cmdOpts.endDate;
      if (cmdOpts.allowAnyoneToApprove) budgetData.allow_anyone_to_approve_a_po = true;
      if (cmdOpts.chartOfAccountId) budgetData.chart_of_account_id = Number(cmdOpts.chartOfAccountId);
      if (cmdOpts.qboClass) budgetData.qbo_class = cmdOpts.qboClass;
      if (cmdOpts.approverIds) budgetData.approver_ids = cmdOpts.approverIds.split(",").map(Number);
      if (cmdOpts.departmentIds) budgetData.department_ids = cmdOpts.departmentIds.split(",").map(Number);
      if (cmdOpts.customFields) budgetData.custom_field_values_attributes = JSON.parse(cmdOpts.customFields);
      const result = await client.post(client.buildPath("/budgets"), { budget: budgetData });
      output(result, resolveFormat(opts));
    });

  budget.command("update")
    .description("Update a budget")
    .argument("<id>", "budget ID")
    .option("--name <name>", "budget name")
    .option("--amount <amount>", "budget amount")
    .option("--currency-id <id>", "currency ID")
    .option("--cost-code <code>", "cost code")
    .option("--cost-type <type>", "cost type")
    .option("--start-date <date>", "start date")
    .option("--end-date <date>", "end date")
    .option("--allow-anyone-to-approve", "allow anyone to approve POs")
    .option("--chart-of-account-id <id>", "chart of account ID")
    .option("--qbo-class <class>", "QuickBooks class")
    .option("--approver-ids <ids>", "comma-separated approver IDs")
    .option("--department-ids <ids>", "comma-separated department IDs")
    .option("--custom-fields <json>", "custom field values as JSON array")
    .action(async (id: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const budgetData: Record<string, unknown> = {};
      if (cmdOpts.name) budgetData.name = cmdOpts.name;
      if (cmdOpts.amount) budgetData.amount = Number(cmdOpts.amount);
      if (cmdOpts.currencyId) budgetData.currency_id = Number(cmdOpts.currencyId);
      if (cmdOpts.costCode) budgetData.cost_code = cmdOpts.costCode;
      if (cmdOpts.costType) budgetData.cost_type = cmdOpts.costType;
      if (cmdOpts.startDate) budgetData.start_date = cmdOpts.startDate;
      if (cmdOpts.endDate) budgetData.end_date = cmdOpts.endDate;
      if (cmdOpts.allowAnyoneToApprove) budgetData.allow_anyone_to_approve_a_po = true;
      if (cmdOpts.chartOfAccountId) budgetData.chart_of_account_id = Number(cmdOpts.chartOfAccountId);
      if (cmdOpts.qboClass) budgetData.qbo_class = cmdOpts.qboClass;
      if (cmdOpts.approverIds) budgetData.approver_ids = cmdOpts.approverIds.split(",").map(Number);
      if (cmdOpts.departmentIds) budgetData.department_ids = cmdOpts.departmentIds.split(",").map(Number);
      if (cmdOpts.customFields) budgetData.custom_field_values_attributes = JSON.parse(cmdOpts.customFields);
      const result = await client.put(client.buildPath(`/budgets/${id}`), { budget: budgetData });
      output(result, resolveFormat(opts));
    });
}
