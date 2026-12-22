import { lazy, Suspense, useEffect, useState } from "react";
import { Search } from "lucide-react";

// The dialog, its code and the page index load only when someone reaches for search.
const loadDialog = () => import("@/components/CommandPaletteDialog");
const CommandPaletteDialog = lazy(loadDialog);

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setRequested(true);
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const prepare = () => { loadDialog().then((m) => m.loadPages()).catch(() => undefined); };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setRequested(true);
          setOpen(true);
        }}
        onPointerEnter={prepare}
        onFocus={prepare}
        className="flex items-center gap-2 rounded-lg border-border p-2 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground lg:border lg:bg-secondary/50 lg:px-3 lg:py-1.5"
        aria-label="Search guides and ClawHub skills"
      >
        <Search className="h-5 w-5 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
        <span className="hidden lg:inline">Search</span>
        <kbd className="ml-2 hidden xl:inline px-1.5 py-0.5 text-[10px] font-mono rounded bg-muted border border-border">Ctrl K</kbd>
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
