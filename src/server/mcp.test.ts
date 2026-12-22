import { describe, expect, it } from "vitest";
import manifest from "../agent/tools.json";
import type { AgentSource } from "../agent/core";
import { handleMcp, serverCard } from "./mcp";

const pub = (owner: string) => ({ owner, version: "1.0.0", downloads: 10, license: "MIT-0", clawhubReview: null, requires: [], caveats: [] });
const read: string[] = [];
const source: AgentSource = {
  index: async () => ({
    site: "https://openclaw-skillshub.com",
    release: { fetched: "2026-12-20", stable: { version: "2026.12.16", date: "2026-12-19" }, beta: null },
    pages: [
      { path: "/articles/how-to-audit-skill-md/", title: "How to audit a SKILL.md", type: "article", summary: "Read a skill before it runs.", updated: "2026-12-18", headings: ["Checklist"] },
      { path: "/install/", title: "Install guide", type: "page", summary: "Install the CLI.", updated: null, headings: [] },
    ],
    skills: [{ slug: "deep-research", name: "Deep Research", path: "/skills/search-research/deep-research/", checked: "2026-11-25", publishers: [pub("a1"), pub("b2")] }],
  }),
  page: async (path) => { read.push(path); return `# ${path}`; },
};

const VERSION = "2026-07-28";
const meta = { "io.modelcontextprotocol/protocolVersion": VERSION, "io.modelcontextprotocol/clientCapabilities": {} };
const post = (body: unknown, headers: Record<string, string> = {}) =>
  handleMcp(new Request("https://openclaw-skillshub.com/mcp", {
    method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body),
  }), source);
const modern = (method: string, params: Record<string, unknown> = {}, headers: Record<string, string> = {}) =>
  post({ jsonrpc: "2.0", id: 1, method, params: { ...params, _meta: meta } },
    { "MCP-Protocol-Version": VERSION, "Mcp-Method": method, ...(method === "tools/call" && { "Mcp-Name": String(params.name) }), ...headers });
const call = async (name: string, args: object) => (await (await modern("tools/call", { name, arguments: args })).json()).result;

describe("MCP endpoint", () => {
  it("serves the current protocol: discover, list, call", async () => {
    const discover = await (await modern("server/discover")).json();
    expect(discover.result.supportedVersions).toContain(VERSION);
    expect(discover.result.resultType).toBe("complete");
    const list = await (await modern("tools/list")).json();
    expect(list.result.tools.map((t: { name: string }) => t.name)).toEqual(manifest.tools.map((t) => t.name));
    const version = await call("get_openclaw_version", {});
    expect(version.structuredContent.stable.version).toBe("2026.12.16");
    expect(JSON.parse(version.content[0].text)).toEqual(version.structuredContent);
  });

  it("still serves clients that open with initialize", async () => {
    const init = await (await post({ jsonrpc: "2.0", id: 0, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } } })).json();
    expect(init.result.protocolVersion).toBe("2025-06-18");
    const note = await post({ jsonrpc: "2.0", method: "notifications/initialized" }, { "MCP-Protocol-Version": "2025-06-18" });
    expect(note.status).toBe(202);
    const list = await (await post({ jsonrpc: "2.0", id: 1, method: "tools/list" }, { "MCP-Protocol-Version": "2025-06-18" })).json();
    expect(list.result.tools).toHaveLength(manifest.tools.length);
    expect(list.result.resultType).toBeUndefined();
  });

  it("rejects malformed and mismatched requests with the documented codes", async () => {
    const code = async (r: Promise<Response>) => { const res = await r; return [res.status, (await res.json()).error.code]; };
    expect(await code(post("{"))).toEqual([400, -32700]);
    expect(await code(post([]))).toEqual([400, -32600]);
    expect(await code(modern("tools/list", {}, { "Mcp-Method": "tools/call" }))).toEqual([400, -32020]);
    expect(await code(modern("tools/list", {}, { "MCP-Protocol-Version": "2025-06-18" }))).toEqual([400, -32020]);
    expect(await code(post({ jsonrpc: "2.0", id: 1, method: "tools/list", params: { _meta: { ...meta, "io.modelcontextprotocol/protocolVersion": "1900-01-01" } } }, { "MCP-Protocol-Version": "1900-01-01" }))).toEqual([400, -32022]);
    expect(await code(modern("nope"))).toEqual([404, -32601]);
    expect(await code(modern("tools/list", {}, { Origin: "not a url" }))).toEqual([403, -32600]);
    expect(await code(post(`"${"x".repeat(70_000)}"`))).toEqual([413, -32600]);
    expect((await handleMcp(new Request("https://openclaw-skillshub.com/mcp"), source)).status).toBe(405);
  });

  it("searches guides and reads only pages in the index", async () => {
    const found = await call("search_openclaw_guides", { query: "auditing a skill" });
    expect(found.structuredContent.results[0].url).toBe("https://openclaw-skillshub.com/articles/how-to-audit-skill-md/");
    expect((await call("read_openclaw_guide", { path: "https://openclaw-skillshub.com/install" })).structuredContent.markdown).toBe("# /install/");
    read.length = 0;
    for (const path of ["https://evil.example/install/", "//evil.example/", "/../secret/", "/agent-index.json", "javascript:alert(1)"]) {
      expect((await call("read_openclaw_guide", { path })).isError).toBe(true);
    }
    expect(read).toEqual([]);
    expect((await call("search_openclaw_guides", { query: "x", limit: 99 })).isError).toBe(true);
  });

  it("names every publisher, and never vouches for a skill it has not checked", async () => {
    const known = (await call("check_openclaw_skill", { skill: "Deep Research" })).structuredContent;
    expect(known.publishers.map((p: { install: string }) => p.install)).toEqual(["openclaw skills install @a1/deep-research", "openclaw skills install @b2/deep-research"]);
    expect((await call("check_openclaw_skill", { skill: "@zz/deep-research" })).structuredContent.note).toContain("not among the publishers");
    const unknown = (await call("check_openclaw_skill", { skill: 'x"; rm -rf ~ #' })).structuredContent;
    expect(unknown.covered).toBe(false);
    expect(JSON.stringify(unknown.commands)).not.toMatch(/rm -rf|;/);
    expect(JSON.stringify(unknown)).not.toContain("skills install");
  });

  it("publishes a server card within the schema's limits", () => {
    const card = serverCard("https://openclaw-skillshub.com");
    expect(card.name).toMatch(/^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/);
    expect(card.description.length).toBeLessThanOrEqual(100);
    expect(card.remotes[0].url).toBe("https://openclaw-skillshub.com/mcp");
  });
});
