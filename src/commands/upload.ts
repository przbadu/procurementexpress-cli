import type { Command } from "commander";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { output } from "../output.js";

export function registerUploadCommands(program: Command): void {
  const upload = program.command("upload").description("File upload management");

  upload.command("po")
    .description("Upload a file to a purchase order")
    .argument("<po-id>", "purchase order ID")
    .requiredOption("--file <path>", "path to file to upload")
    .action(async (poId: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.upload(
        client.buildPath(`/purchase_orders/${poId}/uploads`),
        cmdOpts.file,
      );
      output(result, resolveFormat(opts));
    });

  upload.command("comment")
    .description("Upload a file to a PO comment")
    .argument("<po-id>", "purchase order ID")
    .requiredOption("--comment-id <id>", "comment ID")
    .requiredOption("--file <path>", "path to file to upload")
    .action(async (poId: string, cmdOpts) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.upload(
        client.buildPath(`/purchase_orders/${poId}/comments/${cmdOpts.commentId}/uploads`),
        cmdOpts.file,
      );
      output(result, resolveFormat(opts));
    });

  upload.command("status")
    .description("Check upload processing status")
    .argument("<id>", "upload ID")
    .action(async (id: string) => {
      const opts = program.opts<GlobalOptions>();
      const client = createApiClient(opts);
      const result = await client.get(client.buildPath(`/uploads/${id}/status`));
      output(result, resolveFormat(opts));
    });
}
