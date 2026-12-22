// @vitest-environment node
import { describe, expect, it } from "vitest";
import { assess, parseSkillRef } from "../lib/skillCheck";
import { handleSkillCheck } from "./skillCheckApi";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const detail = (owner: string, installs: number, moderation = {}) => ({
  skill: { slug: "weather", displayName: "Weather", summary: "Forecasts", stats: { downloads: installs * 10, installs, stars: 1 } },
  latestVersion: { version: "1.0.0", createdAt: 1766000000000 }, owner: { handle: owner }, moderation,
});
const scan = (status: string) => ({ security: { status, scanners: { llm: { status, issueCount: 0 } } } });
const ask = (skill: string, fetchImpl: typeof fetch, cache?: Pick<Cache, "match" | "put">) =>
  handleSkillCheck(new Request(`https://openclaw-skillshub.com/api/skill-check?skill=${encodeURIComponent(skill)}`), { fetchImpl, cache });

/** ClawHub with "weather" shared by two publishers. */
const shared = (async (input: RequestInfo | URL) => {
  const url = new URL(String(input)), owner = url.searchParams.get("owner");
  if (url.pathname.endsWith("/search")) return json({ results: [{ slug: "weather-pro", ownerHandle: "c", displayName: "Weather Pro", downloads: 3 }] });
  if (!url.pathname.includes("/skills/weather")) return json({}, 404);
  if (!owner) return json({ matches: [{ ownerHandle: "small" }, { ownerHandle: "big" }] }, 409);
  if (url.pathname.endsWith("/scan")) return json(scan(owner === "small" ? "malicious" : "clean"));
  return json(detail(owner, owner === "big" ? 500 : 20));
}) as typeof fetch;

describe("skill check", () => {
  it.each([
    ["weather", null, "weather"],
    ["PDF Generator", null, "pdf-generator"],
    ["@steipete/weather", "steipete", "weather"],
    ["https://clawhub.ai/steipete/skills/weather", "steipete", "weather"],
    ["openclaw skills install @a/b --force", "a", "b"],
  ])("reads %s", (raw, owner, slug) => expect(parseSkillRef(raw)).toEqual({ owner, slug }));

  it.each(["", "../../etc", "a?b", "@/x", 'x"; rm -rf ~'])("refuses %j", (raw) => expect(parseSkillRef(raw)).toBeNull());

  it("lists every publisher of a shared name, most used first, and puts the one asked for on top", async () => {
    const all = await (await ask("weather", shared)).json();
    expect(all.result.total).toBe(2);
    expect(all.result.publishers.map((p: { owner: string; level: number }) => [p.owner, p.level])).toEqual([["big", 0], ["small", 2]]);
    const one = await (await ask("@small/weather", shared)).json();
    expect(one.result.publishers[0].owner).toBe("small");
  });

  it("offers similar names for a missing skill instead of guessing", async () => {
    const answer = await (await ask("nope", shared)).json();
    expect(answer.result).toBeNull();
    expect(answer.similar[0]).toMatchObject({ owner: "c", slug: "weather-pro" });
  });

  it("never calls a skill clean when its scan is missing or bad", () => {
    const base = { moderation: {}, scanners: [], installs: 100 };
    expect(assess({ ...base, scan: "clean" })).toEqual({ level: 0, reasons: [] });
    expect(assess({ ...base, scan: null }).level).toBe(1);
    expect(assess({ ...base, scan: "clean", moderation: { isMalwareBlocked: true } }).level).toBe(2);
    expect(assess({ ...base, scan: "clean", installs: 0 }).reasons).toEqual(["No installs recorded"]);
  });

  it("answers 400, 503 and from cache", async () => {
    expect((await ask("a?b", shared)).status).toBe(400);
    const down = await ask("weather", (async () => json({}, 429)) as typeof fetch);
    expect([down.status, down.headers.get("Cache-Control")]).toEqual([503, "no-store"]);
    const store = new Map<string, Response>();
    const cache = {
      match: async (k: RequestInfo | URL) => store.get((k as Request).url)?.clone(),
      put: async (k: RequestInfo | URL, r: Response) => { store.set((k as Request).url, r); },
    };
    await ask("weather", shared, cache);
    expect((await ask("WEATHER", (async () => { throw new Error("must not be called"); }) as typeof fetch, cache)).status).toBe(200);
  });
});
