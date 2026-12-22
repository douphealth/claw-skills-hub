import { Link } from "react-router-dom";
import { ChevronDown, ExternalLink, OctagonX, ShieldCheck, TriangleAlert } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import { installCommand } from "@/lib/clawhub";
import { LEVEL_LABEL, type Level, type PublisherCheck, type SkillCheck } from "@/lib/skillCheck";
import { longDate } from "@/lib/longDate";

const LOOK: Record<Level, { icon: typeof ShieldCheck; pill: string; mark: string }> = {
  0: { icon: ShieldCheck, pill: "bg-primary/15 text-primary", mark: "text-primary" },
  1: { icon: TriangleAlert, pill: "bg-amber-400/15 text-amber-300", mark: "text-amber-300" },
  2: { icon: OctagonX, pill: "bg-red-500/15 text-red-300", mark: "text-red-300" },
};
const count = (n: number, what: string) => `${n.toLocaleString("en-US")} ${what}${n === 1 ? "" : "s"}`;

export const VerdictPill = ({ level }: { level: Level }) => {
  const { icon: Icon, pill } = LOOK[level];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold ${pill}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {LEVEL_LABEL[level]}
    </span>
  );
};

const Command = ({ text, label }: { text: string; label: string }) => (
  <div className="flex items-center gap-2 rounded-lg bg-background py-1 pl-3 pr-1">
    <code className="min-w-0 flex-1 break-words py-1.5 font-mono text-[13px] text-foreground">{text}</code>
    <CopyButton text={text} label={label} />
  </div>
);

const scannerText = (s: PublisherCheck["scanners"][number]) =>
  [s.status ?? "no result", s.severity && `${s.severity.toLowerCase()} severity`, s.findings ? `${s.findings} finding${s.findings === 1 ? "" : "s"}` : null].filter(Boolean).join(", ");

const Publisher = ({ slug, p, open }: { slug: string; p: PublisherCheck; open: boolean }) => (
  <details open={open} className="group overflow-hidden rounded-xl border border-border bg-card">
    <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-2 p-4 hover:bg-secondary/40 sm:px-5 [&::-webkit-details-marker]:hidden">
      <span className="min-w-0 flex-1 basis-40">
        <span className="block truncate font-mono text-sm font-semibold text-foreground">@{p.owner}</span>
        <span className="mt-0.5 block text-xs tabular-nums text-muted-foreground">{count(p.installs, "install")}, {count(p.downloads, "download")}</span>
      </span>
      <VerdictPill level={p.level} />
      <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
    </summary>

    <div className="space-y-5 border-t border-border p-4 sm:p-5">
      {p.summary && <p className="text-sm leading-relaxed text-secondary-foreground">{p.summary}</p>}

      <div>
        <h3 className="text-sm font-semibold text-foreground">{p.reasons.length ? "Why" : "What we looked at"}</h3>
        <ul className="mt-2 space-y-1.5 text-sm text-secondary-foreground">
          {(p.reasons.length ? p.reasons : ["ClawHub's scan is clean, no scanner rates it critical, moderators have not flagged it, and people have installed it."]).map((r) => (
            <li key={r} className="flex gap-2.5"><span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current ${LOOK[p.level].mark}`} aria-hidden="true" />{r}</li>
          ))}
        </ul>
        {p.note && p.level > 0 && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">ClawHub's advice: {p.note}</p>}
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-sm">
        {p.scanners.map((s) => (
          <div key={s.name} className="contents"><dt className="text-muted-foreground">{s.name}</dt><dd className="text-foreground">{scannerText(s)}</dd></div>
        ))}
        {p.version && <div className="contents"><dt className="text-muted-foreground">Version</dt><dd className="text-foreground">{p.version}{p.updated && `, ${longDate(p.updated)}`}</dd></div>}
        {p.requires.length > 0 && <div className="contents"><dt className="text-muted-foreground">Asks for</dt><dd className="break-words font-mono text-[13px] text-foreground">{p.requires.join(", ")}</dd></div>}
      </dl>

      {p.level < 2 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground">Verify, then install</h3>
          <Command text={`openclaw skills verify @${p.owner}/${slug}`} label={`Copy the verify command for @${p.owner}`} />
          <Command text={installCommand(p.owner, slug)} label={`Copy the install command for @${p.owner}`} />
        </div>
      )}
      <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 py-1 text-sm font-medium text-primary hover:underline">
        Read its SKILL.md on ClawHub <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </div>
  </details>
);

/** The answer to "is this ClawHub skill the right one?": one card per publisher, the relevant one open. */
const SkillVerdict = ({ check }: { check: SkillCheck }) => {
  const { slug, publishers, total, asked } = check;
  const missing = asked && !publishers.some((p) => p.owner.toLowerCase() === asked.toLowerCase());
  const time = new Date(check.checkedAt).toLocaleString("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  return (
    <div>
      <h2 className="text-balance text-2xl font-bold tracking-tight text-foreground">
        {total > 1 ? <>{total} publishers use the name <span className="font-mono text-[0.92em]">{slug}</span></> : <><span className="font-mono text-[0.92em]">{slug}</span> has one publisher</>}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {missing && <strong className="font-semibold text-amber-300">@{asked} does not publish a skill with this name. </strong>}
        {total > 1 ? "Same name, different code. Always include the owner when you install." : "Still include the owner when you install."} Read from ClawHub on {time}.
      </p>
      <div className="mt-6 space-y-3">
        {publishers.map((p, i) => <Publisher key={p.owner} slug={slug} p={p} open={i === 0} />)}
      </div>
      {total > publishers.length && <p className="mt-3 text-sm text-muted-foreground">Showing {publishers.length} of {total} publishers.</p>}
      <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
        "No flags" is not a promise that a skill is safe. It means ClawHub's public checks found nothing serious. <Link to="/articles/how-to-audit-skill-md/" className="text-primary underline">How to read a SKILL.md before you install it</Link>.
      </p>
    </div>
  );
};

export default SkillVerdict;
