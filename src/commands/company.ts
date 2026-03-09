import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { getActiveProfileName, updateProfile } from "../config.js";
import { output } from "../output.js";

export function registerCompanyCommands(program: Command): void {
  const company = program.command("company").description("Company management");

  company
    .command("list")
    .description("List companies for the current user")
    .action(async () => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath("/companies"));
      output(result, resolveFormat(opts));
    });

  company
    .command("show")
    .description("Show company details")
    .argument("<id>", "company ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/companies/${id}`));
      output(result, resolveFormat(opts));
    });

  company
    .command("details")
    .description("Get full company details including settings, custom fields, currencies")
    .action(async () => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath("/companies/details"));
      output(result, resolveFormat(opts));
    });

  company
    .command("set")
    .description("Set the active company ID in your profile")
    .argument("<id>", "company ID")
    .action((id: string) => {
      const opts = program.opts<GlobalOptions>();
      const profileName = getActiveProfileName();
      updateProfile(profileName, { companyId: id });
      output({ status: "ok", companyId: id }, resolveFormat(opts));
    });

  company
    .command("employees")
    .description("List company employees")
    .action(async () => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath("/companies/employees"));
      output(result, resolveFormat(opts));
    });

  company
    .command("approvers")
    .description("List approvers for the active company")
    .option("--department-id <id>", "filter by department ID")
    .action(async (cmdOpts: { departmentId?: string }) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.departmentId) params.set("department_id", cmdOpts.departmentId);
      const query = params.toString();
      const path = `${client.buildPath("/companies/approvers")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  company
    .command("all-approvers")
    .description("List all approvers across all departments")
    .action(async () => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath("/companies/all_approvers"));
      output(result, resolveFormat(opts));
    });

  company
    .command("invite")
    .description("Invite a user to the company")
    .requiredOption("--email <email>", "user email")
    .requiredOption("--name <name>", "user name")
    .requiredOption("--roles <roles>", "comma-separated roles: companyadmin, approver, teammember, finance")
    .option("--approval-limit <limit>", "approval limit amount")
    .option("--department-ids <ids>", "comma-separated department IDs")
    .action(async (cmdOpts: {
      email: string;
      name: string;
      roles: string;
      approvalLimit?: string;
      departmentIds?: string;
    }) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const body: Record<string, unknown> = {
        email: cmdOpts.email,
        name: cmdOpts.name,
        roles: cmdOpts.roles.split(","),
      };
      if (cmdOpts.approvalLimit) body.approval_limit = Number(cmdOpts.approvalLimit);
      if (cmdOpts.departmentIds) body.department_ids = cmdOpts.departmentIds.split(",").map(Number);
      const result = await client.post(client.buildPath("/companies/send_user_invite"), body);
      output(result, resolveFormat(opts));
    });

  company
    .command("invite-limit")
    .description("Show remaining invite limit")
    .action(async () => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath("/companies/invite_limit_left"));
      output(result, resolveFormat(opts));
    });

  company
    .command("pending-invites")
    .description("List pending invitations")
    .action(async () => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath("/companies/pending_invites"));
      output(result, resolveFormat(opts));
    });

  company
    .command("cancel-invite")
    .description("Cancel a pending invitation")
    .argument("<token>", "invitation token")
    .action(async (token: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(client.buildPath("/companies/cancel_invite"), { token });
      output(result, resolveFormat(opts));
    });

  company
    .command("resend-invite")
    .description("Resend a pending invitation")
    .argument("<token>", "invitation token")
    .action(async (token: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.post(client.buildPath("/companies/resend_invite"), { token });
      output(result, resolveFormat(opts));
    });
}
