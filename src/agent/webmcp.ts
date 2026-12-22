// Offers the site's read-only tools to an AI agent working in the visitor's browser (WebMCP).
// Loaded by main.tsx only when the browser supports it, so other visitors download nothing.
import manifest from "./tools.json";
import { lookUpSkill } from "../lib/skillCheckClient";
import { runTool, ToolInputError, type AgentIndex, type AgentSource } from "./core";

interface ModelContext {
  registerTool(tool: {
    name: string; title?: string; description: string; inputSchema: object; annotations?: object;
    execute(args: Record<string, unknown>, options?: { signal?: AbortSignal }): Promise<unknown>;
  }): Promise<void> | void;
  waitForToolsUntil?(ready: Promise<unknown>): void;
}

const get = async (path: string) => {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${path} returned ${res.status}`);
  return res;
};
let index: Promise<AgentIndex> | undefined;
const source: AgentSource = {
  index: () => (index ??= get("/agent-index.json").then((r) => r.json()).catch((e) => { index = undefined; throw e; })),
  check: lookUpSkill,
  page: (path) => get(`${path}index.md`).then((r) => r.text()),
};

export function registerWebMcpTools(context: ModelContext) {
  const ready = Promise.allSettled(
    manifest.tools.map(async (tool) =>
      context.registerTool({
        ...tool,
        execute: async (args) => {
          try {
            return await runTool(tool.name, args ?? {}, source);
          } catch (e) {
            if (e instanceof ToolInputError) return { error: e.message };
            throw e;
          }
        },
      }),
    ),
  );
  context.waitForToolsUntil?.(ready);
  return ready;
}
