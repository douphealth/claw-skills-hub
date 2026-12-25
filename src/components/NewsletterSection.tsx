import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

// Describes the form to AI agents in the browser (declarative WebMCP). An agent may fill it in; without
// `toolautosubmit` the visitor still has to press Subscribe.
const agentForm = {
  toolname: "subscribe_starter_series",
  tooldescription: "Fill in the sign-up form for the free four-part OpenClaw skills email series. The visitor reviews and submits it.",
};
const agentEmail = { toolparamdescription: "The visitor's own email address, only if they gave it for this purpose." };

const NewsletterSection = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || status === "loading") return;

    setStatus("loading");

    try {
      const res = await fetch(
        "/api/email/subscribe",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            source_page: window.location.pathname,
            utm_source: new URLSearchParams(window.location.search).get("utm_source"),
            utm_medium: new URLSearchParams(window.location.search).get("utm_medium"),
            utm_campaign: new URLSearchParams(window.location.search).get("utm_campaign"),
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setStatus("success");
      localStorage.setItem("clawskills_subscriber_email", email);
      toast.success(data.message || "Check your inbox!");
    } catch (err) {
      setStatus("idle");
      // Only our own errors have words for a visitor; "Failed to fetch" does not.
      toast.error(err instanceof Error && err.name === "Error" ? err.message
        : err instanceof SyntaxError ? "Something went wrong. Try again." : "No connection. Check your internet and try again.");
    }
  };

  return (
    <section id="newsletter" className="border-t border-border bg-card/40 py-16 sm:py-24" aria-labelledby="newsletter-heading">
      <div className="container mx-auto grid items-center gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16" aria-live="polite">
        {status === "success" ? (
          <div>
            <h2 id="newsletter-heading" className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">Check your inbox</h2>
            <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">
              Click the confirmation link in the email we just sent. After that you'll receive the four-part OpenClaw skills starter series.
            </p>
          </div>
        ) : (
          <>
            <div>
              <h2 id="newsletter-heading" className="text-balance text-3xl font-bold tracking-tight text-foreground md:text-4xl">OpenClaw Skills Starter Series</h2>
              <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">
                Four short emails on finding skills, checking them, using them in real work, and the resources worth keeping.
              </p>
            </div>
            <form onSubmit={handleSubmit} {...agentForm}>
              <label htmlFor="newsletter-email" className="mb-2 block text-sm font-medium text-foreground">Email address</label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  id="newsletter-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={status === "loading"}
                  className="h-12 flex-1 border-border bg-background text-base text-foreground placeholder:text-muted-foreground"
                  {...agentEmail}
                />
                <Button type="submit" disabled={status === "loading"} className="h-12 min-w-32 px-7 text-base font-semibold">
                  {status === "loading" ? <Loader2 className="h-4 w-4 animate-spin" aria-label="Subscribing" /> : "Subscribe"}
                </Button>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">Free. We email a confirmation link first; unsubscribe at any time.</p>
            </form>
          </>
        )}
      </div>
    </section>
  );
};

export default NewsletterSection;
