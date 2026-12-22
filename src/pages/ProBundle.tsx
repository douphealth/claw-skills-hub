import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Download, Lock, Minus } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { breadcrumbJsonLd, faqJsonLd } from "@/utils/jsonLd";
import stats from "@/data/proBundleStats.json";

const SITE_URL = "https://openclaw-skillshub.com";
export const PRODUCT_NAME = "OpenClaw Skill Safety Kit";
export const PRICE = "7.99";
const fmt = (n: number) => n.toLocaleString("en-US");

const inside = [
  {
    title: "clawkit, the checker for your terminal",
    body: "One file, no dependencies, Node 18 or newer. It reads ClawHub live, so results are current every time.",
    points: [
      "audit: every skill you installed, worst first, with the command to remove or update each one",
      "vet @owner/slug: publisher, every scanner's result and a verdict with its reasons",
      "find <words> --safe: search ClawHub and leave out skills with flags",
      "lint <folder>: catches the metadata mistakes ClawHub's review flags before you publish",
    ],
  },
  {
    title: `The ${fmt(stats.skills)} most-downloaded skills, checked`,
    body: `Snapshot of ${stats.snapshot}, with ClawHub's scan results and the install command for each.`,
    points: [
      "A searchable page that works offline, and the full table as CSV",
      `${fmt(stats.copycatSlugs)} names shared by several publishers, and who is who`,
      `The most-installed skills without flags in ${stats.categories} categories`,
    ],
  },
  {
    title: "Three playbooks and three SKILL.md templates",
    body: "Written from OpenClaw's and ClawHub's own documentation.",
    points: [
      "Install safely, read ClawHub's scans, and publish your first skill",
      "Starter skills for plain instructions, a command-line tool and an API key",
    ],
  },
];

const auditSample = `$ node tools/clawkit.mjs audit

5 installed skills: 0 to remove, 2 to review, 3 without flags

[Review first] @pskoett/self-improving-agent
  latest 4.0.5 · scan clean
  - SkillSpector recommends not installing it, 18 findings

[Review first] @byungkyu/api-gateway
  installed 1.2.60 · latest 1.2.71 · scan suspicious
  - ClawHub's scan says suspicious
  after checking the new version: openclaw skills update @byungkyu/api-gateway

[No flags] @steipete/github
  installed 1.0.0 · up to date · scan clean
…`;

/** What the free checker does and what the kit adds. */
const COMPARE: [string, boolean][] = [
  ["Check any ClawHub skill, live", true],
  ["See every publisher using a name", true],
  ["Check everything you installed at once", false],
  ["Spot outdated and withdrawn skills", false],
  ["Run in scripts and CI, with JSON and exit codes", false],
  [`Browse ${fmt(stats.skills)} checked skills offline`, false],
  ["Playbooks and SKILL.md templates", false],
];

const faqs = [
  {
    question: "Why pay when the checker on this site is free?",
    answer: "If you check a skill now and then, the free checker is enough: it uses the same rules. The kit is for people who already run many skills or publish their own. It checks everything you installed with one command, works in scripts and CI, and adds the offline catalogue, playbooks and templates.",
  },
  {
    question: "What exactly do I download?",
    answer: `A zip file with four folders: tools (clawkit.mjs), catalog (the ${fmt(stats.skills)}-skill catalogue as an offline web page and CSV files), guides (three Markdown playbooks) and templates (three SKILL.md starter skills). You download it straight after paying.`,
  },
  {
    question: "Does it include skills?",
    answer: "No. Skills are free on ClawHub and you should install them from there with the owner-qualified command. The kit helps you choose and check them; it does not repackage other people's skills.",
  },
  {
    question: "Does a good verdict mean a skill is safe?",
    answer: "No. The verdict summarises ClawHub's scanners, moderation and install counts, and lists the reasons. It tells you where to look, not that there is nothing to find. The playbook shows how to read a skill before you install it.",
  },
  {
    question: "What do I need to run clawkit?",
    answer: "Node.js 18 or newer on macOS, Linux or Windows, and an internet connection to reach ClawHub's public API. No account, API key or install step.",
  },
  {
    question: "Will it go out of date?",
    answer: `clawkit reads ClawHub live, so its results are always current. The catalogue is a dated snapshot (${stats.snapshot}); re-check any skill with clawkit vet before installing.`,
  },
  {
    question: "Is this made by OpenClaw or ClawHub?",
    answer: "No. OpenClaw Skills Hub is an independent site. The kit uses ClawHub's public API and documentation and links to them as sources.",
  },
  {
    question: "I lost my download. Can I get it again?",
    answer: "Yes. Use the restore page with the email you paid with and either the card's last 4 digits or the receipt number from your Stripe receipt email. You can also reply to that receipt.",
  },
  {
    question: "Can I get a refund?",
    answer: "Yes. If the kit isn't useful to you, reply to your Stripe receipt within 14 days of buying and we refund the full $7.99, no questions asked. The download link stops working once the refund goes through.",
  },
  {
    question: "How do I pay?",
    answer: "By card through Stripe Checkout. OpenClaw Skills Hub never sees or stores your card details, and Stripe emails you a receipt.",
  },
];

