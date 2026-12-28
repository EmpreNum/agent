/** Configuración del puente, leída de variables de entorno (lo que ponés en la config del agente). */
export interface BridgeConfig {
  apiKey: string;
  url: URL;
  headers: Record<string, string>;
}

const KEY_PATTERN = /^emp_([a-z0-9]+)_[A-Za-z0-9]{8}_[A-Za-z0-9]{43}$/;

/** URL del MCP según el entorno que lleva la clave (emp_dev_…, emp_beta_…). */
export const ENVIRONMENT_URLS: Record<string, string> = {
  local: "http://localhost:5081/mcp",
  dev: "https://mcp.dev.emprenum.com/mcp",
  beta: "https://mcp.beta.emprenum.com/mcp",
};
export const DEFAULT_URL = "https://mcp.emprenum.com/mcp";

export class ConfigError extends Error {}

export function keyEnvironment(apiKey: string): string | undefined {
  return KEY_PATTERN.exec(apiKey)?.[1];
}

export function resolveConfig(env: NodeJS.ProcessEnv, version: string): BridgeConfig {
  const apiKey = (env.EMPRENUM_API_KEY ?? "").trim();
  if (!apiKey) {
    throw new ConfigError(
      "Falta EMPRENUM_API_KEY. Creá una clave en Emprenum (Agentes IA) y ponela en la config de tu agente.",
    );
  }
  const environment = keyEnvironment(apiKey);
  if (!environment) {
    throw new ConfigError("EMPRENUM_API_KEY no tiene el formato de una clave de Emprenum (emp_<entorno>_…).");
  }

  const rawUrl = (env.EMPRENUM_URL ?? "").trim() || ENVIRONMENT_URLS[environment] || DEFAULT_URL;
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new ConfigError(`EMPRENUM_URL no es una URL válida: ${rawUrl}`);
  }
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && loopback)) {
    throw new ConfigError("EMPRENUM_URL tiene que ser https (la clave viaja en cada pedido).");
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "User-Agent": `emprenum-mcp/${version} (node ${process.version})`,
  };
  // Acotar el alcance desde la config del agente: el servidor solo achica, nunca amplía.
  const narrowing: Array<[string, string]> = [
    ["EMPRENUM_SCOPES", "X-Emprenum-Scopes"],
    ["EMPRENUM_TOOLSETS", "X-Emprenum-Toolsets"],
    ["EMPRENUM_READ_ONLY", "X-Emprenum-Read-Only"],
  ];
  for (const [variable, header] of narrowing) {
    const value = (env[variable] ?? "").trim();
    if (value) headers[header] = value;
  }
  return { apiKey, url, headers };
}
