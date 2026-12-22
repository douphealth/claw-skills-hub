import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import SkillSearch from "@/components/SkillSearch";
import checkedSkills from "@/data/generated/checkedSkills.json";
import { installCommand } from "@/lib/clawhub";
import { skillPath } from "@/lib/routeUrls";
import { longDate } from "@/lib/longDate";

// Two names shared by several publishers and one that is not: the difference a reader has to spot.
const examples = ["knowledge-graph", "deep-research", "pdf-generator"]
  .map((slug) => checkedSkills.find((s) => s.slug === slug))
  .filter((s): s is (typeof checkedSkills)[number] => Boolean(s));

/** The checker's front door: type any ClawHub skill, or look at three real names with their publishers. */
const SkillCheckPanel = () => {
  const [slug, setSlug] = useState(examples[0].slug);
  const [ownerIndex, setOwnerIndex] = useState(0);
  const skill = examples.find((s) => s.slug === slug) ?? examples[0];
  const publisher = skill.publishers[ownerIndex] ?? skill.publishers[0];
  const command = installCommand(publisher.owner, skill.slug);
  const shared = skill.publishers.length > 1;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card/90 shadow-2xl shadow-black/40">
      <div className="border-b border-border p-5 sm:p-6">
        <SkillSearch id="home-skill" label="Check any ClawHub skill" suggest />
      </div>
      <div role="group" aria-label="Example skill" className="flex overflow-x-auto border-b border-border [scrollbar-width:none]">
        {examples.map((s) => (
          <button
            key={s.slug}
            type="button"
            aria-pressed={s.slug === skill.slug}
            onClick={() => { setSlug(s.slug); setOwnerIndex(0); }}
            className={`whitespace-nowrap border-b-2 px-3 py-3 font-mono text-[11px] transition-colors sm:px-4 sm:text-[13px] ${
              s.slug === skill.slug ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {s.slug}
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-6">
        <p className="text-base font-semibold text-foreground">
          {shared ? `${skill.publishers.length} publishers use this name` : "One publisher uses this name"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {shared ? "Same name, different code. Choose the publisher you mean." : "Still name the publisher when you install."}
        </p>

        {/* Room for three rows, so switching skills does not move the page. */}
        <div role="group" aria-label={`Publishers of ${skill.slug}`} className="mt-4 min-h-[10.5rem] space-y-2">
          {skill.publishers.map((p, i) => (
            <button
              key={p.owner}
              type="button"
              aria-pressed={p === publisher}
              onClick={() => setOwnerIndex(i)}
              className={`flex h-[3.125rem] w-full items-center gap-3 rounded-lg border px-3 text-left transition-colors ${
                p === publisher ? "border-primary/60 bg-primary/10" : "border-border hover:border-muted-foreground/50"
              }`}
            >
              <span className="min-w-0 flex-1 truncate font-mono text-sm text-foreground">@{p.owner}</span>
              {p.clean && <span className="hidden text-xs text-primary sm:inline">ClawHub review: clean</span>}
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{p.downloads.toLocaleString("en-US")} downloads</span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-lg bg-background py-1.5 pl-3 pr-1.5">
          <code className="min-w-0 flex-1 break-words py-1.5 font-mono text-[13px] leading-relaxed text-foreground">
            {command}
          </code>
          <CopyButton text={command} label={`Copy the command for @${publisher.owner}`} />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>ClawHub registry data, {longDate(skill.checked)}</span>
          <Link to={skillPath(skill.categorySlug, skill.slug)} className="inline-flex items-center gap-1 py-1 font-medium text-primary hover:underline">
            What {skill.name} needs <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SkillCheckPanel;