const productJsonLd = (inStock: boolean) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: PRODUCT_NAME,
  description: `Downloadable kit for checking OpenClaw skills before installing them: the clawkit command-line checker, a catalogue of the ${fmt(stats.skills)} most-downloaded ClawHub skills with scan results, three playbooks and three SKILL.md templates.`,
  brand: { "@type": "Brand", name: "OpenClaw Skills Hub" },
  offers: {
    "@type": "Offer",
    url: `${SITE_URL}/pro-bundle/`,
    priceCurrency: "USD",
    price: PRICE,
    availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    seller: { "@id": "https://openclaw-skillshub.com/#organization" },
  },
});

const STRIPE_LINK = /^https:\/\/buy\.stripe\.com\//;

/** Checkout is live only when the server has Stripe and the kit key configured. */
export function useCheckout(): { available: boolean | null; link: string | null } {
  const [state, setState] = useState<{ available: boolean | null; link: string | null }>({ available: null, link: null });
  useEffect(() => {
    let alive = true;
    fetch("/api/pro-bundle/status", { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : { available: false }))
      .then((j) => alive && setState({ available: !!j?.available, link: typeof j?.link === "string" && STRIPE_LINK.test(j.link) ? j.link : null }))
      .catch(() => alive && setState({ available: false, link: null }));
    return () => { alive = false; };
  }, []);
  return state;
}

const BuyButton = ({ available, link, placement }: { available: boolean | null; link: string | null; placement: string }) => {
  if (available === false) {
    return (
      <div>
        <Button type="button" size="lg" className="h-12 px-6 text-base font-semibold" disabled><Lock className="mr-2 h-4 w-4" aria-hidden="true" /> Checkout is closed</Button>
        <p role="status" className="mt-2 text-sm text-muted-foreground">Payments are not available right now. The <Link to="/check/" className="text-primary underline">free checker</Link> works.</p>
      </div>
    );
  }
  return (
    <Button asChild size="lg" className="h-12 px-6 text-base font-semibold">
      <a
        href={link || "/api/pro-bundle/buy"}
        onClick={() => window.gtag?.("event", "begin_checkout", { currency: "USD", value: Number(PRICE), items: [{ item_name: PRODUCT_NAME, price: Number(PRICE) }], placement })}
      >
        <Download className="mr-2 h-4 w-4" aria-hidden="true" /> Get the kit for ${PRICE}
      </a>
    </Button>
  );
};

const H2 = "text-balance text-3xl font-bold tracking-tight text-foreground";

