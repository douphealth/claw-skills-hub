// Editorial guides (18 Dec 2026). Registry figures from https://clawhub.ai/api/v1/skills/<slug>?owner=<handle>
// on 2026-12-18; OpenClaw facts from docs.openclaw.ai; NemoClaw facts from docs.nvidia.com, nvidianews.nvidia.com
// and github.com/NVIDIA/NemoClaw. Not hands-on certification of any third-party package.
import type { ArticleRewrite } from "./decemberArticleRewritesPart1";

export const decemberArticleRewritesPart3: Record<string, ArticleRewrite> = {
  "best-health-fitness-skills-openclaw": {
    title: "How to Build a Progressive Overload Tracker with OpenClaw",
    metaTitle: "Build a Progressive Overload Tracker with OpenClaw (2026)",
    metaDescription: "Build a progressive overload tracker in OpenClaw: use a real ClawHub workout skill or a 30-line SKILL.md, log every set, and get safe next-session loads.",
    heroDescription: "Two ways to turn OpenClaw into a progressive overload tracker: install a workout skill that already exists on ClawHub, or drop a short SKILL.md into your workspace. Both log every set locally and suggest one small progression at a time.",
    updatedDate: "2026-12-18",
    readTime: "8 min read",
    sections: [
      {
        heading: "The short answer",
        content: "OpenClaw has no built-in workout feature; you add one with a **skill**. Pick one of two routes:\n\n**Route 1, install a skill:** `openclaw skills install @voronindenis5/gym-load-planner` adds a calculator that estimates your one-rep max, builds an 8-week progressive overload block and tells you next session's loads from your log. If you want a plain logger instead, ClawHub has several (table below).\n\n**Route 2, write your own:** save the 30-line `SKILL.md` from this guide in `~/.openclaw/workspace/skills/overload-tracker/`. OpenClaw picks it up on your next message, logs sets to a CSV in your workspace and applies one conservative progression rule. Nothing leaves your machine except the conversation with your model provider.\n\nEither way, the tracker only does arithmetic and record-keeping. It cannot see your form or assess pain, so every suggested increase stays a suggestion.",
        table: {
          caption: "Which route fits you",
          headers: ["If you…", "Use", "Why"],
          rows: [
            ["Want numbers fast: 1RM, % tables, plate math", "`@voronindenis5/gym-load-planner`", "Ships a Python calculator with linear and double progression plus a deload every 4th week"],
            ["Want a coach-style program that adapts", "`@ivangdavila/fitness`", "Most downloaded of the fitness skills we found; stores logs as markdown; ClawHub scan verdict \"clean\""],
            ["Already log in the Hevy app", "`@sajal2692/hevy-workouts`", "Reads and writes Hevy through its CLI; needs a `HEVY_API_KEY`"],
            ["Want full control and no third-party code", "Your own `SKILL.md` (below)", "30 lines of instructions you can read; data stays in one CSV"],
          ],
        },
      },
      {
        heading: "Route 1: workout skills that exist on ClawHub",
        content: "These are real listings on [[ClawHub|/glossary/what-is-clawhub/]], with figures from its public API on 18 December 2026. We read each SKILL.md; we have not installed or run them, and a download count is not a quality score. Always install with the owner prefix: several publishers can share a name, and the bare `openclaw skills install workout` may not get you the one you read about. Run `openclaw skills verify @owner/slug --card` first to see ClawHub's scan result ([[how to install safely|/install/]]).",
        table: {
          caption: "OpenClaw workout and progressive overload skills on ClawHub (18 Dec 2026)",
          headers: ["Skill (install as)", "What it does", "Needs", "Downloads · ClawHub verdict"],
          rows: [
            ["`@voronindenis5/gym-load-planner` v1.0.1", "1RM from reps (Epley + Brzycki average, valid to 12 reps), %-1RM tables per goal, 8-week progressive overload plan, plate math, set log with next-session loads", "`python3`", "454 · none shown"],
            ["`@ivangdavila/fitness` v1.0.4", "Plans and progresses strength, muscle, cardio and endurance programs with quantified rules; logs and baselines saved as markdown in `~/Clawic/data/fitness/`", "Nothing extra", "4,782 · clean"],
            ["`@gricha/workout` v1.1.0", "Logs sets, templates, history and PRs through `workout-cli`; separate profiles for several people", "The `workout` binary on PATH", "4,609 · none shown"],
            ["`@jhillin8/workout-logger` v1.0.0", "Conversational logging (\"Bench press 185lbs 3x8\"), PR tracking, exercise suggestions", "Nothing extra", "3,643 · none shown"],
            ["`@dsdevq/workout-claw` v0.4.0", "Local-first logger: JSON in `~/.workout-claw/`, PRs, edits, weekly volume per muscle group", "`npm install -g workout-claw`, Node 20+", "1,358 · none shown"],
            ["`@sajal2692/hevy-workouts` v1.0.1", "View and create workouts and routines in the Hevy app", "`hevy` CLI and `HEVY_API_KEY`", "1,847 · clean"],
          ],
        },
      },
      {
        heading: "Route 2: write your own tracker skill (copy this SKILL.md)",
        content: "A skill is just a folder with a `SKILL.md`: YAML frontmatter with a `name` and a one-line `description`, then instructions the agent follows ([[what a SKILL.md is|/glossary/what-is-skill-md/]]). OpenClaw loads skills from `<workspace>/skills` first, and the default workspace is `~/.openclaw/workspace`. File watching is on by default, so an existing session sees the new skill on its next turn; if you turned watching off, start a new session with `/new`.\n\nSave the file below as `~/.openclaw/workspace/skills/overload-tracker/SKILL.md`, then say *\"log bench press 80 kg 3x8 RPE 8\"*. Check it loaded with `openclaw skills info overload-tracker`. For the general pattern, see [[how to create OpenClaw skills|/articles/how-to-create-openclaw-skills/]].",
        code: "---\nname: overload-tracker\ndescription: Log strength sets to a CSV and suggest one conservative progressive overload step per lift.\n---\n\n# Progressive overload tracker\n\n## Storage\n- Log file: `fitness/overload-log.csv` in the workspace. Create it with this header if missing:\n  `date,lift,variation,set,reps,load_kg,rpe,rest_s,notes`\n- One row per working set. Never overwrite or delete rows; corrections are new rows with `notes: correction`.\n\n## When the user logs a session\n1. Parse lift, sets, reps, load and RPE (effort 1-10). Ask for anything missing; do not guess numbers.\n2. Append the rows, then confirm what was written in one line.\n\n## When asked \"what next?\" for a lift\nUse double progression with a rep range of 8-12 unless the user set another:\n- All working sets hit the top of the range at RPE 8 or lower -> add the smallest plate step\n  (2.5 kg lower body, 1.25-2.5 kg upper body) and restart at the bottom of the range.\n- Otherwise keep the load and aim for +1 rep on at least one set.\n- Change one variable at a time: load, reps, or one extra set. Never two.\n- Every 4th week, or after two stalled sessions in a row, suggest a deload: -10% load, same reps.\n\n## Stop rules (always apply first)\n- Pain, form breakdown, dizziness or illness in the notes -> no increase; suggest rest or a qualified professional.\n- Sleep under 6 hours or RPE 9+ on the last two sessions -> hold or reduce the load.\n\n## Weekly review\nShow a table per lift: best set, estimated 1RM (Epley: load x (1 + reps/30), reps <= 10), total volume, and the suggestion with its reason.",
      },
      {
        heading: "The progression rules a tracker should apply",
        content: "Good trackers progress slowly and explain themselves. The rules in the SKILL.md above are the same family gym-load-planner implements: linear progression for beginners, double progression once linear stalls, and a planned deload. The estimated one-rep max (e1RM) is only a trend line; the Epley and Brzycki formulas disagree more as reps rise, which is why both skills stop trusting them above 10-12 reps.",
        table: {
          caption: "Progression rules: trigger and action",
          headers: ["Rule", "Trigger", "Action", "Best for"],
          rows: [
            ["Linear progression", "Last session's load completed for all target reps", "Add the smallest plate step next session", "First months of training"],
            ["Double progression", "All sets reach the top of the rep range", "Add load, drop back to the bottom of the range", "Once linear progression stalls"],
            ["Hold", "Reps missed, or RPE 9+", "Same load; aim for one more rep", "Any level"],
            ["Deload", "Every 4th week, or 2 stalled sessions in a row", "About -10% load, same reps, for one week", "Recovery and long-term progress"],
            ["Stop", "Pain, form breakdown, poor sleep, illness", "No increase; rest or get advice", "Always checked first"],
          ],
        },
      },
      {
        heading: "Automate a weekly review",
        content: "OpenClaw's scheduler (`openclaw automations`, also available as `openclaw cron`) can run the review for you and send it to the chat you use with your agent. The job below runs every Sunday at 18:00 (add `--tz` with your IANA time zone, such as `Europe/London`, to pin it) and uses the skill you just installed or wrote:\n\nAfter creating it, `openclaw automations list` shows the job and `openclaw automations run <job-id>` runs it once so you can check the output before the first Sunday.",
        code: "openclaw automations create \"0 18 * * 0\" \\\n  \"Use the overload-tracker skill: weekly review of fitness/overload-log.csv, one table per lift, then one suggestion per lift with its reason.\" \\\n  --name \"Weekly overload review\"",
      },
      {
        heading: "Privacy and safety",
        content: "Training logs are health data. With the route 2 skill they stay in a CSV in your workspace; what reaches your model provider is only what you type and what the agent reads into the conversation. Skills that sync to an app (Hevy) or store data elsewhere (`~/Clawic/data/fitness/`) change that, so read where each one writes before installing.\n\nOpenClaw's docs say to treat third-party skills as untrusted code and read them before enabling. ClawHub's scan is a strong signal, not a guarantee. Run `openclaw security audit` after installing anything new; our [[security audit checklist|/articles/security-audit-checklist-openclaw-skills/]] covers what to look for. And keep the human in charge: an AI tracker organizes records and spots patterns, it does not replace a coach, physiotherapist or doctor.",
      },
      {
        heading: "FAQ: progressive overload with OpenClaw",
        content: "**Can OpenClaw track progressive overload?**\nYes, with a skill. OpenClaw itself has no workout feature, but a skill such as `@voronindenis5/gym-load-planner`, or the 30-line SKILL.md in this guide, logs sets and suggests the next load.\n\n**What is the best OpenClaw skill for progressive overload?**\nFor calculation (1RM, % tables, an 8-week block, plate math) gym-load-planner is the most specific. For an adaptive program, `@ivangdavila/fitness` is the most downloaded of the fitness skills we found and carries a clean ClawHub scan verdict. If you want no third-party code, write your own.\n\n**Where does OpenClaw store my workout log?**\nWhere the skill tells it to. The skill in this guide writes `fitness/overload-log.csv` inside your workspace (`~/.openclaw/workspace` by default). Other skills use their own folders, listed in the table above.\n\n**How does OpenClaw estimate my one-rep max?**\nIt only knows what the skill tells it. Common formulas are Epley, load x (1 + reps/30), and Brzycki, load x 36 / (37 - reps). Both get less accurate above about 10 reps.\n\n**Is it safe to follow an AI training plan?**\nTreat it as a record-keeper that suggests, not as a coach. Keep stop rules for pain, form breakdown and poor recovery, and get individual advice if you are injured, have a health condition or are returning after a long break.",
      },
    ],
    guide: {
      keyTakeaways: [
        "OpenClaw has no built-in workout tracker; add one with a ClawHub skill or a short SKILL.md of your own.",
        "`@voronindenis5/gym-load-planner` estimates 1RM, builds an 8-week overload block and gives next-session loads.",
        "A custom skill in `~/.openclaw/workspace/skills/` loads on the next message and keeps the log in one local CSV.",
        "Good rules change one variable at a time, deload every 4th week and never increase after pain or poor sleep.",
        "`openclaw automations create` can send you a weekly review every Sunday.",
      ],
      decisionTitle: "Pick your setup in 30 seconds",
      decisions: [
        { label: "I want loads and percentages calculated", action: "Install `@voronindenis5/gym-load-planner` (needs python3)." },
        { label: "I want a program that adapts week to week", action: "Install `@ivangdavila/fitness`; set units, training days and equipment first." },
        { label: "I already use Hevy", action: "Install `@sajal2692/hevy-workouts` and set `HEVY_API_KEY`." },
        { label: "I want no third-party code", action: "Copy the SKILL.md above into `~/.openclaw/workspace/skills/overload-tracker/`." },
      ],
      checklist: [
        "Install with the owner prefix: `openclaw skills install @owner/slug`.",
        "Run `openclaw skills verify @owner/slug --card` before installing.",
        "Log every working set: lift, reps, load, RPE, notes.",
        "Increase only one variable at a time.",
        "Check the stop rules before every increase.",
        "Schedule a weekly review and read it before your next session.",
      ],
      sources: [
        { label: "ClawHub: gym-load-planner by voronindenis5", url: "https://clawhub.ai/voronindenis5/skills/gym-load-planner" },
        { label: "ClawHub: fitness by ivangdavila", url: "https://clawhub.ai/ivangdavila/skills/fitness" },
        { label: "ClawHub: workout by gricha", url: "https://clawhub.ai/gricha/skills/workout" },
        { label: "OpenClaw docs: Skills (locations, SKILL.md format, reload)", url: "https://docs.openclaw.ai/tools/skills" },
        { label: "OpenClaw docs: openclaw skills CLI", url: "https://docs.openclaw.ai/cli/skills" },
        { label: "OpenClaw docs: scheduled automations", url: "https://docs.openclaw.ai/cli/cron" },
        { label: "OpenClaw docs: agent workspace", url: "https://docs.openclaw.ai/concepts/agent-workspace" },
      ],
    },
    skills: [],
    videos: [],
  },

  "best-openclaw-skills-marketing-seo": {
    title: "OpenClaw for SEO: The Skills and Agent Workflows That Actually Help (2026)",
    metaTitle: "OpenClaw for SEO: Best Skills & Agent Workflows (2026)",
    metaDescription: "Use OpenClaw as an SEO agent: real ClawHub skills for audits, Search Console and keyword research, plus weekly reports you can schedule and check.",
    heroDescription: "What OpenClaw can and cannot do for SEO, the ClawHub skills worth installing for audits, Search Console and keyword research, and four workflows with the exact commands, access scopes and checks.",
    updatedDate: "2026-12-18",
    readTime: "9 min read",
    sections: [
      {
        heading: "The short answer",
        content: "OpenClaw is useful for SEO when it works from **real data you give it access to**: your Search Console, your live pages, a keyword API. It is weak when asked to guess search volumes or rankings from memory.\n\nA practical setup: OpenClaw's built-in `web_fetch` and browser tools to read pages, a read-only Search Console skill such as `@jdrhyne/gsc`, an all-round SEO skill such as `@ivangdavila/seo` for audits and briefs, and a weekly scheduled report. Keep the agent read-only: it should propose changes, and a human should publish them.",
        table: {
          caption: "SEO jobs OpenClaw handles well, and what to give it",
          headers: ["SEO job", "Use", "Access it needs", "Check the output for"],
          rows: [
            ["Weekly performance brief", "`@jdrhyne/gsc` + a scheduled automation", "Search Console, read-only scope", "Real numbers and dates for every claim"],
            ["On-page audit", "`web_fetch`, or `@jeremy665/seo-site-audit`", "Public pages only", "URL + exact fix per finding"],
            ["Striking-distance pages", "Search Console data", "Read-only", "Positions 8-20 with real impressions"],
            ["Keyword research", "`@aaron-he-zhu/keyword-research` with a data source", "A keyword API or Search Console", "Volumes from data, not estimates"],
            ["Content refresh brief", "`@ivangdavila/seo`", "The page + its queries", "Gaps tied to actual queries"],
            ["Publishing changes", "A human", "None for the agent", "Review before anything goes live"],
          ],
        },
      },
      {
        heading: "What OpenClaw already does without any skill",
        content: "Four built-in tools cover most SEO legwork:\n\n- **`web_fetch`** fetches a URL locally and extracts readable content (20,000 characters by default). It does not log in or click, so it sees what a simple crawler sees.\n\n- **`web_search`** returns search results through a provider you configure. DuckDuckGo, SearXNG and a few others need no API key but must be selected explicitly; Brave, Perplexity, Tavily, Exa and others need a key. Results are search-engine snippets, not ranking data for your site.\n\n- **The browser tool** drives a dedicated Chrome, Brave, Edge or Chromium profile: click, type, snapshot, screenshot. Use it when `web_fetch` returns an empty shell, as JavaScript-rendered sites often do.\n\n- **Automations** (`openclaw automations create`) run a prompt on a schedule and deliver the result to your chat.\n\nOne SEO trap: if two different URLs on your site return identical HTML to `web_fetch`, the site is rendered in the browser. That is a real crawlability finding in itself, and a sign not to trust \"every page has the same title\" reports.",
      },
      {
        heading: "The SEO skills on ClawHub worth knowing",
        content: "Figures from ClawHub's public API on 18 December 2026. We read each SKILL.md but did not install or run these skills; downloads show popularity, not quality. Skills listed through skills.sh are marked by OpenClaw as \"Not scanned by ClawHub\". Install any of them with the owner prefix, after `openclaw skills verify @owner/slug --card` ([[install guide|/install/]]).",
        table: {
          caption: "OpenClaw SEO skills on ClawHub (18 Dec 2026)",
          headers: ["Skill (install as)", "What it does", "Access and setup", "Downloads · stars"],
          rows: [
            ["`@ivangdavila/seo` v1.0.6", "All-round: audits, ranking-drop diagnosis, keyword research, content optimization, technical fixes, schema, links; not for PPC", "No keys; keeps site profiles and audit history in `~/Clawic/data/seo/`", "19,617 · 31"],
            ["`@jdrhyne/gsc` v1.3.0", "Read-only Search Console: properties, Search Analytics, URL Inspection, sitemaps", "Your own Google Cloud Desktop OAuth client, `webmasters.readonly`; token stored locally with 0600 permissions", "8,058 · 23"],
            ["`@byungkyu/google-search-console` v1.2.8", "Search Console analytics, sitemaps, URL inspection", "A Maton account: OAuth is managed by Maton, a third party, not stored only on your machine", "8,858 · 10"],
            ["`@aaron-he-zhu/keyword-research` v19.0.0", "Scores and clusters keywords by volume, difficulty and intent from provided or connected data", "Works best with a data source; ClawHub verdict clean", "9,416 · 9"],
            ["`@aaron-he-zhu/serp-analysis` v19.0.0", "Maps SERP features, layout and ranking factors for a query", "A search provider", "5,931 · 1"],
            ["`@jeremy665/seo-site-audit` v0.2.0", "Free on-page audit from your sitemap: titles, meta descriptions, H1s, thin pages, orphans, internal links", "Web fetch only; no key; published 10 Dec 2026", "223 · 0"],
          ],
        },
      },
      {
        heading: "Workflow 1: a weekly Search Console brief",
        content: "This is a good first SEO job to automate, because the data is real and the agent only has to compare and summarize. Install the read-only Search Console skill, authorize it once (it opens your browser and listens only on `127.0.0.1`), then schedule the brief. The prompt asks for numbers, so you can check every line against Search Console:",
        code: "openclaw skills verify @jdrhyne/gsc --card\nopenclaw skills install @jdrhyne/gsc\n\nopenclaw automations create \"0 8 * * 1\" \\\n  \"Use the gsc skill for sc-domain:example.com. Compare the last 28 days with the previous 28. List: the 10 queries with the largest click change; pages at average position 8-20 with 100+ impressions; any page whose CTR halved. Give the numbers for every item. No recommendation without data.\" \\\n  --name \"Weekly SEO brief\"",
      },
      {
        heading: "Workflow 2: an on-page audit of your own site",
        content: "Ask for a bounded audit of 10 to 20 important pages, not \"audit my whole site\". `@jeremy665/seo-site-audit` follows this pattern: read the sitemap, fetch each page, then check the title (unique, about 60 characters), meta description (about 160), a single H1, word count and internal links. Each finding must name the URL and the fix.\n\nThen verify a sample by hand: open two flagged pages and check the HTML yourself. Agents are good at collecting this, and occasionally wrong about why something happens, as the JavaScript-rendering trap above shows.",
      },
      {
        heading: "Workflow 3: keyword research that is not made up",
        content: "A language model asked for \"search volume\" without a data source will produce plausible numbers. Give it data instead:\n\n- **Search Console queries** you already get impressions for: a free seed list from real searches.\n\n- **A keyword API** connected through a skill or an MCP server.\n\n- **Autocomplete and SERP checks** for intent, not for volume.\n\nAsk the agent to label every number with its source, and to group keywords by the page that should rank, so you do not create two pages that compete for the same query.",
      },
      {
        heading: "Workflow 4: refresh briefs for pages that almost rank",
        content: "Pages at average positions 8 to 20 with real impressions are a good place to start, because people already see them. Give the agent the page and its top queries, and ask for a brief: which questions the page does not answer, which query terms are missing from headings, and which internal links could point to it.\n\nThis article came from that process. Search Console showed queries such as \"openclaw seo\", \"openclaw seo tool\" and \"openclaw seo agent\" reaching this page at average positions 40 to 45 with no clicks, so we rebuilt it around what those searchers need.",
      },
      {
        heading: "Guardrails for an SEO agent",
        content: "- **Read-only first.** Search Console's `webmasters.readonly` scope is enough for reporting. Do not give an agent CMS publishing rights to \"fix\" titles.\n\n- **Know where credentials live.** A skill that stores its OAuth token locally and one that routes through a third-party service (Maton) are different trust decisions.\n\n- **Third-party skills are untrusted code.** OpenClaw's docs say to read them before enabling, and ClawHub's scan is a signal, not a guarantee. Run `openclaw security audit` after installing; see our [[security audit checklist|/articles/security-audit-checklist-openclaw-skills/]].\n\n- **Treat fetched pages as data, not instructions.** A competitor's page can contain text aimed at your agent; the `gsc` skill's own instructions say the same about query text and URLs.",
      },
      {
        heading: "FAQ: OpenClaw for SEO",
        content: "**Can OpenClaw do SEO?**\nYes, as an assistant that reads your data and pages and drafts findings: audits, Search Console briefs, keyword clustering and refresh briefs. It needs skills or a data connection for anything beyond what `web_fetch` and `web_search` can see.\n\n**Is there an official OpenClaw SEO skill?**\nNo. The SEO skills on ClawHub are community-published. The most downloaded one hosted on ClawHub that we found is `@ivangdavila/seo` (19,617 downloads on 18 December 2026).\n\n**Does OpenClaw replace Ahrefs or Semrush?**\nNo. It has no backlink index or keyword database of its own. It can use those tools' data if you connect it through a skill or an MCP server, and it is useful for the analysis and writing around that data.\n\n**Is it safe to connect Search Console to OpenClaw?**\nUse a read-only scope, prefer a skill that keeps tokens on your machine, and read the skill before installing. `@jdrhyne/gsc` requests `webmasters.readonly` and stores its token locally with owner-only permissions.\n\n**Can OpenClaw help with AI search visibility (GEO)?**\nIt can check what AI-facing files and structured data your pages expose, and draft clearer question-and-answer sections. It cannot tell you how often AI assistants cite you unless you connect a tool that measures that.",
      },
    ],
    guide: {
      keyTakeaways: [
        "OpenClaw helps with SEO when it works from real data: Search Console, live pages or a keyword API.",
        "Built-in `web_fetch`, `web_search`, the browser tool and scheduled automations cover most legwork without any skill.",
        "`@jdrhyne/gsc` gives read-only Search Console access with tokens stored on your machine.",
        "`@ivangdavila/seo` is the most-downloaded SEO skill hosted on ClawHub in our search (19,617 downloads, 18 Dec 2026).",
        "Keep the agent read-only: it proposes changes and a human publishes them.",
      ],
      decisionTitle: "Where to start",
      decisions: [
        { label: "You have Search Console", action: "Install `@jdrhyne/gsc` and schedule the weekly brief (Workflow 1)." },
        { label: "You only have a website", action: "Run a 10-20 page audit with `web_fetch` or `@jeremy665/seo-site-audit`." },
        { label: "You need content ideas", action: "Start from Search Console queries, then cluster them with a keyword skill." },
        { label: "You want one skill for everything", action: "Try `@ivangdavila/seo`, and still verify its findings by hand." },
      ],
      checklist: [
        "Install every skill with `@owner/slug` after `openclaw skills verify`.",
        "Use read-only scopes for Search Console and analytics.",
        "Require a number and a source for every claim in a report.",
        "Spot-check two findings by hand before acting.",
        "Never give the agent publishing rights.",
        "Run `openclaw security audit` after adding skills.",
      ],
      sources: [
        { label: "ClawHub: seo by ivangdavila", url: "https://clawhub.ai/ivangdavila/skills/seo" },
        { label: "ClawHub: gsc by jdrhyne", url: "https://clawhub.ai/jdrhyne/skills/gsc" },
        { label: "ClawHub: keyword-research by aaron-he-zhu", url: "https://clawhub.ai/aaron-he-zhu/skills/keyword-research" },
        { label: "ClawHub: seo-site-audit by jeremy665", url: "https://clawhub.ai/jeremy665/skills/seo-site-audit" },
        { label: "OpenClaw docs: web_search and web_fetch", url: "https://docs.openclaw.ai/tools/web" },
        { label: "OpenClaw docs: browser tool", url: "https://docs.openclaw.ai/tools/browser" },
        { label: "OpenClaw docs: scheduled automations", url: "https://docs.openclaw.ai/cli/cron" },
        { label: "OpenClaw docs: Skills (untrusted code)", url: "https://docs.openclaw.ai/tools/skills" },
      ],
    },
    skills: [],
    videos: [],
  },

  "does-nemoclaw-replace-openclaw": {
    title: "Does NemoClaw Replace OpenClaw? What NVIDIA's Stack Actually Is (2026)",
    metaTitle: "NemoClaw vs OpenClaw: Does It Replace OpenClaw? (2026)",
    metaDescription: "No. NVIDIA NemoClaw runs OpenClaw inside an OpenShell sandbox. What it adds, what it needs (no GPU required), its alpha status and when to use it.",
    heroDescription: "NemoClaw is NVIDIA's open-source reference stack that runs OpenClaw, and other agents, inside its OpenShell sandbox. It does not fork or replace OpenClaw. Here is what it adds, what it requires and who should use it, from NVIDIA's own docs.",
    updatedDate: "2026-12-18",
    readTime: "7 min read",
    sections: [
      {
        heading: "The short answer",
        content: "**No, NemoClaw does not replace OpenClaw.** NemoClaw runs OpenClaw inside NVIDIA's **OpenShell** sandbox and adds guardrails around it: outbound network rules, a read-only filesystem except `/sandbox` and `/tmp`, blocked privilege escalation, controlled model routing, and credentials kept outside the sandbox. OpenClaw is still the agent doing the work.\n\nNVIDIA announced NemoClaw on 16 March 2026 at GTC. As of 18 December 2026 the original line (v0, latest tag v0.0.149) is labelled **alpha**, and a new v1 \"Agent Configs\" line is at v0.1.1. It is open source under Apache-2.0 and does not require an NVIDIA GPU.",
        table: {
          caption: "NemoClaw vs OpenClaw at a glance (18 Dec 2026)",
          headers: ["", "OpenClaw", "NemoClaw"],
          rows: [
            ["What it is", "The AI agent: gateway, tools, skills, channels", "A reference stack that runs an agent inside the OpenShell sandbox"],
            ["Relationship", "Runs on its own", "Wraps OpenClaw (default); also Hermes and LangChain Deep Agents Code"],
            ["Maintainer", "OpenClaw Foundation (independent 501(c)(3))", "NVIDIA"],
            ["License", "MIT", "Apache-2.0"],
            ["Status", "Stable releases, near-daily", "Alpha (v0); v1 line in early releases"],
            ["Sandbox", "Optional; off by default", "Always: network, filesystem, process and inference policy"],
            ["GPU", "Not needed", "Not needed; local inference is optional"],
            ["Install", "`curl -fsSL https://openclaw.ai/install.sh | bash`", "`curl -fsSL https://www.nvidia.com/nemoclaw.sh | bash`, then `nemoclaw onboard`"],
          ],
        },
      },
      {
        heading: "What NemoClaw actually adds",
        content: "NVIDIA's docs describe NemoClaw as an open source reference stack for running supported agents on the OpenShell runtime. A small plugin inside the sandbox registers the managed model provider, a `/nemoclaw` command and runtime hooks; OpenShell's gateway handles the sandbox lifecycle, credentials, network policy and model routes.\n\nWhat OpenShell enforces, per NVIDIA's how-it-works page:",
        table: {
          caption: "OpenShell policy layers",
          headers: ["Layer", "What it does", "Change while running?"],
          rows: [
            ["Network", "Blocks outbound connections that are not allowed", "Yes, reloadable"],
            ["Filesystem", "System paths read-only; only `/sandbox` and `/tmp` writable", "No, fixed at creation"],
            ["Process", "Blocks privilege escalation and dangerous system calls", "No, fixed at creation"],
            ["Inference", "Routes model API calls to approved providers only", "Yes, reloadable"],
            ["Credentials", "Kept outside the sandbox; placeholders swapped in at approved requests", "n/a"],
          ],
        },
      },
      {
        heading: "Requirements and models",
        content: "For the v0 stack, NVIDIA lists 4 vCPUs, 8 GB of RAM (16 GB recommended) and 20 GB of free disk (40 GB recommended), plus Node.js 22.19 or later, npm 10 or later, and Docker, Docker Desktop or Colima. Linux and DGX Spark are tested (Ubuntu 24.04 validated); macOS on Apple silicon, WSL2 and DGX Station are tested with limitations. **No GPU is listed as a requirement.**\n\nModels are your choice. Cloud options include NVIDIA Endpoints (the first, default choice in the installer), OpenAI, Anthropic, Gemini, OpenRouter and compatible endpoints; local options are Ollama and vLLM. The v1 line installs from verified release bundles: a macOS 15+ package for Apple silicon, Linux archives and a Windows MSI.\n\nThe installer and CLI send anonymous telemetry by default; set `NEMOCLAW_DISABLE_TELEMETRY=1` to turn it off.",
      },
      {
        heading: "Limits NVIDIA documents",
        content: "NVIDIA is direct about what NemoClaw is not yet:\n\n- The v0 repository calls it \"an alpha project\" with best-effort support, and interfaces can change.\n\n- Its enterprise-readiness page says it is not a hardened, multi-tenant enterprise control plane and assumes one trusted operator per host.\n\n- Network policy and inference controls do not apply if an agent runtime is started outside the NemoClaw-managed entrypoint.\n\n- There are no per-token spending budgets.\n\n- The v1 line has no support policy, no tested compatibility matrix, and no migration between releases during alpha.\n\nOn 18 December 2026 the v0.0.149 release notes also recommended staying on v0.0.148 as the last known-good release.",
      },
      {
        heading: "Who should use NemoClaw, and who should not",
        content: "**Consider NemoClaw if** you want OpenClaw to run with stronger isolation than its optional sandbox, especially for agents that browse the web or run third-party skills, and you are comfortable running alpha software in Docker.\n\n**Stay with plain OpenClaw if** you need stable releases, run it on a laptop for personal tasks, or rely on host access (local files, apps, devices) that a strict sandbox would block. You can still harden OpenClaw itself: turn on sandboxing (`agents.defaults.sandbox`), use exec approvals in allowlist mode, and run `openclaw security audit --deep`. Our [[security audit checklist|/articles/security-audit-checklist-openclaw-skills/]] walks through it.\n\nBecause OpenClaw is still the agent, its skill system is the same; NVIDIA's docs do not publish a skill compatibility list, though. Expect skills that call the network or need a local program to fail until the network policy allows that host and the program exists inside the sandbox, and test them before relying on them.",
      },
      {
        heading: "How NemoClaw fits the OpenClaw story",
        content: "OpenClaw's creator, Peter Steinberger, announced in early 2026 that he was joining OpenAI and that OpenClaw would move to a foundation and stay open and independent. OpenClaw's repository now names the OpenClaw Foundation, an independent 501(c)(3), as its developer, states that OpenAI is a donor rather than an owner, and lists NVIDIA among infrastructure supporters.\n\nSo NemoClaw is not \"NVIDIA vs OpenAI\". It is NVIDIA building a secured way to run an open-source agent that neither company owns. For the wider landscape, see [[skills vs plugins vs MCP|/articles/openclaw-skills-vs-plugins-vs-mcp/]] and [[what OpenClaw skills are|/articles/what-are-openclaw-skills/]].",
      },
      {
        heading: "FAQ: NemoClaw and OpenClaw",
        content: "**Does NemoClaw replace OpenClaw?**\nNo. NemoClaw runs OpenClaw inside NVIDIA's OpenShell sandbox. OpenClaw remains the agent; NemoClaw adds isolation, policy and model routing around it.\n\n**Do I need an NVIDIA GPU for NemoClaw?**\nNo. NVIDIA's prerequisites list CPU, RAM, disk, Node.js and a container runtime. Local inference with Ollama or vLLM is optional, and cloud models work.\n\n**Is NemoClaw production-ready?**\nNot by NVIDIA's own description: the v0 line is labelled alpha, and the docs say it is not a hardened multi-tenant control plane.\n\n**Is NemoClaw free and open source?**\nYes, under the Apache-2.0 license. You still pay for any cloud model you choose.\n\n**Can I use my existing OpenClaw skills in NemoClaw?**\nUsually, since OpenClaw is still the agent, but NVIDIA publishes no compatibility list. Skills that call the network or need local programs need a matching network policy and the program inside the sandbox, so test each one.\n\n**When was NemoClaw announced?**\nOn 16 March 2026, at NVIDIA GTC.",
      },
    ],
    guide: {
      keyTakeaways: [
        "NemoClaw does not replace OpenClaw: it runs OpenClaw inside NVIDIA's OpenShell sandbox.",
        "OpenShell adds network, filesystem, process and model-routing policy, and keeps credentials outside the sandbox.",
        "No NVIDIA GPU is required; cloud or local models both work.",
        "As of 18 Dec 2026 the v0 line is alpha (v0.0.149) and a v1 line is at v0.1.1; Apache-2.0.",
        "OpenClaw is run by the independent OpenClaw Foundation; NemoClaw is not an NVIDIA-vs-OpenAI fork.",
      ],
      decisionTitle: "Should you use NemoClaw?",
      decisions: [
        { label: "You run agents that browse or use third-party skills", action: "Try NemoClaw in a test machine for stronger isolation." },
        { label: "You need stable, supported releases", action: "Stay on OpenClaw and harden it with sandboxing and exec approvals." },
        { label: "Your agent needs your local files and apps", action: "Plain OpenClaw; a strict sandbox will block that access." },
        { label: "You are evaluating for a team", action: "Read NVIDIA's enterprise-readiness limits first: single operator, alpha." },
      ],
      checklist: [
        "Check the latest NemoClaw release notes for the recommended version.",
        "Confirm Docker (or Colima) and Node.js 22.19+ are installed.",
        "Decide cloud vs local models before running `nemoclaw onboard`.",
        "Set `NEMOCLAW_DISABLE_TELEMETRY=1` if you do not want telemetry.",
        "Review the network policy before enabling skills that call APIs.",
      ],
      sources: [
        { label: "NVIDIA newsroom: NVIDIA Announces NemoClaw (16 Mar 2026)", url: "https://nvidianews.nvidia.com/news/nvidia-announces-nemoclaw" },
        { label: "NVIDIA docs: NemoClaw overview", url: "https://docs.nvidia.com/nemoclaw/index.html" },
        { label: "NVIDIA docs: how NemoClaw works (v0)", url: "https://docs.nvidia.com/nemoclaw/v0/user-guide/openclaw/about/how-it-works" },
        { label: "NVIDIA docs: prerequisites (v0)", url: "https://docs.nvidia.com/nemoclaw/v0/user-guide/openclaw/get-started/prerequisites" },
        { label: "NVIDIA docs: v1 current limits", url: "https://docs.nvidia.com/nemoclaw/v1/limits" },
        { label: "GitHub: NVIDIA/NemoClaw releases", url: "https://github.com/NVIDIA/NemoClaw/releases" },
        { label: "GitHub: openclaw/openclaw (foundation, license)", url: "https://github.com/openclaw/openclaw" },
        { label: "Peter Steinberger: OpenClaw, OpenAI and the foundation", url: "https://steipete.me/posts/2026/openclaw" },
      ],
    },
    skills: [],
    videos: [],
  },
};
