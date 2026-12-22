import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import CommandPalette from "@/components/CommandPalette";
import logoIcon from "@/assets/logo-icon.png";

const navItems = [
  { label: "Check a skill", href: "/check/" },
  { label: "Skills", href: "/skills/" },
  { label: "Install", href: "/install/" },
  { label: "Versions", href: "/versions/" },
  { label: "Articles", href: "/articles/" },
  { label: "Tutorials", href: "/tutorials/" },
  { label: "Glossary", href: "/glossary/" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav aria-label="Main" className="fixed left-0 right-0 top-0 z-50 border-b border-border bg-background/90 backdrop-blur-lg">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="container mx-auto flex h-16 items-center justify-between gap-6 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <img src={logoIcon} alt="" width={32} height={32} className="h-8 w-8 rounded-lg" />
          <span className="whitespace-nowrap text-base font-bold tracking-tight text-foreground">
            OpenClaw <span className="text-primary">Skills Hub</span>
          </span>
        </Link>

        <div className="hidden items-center gap-6 lg:flex xl:gap-8">
          {navItems.map((item) => (
            <Link key={item.href} to={item.href} className="py-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <CommandPalette />
          <Button asChild size="sm" className="hidden font-semibold lg:inline-flex">
            <Link to="/pro-bundle/">Safety Kit</Link>
          </Button>
          <button
            type="button"
            className="-mr-2 p-2 text-muted-foreground lg:hidden"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-nav"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div id="mobile-nav" className="border-t border-border bg-background px-4 pb-6 pt-2 sm:px-6 lg:hidden">
          <ul className="divide-y divide-border">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link to={item.href} className="block py-3 text-base text-foreground" onClick={() => setIsOpen(false)}>{item.label}</Link>
              </li>
            ))}
          </ul>
          <Button asChild className="mt-4 w-full font-semibold">
            <Link to="/pro-bundle/" onClick={() => setIsOpen(false)}>Safety Kit</Link>
          </Button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
