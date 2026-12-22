// Live check of any ClawHub skill. One implementation for the browser, /api/skill-check and the MCP endpoint.
// ClawHub's public read API allows reuse with caching and a link back to the listing (clawhub docs/http-api.md).
// The rules in assess() are the ones clawkit (the Safety Kit) uses, so both give the same verdict.
import { clawhubUrl } from "./clawhub";

const API = "https://clawhub.ai/api/v1";
const MAX_PUBLISHERS = 12;

export type Level = 0 | 1 | 2;
export const LEVEL_LABEL = ["No flags", "Review first", "Do not install"] as const;

export interface Scanner {
  name: string;
  status: string | null;
  severity: string | null;
  recommendation: string | null;
  findings: number | null;
}
export interface PublisherCheck {
  owner: string;
  name: string;
  summary: string;
  version: string | null;
  updated: string | null;
  downloads: number;
  installs: number;
  stars: number;
  scan: string | null;
  scanners: Scanner[];
  note: string | null;
  requires: string[];
  level: Level;
  reasons: string[];
  url: string;
}
export interface SkillCheck {
  slug: string;
  /** Publisher the visitor asked for, when they named one. */
  asked: string | null;
  checkedAt: string;
  /** Every publisher using the name, which can be more than the ones listed below. */
  total: number;
  /** Most downloaded first, after the publisher that was asked for. */
  publishers: PublisherCheck[];
}
export interface SkillRef {
  owner: string | null;
  slug: string;
}
export interface SkillHit {
  owner: string;
  slug: string;
  name: string;
  summary: string;
  downloads: number;
}

export interface CheckAnswer {
  result: SkillCheck | null;
  /** Skills with a similar name, when there is no exact match. */
  similar: SkillHit[];
}

export class RegistryError extends Error {}

const OWNER = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const SLUG = /^[a-z0-9][a-z0-9._-]{0,99}$/;

