import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { breadcrumbJsonLd } from "@/utils/jsonLd";
import { aboutMeta, aboutSections, aboutJsonLd, founder, CONTACT_EMAIL } from "@/data/about";

/**
 * About OpenClaw Skills Hub: who runs the site, how pages are made, how to reach us.
 * Copy lives in src/data/about.ts and is shared with scripts/prerender.mjs (/about).
 */
const About = () => {
  const jsonLd = [
    aboutJsonLd,
    breadcrumbJsonLd([
      { name: "Home", url: "/" },
      { name: "About", url: "/about/" },
    ]),
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={aboutMeta.title} description={aboutMeta.description} canonical="https://openclaw-skillshub.com/about/" jsonLd={jsonLd} />
      <Navbar />
      <main id="main-content">

      <section className="relative pt-28 pb-10 overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-20" />
        <div className="relative z-10 container mx-auto px-6 max-w-3xl">
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
            About <span className="text-gradient">OpenClaw Skills Hub</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed" data-speakable>
            {aboutMeta.intro}
          </p>
        </div>
      </section>

      <section className="pb-12">
        <div className="container mx-auto px-6 max-w-3xl space-y-4">
          {aboutSections.map((s) => (
            <div key={s.title} className="glass rounded-xl p-6">
              <h2 className="font-semibold text-foreground mb-2">{s.title}</h2>
              {s.paragraphs.map((p) => (
                <p key={p.slice(0, 40)} className="text-sm text-muted-foreground leading-relaxed mb-2 last:mb-0">{p}</p>
              ))}
              {s.title === "Who runs it" && (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {founder.name}:{" "}
                  {founder.links.map((l, i) => (
                    <span key={l.url}>
                      {i > 0 && " · "}
                      <a href={l.url} target="_blank" rel="me noopener" className="text-primary hover:underline">{l.label}</a>
                    </span>
                  ))}
                </p>
              )}
            </div>
          ))}
          <div className="glass rounded-xl p-6">
            <h2 className="font-semibold text-foreground mb-2">Contact and corrections</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Spotted a wrong command, a renamed skill or an outdated number? Email{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">{CONTACT_EMAIL}</a> with the page address and what changed. Pages are corrected and their updated date is changed when the content changes.
            </p>
          </div>
          <p className="text-sm text-muted-foreground pt-2">
            <Link to="/methodology/" className="text-primary hover:underline">How we check skills</Link>
            {" · "}
            <Link to="/install/" className="text-primary hover:underline">Install a skill safely</Link>
            {" · "}
            <Link to="/articles/what-are-openclaw-skills/" className="text-primary hover:underline">What are OpenClaw skills?</Link>
            {" · "}
            <Link to="/skills/" className="text-primary hover:underline">Skill directory</Link>
          </p>
        </div>
      </section>

      </main>

      <Footer />
    </div>
  );
};

export default About;
