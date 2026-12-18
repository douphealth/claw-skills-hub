// Editorial rewrites (18 Dec 2026). ClawHub figures from https://clawhub.ai/api/v1/skills/<slug>?owner=<handle> on 2026-12-18;
// OpenClaw facts from docs.openclaw.ai and github.com/openclaw/openclaw. Not hands-on testing of any third-party skill.
import type { ArticleRewrite } from "./decemberArticleRewritesPart1";

export const decemberArticleRewritesPart7: Record<string, ArticleRewrite> = {
  "best-openclaw-skills-by-use-case": {
    "title": "Best OpenClaw Skills by Use Case: 8 Jobs, Real Picks (2026)",
    "metaTitle": "Best OpenClaw Skills by Use Case (2026): 8 Jobs Mapped",
    "metaDescription": "Which OpenClaw skill to use for email, calendar, coding, research, notes, chat apps, DevOps and content, starting with the skills bundled with OpenClaw.",
    "heroDescription": "A use-case map for OpenClaw: the bundled skill that already covers each job, the ClawHub skill to add when it doesn't, and what each one needs before it works. Every listing was checked on ClawHub on 18 December 2026.",
    "updatedDate": "2026-12-18",
    "readTime": "7 min read",
    "sections": [
      {
        "heading": "The short answer",
        "content": "Start with what OpenClaw already ships. Its **bundled skills** cover GitHub (`github`), Google Workspace including Gmail and Calendar (`gog`), Notion, Obsidian, Apple Notes and Reminders, transcription and coding agents (`coding-agent`, opt-in). Each one becomes ready once its command-line tool is installed. Add a ClawHub skill only for jobs the bundled set doesn't cover, such as web search, Docker or iMessage, and install it as `openclaw skills install @owner/slug`.\n\nThe map below pairs each job with both options. Chat apps are the exception: Slack, Telegram and Discord connect to OpenClaw as **channels** (plugins), not skills. If you are new to the idea, read [[what OpenClaw skills are|/articles/what-are-openclaw-skills/]] first; for a ranked shortlist rather than a job map, see [[the best OpenClaw skills of 2026|/articles/best-openclaw-skills-2026/]].",
        "table": {
          "caption": "OpenClaw use case to skill map (checked 18 Dec 2026)",
          "headers": [
            "Use case",
            "Bundled with OpenClaw",
            "ClawHub pick (install as)",
            "What it needs"
          ],
          "rows": [
            [
              "Email",
              "`gog` (Gmail), `himalaya` (any IMAP/SMTP mailbox)",
              "`@porteden/email-gmail-outlook` for Outlook and Exchange",
              "`gog` or `himalaya` CLI; porteden CLI + `PE_API_KEY`"
            ],
            [
              "Calendar and reminders",
              "`gog` (Google Calendar), `apple-reminders`, `things-mac`",
              "`@asleep123/caldav-calendar` for iCloud, Fastmail, Nextcloud",
              "Linux with `vdirsyncer` + `khal` for CalDAV"
            ],
            [
              "Coding",
              "`github`, `gh-issues`, `coding-agent` (opt-in)",
              "`@wpank/code-review`",
              "`gh`; Claude Code, Codex or OpenCode CLI"
            ],
            [
              "Research",
              "`summarize`, `blogwatcher`",
              "`@steipete/brave-search` or `@jacky1n7/openclaw-tavily-search`",
              "`BRAVE_API_KEY` or `TAVILY_API_KEY`"
            ],
            [
              "Notes",
              "`obsidian`, `notion`, `apple-notes`, `bear-notes`",
              "Usually none needed",
              "Each app's CLI"
            ],
            [
              "Chat apps",
              "Slack, Discord, Telegram and others are channels, not skills",
              "`@steipete/imsg` (iMessage), `@codedao12/telegram` (Bot API workflows)",
              "macOS for iMessage"
            ],
            [
              "DevOps",
              "`healthcheck` (hardens the OpenClaw host), `tmux`",
              "`@arnarsson/docker-essentials`, `@thesethrose/vercel`",
              "`docker`; `vercel` CLI"
            ],
            [
              "Content",
              "`openai-whisper` (local), `openai-whisper-api`, `sag` (TTS), `xurl` (X)",
              "`@byungkyu/youtube-api-skill`",
              "`OPENAI_API_KEY` for the API; a Maton account for YouTube"
            ]
          ]
        }
      },
      {
        "heading": "Which skills are bundled with OpenClaw?",
        "content": "Bundled skills ship inside the OpenClaw install. They sit at precedence level 6 of 7 in the loading order, so any workspace, project, personal or managed skill with the same name replaces them. A bundled skill is **inventory**, not automatically **ready**: OpenClaw filters it at load time by operating system, binaries on `PATH` and config. `github` stays dormant until `gh` is installed; `coding-agent` also needs `skills.entries.coding-agent.enabled: true` in `~/.openclaw/openclaw.json`.\n\nThe table groups the best-known of the 52 skill folders in the openclaw/openclaw repository's `skills/` directory on 18 December 2026. That folder changes between releases, so treat your own install as the authority: `openclaw skills list` shows every skill OpenClaw found, bundled ones included, and `openclaw skills check` separates ready skills from ones missing a binary, environment variable or config key. To restrict bundled skills, set `skills.allowBundled` to a list of names; an empty list disables all of them.\n\nPlugins can add skills too. The Slack plugin, for example, ships `slack` and `block-kit` skills that only load once `channels.slack` is configured.",
        "code": "openclaw skills list              # everything OpenClaw found, bundled included\nopenclaw skills list --eligible   # only skills ready to run\nopenclaw skills check             # what is missing for the rest\nopenclaw skills info github       # details for one skill",
        "table": {
          "caption": "Main bundled OpenClaw skills by job (openclaw/openclaw skills/ folder, 18 Dec 2026)",
          "headers": [
            "Job",
            "Bundled skills"
          ],
          "rows": [
            [
              "Productivity",
              "`gog`, `notion`, `obsidian`, `apple-notes`, `apple-reminders`, `bear-notes`, `things-mac`, `trello`, `1password`, `himalaya`"
            ],
            [
              "Development",
              "`github`, `gh-issues`, `coding-agent`, `tmux`, `oracle`, `mcporter`, `skill-creator`, `model-usage`, `gemini`"
            ],
            [
              "Research and media",
              "`summarize`, `blogwatcher`, `weather`, `openai-whisper`, `openai-whisper-api`, `sag`, `nano-pdf`, `xurl`, `spotify-player`"
            ],
            [
              "Host and devices",
              "`healthcheck`, `clawhub`, `camsnap`, `peekaboo`"
            ]
          ]
        }
      },
      {
        "heading": "Don't install a ClawHub copy of a bundled skill",
        "content": "Several of the most downloaded ClawHub listings share a name with a bundled skill: `@steipete/github` (208,428 downloads), `@steipete/gog` (202,178), `@steipete/obsidian` (114,808) and `@steipete/notion` (107,138). Installing one puts a folder with the same name in your workspace, and workspace skills have the highest precedence, so it **replaces** the bundled version for that agent.\n\nThat is usually a step backwards. All four were first published in January 2026 and are still at v1.0.0. The gog, obsidian and notion listings declare their requirements in a `metadata.clawdbot` block, which OpenClaw stopped reading in July 2026, so those gates and installer hints are ignored; the github listing declares no requirements at all. The bundled copies live in the OpenClaw repository and use the current `metadata.openclaw` format. Unless you need something specific in the ClawHub version, keep the bundled skill and just install its CLI."
      },
      {
        "heading": "Email and Gmail: the documented route",
        "content": "There is no separate Gmail connector to install. For Gmail, Calendar, Drive, Contacts, Sheets and Docs, use the bundled `gog` skill with the `gog` CLI authorised for your Google account. For any other mailbox, the bundled `himalaya` skill drives the Himalaya CLI over IMAP and SMTP.\n\nIf you want the agent to **react to new mail**, OpenClaw documents a Gmail Pub/Sub integration: Google Pub/Sub calls `gog gmail watch serve`, which forwards messages to the Gateway's webhook. It needs `gcloud`, a public HTTPS endpoint and hooks enabled, and the docs recommend routing mail to a restricted, sandboxed reader agent. Our [[OpenClaw Gmail integration guide|/articles/openclaw-gmail-skill/]] walks through that setup with a triage prompt that cannot send, forward or delete. Outlook and Exchange users can try `@porteden/email-gmail-outlook`, which needs the porteden CLI and a `PE_API_KEY`."
      },
      {
        "heading": "ClawHub picks for the jobs bundled skills don't cover",
        "content": "These are real listings on [[ClawHub|/glossary/what-is-clawhub/]], with figures from its public API on 18 December 2026. We read each SKILL.md; we have not installed or run them, and a download count is not a quality score. \"Clean\" is ClawHub's own scan verdict where one was published.",
        "table": {
          "caption": "ClawHub skills by use case (18 Dec 2026)",
          "headers": [
            "Skill (install as)",
            "Use case",
            "What it does",
            "Needs",
            "Downloads · stars · verdict"
          ],
          "rows": [
            [
              "`@jacky1n7/openclaw-tavily-search`",
              "Research",
              "Web search through Tavily with URLs and snippets",
              "`TAVILY_API_KEY`",
              "112,449 · 269 · none shown"
            ],
            [
              "`@steipete/brave-search`",
              "Research",
              "Web search and page extraction via the Brave Search API",
              "`BRAVE_API_KEY`",
              "63,194 · 193 · clean"
            ],
            [
              "`@parags/deep-research-pro`",
              "Research",
              "Multi-source research with cited reports; says no API keys",
              "Nothing extra declared",
              "39,764 · 90 · clean"
            ],
            [
              "`@wpank/code-review`",
              "Coding",
              "Review checklist: security, performance, correctness, tests, with severity levels",
              "Nothing extra",
              "20,006 · 20 · clean"
            ],
            [
              "`@asleep123/caldav-calendar`",
              "Calendar",
              "Sync and query CalDAV calendars (iCloud, Google, Fastmail, Nextcloud)",
              "Linux, `vdirsyncer`, `khal`",
              "35,081 · 249 · none shown"
            ],
            [
              "`@steipete/imsg`",
              "Chat apps",
              "List, read, watch and send iMessage/SMS",
              "macOS, `imsg` CLI",
              "18,591 · 24 · clean"
            ],
            [
              "`@codedao12/telegram`",
              "Chat apps",
              "Design Telegram Bot API workflows with direct HTTPS calls",
              "A Telegram bot token",
              "21,939 · 29 · none shown"
            ],
            [
              "`@arnarsson/docker-essentials`",
              "DevOps",
              "Docker commands for containers, images and debugging",
              "`docker`",
              "34,807 · 41 · none shown"
            ],
            [
              "`@thesethrose/vercel`",
              "DevOps",
              "Vercel deployments, projects, domains and env vars",
              "`vercel`, `curl`",
              "16,943 · 24 · none shown"
            ],
            [
              "`@byungkyu/youtube-api-skill`",
              "Content",
              "Search videos, playlists and channel data via YouTube Data API",
              "Maton account (managed OAuth)",
              "30,023 · 145 · none shown"
            ]
          ]
        }
      },
      {
        "heading": "Chat apps: channels first, skills second",
        "content": "When people ask for an OpenClaw Slack, Telegram or WhatsApp skill, they usually mean talking to their agent from that app. That is a **channel**: a plugin that connects the messaging surface to the Gateway, with its own pairing, allowlists and tokens. Skills come second, to teach the agent how to act inside the app (react, pin, read history).\n\nSlack is the clearest case: the official plugin already includes a current `slack` skill, so the popular `@steipete/slack` listing is optional. Our [[OpenClaw Slack skill guide|/articles/openclaw-slack-skill/]] covers setup, scopes and safety. iMessage is the main gap the channels leave for personal use, and `@steipete/imsg` fills it on macOS."
      },
      {
        "heading": "How to install any pick safely",
        "content": "Always use the owner prefix: several publishers can share a slug, and the bare name may not be the listing you read about. Check ClawHub's scan card first, install, then confirm the skill is ready. Skills are snapshotted when a session starts, so open a new session with `/new` if the agent doesn't see it.\n\nFor the decision process behind these picks (search, verify, scope, trial), see [[how to choose OpenClaw skills|/articles/how-to-choose-openclaw-skills/]]. Developers should also read [[the best OpenClaw coding skills|/articles/best-openclaw-skills-coding-devops/]], and anyone installing third-party code should follow the [[safe install steps|/install/]].",
        "code": "openclaw skills search \"web search\"\nopenclaw skills verify @steipete/brave-search --card\nopenclaw skills install @steipete/brave-search\nopenclaw skills check"
      },
      {
        "heading": "FAQ: OpenClaw skills by use case",
        "content": "**What are the best OpenClaw skills by use case?**\nUse the bundled skills first: `gog` for Gmail and Calendar, `github` for code, `obsidian` or `notion` for notes, `summarize` for research. Add ClawHub skills for gaps, such as `@steipete/brave-search` for web search or `@arnarsson/docker-essentials` for Docker.\n\n**Which skills are bundled with OpenClaw?**\nOn 18 December 2026 the repository's `skills/` folder held 52 skill folders, including `github`, `gog`, `notion`, `obsidian`, `apple-notes`, `coding-agent`, `summarize`, `himalaya` and `healthcheck`. Run `openclaw skills list` to see the exact set in your install.\n\n**Is there an OpenClaw Gmail skill or connector?**\nGmail works through the bundled `gog` skill and the `gog` CLI. To trigger the agent on new mail, OpenClaw documents a Gmail Pub/Sub integration that uses `gog gmail watch serve` and a restricted reader agent.\n\n**Do I need a skill to use OpenClaw in Slack or Telegram?**\nNo. Messaging apps connect as channels through plugins. Skills only add instructions for actions inside the app; the Slack plugin already ships its own.\n\n**Why does a bundled skill not show as ready?**\nIts requirements are not met. Run `openclaw skills check` to see the missing binary, environment variable or config key, install it, then start a new session."
      }
    ],
    "guide": {
      "keyTakeaways": [
        "Bundled skills already cover Gmail and Calendar (`gog`), GitHub, Notion, Obsidian, Apple Notes and coding agents.",
        "A bundled skill becomes ready once its CLI is installed; `openclaw skills check` shows what is missing.",
        "Installing a ClawHub skill with the same name as a bundled one replaces the bundled copy for that agent.",
        "Slack, Telegram and Discord are channels (plugins), not skills.",
        "Add ClawHub skills for gaps such as web search, Docker, Vercel, CalDAV and iMessage, always as `@owner/slug`."
      ],
      "decisionTitle": "Pick by job",
      "decisions": [
        {
          "label": "Email or calendar on Google",
          "action": "Install the `gog` CLI; the bundled `gog` skill does the rest."
        },
        {
          "label": "Code and pull requests",
          "action": "Install `gh` for the bundled `github` skill; enable `coding-agent` only when you need multi-file changes."
        },
        {
          "label": "Web research",
          "action": "Add `@steipete/brave-search` or `@jacky1n7/openclaw-tavily-search` and set its API key."
        },
        {
          "label": "Talk to the agent from Slack or Telegram",
          "action": "Set up the channel plugin, not a skill."
        },
        {
          "label": "Containers and deploys",
          "action": "Add `@arnarsson/docker-essentials` or `@thesethrose/vercel`; keep production deploys manual."
        }
      ],
      "checklist": [
        "Run `openclaw skills list` before installing anything.",
        "Install the CLI a bundled skill needs instead of a ClawHub copy.",
        "Search ClawHub only for jobs the bundled set doesn't cover.",
        "Run `openclaw skills verify @owner/slug --card` before each install.",
        "Install with the owner prefix.",
        "Confirm readiness with `openclaw skills check` and start a new session."
      ],
      "sources": [
        {
          "label": "OpenClaw docs: Skills (loading order, gating)",
          "url": "https://docs.openclaw.ai/tools/skills"
        },
        {
          "label": "OpenClaw docs: Skills CLI",
          "url": "https://docs.openclaw.ai/cli/skills"
        },
        {
          "label": "OpenClaw docs: Skills config (allowBundled, entries)",
          "url": "https://docs.openclaw.ai/tools/skills-config"
        },
        {
          "label": "OpenClaw docs: Gmail Pub/Sub triggers",
          "url": "https://docs.openclaw.ai/automation/cron-jobs/gmail"
        },
        {
          "label": "GitHub: openclaw/openclaw bundled skills folder",
          "url": "https://github.com/openclaw/openclaw/tree/main/skills"
        },
        {
          "label": "ClawHub: gog by steipete",
          "url": "https://clawhub.ai/steipete/skills/gog"
        },
        {
          "label": "ClawHub: brave-search by steipete",
          "url": "https://clawhub.ai/steipete/skills/brave-search"
        }
      ]
    },
    "skills": [],
    "videos": []
  },
  "openclaw-skills-examples": {
    "title": "OpenClaw Skills Examples: 10 Real Workflows (2026)",
    "metaTitle": "OpenClaw Skills Examples: 10 Real Workflows You Can Copy",
    "metaDescription": "Real OpenClaw skills examples: self-improving memory, Excel, stocks, OCR, health records, GitHub and Gmail, each with the skill, a prompt and its needs.",
    "heroDescription": "Ten concrete OpenClaw skill workflows built on real ClawHub listings and bundled skills, from an agent that learns from its mistakes to local OCR and Excel. Each example shows the install line, a prompt to try and what it needs to run.",
    "updatedDate": "2026-12-18",
    "readTime": "6 min read",
    "sections": [
      {
        "heading": "The short answer",
        "content": "An OpenClaw skill is a folder with a `SKILL.md` file: a short YAML header (`name`, `description`) plus instructions the agent follows when a request matches. The examples below are real: each uses a bundled skill or a ClawHub listing we checked on 18 December 2026, and shows the install line, a prompt to try and what it needs. We read every SKILL.md; we have not installed or run them, and download counts are not quality scores.\n\nNew to the concept? Start with [[what OpenClaw skills are|/articles/what-are-openclaw-skills/]]. Looking for a job-by-job map instead of worked examples? See [[OpenClaw skills by use case|/articles/best-openclaw-skills-by-use-case/]].",
        "table": {
          "caption": "Ten OpenClaw skill examples at a glance",
          "headers": [
            "Example",
            "Skill",
            "Prompt to try",
            "Needs"
          ],
          "rows": [
            [
              "Agent that learns from mistakes",
              "`@pskoett/self-improving-agent`",
              "\"That command failed; log what you learned\"",
              "Nothing extra"
            ],
            [
              "Durable personal memory",
              "Built-in memory, or `@ivangdavila/memory`",
              "\"Remember that invoices go to finance@\"",
              "Nothing extra"
            ],
            [
              "Plans that survive a restart",
              "`@othmanadi/planning-with-files`",
              "\"Plan the site migration and track progress\"",
              "Nothing extra"
            ],
            [
              "Build an Excel workbook",
              "`@ivangdavila/excel-xlsx`",
              "\"Make a budget.xlsx with monthly totals as formulas\"",
              "Nothing extra declared"
            ],
            [
              "Stock watchlist",
              "`@udiedrichsen/stock-analysis`",
              "\"Add MSFT to my watchlist and summarise dividends\"",
              "`uv`"
            ],
            [
              "OCR a scanned PDF locally",
              "`@ltryee/ocr-locally` or `@kaarl92/sm-ocr-scanner`",
              "\"Extract the text from scan.pdf\"",
              "macOS 10.15+, or `tesseract`"
            ],
            [
              "Organise health records",
              "`@agistack/medical`",
              "\"Add today's blood test results to my record\"",
              "Nothing extra"
            ],
            [
              "Morning pull-request triage",
              "Bundled `github`",
              "\"List PRs waiting on my review\"",
              "`gh` CLI"
            ],
            [
              "Inbox digest",
              "Bundled `gog`",
              "\"Summarise unread Gmail from today\"",
              "`gog` CLI"
            ],
            [
              "Your own 15-line skill",
              "Custom `SKILL.md`",
              "\"Write my standup\"",
              "Nothing"
            ]
          ]
        }
      },
      {
        "heading": "Example 1: the anatomy of a skill (write your own)",
        "content": "The smallest useful skill is a page of instructions. Save the file below as `~/.openclaw/workspace/skills/standup/SKILL.md`. Workspace skills have the highest precedence and OpenClaw watches the folder, so the agent sees it on its next turn; run `openclaw skills info standup` to confirm it loaded.\n\nThe `description` does the routing: the agent reads it to decide when the skill applies, so write it as \"use when…\". The body is plain instructions. This one reuses the bundled `github` skill rather than calling the API itself. For every frontmatter field, see [[how to write a SKILL.md|/articles/how-to-write-skill-md/]]; for packaging and publishing, see [[how to create OpenClaw skills|/articles/how-to-create-openclaw-skills/]].",
        "code": "---\nname: standup\ndescription: Use when the user asks for a standup, daily update or yesterday/today/blockers summary.\n---\n\n# Standup\n\n1. Use the github skill to list my merged PRs and reviews since the last working day.\n2. Read memory/ notes from yesterday for anything not on GitHub.\n3. Reply in three short sections: Yesterday, Today, Blockers.\n4. Never invent work. If a section is empty, say so."
      },
      {
        "heading": "Learning, strategy and memory skills",
        "content": "OpenClaw already remembers by writing Markdown in your workspace: `MEMORY.md` for durable facts, `USER.md` for preferences and `memory/YYYY-MM-DD.md` for daily notes. It also learns procedures on its own through **Skill Workshop**, a bundled plugin that is on by default. After hard multi-step work the agent saves a \"learned skill\", fixes one that misled it, and archives learned skills nobody uses for 30 days; every change can be undone (`openclaw skills workshop list`, `openclaw skills workshop restore <name>`).\n\nClawHub skills add a more explicit learning loop. The most downloaded listing in our ClawHub searches, `@pskoett/self-improving-agent` (499,770 downloads), creates `.learnings/LEARNINGS.md`, `ERRORS.md` and `FEATURE_REQUESTS.md`, logs failures and corrections there and reviews them before major tasks. Pick **one** learning system: two of them means two places holding the same lesson. More on the concepts in [[what agent memory is|/glossary/what-is-agent-memory/]].",
        "table": {
          "caption": "Memory and self-improving skills (ClawHub figures, 18 Dec 2026)",
          "headers": [
            "Option (install as)",
            "What it stores, and where",
            "Downloads · stars · verdict"
          ],
          "rows": [
            [
              "Built-in memory + Skill Workshop",
              "Facts in `MEMORY.md`/`USER.md`; learned procedures as Workshop skills with history and undo",
              "Ships with OpenClaw"
            ],
            [
              "`@pskoett/self-improving-agent` v4.0.5",
              "Errors, corrections and feature requests in `.learnings/`; optional reminder hook",
              "499,770 · 4,029 · none shown"
            ],
            [
              "`@ivangdavila/self-improving` v1.2.16",
              "Self-review and corrections in `~/self-improving/`",
              "217,908 · 1,307 · clean"
            ],
            [
              "`@othmanadi/planning-with-files` v3.33.0",
              "`task_plan.md`, `findings.md`, `progress.md` for long multi-step work",
              "48,476 · 66 · clean"
            ],
            [
              "`@ivangdavila/memory` v1.0.7",
              "Categorised facts in `~/Clawic/data/memory/`, beside built-in memory",
              "20,801 · 18 · none shown"
            ]
          ]
        }
      },
      {
        "heading": "OpenClaw Excel skills",
        "content": "For files on disk, `@ivangdavila/excel-xlsx` (86,125 downloads, 299 stars) creates, inspects and edits `.xlsx`, `.xlsm`, `.xls`, `.csv` and `.tsv` files. Its key rule is to write formulas into cells instead of pasting values computed elsewhere, so the workbook still recalculates when you change an input. It declares no extra binaries.\n\nFor workbooks in Microsoft 365, `@byungkyu/microsoft-excel` (28,919 downloads) reads and writes worksheets, ranges and tables through Maton's managed OAuth, so it needs a Maton account and your data passes through that service. Try: *\"Open sales.xlsx, add a Total column as a SUM formula and flag rows under target.\"*"
      },
      {
        "heading": "OpenClaw stock skills",
        "content": "`@udiedrichsen/stock-analysis` (60,184 downloads, 262 stars, ClawHub verdict \"clean\") analyses stocks and cryptocurrencies with Yahoo Finance data: portfolios, watchlists with alerts, dividend analysis and an 8-dimension score. It needs `uv` to run its Python scripts.\n\nTreat it as a research assistant, not an advisor. Its scores are the skill author's formula, not a recommendation, and it can't know your finances. Check any figure against the original source before acting on it. Try: *\"Show my watchlist with today's change and the next dividend dates.\"*"
      },
      {
        "heading": "OpenClaw OCR skills",
        "content": "OpenClaw has no OCR engine of its own; a skill wraps one. Choose by where your documents may go:",
        "table": {
          "caption": "OCR skills on ClawHub (18 Dec 2026)",
          "headers": [
            "Skill (install as)",
            "Engine",
            "Runs where",
            "Needs",
            "Downloads · verdict"
          ],
          "rows": [
            [
              "`@ltryee/ocr-locally`",
              "macOS Vision and PDFKit",
              "On your Mac",
              "macOS 10.15 or later",
              "1,755 · none shown"
            ],
            [
              "`@kaarl92/sm-ocr-scanner`",
              "tesseract; `pdftoppm` for PDF pages",
              "Locally; text, or TSV with confidence values",
              "`bash`, `tesseract`, `file` (SKILL.md in German)",
              "1,485 · none shown"
            ],
            [
              "`@yescan-ai/yescan-ocr-universal`",
              "Quark Scan cloud API (handwriting, tables, formulas)",
              "Images are sent to the service",
              "`python3`, `SCAN_WEBSERVICE_KEY` (SKILL.md in Chinese)",
              "4,318 · clean"
            ]
          ]
        }
      },
      {
        "heading": "OpenClaw medical skills (not medical advice)",
        "content": "A few health skills exist, and the useful ones are organisers, not diagnosticians. `@agistack/medical` (2,926 downloads, verdict \"clean\") keeps a local-first health record: what happened, what you take, what changed and what to bring to your doctor, and it says it never gives diagnosis or treatment advice. `@johnyquest7/medical-specialty-briefs` (4,334 downloads) builds research briefs for a chosen specialty from recent journal articles, with links to each source.\n\n**This is not medical advice.** An AI agent can summarise and organise; it cannot examine you, and it can be wrong. Take decisions about symptoms, medication or treatment to a qualified clinician. Health records are sensitive data, so prefer local storage, read where each skill writes before installing, and remember that what you type still reaches your model provider."
      },
      {
        "heading": "Everyday automations with bundled skills",
        "content": "Two of the most practical examples need no ClawHub install. The bundled `github` skill (with the `gh` CLI) and `gog` skill (with the `gog` CLI) can run on a schedule through `openclaw automations`, delivering a summary to the chat you use with your agent. Keep both read-only at first: list and summarise, never merge, send or delete. Run `openclaw automations list` to see the jobs.\n\nBefore installing any third-party example above, run `openclaw skills verify @owner/slug --card`, follow the [[safe install steps|/install/]] and work through our [[security audit checklist|/articles/security-audit-checklist-openclaw-skills/]].",
        "code": "openclaw automations create \"0 8 * * 1-5\" \\\n  \"Use the github skill: list open PRs in my repos that wait on my review, one line each.\" \\\n  --name \"PR triage\"\n\nopenclaw automations create \"0 18 * * 1-5\" \\\n  \"Use the gog skill: summarise today's unread Gmail in five bullets. Do not reply or delete.\" \\\n  --name \"Inbox digest\""
      },
      {
        "heading": "FAQ: OpenClaw skills examples",
        "content": "**What is an example of an OpenClaw skill?**\nThe bundled `github` skill is a typical one: a `SKILL.md` that tells the agent to use the `gh` CLI for issues, pull requests and CI logs. A custom skill can be 15 lines, like the standup example above.\n\n**What are OpenClaw learning and memory skills?**\nOpenClaw has built-in memory files and Skill Workshop, which saves learned procedures automatically. ClawHub adds explicit learning loops such as `@pskoett/self-improving-agent`, which logs errors and corrections to `.learnings/`.\n\n**Is there an OpenClaw skill for Excel?**\nYes. `@ivangdavila/excel-xlsx` edits local workbooks with real formulas; `@byungkyu/microsoft-excel` works with Microsoft 365 files through a Maton account.\n\n**Can OpenClaw do OCR?**\nWith a skill. `@ltryee/ocr-locally` uses macOS Vision locally, `@kaarl92/sm-ocr-scanner` uses tesseract, and `@yescan-ai/yescan-ocr-universal` sends images to a cloud OCR service.\n\n**Are there OpenClaw medical skills?**\nA few, mostly for organising records and reading research, such as `@agistack/medical`. None replaces a clinician, and none should be used for diagnosis or treatment decisions.\n\n**Can OpenClaw analyse stocks?**\n`@udiedrichsen/stock-analysis` reports Yahoo Finance data, watchlists and dividend information. It is a research tool, not investment advice."
      }
    ],
    "guide": {
      "keyTakeaways": [
        "A skill is a `SKILL.md` with a name, a \"use when\" description and instructions; 15 lines can be enough.",
        "OpenClaw already has memory files and Skill Workshop; add at most one extra learning skill.",
        "Excel, stock, OCR and health skills exist on ClawHub; check where each sends your data.",
        "OCR choice is a privacy choice: local (macOS Vision, tesseract) or cloud (Quark Scan).",
        "Medical and stock skills organise information; they do not give medical or investment advice."
      ],
      "decisionTitle": "Which example to try first",
      "decisions": [
        {
          "label": "I want the agent to stop repeating mistakes",
          "action": "Rely on Skill Workshop, or add `@pskoett/self-improving-agent`; not both."
        },
        {
          "label": "I work in spreadsheets",
          "action": "Install `@ivangdavila/excel-xlsx` for local files."
        },
        {
          "label": "I need text from scans",
          "action": "Use `@ltryee/ocr-locally` on a Mac or `@kaarl92/sm-ocr-scanner` with tesseract."
        },
        {
          "label": "I want a daily summary",
          "action": "Schedule the bundled `github` or `gog` skill with `openclaw automations create`."
        },
        {
          "label": "I want to learn the format",
          "action": "Copy the standup SKILL.md into `~/.openclaw/workspace/skills/standup/`."
        }
      ],
      "checklist": [
        "Read the SKILL.md before installing; note binaries, API keys and where it writes.",
        "Run `openclaw skills verify @owner/slug --card`.",
        "Install with the owner prefix: `openclaw skills install @owner/slug`.",
        "Try one read-only prompt first.",
        "Keep sensitive data (health, finance, scans) in local-only skills.",
        "Remove skills you stop using."
      ],
      "sources": [
        {
          "label": "OpenClaw docs: Skills",
          "url": "https://docs.openclaw.ai/tools/skills"
        },
        {
          "label": "OpenClaw docs: Skill Workshop",
          "url": "https://docs.openclaw.ai/tools/skill-workshop"
        },
        {
          "label": "ClawHub: self-improving-agent by pskoett",
          "url": "https://clawhub.ai/pskoett/skills/self-improving-agent"
        },
        {
          "label": "ClawHub: planning-with-files by othmanadi",
          "url": "https://clawhub.ai/othmanadi/skills/planning-with-files"
        },
        {
          "label": "ClawHub: excel-xlsx by ivangdavila",
          "url": "https://clawhub.ai/ivangdavila/skills/excel-xlsx"
        },
        {
          "label": "ClawHub: stock-analysis by udiedrichsen",
          "url": "https://clawhub.ai/udiedrichsen/skills/stock-analysis"
        },
        {
          "label": "ClawHub: ocr-locally by ltryee",
          "url": "https://clawhub.ai/ltryee/skills/ocr-locally"
        },
        {
          "label": "ClawHub: medical by agistack",
          "url": "https://clawhub.ai/agistack/skills/medical"
        }
      ]
    },
    "skills": [],
    "videos": []
  },
  "how-to-choose-openclaw-skills": {
    "title": "How to Choose OpenClaw Skills: A 5-Step Framework (2026)",
    "metaTitle": "How to Choose OpenClaw Skills: 5 Steps + ClawHub Signals",
    "metaDescription": "Choose OpenClaw skills in five steps: need, search, verify, scope, trial. Learn to read ClawHub downloads, installs, stars, audit status and owner names.",
    "heroDescription": "A repeatable way to pick OpenClaw skills: define the job, check what OpenClaw already ships, search ClawHub, verify the listing, limit what it can touch and trial it on one agent. Includes how to read every ClawHub signal and spot copied listings.",
    "updatedDate": "2026-12-18",
    "readTime": "6 min read",
    "sections": [
      {
        "heading": "The short answer",
        "content": "Choose an OpenClaw skill in five steps: **need** (name the job and check whether a bundled skill already does it), **search** (`openclaw skills search` and shortlist by owner), **verify** (read the SKILL.md and ClawHub's audit card), **scope** (list the credentials, binaries and write actions it needs) and **trial** (install it for one agent and run one read-only task). Stop at the first step that fails.\n\nThis page owns the decision process. If you already know the job and just want names, use [[OpenClaw skills by use case|/articles/best-openclaw-skills-by-use-case/]]. If \"skill\" is a new term, read [[what OpenClaw skills are|/articles/what-are-openclaw-skills/]] first.",
        "table": {
          "caption": "The five-step selection framework",
          "headers": [
            "Step",
            "What you do",
            "Command or place",
            "Stop if"
          ],
          "rows": [
            [
              "1. Need",
              "Write the job in one sentence; check bundled and installed skills",
              "`openclaw skills list`, `openclaw skills check`",
              "A bundled skill already covers it"
            ],
            [
              "2. Search",
              "Shortlist 2-3 listings and note each owner",
              "`openclaw skills search \"<job>\"` or clawhub.ai",
              "Only copies or unknown owners turn up"
            ],
            [
              "3. Verify",
              "Read SKILL.md and the audit card",
              "`openclaw skills verify @owner/slug --card`",
              "`Malicious`, or a `Warn` you can't explain"
            ],
            [
              "4. Scope",
              "List keys, binaries, files and actions it uses",
              "The SKILL.md header and body",
              "It asks for more access than the job needs"
            ],
            [
              "5. Trial",
              "Install for one agent; one read-only task",
              "`openclaw skills install @owner/slug --agent <id>`",
              "Behaviour differs from the SKILL.md"
            ]
          ]
        }
      },
      {
        "heading": "Step 1: define the job and check what you already have",
        "content": "Write the job as a sentence with a verb and a limit: \"summarise unread Gmail each morning, never send\" is choosable; \"email help\" is not. The limit becomes your scope check in step 4.\n\nThen look at what OpenClaw already loaded. It ships around 50 **bundled skills** (GitHub, Google Workspace via `gog`, Notion, Obsidian, Apple Notes, transcription, coding agents and more), and `openclaw skills check` shows which are ready and which only lack a binary or config key. Installing the missing CLI is almost always better than a third-party copy.\n\nWatch for name collisions. Workspace skills have the highest precedence, so installing `@steipete/github` creates a workspace `github` skill that replaces the bundled one for that agent. That ClawHub listing is a January 2026 v1.0.0 that declares no requirements, so OpenClaw can't even warn you when `gh` is missing."
      },
      {
        "heading": "Step 2: search ClawHub and shortlist by owner",
        "content": "Run `openclaw skills search \"<job>\"` (with no query it shows the Trending feed) or browse [[ClawHub|/glossary/what-is-clawhub/]]. Shortlist two or three listings and write down each **owner handle**, because the slug alone is not unique: several publishers can publish `slack`, `github` or `calendar`, and installing a bare slug may give you a different one from the page you read.\n\nA real example from 18 December 2026: searching \"slack\" returns `@steipete/slack` (55,416 downloads, 160 stars) and `@rumengkai/slack-1` (1,472 downloads), whose description matches steipete's word for word. The copy may be harmless, but you would be trusting a different publisher's files. Always install as `@owner/slug`."
      },
      {
        "heading": "How to read ClawHub signals",
        "content": "Every listing shows several numbers, and none of them alone means \"safe\" or \"good\". Read them together, and read them as questions.",
        "table": {
          "caption": "ClawHub listing signals: what each tells you",
          "headers": [
            "Signal",
            "What it tells you",
            "What it doesn't"
          ],
          "rows": [
            [
              "Downloads",
              "How often the package has been fetched; a rough reach figure",
              "Quality, safety or whether anyone kept it installed"
            ],
            [
              "Installs",
              "An aggregate of best-effort install events (ClawHub's CLI sends none when telemetry is off)",
              "A full count; it runs far below downloads, e.g. 1,517 installs vs 55,416 downloads for `@steipete/slack`"
            ],
            [
              "Stars",
              "Signed-in users who starred the listing",
              "Review depth; stars accumulate early and stay"
            ],
            [
              "Audit status",
              "`Pass`, `Review`, `Warn`, `Malicious`, `Pending` or `Error`: what to do with the scan result",
              "A guarantee; ClawHub says a Pass does not replace your judgement"
            ],
            [
              "Risk level",
              "`Low`, `Medium`, `High`: how much power the skill has if used as intended",
              "Intent; a publishing skill can be Medium and legitimate"
            ],
            [
              "Owner handle",
              "Who publishes and maintains it; official publishers are marked",
              "Whether this version was reviewed by that person"
            ],
            [
              "Version and updated date",
              "Whether it is maintained and matches current OpenClaw",
              "Fitness; check the `metadata.openclaw` block is present"
            ]
          ]
        }
      },
      {
        "heading": "Spot copies, typosquats and stale listings",
        "content": "ClawHub moderates malicious listings and impersonation, but some copies are only low-effort reposts. Before installing, check:\n\n- **Same name, different owner.** Compare owner handles, not display names.\n- **Copied descriptions.** A description identical to a better-known listing usually means a repost.\n- **Near-miss slugs** such as `slack-1` or a letter swapped in a popular name.\n- **Version and install anomalies.** A very high version number with almost no installs, or a brand-new owner with one listing, deserves a closer read.\n- **Stale metadata.** Requirements in `metadata.clawdbot` instead of `metadata.openclaw` are ignored by current OpenClaw, so the skill won't tell you about a missing binary.\n- **Requests that don't fit the job.** A calendar skill asking for an SSH key is a red flag whatever its download count.\n\nSigned-in users can report listings on ClawHub."
      },
      {
        "heading": "Steps 3 and 4: verify the listing and limit its scope",
        "content": "`openclaw skills verify @owner/slug --card` prints ClawHub's Skill Card for the release and exits non-zero on a failed decision. Then read the whole `SKILL.md` and any scripts it ships, answering four questions: what does it run, what credentials does it need, where does it write, and which hosts does it contact? If the answers exceed the sentence you wrote in step 1, drop it.\n\n`@spclaudehome/skill-vetter` (287,549 downloads, 1,321 stars) turns this into a checklist the agent walks through before installing anything else. It is a prompt-based protocol, not a scanner, so it complements ClawHub's audit rather than replacing it. For the full manual process, use our [[verify-before-install guide|/articles/openclaw-skills-security/]] and the guide to [[auditing a SKILL.md|/articles/how-to-audit-skill-md/]].",
        "table": {
          "caption": "Scope questions and the answer you want",
          "headers": [
            "Question",
            "Look at",
            "Good answer"
          ],
          "rows": [
            [
              "What does it run?",
              "`requires.bins`, scripts folder",
              "Named, well-known CLIs only"
            ],
            [
              "What credentials does it need?",
              "`requires.env`, `primaryEnv`, setup notes",
              "One key, scoped to the job, ideally read-only"
            ],
            [
              "Where does it write?",
              "Paths in the body",
              "Inside your workspace or a folder it names"
            ],
            [
              "Which hosts does it contact?",
              "URLs, `curl`, hosted connectors",
              "The service you asked for, nothing else"
            ]
          ]
        }
      },
      {
        "heading": "Step 5: trial on one agent, then keep or remove",
        "content": "Install for a single agent with `--agent <id>` rather than globally, then run `openclaw skills check --agent <id>` to confirm the skill is ready and visible. Give it one read-only task and compare what it did with what the SKILL.md promised. Existing sessions pick up a new skill on their next turn; if not, start a fresh session with `/new`. If it doesn't appear at all, see [[why an OpenClaw skill isn't loading|/articles/openclaw-skill-not-loading-fixes/]].\n\nKeep the skill only if it beat doing the job without it. Every eligible skill is added to the agent's system prompt, so unused skills cost tokens on every turn. Remove with `clawhub uninstall @owner/slug` (the standalone ClawHub CLI, `npm i -g clawhub`), and keep the rest current with `openclaw skills update --all`. The [[safe install guide|/install/]] covers each command in order.",
        "code": "openclaw skills search \"calendar\"\nopenclaw skills verify @asleep123/caldav-calendar --card\nopenclaw skills install @asleep123/caldav-calendar --agent test\nopenclaw skills check --agent test\n\n# remove it if it didn't earn its place\nclawhub --workdir /path/to/agent-workspace uninstall @asleep123/caldav-calendar"
      },
      {
        "heading": "FAQ: choosing OpenClaw skills",
        "content": "**How do I choose the right OpenClaw skill?**\nName the job, check whether a bundled skill covers it, search ClawHub, verify the listing and its audit card, check what access it needs, then trial it on one agent with a read-only task.\n\n**Are more downloads better?**\nOnly as a reach signal. Downloads don't measure quality or safety, and popular early listings can be outdated. Weigh them with the owner, audit status, update date and scope.\n\n**What is the difference between downloads and installs on ClawHub?**\nDownloads count package fetches. Installs are an aggregate of best-effort install events, which clients can skip, so installs are always much lower.\n\n**What do ClawHub's Review and Warn statuses mean?**\nReview means read the findings first; the release may still be legitimate. Warn means extra caution: ClawHub found a high-impact concern. Malicious means do not install.\n\n**How do I avoid fake or copied skills?**\nInstall with the owner prefix, compare the owner handle with the publisher you expect, and be wary of identical descriptions, near-miss slugs and odd version numbers.\n\n**How many skills should I install?**\nAs few as do the job. Each eligible skill is added to the system prompt, so extra skills cost tokens and give the agent more instructions to weigh."
      }
    ],
    "guide": {
      "keyTakeaways": [
        "Five steps: need, search, verify, scope, trial; stop at the first one that fails.",
        "Check bundled skills first; a same-name ClawHub install replaces the bundled copy.",
        "Downloads, installs and stars measure reach, not quality or safety.",
        "ClawHub's audit status says what to do; its risk level says how much power the skill has.",
        "Always install as `@owner/slug` and trial on one agent before rolling out."
      ],
      "decisionTitle": "Keep or skip a candidate skill",
      "decisions": [
        {
          "label": "A bundled skill covers the job",
          "action": "Skip ClawHub; install the CLI the bundled skill needs."
        },
        {
          "label": "Audit status is Malicious",
          "action": "Do not install."
        },
        {
          "label": "Audit status is Warn or Review",
          "action": "Read every finding; install only if each one is explained by the job."
        },
        {
          "label": "It needs broader credentials than the job",
          "action": "Skip it or find a narrower listing."
        },
        {
          "label": "It passed the one-agent trial",
          "action": "Keep it, then roll out to other agents one at a time."
        }
      ],
      "checklist": [
        "Write the job as one sentence with a limit.",
        "Run `openclaw skills list` and `openclaw skills check`.",
        "Shortlist 2-3 listings and note each owner handle.",
        "Run `openclaw skills verify @owner/slug --card`.",
        "Read SKILL.md and any scripts; list keys, binaries, paths and hosts.",
        "Install with `--agent <id>` and test one read-only task.",
        "Remove skills that don't earn their place."
      ],
      "sources": [
        {
          "label": "OpenClaw docs: Skills CLI",
          "url": "https://docs.openclaw.ai/cli/skills"
        },
        {
          "label": "OpenClaw docs: Skills (precedence, metadata)",
          "url": "https://docs.openclaw.ai/tools/skills"
        },
        {
          "label": "OpenClaw docs: ClawHub security audits",
          "url": "https://docs.openclaw.ai/clawhub/security-audits"
        },
        {
          "label": "ClawHub: slack by steipete",
          "url": "https://clawhub.ai/steipete/skills/slack"
        },
        {
          "label": "ClawHub: slack-1 by rumengkai",
          "url": "https://clawhub.ai/rumengkai/skills/slack-1"
        },
        {
          "label": "ClawHub: skill-vetter by spclaudehome",
          "url": "https://clawhub.ai/spclaudehome/skills/skill-vetter"
        }
      ]
    },
    "skills": [],
    "videos": []
  },
  "best-openclaw-skills-coding-devops": {
    "title": "Best OpenClaw Coding Skills: GitHub, Review, Git, Tests",
    "metaTitle": "Best OpenClaw Coding Skills (2026): GitHub, Review, Tests",
    "metaDescription": "The best OpenClaw coding skills: bundled github, gh-issues and coding-agent, plus ClawHub picks for code review, Git, TDD and refactoring, with scopes.",
    "heroDescription": "The OpenClaw skills that help with code, in the order to adopt them: the bundled GitHub and coding-agent skills, then ClawHub skills for review, Git, test-first work and refactoring. Every listing checked on 18 December 2026, with what it needs and what it can touch.",
    "updatedDate": "2026-12-18",
    "readTime": "5 min read",
    "sections": [
      {
        "heading": "The short answer",
        "content": "The best OpenClaw coding skills start with three that ship with OpenClaw: **`github`** (issues, pull requests, CI logs and releases through the `gh` CLI), **`gh-issues`** (issue-to-PR fixes by background workers) and **`coding-agent`** (hands multi-file work to Claude Code, Codex or OpenCode; opt-in). Add ClawHub skills for discipline rather than access: `@wpank/code-review` for structured reviews, `@ivangdavila/git` for Git operations and `@vincentjiang06/test-driven-development` for test-first changes.\n\nThat order widens access one step at a time: reading GitHub, then reviewing, then writing code. For the workflows behind each step, see [[the best OpenClaw skills for developers|/articles/best-openclaw-skills-for-developers/]].",
        "table": {
          "caption": "OpenClaw coding skills by job (18 Dec 2026)",
          "headers": [
            "Job",
            "Skill",
            "Source",
            "Needs"
          ],
          "rows": [
            [
              "Issues, PRs, CI logs, releases",
              "`github`",
              "Bundled",
              "`gh` CLI, authenticated"
            ],
            [
              "Issue-to-PR fixes",
              "`gh-issues`",
              "Bundled",
              "`git`, `gh`; `GH_TOKEN`"
            ],
            [
              "Delegate multi-file changes",
              "`coding-agent`",
              "Bundled, opt-in",
              "`claude`, `codex` or `opencode` CLI"
            ],
            [
              "Structured code review",
              "`@wpank/code-review`",
              "ClawHub",
              "Nothing extra"
            ],
            [
              "Commits, rebases, conflict recovery",
              "`@ivangdavila/git`",
              "ClawHub",
              "`git`"
            ],
            [
              "Test-first changes",
              "`@vincentjiang06/test-driven-development`",
              "ClawHub",
              "Your test runner"
            ],
            [
              "Second-model review",
              "`oracle`",
              "Bundled",
              "`oracle` CLI (npm `@steipete/oracle`)"
            ]
          ]
        }
      },
      {
        "heading": "The bundled coding skills, and how to switch them on",
        "content": "Bundled skills load automatically but stay inactive until their requirements are met. `github` needs `gh` on `PATH`; `gh-issues` needs `git` and `gh`; `tmux` (drive interactive CLIs) needs `tmux`. `coding-agent` is the exception: it needs one of `claude`, `codex` or `opencode` **and** an explicit config switch, because it launches a second agent that writes files and runs commands.\n\nAdd the entry below to `~/.openclaw/openclaw.json`, authenticate the coding CLI you chose, and confirm with `openclaw skills check`. The skill's own rules launch workers in the background and refuse to run inside OpenClaw's state directories. Our [[coding-agent setup guide|/articles/best-coding-agent-skills-openclaw/]] covers the handoff prompts and acceptance tests.\n\nDon't install `@steipete/github` (208,428 downloads) on top of the bundled `github`: the workspace copy would win on precedence, and that January 2026 v1.0.0 declares no requirements, so `openclaw skills check` can't flag a missing `gh`.",
        "code": "{\n  \"skills\": {\n    \"entries\": {\n      \"coding-agent\": { \"enabled\": true }\n    }\n  }\n}\n\n# then\nopenclaw skills check\nopenclaw skills info coding-agent"
      },
      {
        "heading": "ClawHub coding skills worth a look",
        "content": "These are real ClawHub listings with figures from its API on 18 December 2026. We read each SKILL.md; we have not installed or run them, and downloads are not a quality score. \"Clean\" is ClawHub's published scan verdict. Most are **procedure skills**: they change how the agent works, not what it can reach, which makes them low-risk to try.",
        "table": {
          "caption": "ClawHub coding skills (18 Dec 2026)",
          "headers": [
            "Skill (install as)",
            "What it does",
            "Needs",
            "Downloads · stars · verdict"
          ],
          "rows": [
            [
              "`@wpank/code-review` v1.0.0",
              "Review checklist across security, performance, maintainability, correctness and tests, with severity levels",
              "Nothing extra",
              "20,006 · 20 · clean"
            ],
            [
              "`@iliaal/compound-eng-code-review` v5.1.10",
              "Severity-ranked findings; optional deep multi-agent mode",
              "Nothing extra",
              "4,222 · 0 · none shown"
            ],
            [
              "`@ivangdavila/git` v1.0.12",
              "Commits, branches, merges, rebases, conflicts and recovering lost history",
              "`git`",
              "19,447 · 31 · none shown"
            ],
            [
              "`@ivangdavila/agentic-coding` v1.0.0",
              "Acceptance contracts, micro diffs, red-green loops, handoff checkpoints",
              "`git`",
              "14,435 · 10 · none shown"
            ],
            [
              "`@wlshlad85/superpowers` v1.0.0",
              "Spec-first workflow: brainstorm, plan, subagent execution, root-cause debugging",
              "Nothing extra",
              "34,276 · 26 · none shown"
            ],
            [
              "`@vincentjiang06/test-driven-development` v1.1.0",
              "Failing test first, minimal code to pass; skips trivial edits",
              "Your test runner",
              "2,869 · 0 · none shown"
            ],
            [
              "`@mike47512/refactoring` v1.0.0",
              "Characterisation tests, small steps, behaviour preserved",
              "Nothing extra",
              "1,912 · 0 · none shown"
            ],
            [
              "`@enderfga/openclaw-claude-code` v0.3.0",
              "Controls Claude Code over MCP: sessions, code search and edits",
              "`node`",
              "8,128 · 6 · clean"
            ]
          ]
        }
      },
      {
        "heading": "GitHub access: your gh login vs a hosted connection",
        "content": "The bundled `github` skill acts through your own `gh` login, so it can do exactly what that token can do. Give the agent a separate fine-grained token limited to the repositories and permissions it needs, rather than your everyday login.\n\nTwo ClawHub alternatives route GitHub through a hosted service instead: `@byungkyu/github-api` (19,811 downloads) uses Maton's managed OAuth and needs a Maton account, and `@hith3sh/github-repos` (7,998 downloads) uses ClawLink's hosted connections. They save you configuring a token, but a third party then holds OAuth access to your repositories. Prefer the bundled skill unless you can't install `gh`. We also track the smaller [[github-manager listings on ClawHub|/skills/coding-agents/github-manager/]]."
      },
      {
        "heading": "Testing: what OpenClaw's own maintainers use",
        "content": "The OpenClaw repository keeps a `test-audit` skill in `.agents/skills/test-audit/`. It is a project skill for contributors to that codebase, not a bundled skill, so it isn't installed with OpenClaw; read it and adapt it. Its rules are worth copying into your own testing skill: a regression test must fail before the fix for the intended reason and pass after it; assertions that merely copy the code under test, or restate a type guarantee, are rejected; and low-value tests are removed by owner area, never by quota. Its authoring rule is blunt: \"A new function alone needs no new test.\"\n\nPair that standard with a procedure skill such as `@vincentjiang06/test-driven-development`, and run the coding agent in a disposable worktree so a bad change never touches your main checkout."
      },
      {
        "heading": "DevOps skills in brief",
        "content": "For infrastructure work, ClawHub's most used listings are command references: `@arnarsson/docker-essentials` (34,807 downloads; needs `docker`), `@thesethrose/vercel` (16,943; needs `vercel` and `curl`) and `@ivangdavila/k8s` (5,914; ClawHub verdict \"clean\") for debugging Kubernetes workloads and reviewing manifests. The bundled `healthcheck` skill audits and hardens the OpenClaw host itself: SSH, firewall, updates and gateway exposure.\n\nKeep production deploys behind a human approval whichever skill you use. The full category, with cloud and CI skills, is in [[the best OpenClaw DevOps and cloud skills|/articles/best-devops-cloud-skills-openclaw/]]."
      },
      {
        "heading": "Safe setup for coding skills",
        "content": "A coding skill turns the agent into something that can change your repository, so set limits before the first run. Check each new listing with `openclaw skills verify @owner/slug --card` and the [[safe install steps|/install/]], and use [[how to choose OpenClaw skills|/articles/how-to-choose-openclaw-skills/]] when two listings look alike.\n\n- Use a fine-grained GitHub token for the agent, scoped to named repositories.\n- Run `coding-agent` work in a disposable worktree, never in your main checkout.\n- Require a failing test before any fix is accepted.\n- Keep merge and deploy as human steps.\n- Run `openclaw security audit --deep` after adding skills that run commands.\n\nNew to how skills load and override each other? Start with [[what OpenClaw skills are|/articles/what-are-openclaw-skills/]].",
        "code": "openclaw skills install @wpank/code-review\nopenclaw skills install @ivangdavila/git\nopenclaw skills check\nopenclaw security audit --deep"
      },
      {
        "heading": "FAQ: OpenClaw coding skills",
        "content": "**What is the best OpenClaw skill for coding?**\nThe bundled `github` skill for repository work and the opt-in `coding-agent` skill for delegating changes to Claude Code, Codex or OpenCode. Add `@wpank/code-review` for structured reviews.\n\n**Does OpenClaw have a GitHub skill?**\nYes, it ships one. The bundled `github` skill uses the `gh` CLI for issues, pull requests, CI logs, reviews and releases. Install and authenticate `gh` to activate it.\n\n**How do I enable the coding-agent skill?**\nSet `skills.entries.coding-agent.enabled` to `true` in `~/.openclaw/openclaw.json`, install and authenticate `claude`, `codex` or `opencode`, then run `openclaw skills check`.\n\n**Can OpenClaw review pull requests?**\nYes. The `github` skill reads the diff and posts comments through `gh`; a review skill such as `@wpank/code-review` gives the review a consistent checklist and severity levels.\n\n**Is there an OpenClaw skill for writing tests?**\n`@vincentjiang06/test-driven-development` enforces failing-test-first work. OpenClaw's maintainers use a `test-audit` skill in their own repository that you can adapt.\n\n**Which OpenClaw skills help with DevOps?**\n`@arnarsson/docker-essentials`, `@thesethrose/vercel` and `@ivangdavila/k8s` on ClawHub, plus the bundled `healthcheck` skill for hardening the OpenClaw host."
      }
    ],
    "guide": {
      "keyTakeaways": [
        "OpenClaw ships `github`, `gh-issues` and `coding-agent`; install `gh` or a coding CLI to activate them.",
        "`coding-agent` is opt-in: set `skills.entries.coding-agent.enabled: true`.",
        "Add ClawHub procedure skills for review, Git, TDD and refactoring; they change how the agent works, not what it can reach.",
        "Give the agent a fine-grained GitHub token; hosted connectors hand OAuth access to a third party.",
        "Keep merges and deploys as human steps."
      ],
      "decisionTitle": "What to set up first",
      "decisions": [
        {
          "label": "I want the agent to triage issues and PRs",
          "action": "Install and authenticate `gh`; the bundled `github` skill activates."
        },
        {
          "label": "I want reviews that follow a checklist",
          "action": "Install `@wpank/code-review`."
        },
        {
          "label": "I want the agent to write code",
          "action": "Enable `coding-agent` with Claude Code, Codex or OpenCode in a disposable worktree."
        },
        {
          "label": "I want fewer, better tests",
          "action": "Adapt OpenClaw's `test-audit` rules and add `@vincentjiang06/test-driven-development`."
        },
        {
          "label": "I can't install gh",
          "action": "Consider `@byungkyu/github-api` (Maton) and accept the hosted OAuth trade-off."
        }
      ],
      "checklist": [
        "Run `openclaw skills check` to see which bundled coding skills are ready.",
        "Create a fine-grained GitHub token for the agent.",
        "Enable `coding-agent` only after review and triage work.",
        "Verify each ClawHub skill with `openclaw skills verify @owner/slug --card`.",
        "Install with the owner prefix.",
        "Run `openclaw security audit --deep` after adding command-running skills."
      ],
      "sources": [
        {
          "label": "OpenClaw docs: Skills (config overrides, coding-agent opt-in)",
          "url": "https://docs.openclaw.ai/tools/skills"
        },
        {
          "label": "OpenClaw docs: Skills config",
          "url": "https://docs.openclaw.ai/tools/skills-config"
        },
        {
          "label": "GitHub: bundled coding-agent skill",
          "url": "https://github.com/openclaw/openclaw/tree/main/skills/coding-agent"
        },
        {
          "label": "GitHub: test-audit skill in openclaw/openclaw",
          "url": "https://github.com/openclaw/openclaw/tree/main/.agents/skills/test-audit"
        },
        {
          "label": "ClawHub: code-review by wpank",
          "url": "https://clawhub.ai/wpank/skills/code-review"
        },
        {
          "label": "ClawHub: git by ivangdavila",
          "url": "https://clawhub.ai/ivangdavila/skills/git"
        },
        {
          "label": "ClawHub: github by steipete",
          "url": "https://clawhub.ai/steipete/skills/github"
        }
      ]
    },
    "skills": [],
    "videos": []
  },
  "openclaw-slack-skill": {
    "title": "OpenClaw Slack Skill: Setup, Scopes and Safe Use (2026)",
    "metaTitle": "OpenClaw Slack Skill & Integration: Setup and Scopes",
    "metaDescription": "Connect OpenClaw to Slack: the official plugin and its built-in slack skill, the steipete/slack listing, tokens, scopes, allowlists and safety settings.",
    "heroDescription": "How OpenClaw really works with Slack: the official Slack plugin, the slack and block-kit skills it ships, what the popular steipete/slack ClawHub listing adds, and the tokens, scopes and allowlists to set before the bot reads a single channel.",
    "updatedDate": "2026-12-18",
    "readTime": "6 min read",
    "sections": [
      {
        "heading": "The short answer",
        "content": "OpenClaw connects to Slack through its official **Slack plugin** (`openclaw plugins install @openclaw/slack`), not through a ClawHub skill. The plugin turns Slack into a channel for DMs and channels, and it ships its own `slack` and `block-kit` skills, which load once `channels.slack` is configured. The popular ClawHub listing `@steipete/slack` (55,416 downloads) is an older instruction file for the same actions; you don't need it.\n\nThe table compares the plugin with the Slack skills you will find on [[ClawHub|/glossary/what-is-clawhub/]], with figures checked on 18 December 2026.",
        "table": {
          "caption": "Ways to use Slack with OpenClaw",
          "headers": [
            "Option",
            "What it is",
            "Use it when",
            "Credentials"
          ],
          "rows": [
            [
              "Slack plugin + built-in `slack`/`block-kit` skills",
              "Official channel: the agent reads and replies in Slack",
              "You want to talk to your agent in Slack (most people)",
              "Bot token + app token (Socket Mode) or signing secret (HTTP)"
            ],
            [
              "`@steipete/slack`",
              "SKILL.md for reactions, pins, messages and member info via the older `slack` tool",
              "Reference only; the plugin's skill replaces it",
              "Uses the configured bot token"
            ],
            [
              "`@therohitdas/slack-personal`",
              "The `slk` CLI acting as you on macOS",
              "Personal reading and search from your desktop",
              "Your Slack desktop session"
            ],
            [
              "`@byungkyu/slack-api`",
              "Slack Web API through Maton's managed OAuth",
              "You can't run the plugin and accept a hosted connector",
              "Maton account"
            ],
            [
              "`@openclaw/slacrawl`",
              "Searches a local Slack archive",
              "Fast history search without live API calls",
              "`slacrawl` binary"
            ]
          ]
        }
      },
      {
        "heading": "Skill or channel: what you actually need",
        "content": "An OpenClaw **skill** is a `SKILL.md` file of instructions that tells the agent how and when to use a tool ([[what OpenClaw skills are|/articles/what-are-openclaw-skills/]]). A **channel** is a plugin that connects a messaging surface to the Gateway, with its own tokens, pairing and access rules. Chatting with your agent in Slack is a channel job; skills only shape what the agent does once it is there.\n\nThe Slack plugin bundles both halves. Its `slack` skill tells the agent to use the `message` tool with `channel: \"slack\"`, keep replies in the current thread, resolve exact message IDs before editing or deleting, and confirm unclear deletes. Its `block-kit` skill formats structured replies as native Slack blocks. For the wider distinction, see [[skills vs plugins vs MCP|/articles/openclaw-skills-vs-plugins-vs-mcp/]]."
      },
      {
        "heading": "Set up the Slack integration (Socket Mode)",
        "content": "Socket Mode is the default transport and needs no public URL. The steps from OpenClaw's Slack setup docs:\n\n1. Install the plugin: `openclaw plugins install @openclaw/slack`. It does nothing until the app and channel settings exist.\n2. At api.slack.com/apps choose **Create New App**, then **From a manifest**, pick your workspace and paste the Recommended or Minimal manifest from the docs.\n3. Under **Basic Information**, then **App-Level Tokens**, generate a token with the `connections:write` scope and copy it.\n4. Under **Install App**, install to the workspace and copy the **Bot User OAuth Token**.\n5. Put both tokens in the Gateway's environment and patch the config (below). Try `--dry-run` first.\n6. Start the Gateway with `openclaw gateway`, DM the bot, and approve the pairing code with `openclaw pairing approve slack <code>`.\n\nSlack DMs default to **pairing** mode, so nobody can talk to your agent until you approve them. For HTTP Request URLs, relay mode or Enterprise Grid, follow the matching docs page instead.",
        "code": "openclaw plugins install @openclaw/slack\n\nexport SLACK_APP_TOKEN=<app-level token>\nexport SLACK_BOT_TOKEN=<bot user OAuth token>\n\ncat > slack.socket.patch.json5 <<'JSON5'\n{\n  channels: {\n    slack: {\n      enabled: true,\n      mode: \"socket\",\n      appToken: { source: \"env\", provider: \"default\", id: \"SLACK_APP_TOKEN\" },\n      botToken: { source: \"env\", provider: \"default\", id: \"SLACK_BOT_TOKEN\" },\n      groupPolicy: \"allowlist\",\n      channels: { C12345678: { enabled: true, requireMention: true } },\n    },\n  },\n}\nJSON5\n\nopenclaw config patch --file ./slack.socket.patch.json5 --dry-run\nopenclaw config patch --file ./slack.socket.patch.json5\nopenclaw gateway"
      },
      {
        "heading": "Which Slack scopes OpenClaw needs",
        "content": "OpenClaw's docs offer two manifests. **Minimal** covers DMs, channels, private channels, mentions and the `/openclaw` slash command. **Recommended** matches the plugin's full feature set and adds files, reactions, pins, group DMs, custom emoji and user groups. Start with Minimal if your workspace policy restricts scopes, and add scopes only when you need the feature.",
        "table": {
          "caption": "Slack bot scopes in OpenClaw's manifests",
          "headers": [
            "Scopes",
            "What they allow",
            "In Minimal?"
          ],
          "rows": [
            [
              "`app_mentions:read`, `chat:write`, `commands`, `assistant:write`",
              "See @mentions, post replies, the `/openclaw` command, Agent View",
              "Yes"
            ],
            [
              "`channels:history`, `channels:read`, `groups:history`, `groups:read`",
              "Read public and private channels the bot is in",
              "Yes"
            ],
            [
              "`im:history`, `im:read`, `im:write`, `users:read`",
              "Direct messages and user lookups",
              "Yes"
            ],
            [
              "`mpim:history`, `mpim:read`, `mpim:write`",
              "Group DMs",
              "No (Recommended)"
            ],
            [
              "`files:read`, `files:write`",
              "Read attachments, upload files",
              "No (Recommended)"
            ],
            [
              "`reactions:read`, `reactions:write`, `pins:read`, `pins:write`",
              "Reactions and pins",
              "No (Recommended)"
            ],
            [
              "`emoji:read`, `usergroups:read`",
              "Custom emoji list, user groups",
              "No (Recommended)"
            ]
          ]
        }
      },
      {
        "heading": "Lock down who can talk to the agent",
        "content": "Access control lives under `channels.slack`. These are the settings that matter most:\n\n- **`dmPolicy`** defaults to `pairing`; `allowFrom` is the DM allowlist.\n- **`groupPolicy`** is `open`, `allowlist` or `disabled`. Use `allowlist` and list channels under `channels` by their stable ID (such as `C12345678`). Under an allowlist, channel names that fail to resolve are denied.\n- **`requireMention: true`** per channel makes the bot answer only when @mentioned.\n- The **`channels.slack.actions`** settings gate what the agent may do. The `channels` group (creating channels) is disabled by default; messages, reactions, pins, member info, emoji list and channel info are enabled. Turn off any group you don't need.\n- **User identity** (`postAs: \"user\"` with a `userToken`) makes the agent read and post as the person who authorised the app. The user token is read-only by default (`userTokenReadOnly: true`)."
      },
      {
        "heading": "The steipete/slack listing: what it does",
        "content": "`@steipete/slack` v1.0.0 (55,416 downloads, 160 stars, 1,517 installs; published 4 January 2026) tells the agent how to use a `slack` tool to react, list reactions, pin and unpin, send, edit and delete messages, and fetch member info and custom emoji, using the bot token OpenClaw is configured with. It does not connect Slack by itself. We read the SKILL.md; we have not run it.\n\nToday the same actions go through the plugin's `message` tool, and the plugin's own skill is also named `slack`. Installing the ClawHub listing adds a workspace skill called `slack`, and workspace skills outrank plugin skills, so it would **replace** the plugin's current instructions with older ones. Skip it unless you have a specific reason. Note also that `@rumengkai/slack-1` (1,472 downloads) repeats steipete's description word for word: install by owner, always."
      },
      {
        "heading": "Other Slack skills on ClawHub",
        "content": "These listings do something the plugin doesn't. Figures from ClawHub on 18 December 2026; we read each SKILL.md and have not run them. Check each with `openclaw skills verify @owner/slug --card` and follow the [[safe install steps|/install/]]. For other messaging and productivity picks, see [[OpenClaw skills by use case|/articles/best-openclaw-skills-by-use-case/]].",
        "table": {
          "caption": "Slack-related ClawHub skills (18 Dec 2026)",
          "headers": [
            "Skill (install as)",
            "What it does",
            "Watch out for",
            "Downloads · verdict"
          ],
          "rows": [
            [
              "`@byungkyu/slack-api`",
              "Messages, channels and search through Maton's managed OAuth",
              "Maton holds an OAuth connection to your workspace",
              "9,012 · none shown"
            ],
            [
              "`@hith3sh/slack-workspace`",
              "Messages, channels, files and reminders through ClawLink",
              "Needs the ClawLink plugin; ClawLink stores the OAuth token",
              "7,392 · clean"
            ],
            [
              "`@therohitdas/slack-personal`",
              "Read, send and search as yourself with the `slk` CLI",
              "macOS only; reuses your Slack desktop session, so it has your full user access",
              "4,232 · clean"
            ],
            [
              "`@devxoul/agent-slack`",
              "Send messages, read channels, manage reactions",
              "Needs the `agent-slack` binary",
              "1,725 · clean"
            ],
            [
              "`@openclaw/slacrawl`",
              "Search a local Slack archive; sync from desktop or API",
              "Needs `slacrawl` (Go install)",
              "1,704 · none shown"
            ]
          ]
        }
      },
      {
        "heading": "Safety checklist for Slack",
        "content": "Every Slack message the agent reads is untrusted input: anyone in an allowed channel can try [[prompt injection|/glossary/what-is-prompt-injection/]] by writing instructions the agent might follow. Limit who can reach it and what it can do:\n\n- Keep DM pairing on and approve people individually.\n- Use `groupPolicy: \"allowlist\"` with channel IDs and `requireMention: true`.\n- Disable action groups you don't use, especially deletes and channel creation.\n- Store tokens as environment SecretRefs, never in chat or committed files.\n- Avoid session-token skills on shared machines; they act with your full user access.\n- Run `openclaw security audit --deep` after setup.\n\nGateway exposure, sandboxing and host hardening are covered in our [[OpenClaw security guide|/articles/openclaw-security-guide/]]."
      },
      {
        "heading": "FAQ: OpenClaw and Slack",
        "content": "**Is there an OpenClaw Slack skill?**\nYes. The official Slack plugin ships a `slack` skill and a `block-kit` skill that load once `channels.slack` is configured. ClawHub also lists `@steipete/slack`, an older version of the same instructions.\n\n**How do I connect OpenClaw to Slack?**\nRun `openclaw plugins install @openclaw/slack`, create a Slack app from OpenClaw's manifest, copy the app-level and bot tokens, patch them into `channels.slack`, start the Gateway and approve your DM pairing code.\n\n**What Slack scopes does OpenClaw need?**\nThe Minimal manifest uses 12 bot scopes, including `app_mentions:read`, `chat:write`, `channels:history` and `im:history`. The Recommended manifest adds files, reactions, pins, group DMs, emoji and user groups.\n\n**Can OpenClaw post as me instead of a bot?**\nYes, with user identity: set `postAs: \"user\"` and a `userToken`. Other members then see messages from you, and the user token is read-only unless you change `userTokenReadOnly`.\n\n**Do I need steipete/slack from ClawHub?**\nNo. It would replace the plugin's newer `slack` skill in your workspace. Use it only as a reference.\n\n**Why doesn't my OpenClaw bot reply in a Slack channel?**\nUsually access rules: under `groupPolicy: \"allowlist\"` the channel must be listed by ID, and with `requireMention: true` you must @mention the bot. Also check the bot was invited to the channel."
      }
    ],
    "guide": {
      "keyTakeaways": [
        "Slack connects through the official plugin: `openclaw plugins install @openclaw/slack`.",
        "The plugin ships its own `slack` and `block-kit` skills; `@steipete/slack` would override them with older instructions.",
        "Socket Mode needs an app-level token (`connections:write`) and a bot token; no public URL.",
        "Start with the Minimal manifest's 12 bot scopes and add more only for features you use.",
        "Keep DM pairing on, allowlist channels by ID, require mentions and disable unused action groups."
      ],
      "decisionTitle": "Pick your Slack setup",
      "decisions": [
        {
          "label": "I want to chat with my agent in Slack",
          "action": "Install the Slack plugin and use Socket Mode."
        },
        {
          "label": "My workspace restricts scopes",
          "action": "Use the Minimal manifest."
        },
        {
          "label": "I want the agent to post as me",
          "action": "Configure user identity (`postAs: \"user\"`, `userToken`), read-only first."
        },
        {
          "label": "I only need to search old messages",
          "action": "Use `@openclaw/slacrawl` against a local archive."
        },
        {
          "label": "I found steipete/slack on ClawHub",
          "action": "Skip it; the plugin's built-in skill is current."
        }
      ],
      "checklist": [
        "Install `@openclaw/slack` and create the app from OpenClaw's manifest.",
        "Generate the app-level token with `connections:write`.",
        "Store tokens as environment SecretRefs.",
        "Run `openclaw config patch --dry-run` before applying.",
        "Set `groupPolicy: \"allowlist\"` with channel IDs and `requireMention: true`.",
        "Approve DM pairing codes one person at a time.",
        "Run `openclaw security audit --deep`."
      ],
      "sources": [
        {
          "label": "OpenClaw docs: Slack",
          "url": "https://docs.openclaw.ai/channels/slack"
        },
        {
          "label": "OpenClaw docs: Slack setup",
          "url": "https://docs.openclaw.ai/channels/slack/setup"
        },
        {
          "label": "OpenClaw docs: Slack manifest and scopes",
          "url": "https://docs.openclaw.ai/channels/slack/manifest-and-scopes"
        },
        {
          "label": "OpenClaw docs: Slack access control",
          "url": "https://docs.openclaw.ai/channels/slack/access-control"
        },
        {
          "label": "GitHub: Slack plugin skills (slack, block-kit)",
          "url": "https://github.com/openclaw/openclaw/tree/main/extensions/slack/skills"
        },
        {
          "label": "ClawHub: slack by steipete",
          "url": "https://clawhub.ai/steipete/skills/slack"
        },
        {
          "label": "ClawHub: slack-personal by therohitdas",
          "url": "https://clawhub.ai/therohitdas/skills/slack-personal"
        }
      ]
    },
    "skills": [],
    "videos": []
  }
};
