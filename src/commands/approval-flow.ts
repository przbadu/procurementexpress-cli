import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerApprovalFlowCommands(program: Command): void {
  const af = program.command("approval-flow").description("Approval flow management");

  af.command("list")
    .description("List active approval flows")
    .option("--search <term>", "search by flow name")
    .option("--page <n>", "page number")
    .option("--per-page <n>", "results per page")
    .option("--sort <column>", "sort column")
    .option("--direction <dir>", "sort direction: asc, desc")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.search) params.set("search", cmdOpts.search);
      if (cmdOpts.page) params.set("page", cmdOpts.page);
      if (cmdOpts.perPage) params.set("per_page", cmdOpts.perPage);
      if (cmdOpts.sort) params.set("sort", cmdOpts.sort);
      if (cmdOpts.direction) params.set("direction", cmdOpts.direction);
      const query = params.toString();
      const path = `${client.buildPath("/approval_flows")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  af.command("show")
    .description("Show approval flow details including steps and conditions")
    .argument("<id>", "approval flow ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/approval_flows/${id}`));
      output(result, resolveFormat(opts));
    });

  af.command("create")
    .description("Create an approval flow with steps, approvers, and conditions")
    .requiredOption("--name <name>", "flow name")
    .requiredOption("--document-type <type>", "0=purchase_order, 1=invoice")
    .option("--self-approval-allowed", "allow PO creator to self-approve")
    .requiredOption("--steps <json>", "approval steps as JSON array")
    .option("--conditions <json>", "flow-level conditions as JSON array")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const steps = JSON.parse(cmdOpts.steps);
      const flowData: Record<string, unknown> = {
        name: cmdOpts.name,
        document_type: Number(cmdOpts.documentType),
        approval_steps_attributes: steps.map((step: Record<string, unknown>) => ({
          ...(step.id ? { id: step.id } : {}),
          step_no: step.step_no,
          all_should_approve: step.all_should_approve,
          approval_step_approvers_attributes: (step.approver_user_ids as number[]).map((uid: number) => ({
            user_id: uid,
          })),
          ...(step.conditions
            ? { approval_conditions_attributes: step.conditions }
            : {}),
        })),
      };
      if (cmdOpts.selfApprovalAllowed) flowData.self_approval_allowed = true;
      if (cmdOpts.conditions) flowData.approval_conditions_attributes = JSON.parse(cmdOpts.conditions);
      const result = await client.post(client.buildPath("/approval_flows"), { approval_flow: flowData });
      output(result, resolveFormat(opts));
    });

  af.command("update")
    .description("Update an existing approval flow")
    .argument("<id>", "approval flow ID")
    .option("--name <name>", "flow name")
    .option("--document-type <type>", "0=purchase_order, 1=invoice")
    .option("--self-approval-allowed", "allow self-approval")
    .option("--steps <json>", "approval steps as JSON array")
    .option("--conditions <json>", "flow-level conditions as JSON array")
    .action(async (id: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const flowData: Record<string, unknown> = {};
      if (cmdOpts.name) flowData.name = cmdOpts.name;
      if (cmdOpts.documentType) flowData.document_type = Number(cmdOpts.documentType);
      if (cmdOpts.selfApprovalAllowed) flowData.self_approval_allowed = true;
      if (cmdOpts.steps) {
        const steps = JSON.parse(cmdOpts.steps);
        flowData.approval_steps_attributes = steps.map((step: Record<string, unknown>) => ({
          ...(step.id ? { id: step.id } : {}),
          step_no: step.step_no,
          all_should_approve: step.all_should_approve,
          ...(step._destroy ? { _destroy: true } : {}),
          approval_step_approvers_attributes: (step.approver_user_ids as number[]).map((uid: number) => ({
            user_id: uid,
          })),
          ...(step.conditions
            ? { approval_conditions_attributes: step.conditions }
            : {}),
        }));
      }
      if (cmdOpts.conditions) flowData.approval_conditions_attributes = JSON.parse(cmdOpts.conditions);
      const result = await client.put(client.buildPath(`/approval_flows/${id}`), { approval_flow: flowData });
      output(result, resolveFormat(opts));
    });

  af.command("delete")
    .description("Delete an approval flow permanently")
    .argument("<id>", "approval flow ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.delete(client.buildPath(`/approval_flows/${id}`));
      output(result, resolveFormat(opts));
    });

  af.command("archive")
    .description("Archive an approval flow")
    .argument("<id>", "approval flow ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.put(client.buildPath(`/approval_flows/${id}/archive`));
      output(result, resolveFormat(opts));
    });

  af.command("publish")
    .description("Publish an approval flow to make it active")
    .argument("<id>", "approval flow ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.patch(client.buildPath(`/approval_flows/${id}/publish`));
      output(result, resolveFormat(opts));
    });

  af.command("unpublish")
    .description("Unpublish/deactivate an approval flow")
    .argument("<id>", "approval flow ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.patch(client.buildPath(`/approval_flows/${id}/unpublish`));
      output(result, resolveFormat(opts));
    });

  af.command("runs")
    .description("List approval flow runs")
    .argument("<id>", "approval flow ID")
    .option("--status <status>", "filter: in_progress, completed, rejected")
    .option("--keyword <keyword>", "search keyword")
    .option("--date-range <range>", "24h, 7d, 30d, 60d, custom")
    .option("--date-from <date>", "start date for custom range")
    .option("--date-to <date>", "end date for custom range")
    .option("--page <n>", "page number")
    .option("--per-page <n>", "results per page")
    .action(async (id: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.status) params.set("status", cmdOpts.status);
      if (cmdOpts.keyword) params.set("keyword", cmdOpts.keyword);
      if (cmdOpts.dateRange) params.set("date_range", cmdOpts.dateRange);
      if (cmdOpts.dateFrom) params.set("date_from", cmdOpts.dateFrom);
      if (cmdOpts.dateTo) params.set("date_to", cmdOpts.dateTo);
      if (cmdOpts.page) params.set("page", cmdOpts.page);
      if (cmdOpts.perPage) params.set("per_page", cmdOpts.perPage);
      const query = params.toString();
      const path = `${client.buildPath(`/approval_flows/${id}/runs`)}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  af.command("entity")
    .description("Get details about a specific entity that went through an approval flow")
    .argument("<id>", "approval flow ID")
    .requiredOption("--entity-id <entityId>", "entity ID (PO or invoice ID)")
    .action(async (id: string, cmdOpts: { entityId: string }) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const path = `${client.buildPath(`/approval_flows/${id}/show_entity`)}?entity_id=${cmdOpts.entityId}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  af.command("versions")
    .description("List all versions of an approval flow")
    .argument("<id>", "approval flow ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/approval_flows/${id}/versions`));
      output(result, resolveFormat(opts));
    });

  af.command("version-details")
    .description("Get full details of a specific version")
    .argument("<id>", "approval flow ID")
    .requiredOption("--version-id <versionId>", "version ID")
    .action(async (id: string, cmdOpts: { versionId: string }) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const path = `${client.buildPath(`/approval_flows/${id}/version_details`)}?version_id=${cmdOpts.versionId}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  af.command("rerun")
    .description("Rerun approval flows for specific POs and/or invoices")
    .option("--order-ids <ids>", "comma-separated PO IDs")
    .option("--invoice-ids <ids>", "comma-separated invoice IDs")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const body: Record<string, unknown> = {};
      if (cmdOpts.orderIds) body.order_ids = cmdOpts.orderIds.split(",").map(Number);
      if (cmdOpts.invoiceIds) body.invoice_ids = cmdOpts.invoiceIds.split(",").map(Number);
      const result = await client.post(client.buildPath("/approval_flows/rerun_approval_flows"), body);
      output(result, resolveFormat(opts));
    });
}
