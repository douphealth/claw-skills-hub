import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

/**
 * Starter series: four emails, the first one right after the address is confirmed.
 *
 * Retired: the Supabase project behind this function no longer exists, so nothing is sent from here.
 * The series that visitors get today is sent by cloudflare-email-worker/worker.js.
 *
 * Step 0: Welcome and what follows (on confirmation)
 * Step 1: How to check a skill before installing it (day 2)
 * Step 2: A first workflow with few skills (day 5)
 * Step 3: Pages worth keeping (day 7)
 */

const SITE = "https://openclaw-skillshub.com";

const brandColor = "#06b6d4";
const darkBg = "#0f172a";
const cardBg = "#ffffff";
const textDark = "#0f172a";
const textBody = "#334155";
const textMuted = "#64748b";
const surfaceBg = "#f8fafc";
const footerBg = "#f1f5f9";

const emailWrapper = (content: string, unsubUrl: string) => `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:${surfaceBg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${surfaceBg};padding:40px 20px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:${cardBg};border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
        ${content}
        <tr><td style="background:${footerBg};padding:24px 32px;text-align:center;">
          <p style="color:${textMuted};font-size:12px;line-height:1.6;margin:0 0 8px;">
            You receive this email because you subscribed at openclaw-skillshub.com and confirmed your address.<br/>
            <a href="${unsubUrl}" style="color:${textMuted};text-decoration:underline;">Unsubscribe</a>
          </p>
          <p style="color:${textMuted};font-size:12px;line-height:1.6;margin:0;">
            OpenClaw Skills Hub is an independent guide. It is not affiliated with OpenClaw or ClawHub.
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

const headerBand = (title: string) => `
<tr><td style="background:${darkBg};padding:32px;">
  <h1 style="color:#f8fafc;font-size:22px;line-height:1.3;font-weight:700;margin:0;">${title}</h1>
</td></tr>`;

const paragraph = (text: string) =>
  `<p style="color:${textBody};font-size:16px;line-height:1.7;margin:0 0 20px;">${text}</p>`;

const step = (title: string, body: string, command = "") => `
<div style="margin:0 0 16px;padding:20px;background:${surfaceBg};border-radius:12px;">
  <p style="margin:0 0 6px;font-weight:700;font-size:16px;color:${textDark};">${title}</p>
  <p style="margin:0;color:${textBody};font-size:15px;line-height:1.6;">${body}</p>
  ${command ? `<code style="display:block;margin-top:12px;background:${darkBg};color:#67e8f9;padding:10px 14px;border-radius:6px;font-size:13px;font-family:'SF Mono',Monaco,Consolas,monospace;word-break:break-word;">${command}</code>` : ""}
</div>`;

const ctaButton = (url: string, label: string) => `
<table cellpadding="0" cellspacing="0" style="margin:28px 0 0;">
  <tr><td style="background:${darkBg};border-radius:8px;padding:14px 28px;border-bottom:3px solid ${brandColor};">
    <a href="${url}" style="color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;display:inline-block;">${label}</a>
  </td></tr>
