import { lazy, Suspense, useEffect, useState } from "react";
import { Search } from "lucide-react";

// Skills, articles and tutorials are large: load them only when search is opened.
const CommandPaletteDialog = lazy(() => import("@/components/CommandPaletteDialog"));

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setRequested(true);
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  return (
    <>
      <button
        onClick={() => {
          setRequested(true);
          setOpen(true);
        }}
        onMouseEnter={() => setRequested(true)}
        onFocus={() => setRequested(true)}
        className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-muted-foreground bg-secondary/50 border border-border hover:border-primary/40 transition-colors"
        aria-label="Search skills, articles and tutorials"
      >
        <Search className="w-3.5 h-3.5" />
        <span>Search…</span>
        <kbd className="ml-2 px-1.5 py-0.5 text-[10px] font-mono rounded bg-muted border border-border">⌘K</kbd>
      </button>
      {requested && (
        <Suspense fallback={null}>
          <CommandPaletteDialog open={open} setOpen={setOpen} />
        </Suspense>
      )}
    </>
  );
};

export default CommandPalette;
