import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

interface SectionHeadingProps {
  id: string;
  title: string;
  children?: ReactNode;
  link?: { to: string; label: string };
}

/** Homepage section heading: title and one line of context, with the section's "see all" link beside it. */
const SectionHeading = ({ id, title, children, link }: SectionHeadingProps) => (
  <div className="mb-8 flex flex-col gap-4 sm:mb-10 md:flex-row md:items-end md:justify-between md:gap-10">
    <div>
      <h2 id={id} className="text-balance text-3xl font-bold tracking-tight text-foreground md:text-4xl">{title}</h2>
      {children && <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{children}</p>}
    </div>
    {link && (
      <Link to={link.to} className="group inline-flex shrink-0 items-center gap-1.5 py-1 text-sm font-medium text-primary hover:underline">
        {link.label} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </Link>
    )}
  </div>
);

export default SectionHeading;
