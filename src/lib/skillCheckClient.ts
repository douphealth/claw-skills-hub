// What the site's own pages call. Our endpoint answers from cache; if it is down or throttled, the browser
// asks ClawHub itself, which allows it (CORS *).
import { answerFor, refText, type CheckAnswer, type SkillRef } from "./skillCheck";

const memory = new Map<string, Promise<CheckAnswer>>();

async function load(ref: SkillRef): Promise<CheckAnswer> {
  try {
    const res = await fetch(`/api/skill-check?skill=${encodeURIComponent(refText(ref))}`, { signal: AbortSignal.timeout(15000) });
    if (res.ok && res.headers.get("content-type")?.includes("json")) return await res.json();
  } catch { /* ask ClawHub directly */ }
  return answerFor(ref);
}

/** Remembers answers for this visit, so going back to a skill is instant. */
export function lookUpSkill(ref: SkillRef): Promise<CheckAnswer> {
  const key = refText(ref).toLowerCase();
  let answer = memory.get(key);
  if (!answer) {
    answer = load(ref);
    memory.set(key, answer);
    answer.catch(() => memory.delete(key));
  }
  return answer;
}