/** Reads "weather", "@owner/weather", a ClawHub link or a pasted install command. Null when it is none of them. */
export function parseSkillRef(raw: string): SkillRef | null {
  let text = raw.trim().slice(0, 300);
  const link = text.match(/clawhub\.ai\/([^/\s?#]+)\/(?:skills\/)?([^/\s?#]+)/i);
  if (link) text = `@${link[1]}/${link[2]}`;
  else text = text.replace(/^(?:npx\s+)?(?:openclaw\s+skills|clawhub(?:@\S+)?)\s+(?:install|verify|inspect|info)\s+/i, "").split(/\s+--/)[0].trim();
  const owned = text.match(/^@?([^/\s]+)\/([^/\s]+)$/);
  const owner = owned ? owned[1] : null;
  const slug = (owned ? owned[2] : text.replace(/^@/, "")).toLowerCase().replace(/[\s_]+/g, "-");
  if (!SLUG.test(slug) || (owner !== null && !OWNER.test(owner))) return null;
  return { owner, slug };
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Obj) : {});
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const day = (ms: unknown) => (typeof ms === "number" && ms > 0 ? new Date(ms).toISOString().slice(0, 10) : null);
/** One line of plain text; some publishers' summaries carry literal "\\n". */
const clip = (raw: string, n: number) => {
  const s = raw.replace(/(?:\\[nrt]|\s)+/g, " ").trim();
  return s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s;
};

async function read(path: string, params: Record<string, string>, fetchImpl: typeof fetch) {
  const query = new URLSearchParams(params).toString();
  let res: Response;
  try {
    res = await fetchImpl(`${API}${path}${query ? `?${query}` : ""}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(9000) });
  } catch {
    throw new RegistryError("ClawHub did not answer.");
  }
  if (res.status === 429 || res.status >= 500) throw new RegistryError(`ClawHub answered ${res.status}.`);
  return { status: res.status, body: obj(await res.json().catch(() => null)) };
}

/** One publisher's listing. A shared name is not a flag here: every command we show names the owner. */
export function assess(p: { moderation: Obj; scan: string | null; scanners: Scanner[]; installs: number }): { level: Level; reasons: string[] } {
  let level: Level = 0;
  const reasons: string[] = [];
  const flag = (at: Level, why: string) => {
    if (at > level) level = at;
    reasons.push(why);
  };
  if (p.moderation.isMalwareBlocked) flag(2, "ClawHub blocked it as malware");
  if (p.moderation.isSuspicious) flag(2, "ClawHub moderators flagged it as suspicious");
  if (p.scan === "malicious") flag(2, "ClawHub's scan says malicious");
  else if (p.scan === "suspicious") flag(1, "ClawHub's scan says suspicious");
  else if (!p.scan) flag(1, "No ClawHub scan result for this version");
  for (const s of p.scanners) {
    const findings = s.findings ? `, ${s.findings} finding${s.findings === 1 ? "" : "s"}` : "";
    if (s.status === "malicious") flag(2, `${s.name} says malicious${findings}`);
    else if (s.recommendation === "DO_NOT_INSTALL") flag(1, `${s.name} recommends not installing it${findings}`);
    else if (s.severity === "CRITICAL") flag(1, `${s.name} rates it critical${findings}`);
  }
  if (p.installs < 10) flag(1, p.installs ? `Only ${p.installs} install${p.installs === 1 ? "" : "s"} recorded` : "No installs recorded");
  return { level, reasons };
}

const SCANNER_NAME: Record<string, string> = { llm: "ClawHub's AI review", skillspector: "SkillSpector", vt: "VirusTotal", virustotal: "VirusTotal", static: "Static scan" };

function toPublisher(owner: string, slug: string, detail: Obj, scanBody: Obj): PublisherCheck {
  const skill = obj(detail.skill), stats = obj(skill.stats), version = obj(detail.latestVersion);
  const security = obj(scanBody.security), raw = obj(security.scanners);
  const scanners = Object.entries(raw).filter(([, v]) => typeof v === "object" && v !== null).map(([key, value]) => {
    const v = obj(value);
    return {
      name: SCANNER_NAME[key.toLowerCase()] ?? key,
      status: str(v.normalizedStatus) ?? str(v.status),
      severity: str(v.severity),
      recommendation: str(v.recommendation),
      findings: typeof v.issueCount === "number" ? v.issueCount : null,
    };
  });
  const scan = str(security.status);
  const installs = num(stats.installs);
  const setup = obj(detail.metadata).setup;
  return {
    owner,
    name: str(skill.displayName) ?? slug,
    summary: clip(str(skill.summary) ?? "", 240),
    version: str(version.version),
    updated: day(version.createdAt),
    downloads: num(stats.downloads),
    installs,
    stars: num(stats.stars),
    scan,
    scanners,
    note: str(obj(raw.llm).guidance) && clip(str(obj(raw.llm).guidance)!, 420),
    requires: Array.isArray(setup) ? setup.map((s) => str(obj(s).key)).filter((k): k is string => k !== null).slice(0, 12) : [],
    ...assess({ moderation: obj(detail.moderation), scan, scanners, installs }),
    url: clawhubUrl(owner, slug),
  };
}

/** Null when ClawHub has no public skill with that name (or not from that publisher and nobody else). */
export async function checkSkill(ref: SkillRef, fetchImpl: typeof fetch = fetch): Promise<SkillCheck | null> {
  const path = `/skills/${encodeURIComponent(ref.slug)}`;
  // A name with one publisher needs only these two calls; a shared name answers 409 with the list of owners.
  const [detail, scan] = await Promise.all([read(path, {}, fetchImpl), read(`${path}/scan`, {}, fetchImpl)]);
  const base = { slug: ref.slug, asked: ref.owner, checkedAt: new Date().toISOString() };
  const shared = [scan, detail].find((r) => r.status === 409);
  if (!shared) {
    const owner = str(obj(detail.body.owner).handle);
    if (detail.status !== 200 || !owner) return null;
    // An old name can answer with the skill it was renamed to.
    const slug = str(obj(detail.body.skill).slug) ?? ref.slug;
    return { ...base, slug, total: 1, publishers: [toPublisher(owner, slug, detail.body, scan.status === 200 ? scan.body : {})] };
  }
  const matches = Array.isArray(shared.body.matches) ? shared.body.matches : [];
  const owners = matches.map((m) => str(obj(m).ownerHandle)).filter((o): o is string => o !== null);
  const isAsked = (owner: string) => owner.toLowerCase() === ref.owner?.toLowerCase();
  const picked = [...owners.filter(isAsked), ...owners.filter((o) => !isAsked(o))].slice(0, MAX_PUBLISHERS);
  const publishers = (await Promise.all(picked.map(async (owner) => {
    const [d, s] = await Promise.all([read(path, { owner }, fetchImpl), read(`${path}/scan`, { owner }, fetchImpl)]);
    return d.status === 200 ? toPublisher(owner, ref.slug, d.body, s.status === 200 ? s.body : {}) : null;
  }))).filter((p): p is PublisherCheck => p !== null);
  if (!publishers.length) return null;
  publishers.sort((a, b) => Number(isAsked(b.owner)) - Number(isAsked(a.owner)) || b.downloads - a.downloads);
  return { ...base, total: owners.length, publishers };
}

export async function searchSkills(query: string, fetchImpl: typeof fetch = fetch, limit = 6): Promise<SkillHit[]> {
  const { body } = await read("/search", { q: query.trim().slice(0, 100) }, fetchImpl);
  const results = Array.isArray(body.results) ? body.results : [];
  return results.flatMap((r) => {
    const hit = obj(r), native = obj(hit.native), skill = obj(native.skill);
    const owner = str(native.ownerHandle) ?? str(hit.ownerHandle), slug = str(skill.slug) ?? str(hit.slug);
    if (!owner || !slug || !OWNER.test(owner) || !SLUG.test(slug)) return [];
    return [{ owner, slug, name: str(hit.displayName) ?? slug, summary: clip(str(skill.summary) ?? str(hit.summary) ?? "", 140), downloads: num(hit.downloads) || num(obj(skill.stats).downloads) }];
  }).slice(0, limit);
}

export async function answerFor(ref: SkillRef, fetchImpl: typeof fetch = fetch): Promise<CheckAnswer> {
  const result = await checkSkill(ref, fetchImpl);
  return { result, similar: result ? [] : await searchSkills(ref.slug.replace(/-/g, " "), fetchImpl).catch(() => []) };
}

/** "@owner/slug" or "slug": what goes in ?skill= and what the reader sees. */
export const refText = (ref: SkillRef) => (ref.owner ? `@${ref.owner}/${ref.slug}` : ref.slug);
export const checkPath = (ref: SkillRef) => `/check/?skill=${refText(ref)}`;
