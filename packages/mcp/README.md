# Emprenum para agentes de IA

Conectá tu agente (Claude Code, Codex, Cursor, Claude Desktop, VS Code…) con tu negocio en
[Emprenum](https://emprenum.com): catálogo, precios, stock, ventas, cobros, gastos, agenda de
pagos, cuentas y resultados.

Este repo tiene:

| Qué | Dónde |
|---|---|
| **Skill** (`npx skills add`) con las reglas de negocio y recetas | [`skills/emprenum`](skills/emprenum/SKILL.md) |
| **`@emprenum/mcp`**: puente stdio → servidor MCP de Emprenum | [`packages/mcp`](packages/mcp) |
| **Plugin de Claude Code** (MCP + skill) y su marketplace | [`.claude-plugin`](.claude-plugin), [`.mcp.json`](.mcp.json) |
| Configs listas para cada agente | [`examples`](examples) |
| Registro en el MCP Registry oficial | [`server.json`](server.json) |

## 1. Creá una clave
En Emprenum → **Agentes IA** → **Nueva clave**: elegí el negocio y qué puede hacer el agente en
cada módulo (ver, editar o todo). La clave (`emp_…`) se muestra una sola vez.

Cada clave opera **un negocio** con esos permisos (y nunca más que tu rol). La podés reducir,
rotar o revocar cuando quieras.

## 2. Instalá
**Skill** (cualquier agente compatible):
```bash
npx skills add EmpreNum/agent
```

**Claude Code** (plugin con el MCP y el skill; exportá antes `EMPRENUM_API_KEY`):
```text
/plugin marketplace add EmpreNum/agent
/plugin install emprenum@emprenum
```
o solo el MCP:
```bash
claude mcp add emprenum --env EMPRENUM_API_KEY=emp_… -- npx -y @emprenum/mcp
```

**Codex**: [`examples/codex-config.toml`](examples/codex-config.toml).
**Cursor / Claude Desktop**: [`examples/cursor-mcp.json`](examples/cursor-mcp.json).
**VS Code**: [`examples/vscode-mcp.json`](examples/vscode-mcp.json).

**Sin clave, con OAuth** (Claude.ai, ChatGPT, Claude Code `--transport http`): conectá la URL
del servidor; te pide iniciar sesión en Emprenum y elegir negocio y permisos.

## 3. Verificá
```bash
EMPRENUM_API_KEY=emp_… npx -y @emprenum/mcp --check
```

## Acotar permisos desde la config
Opcional, solo achica lo que da la clave:

| Variable | Ejemplo |
|---|---|
| `EMPRENUM_TOOLSETS` | `ventas,estadisticas` |
| `EMPRENUM_SCOPES` | `ventas:read,estadisticas:read` |
| `EMPRENUM_READ_ONLY` | `true` |

## Entornos
La URL del servidor se deduce de la clave: `emp_dev_…` → `https://mcp.dev.emprenum.com/mcp`,
`emp_beta_…` → `https://mcp.beta.emprenum.com/mcp`. `EMPRENUM_URL` la pisa.

## Seguridad
- La clave va en variables de entorno de la config del agente; nunca en el chat ni en el repo.
- El servidor reenvía la clave a la API de Emprenum, que es la única que decide permisos.
- Las acciones que borran piden confirmación explícita.

## Desarrollo
```bash
cd packages/mcp && npm ci && npm test
```
Release: subí la versión en `packages/mcp/package.json`, `.claude-plugin/plugin.json` y
`server.json` (el CI exige que coincidan), mergeá y creá el tag `vX.Y.Z`.

## Licencia
MIT
