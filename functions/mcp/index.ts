// POST /mcp: the site's read-only MCP server (src/server/mcp.ts), fed by the files of this deployment.
import { handleMcp } from "../../src/server/mcp";
import { handleSkillCheck } from "../../src/server/skillCheckApi";
import { refText } from "../../src/lib/skillCheck";
import type { AgentIndex } from "../../src/agent/core";

interface Env {
  ASSETS: { fetch(input: URL | string): Promise<Response> };
}

export const onRequest = ({ request, env, waitUntil }: { request: Request; env: Env; waitUntil: (p: Promise<unknown>) => void }) => {
  const asset = async (path: string) => {
    const res = await env.ASSETS.fetch(new URL(path, request.url));
    if (!res.ok) throw new Error(`${path} returned ${res.status}`);
    return res;
  };
  return handleMcp(request, {
    index: () => asset("/agent-index.json").then((r) => r.json() as Promise<AgentIndex>),
    // The same cached answer the website shows.
    check: async (ref) => {
      const url = new URL(`/api/skill-check?skill=${encodeURIComponent(refText(ref))}`, request.url);
      const res = await handleSkillCheck(new Request(url), { cache: (caches as unknown as { default: Cache }).default, waitUntil });
      if (!res.ok) throw new Error(`skill check returned ${res.status}`);
      return res.json();
    },
    page: (path) => asset(`${path}index.md`).then((r) => r.text()),
  });
};
