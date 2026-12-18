import { ComponentType, LazyExoticComponent, Suspense, useEffect, useRef, useState } from "react";

interface LazySectionProps {
  component: LazyExoticComponent<ComponentType>;
  /** Space kept for the section until it loads, so nothing below it jumps. */
  minHeight: number;
  /** Start loading this far before the section scrolls into view. */
  rootMargin?: string;
}

/** Opens once the section nears the viewport; until then, rendering the section suspends. */
function createGate() {
  let open = typeof window === "undefined" || typeof IntersectionObserver === "undefined";
  let release = () => {};
  const promise = open ? Promise.resolve() : new Promise<void>((r) => (release = r));
  return {
    isOpen: () => open,
    open: () => {
      open = true;
      release();
    },
    promise,
  };
}
type Gate = ReturnType<typeof createGate>;

const Gated = ({ gate, component: Component }: { gate: Gate; component: ComponentType }) => {
  if (!gate.isOpen()) throw gate.promise;
  return <Component />;
};

/**
 * A below-the-fold section whose code loads only when the reader gets near it.
 * The build-time render (src/entry-server.tsx) includes the section, so its text is in the HTML for
 * crawlers and first paint. While hydrating, the suspended boundary keeps that server HTML as it is
 * until the section nears the viewport; then its code loads and React hydrates it.
 */
const LazySection = ({ component, minHeight, rootMargin = "800px 0px" }: LazySectionProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [gate] = useState(createGate);

  useEffect(() => {
    if (gate.isOpen() || !ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          gate.open();
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [gate, rootMargin]);

  return (
    <div ref={ref} style={{ minHeight }}>
      <Suspense fallback={<div style={{ minHeight }} aria-hidden="true" />}>
        <Gated gate={gate} component={component} />
      </Suspense>
    </div>
  );
};

export default LazySection;
