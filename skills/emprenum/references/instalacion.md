# Conectar tu agente con Emprenum

1. En Emprenum, andá a **Agentes IA** → **Nueva clave**. Elegí el negocio y qué puede hacer el
   agente en cada módulo. Copiá la clave (`emp_…`): se muestra una sola vez.
2. Configurá tu agente (abajo). La clave va en la variable `EMPRENUM_API_KEY`; nunca la pegues en
   el chat.
3. Verificá: `EMPRENUM_API_KEY=emp_… npx -y @emprenum/mcp --check`.

Alternativa sin clave: los agentes con OAuth (Claude.ai, ChatGPT, Claude Code con `--transport
http`) pueden conectarse directo a la URL del servidor; te va a pedir iniciar sesión en Emprenum
y elegir negocio y permisos.

## Claude Code
```bash
claude mcp add emprenum --env EMPRENUM_API_KEY=emp_… -- npx -y @emprenum/mcp
```
O como plugin (incluye este skill):
```text
/plugin marketplace add EmpreNum/agent
/plugin install emprenum@emprenum
```
O remoto con OAuth: `claude mcp add --transport http emprenum https://mcp.emprenum.com/mcp`.

## Codex (`~/.codex/config.toml`)
```toml
[mcp_servers.emprenum]
command = "npx"
args = ["-y", "@emprenum/mcp"]
env = { EMPRENUM_API_KEY = "emp_…" }
```

## Cursor (`.cursor/mcp.json`), Claude Desktop, VS Code
```json
{
  "mcpServers": {
    "emprenum": {
      "command": "npx",
      "args": ["-y", "@emprenum/mcp"],
      "env": { "EMPRENUM_API_KEY": "emp_…" }
    }
  }
}
```
(VS Code usa la clave `servers` en vez de `mcpServers`.)

## Acotar permisos desde la config
Variables opcionales (solo achican lo que da la clave):
- `EMPRENUM_TOOLSETS=ventas,estadisticas`
- `EMPRENUM_SCOPES=ventas:read,estadisticas:read`
- `EMPRENUM_READ_ONLY=true`

## Entornos
La URL se deduce de la clave (`emp_dev_…` → dev, `emp_beta_…` → beta). Para otra, usá
`EMPRENUM_URL`.