</table>`;

const mail = (title: string, body: string, unsubUrl: string) =>
  emailWrapper(`${headerBand(title)}<tr><td style="padding:32px;">${body}</td></tr>`, unsubUrl);

const SEQUENCE = [
  {
    step: 0,
    delay_days: 0,
    subject: "Your OpenClaw skills starter series",
    html: (_email: string, unsubUrl: string) => mail("Welcome to OpenClaw Skills Hub", `
      ${paragraph("Your subscription is confirmed. You get four short emails within a week, and this is the first one.")}
      ${step("In 2 days", "How to check a skill before you install it.")}
      ${step("In 5 days", "How to build a first workflow with only a few skills.")}
      ${step("In 7 days", "The pages worth keeping. That is the last email of the series.")}
      ${paragraph("You can start now: the directory sorts skills by category, and every skill page shows the publisher and the full install command.")}
      ${paragraph("Questions or corrections? Write to hello@openclaw-skillshub.com.")}
      ${ctaButton(`${SITE}/skills/`, "Browse the skills directory")}
    `, unsubUrl),
  },
  {
    step: 1,
    delay_days: 2,
    subject: "How to check an OpenClaw skill before you install it",
    html: (_email: string, unsubUrl: string) => mail("Check a skill before you install it", `
      ${paragraph("A skill can run code and reach the network. On 25 November 2026 we looked at the 1,000 most-downloaded skills on ClawHub: 389 had at least one ClawHub scanner that rated the latest version critical or “do not install”, and 310 shared their name with another publisher’s skill.")}
      ${step("1. Name the publisher", "Several accounts can publish a skill under the same name. Always use the form @owner/slug.")}
      ${step("2. Look at the files", "This shows the files of the skill without installing it. Read SKILL.md and every script.", "clawhub inspect @owner/slug")}
      ${step("3. Verify it", "Read the scan results on the ClawHub listing too. A clean scan is a good sign, not a guarantee.", "openclaw skills verify @owner/slug")}
      ${step("4. Install it", "Give it only the keys and the access that it needs.", "openclaw skills install @owner/slug")}
      ${ctaButton(`${SITE}/articles/openclaw-skills-security/`, "Read the security checklist")}
    `, unsubUrl),
  },
  {
    step: 2,
    delay_days: 5,
    subject: "A first OpenClaw workflow with only a few skills",
    html: (_email: string, unsubUrl: string) => mail("Start with one task, not ten skills", `
      ${paragraph("A small workflow is easier to check and to repair than a large collection of skills that overlap.")}
      ${step("1. Choose one task that you repeat", "Write down what a good result looks like, so that you can tell whether it worked.")}
      ${step("2. Install the fewest skills that can do it", "Check each of them first, as described in the last email.")}
      ${step("3. Try it with harmless data", "See what happens when a page does not load or a file is missing.")}
      ${step("4. Read the results yourself for a while", "Let it run on a schedule only when you trust the results.")}
      ${ctaButton(`${SITE}/tutorials/`, "Open the tutorials")}
    `, unsubUrl),
  },
  {
    step: 3,
    delay_days: 7,
    subject: "OpenClaw skills: the pages worth keeping",
    html: (_email: string, unsubUrl: string) => mail("Pages worth keeping", `
      ${paragraph("This is the last email of the series. These four pages cover most questions:")}
      ${step("Skills directory", `Skills by category, with publisher and install command: <a href="${SITE}/skills/" style="color:${textBody};">${SITE}/skills/</a>`)}
      ${step("Security checklist", `What to check before you install a skill: <a href="${SITE}/articles/openclaw-skills-security/" style="color:${textBody};">${SITE}/articles/openclaw-skills-security/</a>`)}
      ${step("Tutorials", `Step-by-step guides with their sources: <a href="${SITE}/tutorials/" style="color:${textBody};">${SITE}/tutorials/</a>`)}
      ${step("Methodology", `Where the numbers on the site come from: <a href="${SITE}/methodology/" style="color:${textBody};">${SITE}/methodology/</a>`)}
      ${paragraph("Two habits help in the long run: look at a skill again when it gets a new version, and remove skills that you no longer use.")}
      ${paragraph("Found a mistake on the site? Write to hello@openclaw-skillshub.com.")}
    `, unsubUrl),
  },
];

serve(async (req) => {
  try {
    const { subscriber_id, email, sequence_step } = await req.json();
    const step = sequence_step ?? 0;

    if (!subscriber_id || !email) {
      return new Response(JSON.stringify({ error: "subscriber_id and email required" }), {
        status: 400,
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: sub } = await supabase
      .from("subscribers")
      .select("status, confirmation_token")
      .eq("id", subscriber_id)
      .single();

    if (!sub || sub.status === "unsubscribed") {
      return new Response(JSON.stringify({ message: "Subscriber inactive, skipping" }), { status: 200 });
    }

    const seqItem = SEQUENCE[step];
    if (!seqItem) {
      return new Response(JSON.stringify({ message: "Sequence complete" }), { status: 200 });
    }

    const { data: alreadySent } = await supabase
      .from("email_events")
      .select("id")
      .eq("subscriber_id", subscriber_id)
      .eq("event_type", `sequence_step_${step}`)
      .maybeSingle();

    if (alreadySent) {
      return new Response(JSON.stringify({ message: `Step ${step} already sent` }), { status: 200 });
    }

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");

    const unsubUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/unsubscribe?token=${sub.confirmation_token}`;

    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "OpenClaw Skills Hub <hello@openclaw-skillshub.com>",
        to: [email],
        subject: seqItem.subject,
        html: seqItem.html(email, unsubUrl),
      }),
    });

    if (!emailRes.ok) {
      const errText = await emailRes.text();
      console.error(`Resend error (step ${step}):`, errText);
      throw new Error(`Failed to send step ${step}`);
    }

    await supabase.from("email_events").insert({
      subscriber_id,
      event_type: `sequence_step_${step}`,
      email_subject: seqItem.subject,
      metadata: { step, delay_days: seqItem.delay_days },
    });

    console.log(`✅ Sent sequence step ${step} to ${email}`);

    const nextStep = step + 1;
    if (nextStep < SEQUENCE.length) {
      const nextItem = SEQUENCE[nextStep];
      const delayMs = (nextItem.delay_days - seqItem.delay_days) * 24 * 60 * 60 * 1000;

      console.log(`📅 Next step ${nextStep} scheduled in ${nextItem.delay_days - seqItem.delay_days} days for ${email}`);

      await supabase.from("email_events").insert({
        subscriber_id,
        event_type: `sequence_pending_${nextStep}`,
        metadata: {
          step: nextStep,
          send_after: new Date(Date.now() + delayMs).toISOString(),
          email,
        },
      });
    }

    return new Response(JSON.stringify({ success: true, step }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Sequence error:", err);
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
