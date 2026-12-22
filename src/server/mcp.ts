// MCP endpoint (Streamable HTTP, stateless, read-only). Serves protocol 2026-07-28 and, for clients that
// still open with `initialize`, the earlier handshake versions. No sessions, no streams, no user data.
import manifest from "../agent/tools.json";
import { runTool, ToolInputError, type AgentSource } from "../agent/core";

export const MODERN = ["2026-07-28"];
export const LEGACY = ["2025-11-25", "2025-06-18", "2025-03-26"];
export const SUPPORTED = [...MODERN, ...LEGACY];

const MAX_BODY = 64 * 1024;
const META = "io.modelcontextprotocol/";
const { server, tools } = manifest;
const serverInfo = { name: server.name, title: server.title, version: server.version };
const capabilities = { tools: {} };
const TTL = { ttlMs: 3_600_000, cacheScope: "public" };

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id, Last-Event-ID",
  "Access-Control-Max-Age": "86400",
};
const HEADERS = { ...CORS, "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "X-Content-Type-Options": "nosniff" };

type Id = string | number | null;
const send = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...HEADERS, "Content-Type": "application/json" } });
const ok = (id: Id, result: object) => send({ jsonrpc: "2.0", id, result });
const fail = (id: Id, code: number, message: string, status = 400, data?: object) =>
  send({ jsonrpc: "2.0", id, error: { code, message, ...(data && { data }) } }, status);

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Everything here is public and read-only, so any real web origin may call it; malformed ones may not. */
const originAllowed = (origin: string | null) => {
  if (origin === null || origin === "null") return true;
  try {
    const url = new URL(origin);
    return url.origin === origin || url.protocol.endsWith("-extension:");
  } catch {
    return false;
  }
};

const decodeHeader = (value: string | null) => {
  const encoded = value?.match(/^=\?base64\?(.*)\?=$/)?.[1];
  if (encoded === undefined) return value;
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
};

export async function handleMcp(request: Request, source: AgentSource): Promise<Response> {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (request.method !== "POST") {
    return new Response("This is the MCP endpoint of OpenClaw Skills Hub. Connect an MCP client to it; it answers POST requests only.\n", {
      status: 405, headers: { ...HEADERS, Allow: "POST, OPTIONS", "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  if (!originAllowed(request.headers.get("Origin"))) return fail(null, -32600, "Invalid Origin header", 403);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail(null, -32600, "Request too large", 413);
  let message: unknown;
  try {
    message = JSON.parse(raw);
  } catch {
    return fail(null, -32700, "Parse error");
  }
  if (!isObject(message) || message.jsonrpc !== "2.0" || typeof message.method !== "string") return fail(null, -32600, "Send one JSON-RPC 2.0 request per POST");
  if (!("id" in message)) return new Response(null, { status: 202, headers: HEADERS });
  if (typeof message.id !== "string" && typeof message.id !== "number") return fail(null, -32600, "id must be a string or a number");

  const id = message.id;
  const method = message.method;
  const params = isObject(message.params) ? message.params : {};
  const meta = isObject(params._meta) ? params._meta : {};
  const headerVersion = request.headers.get("MCP-Protocol-Version");
  const metaVersion = meta[`${META}protocolVersion`];
  const modern = metaVersion !== undefined || method === "server/discover" || (headerVersion !== null && !LEGACY.includes(headerVersion));

  if (modern) {
    const requested = metaVersion ?? headerVersion;
    if (typeof requested === "string" && !MODERN.includes(requested)) {
      return fail(id, -32022, "Unsupported protocol version", 400, { supported: SUPPORTED, requested });
    }
    if (typeof metaVersion !== "string") return fail(id, -32602, `Missing _meta["${META}protocolVersion"]`);
    if (!isObject(meta[`${META}clientCapabilities`])) return fail(id, -32602, `Missing _meta["${META}clientCapabilities"]`);
    if (headerVersion !== metaVersion) return fail(id, -32020, "Header mismatch: MCP-Protocol-Version must match the version in _meta");
    if (request.headers.get("Mcp-Method") !== method) return fail(id, -32020, "Header mismatch: Mcp-Method must match the request method");
    if (method === "tools/call" && decodeHeader(request.headers.get("Mcp-Name")) !== params.name) {
      return fail(id, -32020, "Header mismatch: Mcp-Name must match params.name");
    }
  }
  const complete = (result: object) =>
    ok(id, modern ? { resultType: "complete", ...result, _meta: { [`${META}serverInfo`]: serverInfo } } : result);

  switch (method) {
    case "initialize": {
      if (modern) break;
      const asked = params.protocolVersion;
      const protocolVersion = typeof asked === "string" && LEGACY.includes(asked) ? asked : LEGACY[0];
      return ok(id, { protocolVersion, capabilities, serverInfo, instructions: server.instructions });
    }
    case "ping":
      if (modern) break;
      return ok(id, {});
    case "server/discover":
      return complete({ supportedVersions: SUPPORTED, capabilities, instructions: server.instructions, ...TTL });
    case "tools/list":
      return complete({ tools, ...(modern && TTL) });
    case "tools/call": {
      const tool = tools.find((t) => t.name === params.name);
      if (!tool) return fail(id, -32602, `Unknown tool: ${String(params.name).slice(0, 80)}`, modern ? 400 : 200);
      try {
        const result = await runTool(tool.name, isObject(params.arguments) ? params.arguments : {}, source);
        return complete({ content: [{ type: "text", text: JSON.stringify(result) }], structuredContent: result, isError: false });
      } catch (e) {
        if (!(e instanceof ToolInputError)) console.error("mcp tool failed", tool.name, e);
        const text = e instanceof ToolInputError ? e.message : "The site data could not be read. Try again in a minute.";
        return complete({ content: [{ type: "text", text }], isError: true });
      }
    }
  }
  return fail(id, -32601, `Method not found: ${method.slice(0, 80)}`, modern ? 404 : 200);
}

export const serverCard = (origin: string) => ({
  $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
  name: server.name,
  title: server.title,
  version: server.version,
  description: server.description,
  websiteUrl: `${origin}/`,
  icons: [{ src: `${origin}/favicon-v2.png`, mimeType: "image/png" }],
  remotes: [{ type: "streamable-http", url: `${origin}/mcp`, supportedProtocolVersions: SUPPORTED }],
});
