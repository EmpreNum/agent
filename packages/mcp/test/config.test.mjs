import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveConfig, keyEnvironment, DEFAULT_URL } from "../dist/config.js";

const KEY = (env) => `emp_${env}_Ab12Cd34_${"x".repeat(43)}`;

test("infiere la URL por el entorno de la clave", () => {
  assert.equal(resolveConfig({ EMPRENUM_API_KEY: KEY("dev") }, "0").url.href, "https://mcp.dev.emprenum.com/mcp");
  assert.equal(resolveConfig({ EMPRENUM_API_KEY: KEY("beta") }, "0").url.href, "https://mcp.beta.emprenum.com/mcp");
  assert.equal(resolveConfig({ EMPRENUM_API_KEY: KEY("local") }, "0").url.href, "http://localhost:5081/mcp");
  assert.equal(resolveConfig({ EMPRENUM_API_KEY: KEY("prd") }, "0").url.href, DEFAULT_URL);
});

test("EMPRENUM_URL pisa la inferida", () => {
  const c = resolveConfig({ EMPRENUM_API_KEY: KEY("dev"), EMPRENUM_URL: "https://otro.example.com/mcp" }, "0");
  assert.equal(c.url.host, "otro.example.com");
});

test("rechaza http no-loopback (la clave viajaría en claro)", () => {
  assert.throws(() => resolveConfig({ EMPRENUM_API_KEY: KEY("dev"), EMPRENUM_URL: "http://evil.example.com/mcp" }, "0"), /https/);
  assert.doesNotThrow(() => resolveConfig({ EMPRENUM_API_KEY: KEY("dev"), EMPRENUM_URL: "http://127.0.0.1:5081/mcp" }, "0"));
});

test("exige una clave con formato válido", () => {
  assert.throws(() => resolveConfig({}, "0"), /EMPRENUM_API_KEY/);
  assert.throws(() => resolveConfig({ EMPRENUM_API_KEY: "sk-otra-cosa" }, "0"), /formato/);
  assert.equal(keyEnvironment(KEY("dev")), "dev");
});

test("manda la clave y los acotamientos como headers", () => {
  const c = resolveConfig({
    EMPRENUM_API_KEY: KEY("dev"),
    EMPRENUM_SCOPES: "ventas:read",
    EMPRENUM_TOOLSETS: "ventas,estadisticas",
    EMPRENUM_READ_ONLY: "true",
  }, "1.2.3");
  assert.equal(c.headers.Authorization, `Bearer ${KEY("dev")}`);
  assert.equal(c.headers["X-Emprenum-Scopes"], "ventas:read");
  assert.equal(c.headers["X-Emprenum-Toolsets"], "ventas,estadisticas");
  assert.equal(c.headers["X-Emprenum-Read-Only"], "true");
  assert.match(c.headers["User-Agent"], /^emprenum-mcp\/1\.2\.3/);
});
