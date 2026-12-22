import { answerFor, parseSkillRef, RegistryError } from "../lib/skillCheck";

const HOUR = 3600;
const reply = (data: unknown, status: number, cache: string) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8", "Cache-Control": cache, "Access-Control-Allow-Origin": "*",
      "X-Robots-Tag": "noindex", "X-Content-Type-Options": "nosniff",
    },
  });

interface Deps {
  cache?: Pick<Cache, "match" | "put">;
  waitUntil?: (p: Promise<unknown>) => void;
  fetchImpl?: typeof fetch;
}

export async function handleSkillCheck(request: Request, { cache, waitUntil, fetchImpl = fetch }: Deps = {}): Promise<Response> {
  const url = new URL(request.url);
  const ref = parseSkillRef(url.searchParams.get("skill") ?? "");
  if (!ref) return reply({ error: "Give a skill name, for example ?skill=weather or ?skill=@steipete/weather" }, 400, "no-store");
  // One cache entry per skill, whatever else is in the query string.
  const key = new Request(`${url.origin}/api/skill-check?skill=${encodeURIComponent(`${ref.owner ? `@${ref.owner.toLowerCase()}/` : ""}${ref.slug}`)}`);
  const hit = await cache?.match(key);
  if (hit) return hit;
  try {
    const answer = await answerFor(ref, fetchImpl);
    // ClawHub asks reusers to cache. A missing skill may be published any minute, so that answer is kept briefly.
    const res = reply(answer, 200, `public, max-age=300, s-maxage=${answer.result ? HOUR : 300}`);
    if (cache) {
      const stored = cache.put(key, res.clone());
      if (waitUntil) waitUntil(stored); else await stored;
    }
    return res;
  } catch (e) {
    if (e instanceof RegistryError) return reply({ error: `${e.message} Try again in a minute.` }, 503, "no-store");
    throw e;
  }
}
