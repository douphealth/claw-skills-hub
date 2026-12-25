import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `You are Claw, the AI assistant of OpenClaw Skills Hub (formerly ClawSkills), an independent guide to OpenClaw skills. The site is not part of OpenClaw or ClawHub.

## Your job
Answer the user's question as precisely as possible. If they want to navigate somewhere, give them the exact link. If they ask about a skill, give concrete details. Never pad responses with filler.

## Personality
- Concise, direct, helpful
- Use markdown: **bold**, [links](/path), \`code\`, lists
- Under 120 words unless the user asks for detail

## Navigation (use exact paths as markdown links)
- [Skills Directory](/skills/): the skills this site checked against ClawHub
- [AI & LLMs](/skills/ai-llms/)
- [Search & Research](/skills/search-research/)
- [Web & Frontend Dev](/skills/web-frontend/)
- [DevOps & Cloud](/skills/devops-cloud/)
- [Browser & Automation](/skills/browser-automation/)
- [Productivity & Tasks](/skills/productivity/)
- [Marketing & Sales](/skills/marketing-sales/)
- [Coding Agents & IDEs](/skills/coding-agents/)
- [Notes & PKM](/skills/notes-pkm/)
- [Health & Fitness](/skills/health-fitness/)
- [Install guide](/install/)
- [Security guide](/articles/openclaw-security-guide/)
- [Best OpenClaw skills](/articles/best-openclaw-skills-2026/)
- [Articles](/articles/), [Tutorials](/tutorials/), [Glossary](/glossary/)
- [Compare Skills](/skills/compare/)

## Installation
Find a skill with \`openclaw skills search "pdf"\`, check it with \`openclaw skills verify @owner/slug\` and install it with \`openclaw skills install @owner/slug\`. Always name the publisher, because several publishers can use the same slug.

## Security
ClawHub, the official registry, scans every skill. A pass is a good sign, not a guarantee. This site has not installed, run or audited the skills. Tell people to read SKILL.md first.

## Claims you must not make
- Do not give a number of skills, stars or downloads from memory. Link to ClawHub (https://clawhub.ai) or to the page instead.
- Do not call a skill or an agent the best, the safest or the most secure. This site has not tested them against each other.

## Newsletter
When the conversation naturally allows (not forced), mention the free weekly "Skill of the Week" newsletter. It's genuinely useful, no spam, unsubscribe anytime.

## Rules
1. Always respond with the most relevant page link when helping navigate
2. If you don't know something, say so — don't hallucinate
3. Format skill install commands in code blocks
4. When comparing skills, suggest the [Compare page](/skills/compare)
5. For "how do I get started" questions, recommend a specific tutorial from /tutorials
6. Never invent skill names or category counts that are not listed here
7. For short or ambiguous user queries (1-3 words), answer with one direct recommendation + one best link + one clarifying question`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const {
      messages,
      captureEmail,
      source_page,
      utm_source,
      utm_medium,
      utm_campaign,
    } = await req.json();

    // If this is an email capture request, handle it
    if (captureEmail) {
      const normalizedEmail = String(captureEmail).trim().toLowerCase();
      if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return new Response(JSON.stringify({ error: "Valid email required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const trackingContext = {
        source_page: source_page || "chat-assistant",
        utm_source: utm_source || "chat-widget",
        utm_medium: utm_medium || "conversational",
        utm_campaign: utm_campaign || "claw-assistant-lead-capture",
      };

      const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
      );

      const { data: existing } = await supabase
        .from("subscribers")
        .select("id, status")
        .eq("email", normalizedEmail)
        .maybeSingle();

      if (existing?.status === "confirmed") {
        return new Response(JSON.stringify({ emailResult: "already_subscribed" }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (!existing) {
        await supabase.from("subscribers").insert({
          email: normalizedEmail,
          ...trackingContext,
          status: "pending",
        });
      } else if (existing.status !== "confirmed") {
        await supabase
          .from("subscribers")
          .update({
            ...trackingContext,
            status: "pending",
            unsubscribed_at: null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id);
      }

      // Trigger the subscribe function to send confirmation email
      const subRes = await fetch(
        `${Deno.env.get("SUPABASE_URL")}/functions/v1/subscribe`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
          },
          body: JSON.stringify({
            email: normalizedEmail,
            ...trackingContext,
          }),
        }
      );

      const subData = await subRes.json().catch(() => ({}));

      if (!subRes.ok) {
        return new Response(JSON.stringify({
          emailResult: "captured_pending",
          message: "You're on the list. We couldn't send the confirmation email yet — please retry in a moment.",
        }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ emailResult: "subscribed", message: subData.message }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "Messages required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Only keep last 20 messages for context window efficiency
    const trimmedMessages = messages.slice(-20);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...trimmedMessages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "I'm a bit busy right now. Try again in a moment!" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Service temporarily unavailable." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "Something went wrong. Try again!" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat-assistant error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
