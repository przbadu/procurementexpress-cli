import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerComplianceCommands(program: Command): void {
  const compliance = program.command("compliance").description("Compliance check management");

  compliance.command("check")
    .description("Run compliance check on a purchase order")
    .argument("<po-id>", "purchase order ID")
    .action(async (poId: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(client.buildPath(`/purchase_orders/${poId}/compliance_check`));
      output(result, resolveFormat(opts));
    });

  compliance.command("justify")
    .description("Justify a compliance violation")
    .argument("<po-id>", "purchase order ID")
    .requiredOption("--violation-id <id>", "violation ID")
    .requiredOption("--justification <text>", "justification text")
    .action(async (poId: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const body = {
        violation_id: Number(cmdOpts.violationId),
        justification: cmdOpts.justification,
      };
      const result = await client.post(client.buildPath(`/purchase_orders/${poId}/justify_violation`), body);
      output(result, resolveFormat(opts));
    });

  compliance.command("memo")
    .description("Generate a compliance memo for a purchase order")
    .argument("<po-id>", "purchase order ID")
    .action(async (poId: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(client.buildPath(`/purchase_orders/${poId}/compliance_memo`));
      output(result, resolveFormat(opts));
    });

  compliance.command("audit-trail")
    .description("Get compliance audit trail for a purchase order")
    .argument("<po-id>", "purchase order ID")
    .action(async (poId: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/purchase_orders/${poId}/audit_trail`));
      output(result, resolveFormat(opts));
    });
}
