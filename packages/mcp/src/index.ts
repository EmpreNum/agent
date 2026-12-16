#!/usr/bin/env node
/**
 * @emprenum/mcp — puente stdio ⇄ servidor MCP remoto de Emprenum.
 *
 * Los agentes que hablan MCP por stdio (Claude Code, Codex, Cursor, Claude Desktop…) lo lanzan con
 * `npx -y @emprenum/mcp`. Reenvía cada mensaje JSON-RPC tal cual al servidor remoto (Streamable
 * HTTP) con la clave de API, así que tools, resources, prompts y notificaciones son exactamente
 * los del servidor: acá no hay lógica de negocio ni lista de tools.
 */
import { readFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import type { JSONRPCMessage } from "@modelcontextprotocol/sdk/types.js";
import { ConfigError, resolveConfig, type BridgeConfig } from "./config.js";

const VERSION: string = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
).version;

const log = (message: string) => process.stderr.write(`[emprenum-mcp] ${message}\n`);

function remoteTransport(config: BridgeConfig): StreamableHTTPClientTransport {
  return new StreamableHTTPClientTransport(config.url, { requestInit: { headers: config.headers } });
}

/** Explica los errores HTTP más comunes en criollo (llegan al agente como error JSON-RPC). */
export function describeError(error: unknown): string {
  // El SDK deja el status HTTP en `code` (StreamableHTTPError) y a veces el mensaje viene vacío.
  const status = typeof (error as { code?: unknown })?.code === "number" ? (error as { code: number }).code : undefined;
  const text = `${status ?? ""} ${error instanceof Error ? error.message : String(error)}`.trim();
  if (/\b401\b/.test(text)) return "La clave de Emprenum es inválida, venció o fue revocada (401). Generá una nueva en Agentes IA.";
  if (/\b403\b/.test(text)) return "La clave no tiene permiso para esto (403).";
  if (/\b429\b/.test(text)) return "Demasiados pedidos a Emprenum (429). Esperá un minuto.";
  if (/fetch failed|ECONNREFUSED|ENOTFOUND|ETIMEDOUT/i.test(text)) return `No se pudo conectar con Emprenum: ${text}`;
  return `Error hablando con Emprenum: ${text}`;
}

async function runBridge(config: BridgeConfig): Promise<void> {
  const local = new StdioServerTransport();
  const remote = remoteTransport(config);

  const replyError = (message: JSONRPCMessage, error: unknown) => {
    if ("method" in message && "id" in message && message.id !== undefined) {
      void local.send({
        jsonrpc: "2.0",
        id: message.id,
        error: { code: -32603, message: describeError(error) },
      });
    } else {
      log(describeError(error));
    }
  };

  local.onmessage = (message) => {
    remote.send(message).catch((error) => replyError(message, error));
  };
  remote.onmessage = (message) => {
    // Al terminar el handshake, el transporte HTTP tiene que mandar la versión negociada.
    if ("result" in message && message.result && typeof message.result === "object" &&
        "protocolVersion" in message.result && typeof message.result.protocolVersion === "string") {
      remote.setProtocolVersion(message.result.protocolVersion);
    }
    void local.send(message);
  };
  remote.onerror = (error) => log(describeError(error));
  local.onerror = (error) => log(`stdio: ${error.message}`);

  const shutdown = async () => {
    await Promise.allSettled([remote.close(), local.close()]);
    process.exit(0);
  };
  local.onclose = () => void shutdown();
  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());

  await remote.start();
  await local.start();
  log(`conectado a ${config.url.href}`);
}

/** `--check`: valida la clave y muestra a qué negocio y con qué permisos se conecta. */
async function runCheck(config: BridgeConfig): Promise<number> {
  const client = new Client({ name: "emprenum-mcp-check", version: VERSION });
  try {
    await client.connect(remoteTransport(config));
    const business = await client.readResource({ uri: "emprenum://business" });
    const first = business.contents[0];
    const info = JSON.parse("text" in first ? String(first.text) : "{}");
    const tools = await client.listTools();
    console.log(`✓ Conectado a ${config.url.href}`);
    console.log(`  Negocio: ${info.businessName ?? info.businessId} (rol ${info.role ?? "?"})`);
    console.log(`  Conexión: ${info.connection ?? "?"}${info.expiresAtUtc ? `, vence ${info.expiresAtUtc}` : ""}`);
    console.log(`  Permisos: ${(info.effectiveScopes ?? []).join(", ") || "ninguno"}`);
    console.log(`  Tools disponibles: ${tools.tools.length}`);
    return 0;
  } catch (error) {
    console.error(`✗ ${describeError(error)}`);
    return 1;
  } finally {
    await client.close().catch(() => undefined);
  }
}

const HELP = `emprenum-mcp ${VERSION} — conecta tu agente de IA con Emprenum (MCP por stdio)

Uso:  npx -y @emprenum/mcp            (lo lanza tu agente)
      npx -y @emprenum/mcp --check    (valida la clave y muestra negocio y permisos)

Variables:
  EMPRENUM_API_KEY    clave de API (obligatoria; se crea en Emprenum → Agentes IA)
  EMPRENUM_URL        servidor MCP (por defecto, según el entorno de la clave)
  EMPRENUM_SCOPES     achica permisos, ej. "ventas:read,estadisticas:read"
  EMPRENUM_TOOLSETS   solo estos módulos, ej. "ventas,estadisticas"
  EMPRENUM_READ_ONLY  "true" para solo lectura
`;

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    process.stdout.write(HELP);
    return;
  }
  if (args.includes("--version") || args.includes("-v")) {
    process.stdout.write(`${VERSION}\n`);
    return;
  }

  let config: BridgeConfig;
  try {
    config = resolveConfig(process.env, VERSION);
  } catch (error) {
    if (error instanceof ConfigError) {
      log(error.message);
      process.exit(2);
    }
    throw error;
  }

  if (args.includes("--check")) {
    process.exit(await runCheck(config));
  }
  await runBridge(config);
}

main().catch((error) => {
  log(describeError(error));
  process.exit(1);
});
