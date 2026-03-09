import Conf from "conf";
import type { ApiVersion } from "./api-client.js";

export interface ProfileConfig {
  baseUrl: string;
  apiVersion: ApiVersion;
  token: string | null;
  companyId: string | null;
  refreshToken: string | null;
  tokenExpiresAt: number | null;
  clientId: string | null;
  clientSecret: string | null;
}

export interface AppConfig {
  activeProfile: string;
  profiles: Record<string, ProfileConfig>;
  defaultFormat: "json" | "table" | "csv";
}

const DEFAULT_PROFILE: ProfileConfig = {
  baseUrl: "https://app.procurementexpress.com",
  apiVersion: "v1",
  token: null,
  companyId: null,
  refreshToken: null,
  tokenExpiresAt: null,
  clientId: null,
  clientSecret: null,
};

const DEFAULT_CONFIG: AppConfig = {
  activeProfile: "production",
  profiles: {
    production: { ...DEFAULT_PROFILE },
  },
  defaultFormat: "json",
};

let store: Conf<AppConfig> | null = null;

function getStore(): Conf<AppConfig> {
  if (!store) {
    store = new Conf<AppConfig>({
      projectName: "procurementexpress.com",
      projectSuffix: "",
      defaults: DEFAULT_CONFIG,
    });
  }
  return store;
}

export function getConfig(): AppConfig {
  return getStore().store;
}

export function getActiveProfileName(): string {
  return getStore().get("activeProfile");
}

export function getActiveProfile(): ProfileConfig {
  const config = getConfig();
  const name = config.activeProfile;
  return config.profiles[name] ?? { ...DEFAULT_PROFILE };
}

export function setActiveProfile(name: string): void {
  const config = getConfig();
  if (!config.profiles[name]) {
    throw new Error(`Profile "${name}" does not exist. Use "pex config add-profile ${name}" first.`);
  }
  getStore().set("activeProfile", name);
}

export function getProfile(name: string): ProfileConfig | undefined {
  return getConfig().profiles[name];
}

export function setProfile(name: string, profile: ProfileConfig): void {
  getStore().set(`profiles.${name}` as keyof AppConfig, profile as never);
}

export function updateProfile(name: string, updates: Partial<ProfileConfig>): void {
  const existing = getProfile(name) ?? { ...DEFAULT_PROFILE };
  setProfile(name, { ...existing, ...updates });
}

export function addProfile(name: string, baseUrl?: string): void {
  const config = getConfig();
  if (config.profiles[name]) {
    throw new Error(`Profile "${name}" already exists.`);
  }
  setProfile(name, {
    ...DEFAULT_PROFILE,
    baseUrl: baseUrl ?? DEFAULT_PROFILE.baseUrl,
  });
}

export function setConfigValue(key: string, value: string): void {
  if (key === "defaultFormat") {
    if (!["json", "table", "csv"].includes(value)) {
      throw new Error(`Invalid format: ${value}. Must be json, table, or csv.`);
    }
    getStore().set("defaultFormat", value as AppConfig["defaultFormat"]);
  } else {
    throw new Error(`Unknown config key: ${key}`);
  }
}

export function resetConfig(): void {
  getStore().clear();
}

export function getDefaultFormat(): AppConfig["defaultFormat"] {
  return getStore().get("defaultFormat") ?? "json";
}

export function getConfigPath(): string {
  return getStore().path;
}

export { DEFAULT_PROFILE };
