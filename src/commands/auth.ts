import type { Command } from "commander";
import { ApiClient } from "../api-client.js";
import { AuthManager } from "../auth.js";
import { createApiClient, resolveFormat, type GlobalOptions } from "../cli.js";
import { getActiveProfile, getActiveProfileName, updateProfile } from "../config.js";
import { output } from "../output.js";

export function registerAuthCommands(program: Command): void {
  const auth = program.command("auth").description("Authentication commands");

  auth
    .command("login")
    .description("Authenticate with the ProcurementExpress API")
    .option("--token <token>", "V1 API authentication token")
    .option("--company-id <id>", "Company ID (required for V1)")
    .option("--email <email>", "Email for V3 OAuth2 login")
    .option("--password <password>", "Password for V3 OAuth2 login")
    .option("--client-id <id>", "OAuth2 client ID")
    .option("--client-secret <secret>", "OAuth2 client secret")
    .option("--base-url <url>", "API base URL")
    .option("--api-version <version>", "API version: v1 or v3")
    .action(async (_opts, cmd) => {
      const parentOpts = program.opts<GlobalOptions>();
      const profileName = getActiveProfileName();
      const format = resolveFormat(parentOpts);
      // Merge: subcommand opts take priority, fall back to parent opts
      // (Commander routes --token/--company-id to the root when both define them)
      const localOpts = cmd.opts();
      const opts = {
        ...localOpts,
        token: localOpts.token || parentOpts.token,
        companyId: localOpts.companyId || parentOpts.companyId,
        baseUrl: localOpts.baseUrl || parentOpts.baseUrl,
        apiVersion: localOpts.apiVersion || parentOpts.apiVersion,
      };

      if (opts.token && opts.companyId) {
        // V1 token auth
        const baseUrl = opts.baseUrl || parentOpts.baseUrl || getActiveProfile().baseUrl;
        const client = new ApiClient(baseUrl, "v1");
        const authManager = new AuthManager(client);
        authManager.authenticateV1(opts.token, opts.companyId);

        // Validate token
        try {
          await authManager.validateToken();
        } catch (err) {
          console.error("Login failed: invalid token or company ID");
          process.exit(1);
        }

        updateProfile(profileName, {
          baseUrl: baseUrl,
          apiVersion: "v1",
          token: opts.token,
          companyId: opts.companyId,
        });

        output({ status: "ok", profile: profileName, apiVersion: "v1" }, format);
      } else if (opts.email && opts.password) {
        // V3 OAuth2
        const baseUrl = opts.baseUrl || parentOpts.baseUrl || getActiveProfile().baseUrl;
        const apiVersion = opts.apiVersion || "v3";
        const client = new ApiClient(baseUrl, apiVersion as "v1" | "v3");
        const authManager = new AuthManager(client, opts.clientId, opts.clientSecret);

        try {
          const tokenResponse = await authManager.authenticateV3(opts.email, opts.password);
          updateProfile(profileName, {
            baseUrl: baseUrl,
            apiVersion: apiVersion as "v1" | "v3",
            token: tokenResponse.access_token,
            refreshToken: tokenResponse.refresh_token,
            tokenExpiresAt: tokenResponse.created_at + tokenResponse.expires_in,
            clientId: opts.clientId || null,
            clientSecret: opts.clientSecret || null,
          });
          output({ status: "ok", profile: profileName, apiVersion }, format);
        } catch (err) {
          console.error(`Login failed: ${(err as Error).message}`);
          process.exit(1);
        }
      } else {
        console.error("Provide either --token + --company-id (V1) or --email + --password (V3)");
        process.exit(1);
      }
    });

  auth
    .command("logout")
    .description("Revoke token and clear credentials from config")
    .action(async () => {
      const parentOpts = program.opts<GlobalOptions>();
      const format = resolveFormat(parentOpts);
      const profileName = getActiveProfileName();

      try {
        const client = createApiClient(parentOpts);
        const authManager = new AuthManager(client);
        await authManager.revokeToken();
      } catch {
        // Ignore errors during revocation
      }

      updateProfile(profileName, {
        token: null,
        refreshToken: null,
        tokenExpiresAt: null,
        companyId: null,
        clientId: null,
        clientSecret: null,
      });

      output({ status: "ok", message: "Logged out" }, format);
    });

  auth
    .command("status")
    .description("Show current authentication status")
    .action(async () => {
      const parentOpts = program.opts<GlobalOptions>();
      const format = resolveFormat(parentOpts);
      const profile = getActiveProfile();
      const profileName = getActiveProfileName();

      const status: Record<string, unknown> = {
        profile: profileName,
        baseUrl: profile.baseUrl,
        apiVersion: profile.apiVersion,
        authenticated: !!profile.token,
        companyId: profile.companyId,
      };

      if (profile.tokenExpiresAt) {
        const now = Math.floor(Date.now() / 1000);
        status.tokenExpired = now >= profile.tokenExpiresAt;
        status.tokenExpiresAt = new Date(profile.tokenExpiresAt * 1000).toISOString();
      }

      output(status, format);
    });

  auth
    .command("update-profile")
    .description("Update current user profile")
    .option("--name <name>", "display name")
    .option("--first-name <name>", "first name")
    .option("--last-name <name>", "last name")
    .option("--email <email>", "email address")
    .option("--phone-number <phone>", "phone number")
    .action(async (cmdOpts) => {
      const parentOpts = program.opts<GlobalOptions>();
      const format = resolveFormat(parentOpts);
      const client = createApiClient(parentOpts);
      const data: Record<string, unknown> = {};
      if (cmdOpts.name) data.name = cmdOpts.name;
      if (cmdOpts.firstName) data.first_name = cmdOpts.firstName;
      if (cmdOpts.lastName) data.last_name = cmdOpts.lastName;
      if (cmdOpts.email) data.email = cmdOpts.email;
      if (cmdOpts.phoneNumber) data.phone_number = cmdOpts.phoneNumber;
      const result = await client.put(client.buildPath("/user"), { user: data });
      output(result, format);
    });

  auth
    .command("whoami")
    .description("Show current user profile from the API")
    .action(async () => {
      const parentOpts = program.opts<GlobalOptions>();
      const format = resolveFormat(parentOpts);
      const client = createApiClient(parentOpts);
      const authManager = new AuthManager(client);

      try {
        const result = await authManager.validateToken();
        output(result, format);
      } catch (err) {
        console.error(`Failed: ${(err as Error).message}`);
        process.exit(1);
      }
    });
}