const ProBundle = () => {
  const { available, link } = useCheckout();
  // The built HTML has no query string, so the first browser render must not read it either.
  const [bounced, setBounced] = useState(false);
  useEffect(() => setBounced(new URLSearchParams(window.location.search).get("checkout") === "unavailable"), []);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`${PRODUCT_NAME}: check ClawHub skills before you install ($${PRICE})`}
        description={`Audit every OpenClaw skill you installed with one command. Plus the ${fmt(stats.skills)} most-downloaded ClawHub skills with scan results, playbooks and SKILL.md templates. $${PRICE} once.`}
        canonical={`${SITE_URL}/pro-bundle/`}
        ogImage={`${SITE_URL}/og-image.png`}
        jsonLd={[
          productJsonLd(available === true),
          breadcrumbJsonLd([{ name: "Home", url: "/" }, { name: PRODUCT_NAME, url: "/pro-bundle/" }]),
          faqJsonLd(faqs),
        ]}
      />
      <Navbar />
      <main id="main-content" className="container mx-auto max-w-5xl px-4 pb-24 pt-28 sm:px-6 sm:pt-32">
        <section className="max-w-3xl">
          <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl">Check every OpenClaw skill before your agent runs it</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            The {PRODUCT_NAME} audits everything you have installed with one command, and gives you the {fmt(stats.skills)} most-downloaded ClawHub skills already checked.
          </p>
          {bounced && available !== true && <p role="alert" className="mt-5 text-sm text-amber-300">Checkout isn't available right now. Nothing was charged.</p>}
          <div className="mt-8"><BuyButton available={available} link={link} placement="hero" /></div>
          <p className="mt-3 text-sm text-muted-foreground">One payment through Stripe, instant download, full refund within 14 days.</p>
        </section>

        <section className="mt-14" aria-label="Example audit">
          <pre tabIndex={0} aria-label="Output of clawkit audit" className="overflow-x-auto rounded-xl border border-border bg-card p-4 font-mono text-xs leading-relaxed text-secondary-foreground sm:p-6 sm:text-[13px]"><code>{auditSample}</code></pre>
          <p className="mt-3 text-sm text-muted-foreground">Real output for a test workspace on {stats.snapshot}, shortened.</p>
        </section>

        <section className="mt-20" aria-labelledby="compare">
          <h2 id="compare" className={H2}>Free checker or kit?</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">Both use the same rules. Checking a skill now and then? <Link to="/check/" className="text-primary underline">Use the free checker</Link>.</p>
          <table className="mt-6 w-full border-collapse text-left text-sm sm:text-base">
            <thead>
              <tr className="border-b border-border">
                <td />
                <th scope="col" className="w-20 py-3 text-center font-semibold text-foreground sm:w-36">Free</th>
                <th scope="col" className="w-20 py-3 text-center font-semibold text-primary sm:w-36">Kit</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([label, free]) => (
                <tr key={label} className="border-b border-border">
                  <th scope="row" className="py-3 pr-4 font-normal text-secondary-foreground">{label}</th>
                  <td className="py-3">{free ? <Check className="mx-auto h-5 w-5 text-foreground" role="img" aria-label="Yes" /> : <Minus className="mx-auto h-5 w-5 text-muted-foreground" role="img" aria-label="No" />}</td>
                  <td className="py-3"><Check className="mx-auto h-5 w-5 text-primary" role="img" aria-label="Yes" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="inside" className="mt-20" aria-labelledby="inside-h">
          <h2 id="inside-h" className={H2}>What's in the kit</h2>
          <div className="mt-6 divide-y divide-border border-y border-border">
            {inside.map((x) => (
              <div key={x.title} className="gap-10 py-7 md:grid md:grid-cols-2">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{x.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{x.body}</p>
                </div>
                <ul className="mt-4 space-y-2.5 md:mt-0">
                  {x.points.map((p) => (
                    <li key={p} className="flex gap-3 leading-relaxed text-secondary-foreground"><Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-20" aria-labelledby="why">
          <h2 id="why" className={H2}>Why check first</h2>
          <p className="mt-3 text-muted-foreground">ClawHub's own data for its {fmt(stats.skills)} most-downloaded skills, {stats.snapshot}.</p>
          <dl className="mt-6 grid gap-8 sm:grid-cols-3">
            {[
              [stats.sharedSlugSkills, <>share their name with another publisher. <code className="font-mono text-[0.9em]">{stats.mostPublishersSlug}</code> has {stats.mostPublishers}.</>],
              [stats.scannerDoNotInstall, "have a scanner that rates them critical or advises against installing, even where another says clean."],
              [stats.okToEvaluate, "have no flags: a clean scan, no critical finding and real installs."],
            ].map(([value, text], i) => (
              <div key={i} className="flex flex-col border-l-2 border-primary/50 pl-5">
                <dt className="order-2 mt-1 text-sm leading-relaxed text-muted-foreground">{text}</dt>
                <dd className="text-4xl font-bold tabular-nums text-foreground">{fmt(value as number)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-20 max-w-3xl" aria-labelledby="faq">
          <h2 id="faq" className={H2}>Questions</h2>
          <div className="mt-6 divide-y divide-border border-y border-border">
            {faqs.map((f) => (
              <div key={f.question} className="py-5">
                <h3 className="font-semibold text-foreground">{f.question}</h3>
                <p className="mt-2 leading-relaxed text-secondary-foreground">{f.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 rounded-xl border border-primary/30 bg-primary/5 p-6 sm:p-8" aria-labelledby="cta">
          <h2 id="cta" className="text-2xl font-bold tracking-tight text-foreground">Audit your skills today</h2>
          <p className="mb-6 mt-2 text-secondary-foreground">${PRICE} once. No account, no subscription.</p>
          <BuyButton available={available} link={link} placement="footer" />
          <p className="mt-5 text-sm text-muted-foreground">Already bought it? <Link className="text-primary underline" to="/pro-bundle/restore/">Restore your download</Link>.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ProBundle;
