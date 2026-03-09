import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerWebhookCommands(program: Command): void {
  const webhook = program.command("webhook").description("Webhook management");

  webhook.command("list")
    .description("List webhooks")
    .option("--archived", "include archived webhooks")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const params = new URLSearchParams();
      if (cmdOpts.archived) params.set("archived", "true");
      const query = params.toString();
      const path = `${client.buildPath("/webhooks")}${query ? `?${query}` : ""}`;
      const result = await client.get(path);
      output(result, resolveFormat(opts));
    });

  webhook.command("show")
    .description("Show webhook details")
    .argument("<id>", "webhook ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/webhooks/${id}`));
      output(result, resolveFormat(opts));
    });

  webhook.command("create")
    .description("Create a new webhook")
    .requiredOption("--name <name>", "webhook name")
    .requiredOption("--url <url>", "webhook URL")
    .requiredOption("--event-type <events>", "comma-separated event types")
    .option("--json-wrapper <wrapper>", "JSON wrapper key")
    .option("--send-as-text", "send as text instead of JSON")
    .option("--authentication-header <header>", "authentication header value")
    .option("--basic-auth-uname <uname>", "basic auth username")
    .option("--basic-auth-pword <pword>", "basic auth password")
    .option("--attributes <json>", "webhook attributes as JSON array")
    .action(async (cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const data: Record<string, unknown> = {
        name: cmdOpts.name,
        url: cmdOpts.url,
        event_type: cmdOpts.eventType.split(","),
      };
      if (cmdOpts.jsonWrapper) data.json_wrapper = cmdOpts.jsonWrapper;
      if (cmdOpts.sendAsText) data.send_as_text = true;
      if (cmdOpts.authenticationHeader) data.authentication_header = cmdOpts.authenticationHeader;
      if (cmdOpts.basicAuthUname) data.basic_auth_uname = cmdOpts.basicAuthUname;
      if (cmdOpts.basicAuthPword) data.basic_auth_pword = cmdOpts.basicAuthPword;
      if (cmdOpts.attributes) data.webhook_attributes_attributes = JSON.parse(cmdOpts.attributes);
      const result = await client.post(client.buildPath("/webhooks"), { webhook: data });
      output(result, resolveFormat(opts));
    });

  webhook.command("update")
    .description("Update a webhook")
    .argument("<id>", "webhook ID")
    .option("--name <name>", "webhook name")
    .option("--url <url>", "webhook URL")
    .option("--event-type <events>", "comma-separated event types")
    .option("--json-wrapper <wrapper>", "JSON wrapper key")
    .option("--send-as-text", "send as text")
    .option("--authentication-header <header>", "authentication header value")
    .option("--basic-auth-uname <uname>", "basic auth username")
    .option("--basic-auth-pword <pword>", "basic auth password")
    .option("--archived", "archive webhook")
    .option("--attributes <json>", "webhook attributes as JSON array")
    .action(async (id: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const data: Record<string, unknown> = {};
      if (cmdOpts.name) data.name = cmdOpts.name;
      if (cmdOpts.url) data.url = cmdOpts.url;
      if (cmdOpts.eventType) data.event_type = cmdOpts.eventType.split(",");
      if (cmdOpts.jsonWrapper) data.json_wrapper = cmdOpts.jsonWrapper;
      if (cmdOpts.sendAsText) data.send_as_text = true;
      if (cmdOpts.authenticationHeader) data.authentication_header = cmdOpts.authenticationHeader;
      if (cmdOpts.basicAuthUname) data.basic_auth_uname = cmdOpts.basicAuthUname;
      if (cmdOpts.basicAuthPword) data.basic_auth_pword = cmdOpts.basicAuthPword;
      if (cmdOpts.archived) data.archived = true;
      if (cmdOpts.attributes) data.webhook_attributes_attributes = JSON.parse(cmdOpts.attributes);
      const result = await client.put(client.buildPath(`/webhooks/${id}`), { webhook: data });
      output(result, resolveFormat(opts));
    });

  webhook.command("delete")
    .description("Delete a webhook permanently")
    .argument("<id>", "webhook ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.delete(client.buildPath(`/webhooks/${id}`));
      output(result, resolveFormat(opts));
    });
}
