import { useNavigate } from "react-router-dom";
import { Search, Zap, FileText, BookOpen } from "lucide-react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command";
import { categories } from "@/data/categories";
import checkedSkills from "@/data/generated/checkedSkills.json";
import articles from "@/data/generated/articleIndex.json";
import tutorials from "@/data/generated/tutorialIndex.json";
import { skillPath } from "@/lib/routeUrls";
import { searchFilter } from "@/lib/searchFilter";

/** Pages that are neither a skill nor an article. The words are what people type to find them. */
const GUIDES = [
  { path: "/install/", title: "Install OpenClaw skills from ClawHub", words: ["command not found", "clawhub", "cli", "npm", "error", "fix", "setup"] },
  { path: "/versions/", title: "OpenClaw versions and release history", words: ["update", "latest", "release", "beta", "changelog", "upgrade"] },
  { path: "/skills/compare/", title: "Compare two skills", words: ["versus", "vs", "difference"] },
  { path: "/glossary/", title: "Glossary", words: ["meaning", "definition", "what is", "terms"] },
];

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}

/** The search dialog and its data, loaded only when someone opens search. */
const CommandPaletteDialog = ({ open, setOpen }: Props) => {
  const navigate = useNavigate();

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  // Only skills checked against ClawHub have an indexable page; the invented catalogue is not offered.
  const topSkills = checkedSkills;

  return (
    
      <CommandDialog open={open} onOpenChange={setOpen} filter={searchFilter} title="Search skills, articles and tutorials">
        <CommandInput placeholder="Search skills, articles, tutorials…" />
        <CommandList>
          <CommandEmpty className="px-4 py-6 text-center text-sm">
            <p>Nothing found. Try one word, such as “gmail” or “install”.</p>
            <p className="mt-2 text-muted-foreground">We cover a small part of ClawHub. To search every skill: <code>openclaw skills search "word"</code></p>
          </CommandEmpty>

          <CommandGroup heading="Guides">
            {GUIDES.map((guide) => (
              <CommandItem key={guide.path} value={guide.title} keywords={guide.words} onSelect={() => go(guide.path)}>
                <BookOpen className="mr-2 h-4 w-4 text-primary" />
                <span>{guide.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Skills">
            {topSkills.map((skill) => (
              <CommandItem
                key={skill.slug}
                value={`${skill.name} ${skill.category}`}
                onSelect={() => go(skillPath(skill.categorySlug, skill.slug))}
              >
                <Zap className="mr-2 h-4 w-4 text-primary" />
                <div className="flex flex-col">
                  <span>{skill.name}</span>
                  <span className="text-xs text-muted-foreground">{skill.category}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Articles">
            {articles.map((article) => (
              <CommandItem
                key={article.slug}
                value={article.title}
                onSelect={() => go(`/articles/${article.slug}/`)}
              >
                <FileText className="mr-2 h-4 w-4 text-primary" />
                <span>{article.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Tutorials">
            {tutorials.map((tutorial) => (
              <CommandItem
                key={tutorial.slug}
                value={tutorial.title}
                onSelect={() => go(`/tutorials/${tutorial.slug}/`)}
              >
                <BookOpen className="mr-2 h-4 w-4 text-primary" />
                <span>{tutorial.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Categories">
            {categories.map((cat) => (
              <CommandItem
                key={cat.slug}
                value={cat.name}
                onSelect={() => go(`/skills/${cat.slug}/`)}
              >
                <Search className="mr-2 h-4 w-4 text-muted-foreground" />
                <span>{cat.name}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
  );
};

export default CommandPaletteDialog;
