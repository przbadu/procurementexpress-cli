import { Command } from "commander";
import { ApiClient, type ApiVersion } from "./api-client.js";
import { getActiveProfile, getDefaultFormat } from "./config.js";
import type { OutputFormat } from "./output.js";

export interface GlobalOptions {
  format: OutputFormat;
  profile?: string;
  baseUrl?: string;
  token?: string;
  companyId?: string;
  apiVersion?: ApiVersion;
  verbose?: boolean;
}

/**
 * Create an ApiClient configured from CLI flags > env vars > active profile.
 */
export function createApiClient(opts: GlobalOptions): ApiClient {
  const profile = getActiveProfile();

  const baseUrl = opts.baseUrl
    || process.env.PROCUREMENTEXPRESS_API_BASE_URL
    || profile.baseUrl;

  const apiVersion = opts.apiVersion
    || (process.env.PROCUREMENTEXPRESS_API_VERSION as ApiVersion)
    || profile.apiVersion
    || "v1";

  const client = new ApiClient(baseUrl, apiVersion);

  const token = opts.token
    || process.env.PROCUREMENTEXPRESS_AUTH_TOKEN
    || profile.token;
  if (token) client.setToken(token);

  const companyId = opts.companyId
    || process.env.PROCUREMENTEXPRESS_COMPANY_ID
    || profile.companyId;
  if (companyId) client.setCompanyId(companyId);

  return client;
}

export function resolveFormat(opts: GlobalOptions): OutputFormat {
  return opts.format || getDefaultFormat();
}

export function createProgram(): Command {
  const program = new Command();

  program
    .name("pex")
    .description("ProcurementExpress CLI — manage purchase orders, invoices, and more")
    .version("0.1.0")
    .option("--format <format>", "output format: json, table, csv", "json")
    .option("--profile <name>", "config profile to use")
    .option("--base-url <url>", "API base URL")
    .option("--token <token>", "authentication token")
    .option("--company-id <id>", "company ID")
    .option("--api-version <version>", "API version: v1 or v3")
    .option("--verbose", "verbose output");

  return program;
}
