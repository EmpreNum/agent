# Claude Code — con clave de API (stdio):
claude mcp add emprenum --env EMPRENUM_API_KEY=emp_dev_... -- npx -y @emprenum/mcp

# Claude Code — remoto con OAuth (te pide iniciar sesión y elegir negocio y permisos):
claude mcp add --transport http emprenum https://mcp.dev.emprenum.com/mcp

# Claude Code — remoto con clave:
claude mcp add --transport http emprenum https://mcp.dev.emprenum.com/mcp --header "Authorization: Bearer emp_dev_..."
