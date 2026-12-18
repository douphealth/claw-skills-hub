import { useState } from "react";
import type { ArticleGuide } from "@/data/decemberArticleRewritesPart1";

// Escape, then render `code`, **bold** and [[anchor|/path/]] links (same markup as article sections).
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inline = (t: string) => ({ __html: esc(t)
  .replace(/`([^`]+)`/g, '<code class="rounded bg-muted px-1.5 py-0.5 text-[0.85em] text-foreground">$1</code>')
  .replace(/\*\*(.*?)\*\*/g, '<strong class="text-foreground">$1</strong>')
  .replace(/\[\[([^|\]]+)\|(\/[^\]\s]*)\]\]/g, '<a href="$2" class="text-primary hover:underline">$1</a>') });

export default function ArticleDecisionGuide({ guide }: { guide: ArticleGuide }) {
  const [checked, setChecked] = useState<boolean[]>(() => guide.checklist.map(() => false));
  const complete = checked.filter(Boolean).length;
  return <section aria-label="Interactive workflow guide" className="glass rounded-2xl border border-primary/30 p-5 sm:p-8 mb-8">
    <p className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Practical decision guide</p>
    <h2 className="text-xl sm:text-2xl font-bold mb-4">{guide.decisionTitle}</h2>
    <div className="grid sm:grid-cols-2 gap-3 mb-7">
      {guide.decisions.map((item, i) => <details key={item.label} className="rounded-xl border border-border p-4 bg-background/50" open={i === 0 ? true : undefined}><summary className="cursor-pointer font-semibold text-foreground" dangerouslySetInnerHTML={inline(item.label)} /><p className="mt-2 text-sm leading-relaxed text-muted-foreground" dangerouslySetInnerHTML={inline(item.action)} /></details>)}
    </div>
    <h3 className="text-lg font-semibold mb-2">Readiness checklist</h3>
    <p aria-live="polite" className="text-sm text-muted-foreground mb-2">{complete} of {checked.length} checks completed — self-assessment, not certification.</p>
    <progress className="w-full h-2 accent-primary mb-4" value={complete} max={checked.length} aria-label="Checklist completion"/>
    <div className="space-y-3">{guide.checklist.map((item, i) => <label key={item} className="flex items-start gap-3 text-sm cursor-pointer"><input type="checkbox" className="mt-1 accent-primary" checked={checked[i]} onChange={e => setChecked(previous => previous.map((v,j) => i === j ? e.target.checked : v))}/><span dangerouslySetInnerHTML={inline(item)} /></label>)}</div>
    <button type="button" className="mt-4 text-sm text-primary hover:underline" onClick={() => setChecked(guide.checklist.map(() => false))}>Reset checklist</button>
  </section>;
}
