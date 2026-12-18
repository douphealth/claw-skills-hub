import { useEffect } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { isAppRoute } from "@/routes";

/**
 * 1. Plain <a href="/..."> links (article/tutorial/glossary text, footer, related reading) open in
 *    place like <Link>, instead of reloading the whole site.
 * 2. A new page starts at the top (or at its #anchor); Back/Forward keep the browser's position.
 */
const NavigationManager = () => {
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      if (a.origin !== window.location.origin || !isAppRoute(a.pathname)) return;
      if (a.pathname === window.location.pathname && a.hash) return; // same-page anchor: let the browser scroll
      e.preventDefault();
      navigate(a.pathname + a.search + a.hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [navigate]);

  useEffect(() => {
    if (navType === "POP") return;
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, navType]);

  return null;
};

export default NavigationManager;
