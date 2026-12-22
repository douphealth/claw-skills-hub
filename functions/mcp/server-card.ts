// GET /mcp/server-card: tells MCP clients how to connect before they do.
import { serverCard } from "../../src/server/mcp";

export const onRequestGet = () =>
  new Response(JSON.stringify(serverCard("https://openclaw-skillshub.com"), null, 2), {
    headers: {
      "Content-Type": "application/mcp-server-card+json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET",
      "Access-Control-Allow-Headers": "Content-Type, Accept",
      "Cache-Control": "public, max-age=3600",
      "X-Robots-Tag": "noindex",
    },
  });
