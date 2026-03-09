#!/usr/bin/env node

import { createProgram } from "./cli.js";
import { registerAuthCommands } from "./commands/auth.js";
import { registerConfigCommands } from "./commands/config-cmd.js";
import { registerCompanyCommands } from "./commands/company.js";
import { registerPoCommands } from "./commands/po.js";
import { registerInvoiceCommands } from "./commands/invoice.js";
import { registerBudgetCommands } from "./commands/budget.js";
import { registerDepartmentCommands } from "./commands/department.js";
import { registerSupplierCommands } from "./commands/supplier.js";
import { registerProductCommands } from "./commands/product.js";
import { registerPaymentCommands } from "./commands/payment.js";
import { registerApprovalFlowCommands } from "./commands/approval-flow.js";
import { registerTaxRateCommands } from "./commands/tax-rate.js";
import { registerWebhookCommands } from "./commands/webhook.js";
import { registerCommentCommands } from "./commands/comment.js";
import { registerSupplementaryCommands } from "./commands/supplementary.js";
import { registerComplianceCommands } from "./commands/compliance.js";
import { registerUploadCommands } from "./commands/upload.js";

const program = createProgram();

registerAuthCommands(program);
registerConfigCommands(program);
registerCompanyCommands(program);
registerPoCommands(program);
registerInvoiceCommands(program);
registerBudgetCommands(program);
registerDepartmentCommands(program);
registerSupplierCommands(program);
registerProductCommands(program);
registerPaymentCommands(program);
registerApprovalFlowCommands(program);
registerTaxRateCommands(program);
registerWebhookCommands(program);
registerCommentCommands(program);
registerComplianceCommands(program);
registerUploadCommands(program);
registerSupplementaryCommands(program);

program.parseAsync(process.argv).catch((err: Error) => {
  console.error(err.message);
  process.exit(1);
});
