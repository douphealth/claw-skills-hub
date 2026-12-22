import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Download, Loader2, XCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { PRICE, PRODUCT_NAME } from "./ProBundle";

const SITE_URL = "https://openclaw-skillshub.com";
const downloadHref = (sid: string) => `/api/pro-bundle/download?session_id=${encodeURIComponent(sid)}`;

type State =
  | { kind: "checking" }
  | { kind: "ready"; sid: string; email: string | null; test: boolean }
  | { kind: "error"; reason: string };

const Ready = ({ sid, email, test }: { sid: string; email: string | null; test: boolean }) => (
  <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
    <h2 className="flex items-center gap-2.5 text-2xl font-bold"><CheckCircle2 className="h-6 w-6 text-primary" aria-hidden="true" /> Your kit is ready</h2>
    <p className="mt-2 text-muted-foreground">Paid{email ? <> with {email}</> : null}. {test && <strong>(Stripe test mode)</strong>}</p>
    <Button asChild size="lg" className="mt-6 h-12 px-6 text-base font-semibold">
      <a href={downloadHref(sid)} onClick={() => window.gtag?.("event", "pro_bundle_download")}><Download className="mr-2 h-4 w-4" aria-hidden="true" /> Download the kit</a>
    </Button>
    <h3 className="mt-8 font-semibold text-foreground">Start here</h3>
    <ol className="mt-3 list-decimal space-y-2 pl-5 text-secondary-foreground">
      <li>Unzip it and open a terminal in that folder.</li>
      <li>Check what you already installed: <code className="font-mono text-sm">node tools/clawkit.mjs audit</code></li>
      <li>Check a new skill: <code className="font-mono text-sm">node tools/clawkit.mjs vet @owner/slug</code></li>
      <li>Open <code className="font-mono text-sm">catalog/catalog.html</code> in your browser.</li>
    </ol>
    <p className="mt-6 text-sm leading-relaxed text-muted-foreground">Bookmark this page to download again, including new versions. Not what you needed? Reply to your Stripe receipt within 14 days for a full refund.</p>
  </div>
);

const RestoreForm = ({ onFound }: { onFound: (sid: string) => void }) => {
  const [email, setEmail] = useState("");
  const [last4, setLast4] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try {
      const r = await fetch("/api/pro-bundle/restore", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, last4 }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.session_id) onFound(j.session_id);
      else setErr(j.reason || "No matching order found.");
    } catch {
      setErr("Could not reach the server. Try again in a minute.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="rounded-xl border bg-card p-6 md:p-8 space-y-4" aria-labelledby="restore-h">
      <h2 id="restore-h" className="text-xl font-bold">Find your order</h2>
      <p className="text-sm text-muted-foreground">Enter the email you paid with, plus either the card's last 4 digits or the receipt number from your Stripe receipt email (use the receipt number if you paid with Link). We look the order up with Stripe; nothing is stored.</p>
      <label className="block text-sm font-medium">Email
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 h-12 w-full rounded-lg border border-input bg-background px-3 text-base" />
      </label>
      <label className="block text-sm font-medium">Card's last 4 digits or receipt number
        <input inputMode="text" maxLength={24} required autoComplete="off" placeholder="4242 or 1234-5678" value={last4} onChange={(e) => setLast4(e.target.value.replace(/[^0-9A-Za-z#\- ]/g, "").slice(0, 24))} className="mt-1.5 h-12 w-full rounded-lg border border-input bg-background px-3 text-base" />
      </label>
      {err && <p role="alert" className="text-sm text-amber-300">{err}</p>}
      <Button type="submit" disabled={busy}>{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Find my order</Button>
      <p className="text-xs text-muted-foreground">Still stuck? Reply to your Stripe receipt email and we'll send the kit.</p>
    </form>
  );
};

const ProBundleAccess = ({ mode }: { mode: "success" | "restore" }) => {
  const [state, setState] = useState<State>({ kind: "checking" });
  // undefined until the browser has read the address: the built HTML has no order in it.
  const [sid, setSid] = useState<string | null | undefined>(undefined);
  useEffect(() => setSid(new URLSearchParams(window.location.search).get("session_id")), []);

  useEffect(() => {
    if (sid === undefined) return;
    if (!sid) { setState({ kind: "error", reason: mode === "success" ? "This link has no order reference." : "" }); return; }
    let alive = true;
    setState({ kind: "checking" });
    fetch(`/api/pro-bundle/verify?session_id=${encodeURIComponent(sid)}`)
      .then(async (r) => ({ ok: r.ok, j: await r.json().catch(() => ({})) }))
      .then(({ ok, j }) => {
        if (!alive) return;
        if (ok && j.ok) {
          setState({ kind: "ready", sid, email: j.email ?? null, test: !!j.test });
          window.history.replaceState(null, "", `/pro-bundle/success/?session_id=${encodeURIComponent(sid)}`);
        } else setState({ kind: "error", reason: j.reason || "We couldn't confirm this order." });
      })
      .catch(() => alive && setState({ kind: "error", reason: "Could not reach the server. Refresh in a minute." }));
    return () => { alive = false; };
  }, [sid, mode]);

  return (
    <>
      <SEOHead
        title={mode === "success" ? `Download your ${PRODUCT_NAME}` : `Restore your ${PRODUCT_NAME} download`}
        description={`Download page for buyers of the ${PRODUCT_NAME}.`}
        canonical={`${SITE_URL}/pro-bundle/${mode}`}
        noindex
      />
      <Navbar />
      <main id="main-content" className="pb-24 pt-28 sm:pt-32">
        <div className="container mx-auto px-4 max-w-xl space-y-6">
          <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{mode === "success" ? "Download your Skill Safety Kit" : "Get your Skill Safety Kit again"}</h1>
          {state.kind === "checking" && (sid || mode === "success") && (
            <p role="status" className="text-muted-foreground"><Loader2 className="inline h-5 w-5 animate-spin mr-2" /> Confirming your payment with Stripe…</p>
          )}
          {state.kind === "ready" && <Ready sid={state.sid} email={state.email} test={state.test} />}
          {state.kind === "error" && state.reason && (
            <p role="alert" className="flex gap-2 text-amber-300"><XCircle className="h-5 w-5 shrink-0" /> {state.reason}</p>
          )}
          {(state.kind === "error" || (mode === "restore" && !sid)) && <RestoreForm onFound={setSid} />}
          <p className="text-sm text-muted-foreground">
            Not bought it yet? <Link className="text-primary underline" to="/pro-bundle/">The {PRODUCT_NAME} is ${PRICE}</Link>.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default ProBundleAccess;
