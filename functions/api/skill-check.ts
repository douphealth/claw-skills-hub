// GET /api/skill-check?skill=weather | @owner/slug -> live ClawHub data for every publisher of that name.
import { handleSkillCheck } from "../../src/server/skillCheckApi";

export const onRequestGet = ({ request, waitUntil }: { request: Request; waitUntil: (p: Promise<unknown>) => void }) =>
  handleSkillCheck(request, { cache: (caches as unknown as { default: Cache }).default, waitUntil });
