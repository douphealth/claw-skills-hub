import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, FileText, Package, ShieldCheck, type LucideIcon } from "lucide-react";
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { searchPages, type AgentPage } from "@/agent/core";
import { checkPath, parseSkillRef, refText, searchSkills, type SkillHit } from "@/lib/skillCheck";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}

// The same index the site's agent tools search: every page with its headings, about 24 KB.
let pages: Promise<AgentPage[]> | undefined;
export const loadPages = () =>
  (pages ??= fetch("/agent-index.json")
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((index) => index.pages as AgentPage[])
    .catch((e) => { pages = undefined; throw e; }));

const START: [LucideIcon, string, string][] = [
  [ShieldCheck, "Check a skill before installing it", "/check/"],
  [BookOpen, "Install OpenClaw skills, step by step", "/install/"],
  [FileText, "Best OpenClaw skills in 2026", "/articles/best-openclaw-skills-2026/"],
  [FileText, "How to audit a SKILL.md", "/articles/how-to-audit-skill-md/"],
  [Package, "Latest OpenClaw version", "/versions/"],
];
const KIND: Record<string, string> = { article: "Article", tutorial: "Tutorial", definition: "Glossary", skill: "Skill page", product: "Paid kit", page: "Page" };

/** One box for the whole site: guides from our own index, skills live from ClawHub. */
const CommandPaletteDialog = ({ open, setOpen }: Props) => {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [index, setIndex] = useState<AgentPage[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [hits, setHits] = useState<{ query: string; skills: SkillHit[] }>({ query: "", skills: [] });
  const query = text.trim();

  useEffect(() => {
    if (open && !index) loadPages().then(setIndex, () => setFailed(true));
  }, [open, index]);

  useEffect(() => {
    if (query.length < 3) return;
    let current = true;
    const timer = setTimeout(() => {
      searchSkills(query.replace(/^@/, ""), undefined, 4).then((skills) => { if (current) setHits({ query, skills }); }, () => undefined);
    }, 250);
    return () => { current = false; clearTimeout(timer); };
  }, [query]);

  const guides = useMemo(() => (index && query.length > 1 ? searchPages(index, query, 6) : []), [index, query]);
  // Keep the last skills on screen while the next answer is on its way, so the list does not jump.
  const skills = query.length < 3 ? [] : hits.skills;
  // A short name, @owner/name, link or pasted install command can be checked directly; a sentence cannot.
  const ref = query.length > 1 && (query.split(/\s+/).length <= 3 || /[/@]/.test(query)) ? parseSkillRef(query) : null;

  const go = (path: string) => {
    setOpen(false);
    setText("");
    navigate(path);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="top-[10%] max-w-xl translate-y-0 overflow-hidden p-0 shadow-lg data-[state=closed]:slide-out-to-top-4 data-[state=open]:slide-in-from-top-4">
        <DialogTitle className="sr-only">Search</DialogTitle>
        <DialogDescription className="sr-only">Find a guide on this site or a skill on ClawHub.</DialogDescription>
        <Command shouldFilter={false} loop className="[&_[cmdk-group-heading]]:text-muted-foreground">
          <CommandInput placeholder="A question, or a skill to check" value={text} onValueChange={setText} className="h-14 text-base" />
          <CommandList className="max-h-[min(65vh,30rem)] pb-2">
            {!query && (
              <CommandGroup heading="Start here">
                {START.map(([Icon, label, path]) => (
                  <CommandItem key={path} value={path} onSelect={() => go(path)} className="gap-3 py-2.5">
                    <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /> {label}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {guides.length > 0 && (
              <CommandGroup heading="On this site">
                {guides.map((p) => (
                  <CommandItem key={p.path} value={p.path} onSelect={() => go(p.path)} className="gap-3 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-foreground">{p.title}</span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">{p.summary}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">{KIND[p.type] ?? "Page"}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {(ref || skills.length > 0) && (
              <CommandGroup heading="Check on ClawHub">
                {ref && (
                  <CommandItem value="check" onSelect={() => go(checkPath(ref))} className="gap-3 py-2.5">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0 truncate">Check <span className="font-mono text-[13px]">{refText(ref)}</span></span>
                  </CommandItem>
                )}
                {skills.map((s) => (
                  <CommandItem key={refText(s)} value={refText(s)} onSelect={() => go(checkPath(s))} className="gap-3 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-[13px] text-foreground">{refText(s)}</span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">{s.summary}</span>
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{s.downloads.toLocaleString("en-US")} downloads</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {query.length > 1 && !guides.length && (index || failed) && !ref && !skills.length && (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">{failed ? "Search could not load. Check your connection and reopen it." : "Nothing matches. Try fewer or simpler words."}</p>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
};

export default CommandPaletteDialog;
