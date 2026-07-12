function readEnv(name: string): string | undefined {
  return import.meta.env[name] as string | undefined;
}

export const appEnv = {
  apiBaseUrl: readEnv("VITE_API_BASE_URL")?.trim() || "",
} as const;
