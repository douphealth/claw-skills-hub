import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkPath, parseSkillRef, searchSkills, type SkillHit, type SkillRef } from "@/lib/skillCheck";

interface Props {
  id: string;
  label: string;
  /** Text already in the box, for example the skill being shown. */
  value?: string;
  /** Offer matching ClawHub skills while the visitor types. */
  suggest?: boolean;
  /** Where a chosen skill leads; the checker by default. */
  to?: (ref: SkillRef) => string;
  /** Page and query parameter of the same destination, for the plain form. */
  action?: string;
  param?: string;
  button?: string;
}

/** Search box that opens /check/ for a skill. A plain GET form, so it also works before the page's code loads. */
const SkillSearch = ({ id, label, value = "", suggest = false, to = checkPath, action = "/check/", param = "skill", button = "Check" }: Props) => {
  const navigate = useNavigate();
  const [text, setText] = useState(value);
  const [invalid, setInvalid] = useState(false);
  const [hits, setHits] = useState<SkillHit[]>([]);

  useEffect(() => { setText(value); setHits([]); }, [value]);

  useEffect(() => {
    const query = text.trim();
    if (!suggest || query.length < 2 || query === value || /[/@]/.test(query)) { setHits([]); return; }
    let current = true;
    const timer = setTimeout(() => {
      searchSkills(query, undefined, 5).then((found) => { if (current) setHits(found); }, () => undefined);
    }, 250);
    return () => { current = false; clearTimeout(timer); };
  }, [text, value, suggest]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const ref = parseSkillRef(text);
    setInvalid(!ref);
    if (!ref) return;
    setHits([]);
    navigate(to(ref));
  };

  return (
    <div>
      <form action={action} method="get" role="search" onSubmit={submit}>
        <label htmlFor={id} className="mb-2 block text-sm font-medium text-foreground">{label}</label>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id={id}
              name={param}
              type="text"
              value={text}
              onChange={(e) => { setText(e.target.value); setInvalid(false); }}
              placeholder="weather or @owner/name"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={invalid}
              aria-describedby={invalid ? `${id}-error` : undefined}
              className="h-12 w-full rounded-lg border border-input bg-background pl-10 pr-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
            />
          </div>
          <Button type="submit" className="h-12 px-5 text-base font-semibold">{button}</Button>
        </div>
      </form>
      {invalid && <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-amber-300">Type a skill name, @owner/name or a ClawHub link.</p>}
      {hits.length > 0 && <SkillHits hits={hits} to={to} label="Matching skills on ClawHub" className="mt-2" />}
    </div>
  );
};

export const SkillHits = ({ hits, label, to = checkPath, className = "" }: { hits: SkillHit[]; label: string; to?: (ref: SkillRef) => string; className?: string }) => (
  <ul aria-label={label} className={`divide-y divide-border overflow-hidden rounded-lg border border-border bg-card ${className}`}>
    {hits.map((h) => (
      <li key={`${h.owner}/${h.slug}`}>
        <Link to={to(h)} className="flex items-baseline gap-3 px-4 py-3 hover:bg-secondary/60 focus-visible:bg-secondary/60 focus-visible:outline-none">
          <span className="min-w-0 flex-1">
            <span className="block truncate font-mono text-sm text-foreground">@{h.owner}/{h.slug}</span>
            {h.summary && <span className="mt-0.5 block truncate text-xs text-muted-foreground">{h.summary}</span>}
          </span>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{h.downloads.toLocaleString("en-US")} downloads</span>
        </Link>
      </li>
    ))}
  </ul>
);

export default SkillSearch;
