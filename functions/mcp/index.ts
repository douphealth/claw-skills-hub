// POST /mcp: the site's read-only MCP server (src/server/mcp.ts), fed by the files of this deployment.
import { handleMcp } from "../../src/server/mcp";
import type { AgentIndex } from "../../src/agent/core";

interface Env {
  ASSETS: { fetch(input: URL | string): Promise<Response> };
}

export const onRequest = ({ request, env }: { request: Request; env: Env }) => {
  const asset = async (path: string) => {
    const res = await env.ASSETS.fetch(new URL(path, request.url));
    if (!res.ok) throw new Error(`${path} returned ${res.status}`);
    return res;
  };
  return handleMcp(request, {
    index: () => asset("/agent-index.json").then((r) => r.json() as Promise<AgentIndex>),
    page: (path) => asset(`${path}index.md`).then((r) => r.text()),
  });
};
