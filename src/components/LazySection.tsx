import { ComponentType, LazyExoticComponent, Suspense, useEffect, useRef, useState } from "react";

interface LazySectionProps {
  component: LazyExoticComponent<ComponentType>;
  /** Space kept for the section until it loads, so nothing below it jumps. */
  minHeight: number;
  /** Start loading this far before the section scrolls into view. */
  rootMargin?: string;
}

/**
 * Renders a below-the-fold section only when the reader gets near it, so its code
 * and data stay out of the first download. Loads at once where IntersectionObserver
 * is missing.
 */
const LazySection = ({ component: Component, minHeight, rootMargin = "800px 0px" }: LazySectionProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(typeof IntersectionObserver === "undefined");

  useEffect(() => {
    if (visible || !ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible, rootMargin]);

  const placeholder = <div ref={ref} style={{ minHeight }} aria-hidden="true" />;
  if (!visible) return placeholder;
  return (
    <Suspense fallback={<div style={{ minHeight }} aria-hidden="true" />}>
      <Component />
    </Suspense>
  );
};

export default LazySection;
