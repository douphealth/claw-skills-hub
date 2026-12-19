import { useState } from "react";
import { m as motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import CommandPalette from "@/components/CommandPalette";
import logoIcon from "@/assets/logo-icon.png";

const navItems = [
  { label: "Skills", href: "/skills/" },
  { label: "Install", href: "/install/" },
  { label: "Versions", href: "/versions/" },
  { label: "Articles", href: "/articles/" },
  { label: "Tutorials", href: "/tutorials/" },
  { label: "Glossary", href: "/glossary/" },
  { label: "Pro Bundle", href: "/pro-bundle/", highlight: true },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.nav
      // Visible in the server-rendered first paint; no slide-in after hydration.
      initial={false}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 glass-strong"
    >
      <div className="container mx-auto flex items-center justify-between h-16 px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={logoIcon} alt="OpenClaw Skills Hub logo" className="w-8 h-8 rounded-lg" />
          <span className="text-lg font-bold text-foreground">
            Claw<span className="text-primary">Skills</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              className={`text-sm transition-colors duration-200 ${
                item.highlight
                  ? "text-primary font-semibold hover:text-primary/80"
                  : "text-muted-foreground hover:text-primary"
              }`}
            >
              {item.label}
              {item.highlight && <span className="ml-1 text-xs">🔥</span>}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <CommandPalette />
          <Link to="/skills/">
            <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 font-medium">
              Explore Skills
            </Button>
          </Link>
        </div>

        <button
          type="button"
          className="md:hidden text-muted-foreground p-2 -m-2"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-nav"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
        </button>
      </div>

      {isOpen && (
        <motion.div
          id="mobile-nav"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="md:hidden glass-strong border-t border-border"
        >
          <div className="px-6 py-4 flex flex-col gap-3">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                className={`text-sm py-2 ${
                  item.highlight
                    ? "text-primary font-semibold"
                    : "text-muted-foreground hover:text-primary"
                }`}
                onClick={() => setIsOpen(false)}
              >
                {item.label}
                {item.highlight && <span className="ml-1 text-xs">🔥</span>}
              </Link>
            ))}
            <Link to="/skills/" onClick={() => setIsOpen(false)}>
              <Button size="sm" className="bg-primary text-primary-foreground mt-2 w-full">
                Explore Skills
              </Button>
            </Link>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
};

export default Navbar;
