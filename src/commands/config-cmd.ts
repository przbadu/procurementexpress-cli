import type { Command } from "commander";
import { resolveFormat, type GlobalOptions } from "../cli.js";
import {
  addProfile,
  getConfig,
  getConfigPath,
  resetConfig,
  setActiveProfile,
  setConfigValue,
} from "../config.js";
import { output } from "../output.js";

export function registerConfigCommands(program: Command): void {
  const config = program.command("config").description("Configuration management");

  config
    .command("show")
    .description("Show current configuration")
    .action(() => {
      const parentOpts = program.opts<GlobalOptions>();
      const format = resolveFormat(parentOpts);
      const cfg = getConfig();
      // Redact tokens for display
      const redacted = {
        ...cfg,
        configPath: getConfigPath(),
        profiles: Object.fromEntries(
          Object.entries(cfg.profiles).map(([name, profile]) => [
            name,
            {
              ...profile,
              token: profile.token ? "***" : null,
              refreshToken: profile.refreshToken ? "***" : null,
              clientSecret: profile.clientSecret ? "***" : null,
            },
          ]),
        ),
      };
      output(redacted, format);
    });

  config
    .command("set")
    .description("Set a configuration value")
    .argument("<key>", "config key (e.g., defaultFormat)")
    .argument("<value>", "config value")
    .action((key: string, value: string) => {
      const parentOpts = program.opts<GlobalOptions>();
      const format = resolveFormat(parentOpts);
      try {
        setConfigValue(key, value);
        output({ status: "ok", key, value }, format);
      } catch (err) {
        console.error((err as Error).message);
        process.exit(1);
      }
    });

  config
    .command("reset")
    .description("Reset configuration to defaults")
    .action(() => {
      const parentOpts = program.opts<GlobalOptions>();
      const format = resolveFormat(parentOpts);
      resetConfig();
      output({ status: "ok", message: "Config reset to defaults" }, format);
    });

  config
    .command("use")
    .description("Switch to a different profile")
    .argument("<profile>", "profile name")
    .action((profile: string) => {
      const parentOpts = program.opts<GlobalOptions>();
      const format = resolveFormat(parentOpts);
      try {
        setActiveProfile(profile);
        output({ status: "ok", activeProfile: profile }, format);
      } catch (err) {
        console.error((err as Error).message);
        process.exit(1);
      }
    });

  config
    .command("add-profile")
    .description("Add a new configuration profile")
    .argument("<name>", "profile name")
    .option("--base-url <url>", "API base URL for this profile")
    .action((name: string, opts: { baseUrl?: string }) => {
      const parentOpts = program.opts<GlobalOptions>();
      const format = resolveFormat(parentOpts);
      try {
        addProfile(name, opts.baseUrl);
        output({ status: "ok", profile: name }, format);
      } catch (err) {
        console.error((err as Error).message);
        process.exit(1);
      }
    });
}
