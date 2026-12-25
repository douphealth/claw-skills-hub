// How-to and guide rewrites (18 Dec 2026). OpenClaw facts from docs.openclaw.ai (tools/skills, tools/skills-config, cli/skills,
// cli/agents, concepts/multi-agent, tools/subagents, concepts/soul, concepts/agent-workspace, cli/doctor/checks, clawhub/*) and
// agentskills.io/specification. Registry figures from https://clawhub.ai/api/v1/skills/<slug>?owner=<handle> on 2026-12-18.
// We read each featured SKILL.md; we did not install or run the skills.
import type { ArticleRewrite } from "./decemberArticleRewritesPart1";

export const decemberArticleRewritesPart8: Record<string, ArticleRewrite> = {
  "how-to-install-openclaw-skills": {
    title: "How to Install OpenClaw Skills: Commands, Paths & Updates",
    metaTitle: "How to Install OpenClaw Skills (2026): Commands & Paths",
    metaDescription: "Install OpenClaw skills with openclaw skills install @owner/slug: search ClawHub from the terminal, verify first, find the files, update or remove them.",
    heroDescription: "The concise reference for installing OpenClaw skills: search ClawHub from the terminal, verify a release, install with the owner prefix, find where the files land, and update, disable or remove them later. Includes Git and local-folder installs.",
    updatedDate: "2026-12-18",
    readTime: "8 min read",
    sections: [
      {
        heading: "The short answer",
        content: "Install OpenClaw skills with the built-in CLI in three steps: **search**, **verify**, **install**. `openclaw skills search \"weather\"` finds listings on [[ClawHub|/glossary/what-is-clawhub/]], `openclaw skills verify @owner/slug --card` prints ClawHub's scan result, and `openclaw skills install @owner/slug` copies the skill into your active workspace's `skills/` folder. Always include the `@owner/` prefix: several publishers can use the same slug.\n\nThe skill is picked up on your next message because file watching is on by default. Check it with `openclaw skills info <name>`. New to [[OpenClaw skills|/articles/what-are-openclaw-skills/]]? The steps below take you from search to a verified install; for installing OpenClaw itself, see the [[full install guide|/install/]]. This page is the command reference.",
        table: {
          caption: "The four install sources OpenClaw supports",
          headers: ["Source", "Command", "Trust state", "`openclaw skills update` works?"],
          rows: [
            ["ClawHub (native)", "`openclaw skills install @owner/slug`", "Scanned by ClawHub; malicious or blocked community releases are refused", "Yes"],
            ["skills.sh listing via ClawHub", "`openclaw skills install skills-sh:owner/repo/slug`", "Shown as **Not scanned by ClawHub**", "Tracked, but stays unscanned"],
            ["Git repository", "`openclaw skills install git:owner/repo@main`", "Unmanaged: you review it", "No; reinstall to refresh"],
            ["Local folder", "`openclaw skills install ./path/to/skill --as my-skill`", "Unmanaged: you review it", "No; reinstall to refresh"],
          ],
        },
      },
      {
        heading: "How to search for OpenClaw skills from the terminal",
        content: "`openclaw skills search` queries ClawHub directly. Give it a query, or run it with no query to browse ClawHub's **Trending** feed, the closest thing to an OpenClaw skills catalog in the terminal. Add `--limit` to cap results and `--json` for scripts. The full community catalog is browsable on clawhub.ai, where each listing shows its owner, version, downloads, stars and security audit.\n\n**Read the owner, not just the name.** Searching \"weather\" on 18 Dec 2026 returned `@steipete/weather` (176,198 downloads, 432 stars) plus at least two other listings that reuse its exact description. Copies may be harmless forks or not; install the one whose SKILL.md you actually read.\n\n**Community vs official.** Community skills go through ClawHub's release-trust check before download. Official ClawHub publishers and the skills bundled with OpenClaw skip that check. \"Community skill\" just means anyone can publish it; it says nothing about quality, so verify each one.",
        code: "openclaw skills search \"calendar\"          # search by keyword\nopenclaw skills search                     # no query: ClawHub Trending feed\nopenclaw skills search \"pdf\" --limit 20 --json",
      },
      {
        heading: "Verify a skill before you install it",
        content: "Two checks take under a minute and catch most bad installs:\n\n1. `openclaw skills verify @owner/slug --card` prints ClawHub's generated Skill Card. It exits non-zero when ClawHub returns a failed decision. Without `--card` you get the full `clawhub.skill.verify.v1` JSON, including scanner reports when ClawHub kept them.\n2. Read the files. The listing page shows them, or use the standalone ClawHub CLI (`npm i -g clawhub`): `clawhub inspect @owner/slug --files` lists the files and `clawhub inspect @owner/slug --file SKILL.md` prints the instructions without installing anything.\n\nClawHub's audit status reads `Pass`, `Review`, `Warn`, `Malicious`, `Pending` or `Error`. Do not install `Malicious`, read every finding on `Review` or `Warn`, and do not use `--force-install`: it installs a GitHub-backed skill *before* ClawHub's scan finishes. For the full threat model, read [[are OpenClaw skills safe|/articles/openclaw-skills-security/]].",
      },
      {
        heading: "Install a skill: flags and where the files land",
        content: "By default `install`, `update` and `verify` target the **active workspace** `skills/` directory. With the default workspace that is `~/.openclaw/workspace/skills/<slug>/`. ClawHub installs also write `.clawhub/lock.json` in the workspace and `.clawhub/origin.json` inside the skill folder, which `update` and `verify` use to know which registry and version you installed.\n\nAfter installing, the watcher rescans and existing sessions see the skill on their next turn. If you turned `skills.load.watch` off, start a new session with `/new` or run `openclaw gateway restart`. Confirm with `openclaw skills list`, then `openclaw skills check` if it is listed but not ready.",
        code: "openclaw skills verify @steipete/weather --card\nopenclaw skills install @steipete/weather\nopenclaw skills info weather      # confirm it loaded\nopenclaw skills check             # missing binaries, env vars or config?",
        table: {
          caption: "openclaw skills install options",
          headers: ["Flag", "Effect"],
          rows: [
            ["(none)", "Installs into the active workspace `skills/` folder for the current agent"],
            ["`--global`", "Installs into the shared managed folder `~/.openclaw/skills` for all local agents (still subject to agent allowlists); cannot be combined with `--agent`"],
            ["`--agent <id>`", "Targets one configured agent's workspace"],
            ["`--version <version>`", "Pins a ClawHub version you inspected (ClawHub refs only)"],
            ["`--force`", "Overwrites an existing workspace skill folder with the same slug"],
            ["`--as <slug>`", "Renames a Git or local install"],
          ],
        },
      },
      {
        heading: "Install from a local folder or Git",
        content: "Point `install` at a directory whose root contains `SKILL.md`: `openclaw skills install ./my-skill`, or `openclaw skills install .` from inside the skill folder. For Git, use `git:owner/repo` or `git:owner/repo@ref`; branch refs may contain slashes. The install slug comes from the `name` field in the frontmatter, then the folder or repo name.\n\nBoth fail before copying anything if the root `SKILL.md` has no frontmatter `description` or exceeds `skills.limits.maxSkillFileBytes`. The source folder must not contain the destination `skills/` directory, so a `SKILL.md` sitting at the workspace root has to move into its own folder first. npm package specs and zip paths are not supported. To write your own skill, see [[how to create OpenClaw skills|/articles/how-to-create-openclaw-skills/]].",
      },
      {
        heading: "Update, disable or remove a skill",
        content: "`openclaw skills update` only updates ClawHub-tracked installs. It keeps your local edits unless you add `--force`. OpenClaw has no `skills uninstall` command; the docs send you to the standalone ClawHub CLI, which asks before deleting the folder and its lockfile entry. Git and local installs are not tracked: delete the folder from the skill root, and the watcher picks up the removal.",
        table: {
          caption: "Managing installed skills",
          headers: ["Task", "Command"],
          rows: [
            ["Update one skill", "`openclaw skills update @owner/slug`"],
            ["Update everything in the workspace", "`openclaw skills update --all` (add `--global` for shared skills)"],
            ["Turn a skill off but keep it", "`openclaw config set skills.entries.<name>.enabled false`"],
            ["Remove a ClawHub skill", "`clawhub uninstall @owner/slug` (after `npm i -g clawhub`)"],
            ["Remove a shared (`--global`) skill", "`clawhub --workdir ~/.openclaw uninstall @owner/slug`"],
            ["See what is ready and visible", "`openclaw skills check`"],
          ],
        },
      },
      {
        heading: "Common install mistakes",
        content: "- **Old `npx clawhub@latest install <slug>` instructions.** Older guides used this. The OpenClaw docs install through `openclaw skills install @owner/slug`; the `clawhub` CLI is for publishing, inspecting and removing.\n- **Bare slugs.** `openclaw skills install weather` may resolve to a different publisher than the one you read about.\n- **Wrong workspace.** Commands resolve the workspace from `--agent`, then your current directory, then the default agent. Run from the right place or pass `--agent`.\n- **Expecting it to work while it is still unready.** A listed skill with missing binaries or env vars is installed but not usable; `openclaw skills check` names what is missing. More fixes: [[skill not loading|/articles/openclaw-skill-not-loading-fixes/]].",
      },
      {
        heading: "FAQ: installing OpenClaw skills",
        content: "**How do I search for OpenClaw skills from the terminal?**\nRun `openclaw skills search \"<keyword>\"`. With no keyword it shows ClawHub's Trending feed. Add `--json` for machine-readable output.\n\n**Where are OpenClaw skills installed?**\nIn the active workspace's `skills/` folder, `~/.openclaw/workspace/skills/<slug>/` by default. `--global` installs to `~/.openclaw/skills` for all local agents.\n\n**Do I need to restart OpenClaw after installing a skill?**\nNo. The watcher is on by default, and existing sessions see the skill on their next turn. If watching is off, use `/new` or `openclaw gateway restart`.\n\n**How do I uninstall an OpenClaw skill?**\nInstall the ClawHub CLI with `npm i -g clawhub` and run `clawhub uninstall @owner/slug`. To keep the files but stop the skill loading, set `skills.entries.<name>.enabled` to `false`.\n\n**Is there an OpenClaw skills catalog?**\nClawHub is the public registry. Browse it on clawhub.ai or run `openclaw skills search` with no query. Our [[best OpenClaw skills|/articles/best-openclaw-skills-2026/]] list covers the ones worth installing first.",
      },
    ],
    guide: {
      keyTakeaways: [
        "The install command is `openclaw skills install @owner/slug`; always keep the owner prefix.",
        "`openclaw skills search` finds skills from the terminal; with no query it shows ClawHub's Trending feed.",
        "Run `openclaw skills verify @owner/slug --card` before installing; never use `--force-install` on an unscanned skill.",
        "Skills land in `<workspace>/skills/` (default `~/.openclaw/workspace/skills/`), or `~/.openclaw/skills` with `--global`.",
        "Update with `openclaw skills update`; remove ClawHub installs with `clawhub uninstall @owner/slug`.",
      ],
      decisionTitle: "Which install route do you need?",
      decisions: [
        { label: "The skill is on ClawHub", action: "Verify with `--card`, then `openclaw skills install @owner/slug`." },
        { label: "Every agent on this machine should get it", action: "Add `--global`, then limit it per agent with allowlists." },
        { label: "It lives in a Git repo", action: "Read the repo, then `openclaw skills install git:owner/repo@<tag-or-commit>`." },
        { label: "You wrote it yourself", action: "`openclaw skills install ./my-skill`, or save it straight into `<workspace>/skills/`." },
      ],
      checklist: [
        "Search and note the exact `@owner/slug`.",
        "Run `openclaw skills verify @owner/slug --card`.",
        "Read SKILL.md and any scripts before installing.",
        "Install, then run `openclaw skills info <name>`.",
        "Run `openclaw skills check` and fix missing requirements.",
        "Update tracked skills with `openclaw skills update --all` on a schedule you control.",
      ],
      sources: [
        { label: "OpenClaw docs: openclaw skills CLI", url: "https://docs.openclaw.ai/cli/skills" },
        { label: "OpenClaw docs: Skills (installing from ClawHub, refresh)", url: "https://docs.openclaw.ai/tools/skills" },
        { label: "OpenClaw docs: ClawHub CLI", url: "https://docs.openclaw.ai/clawhub/cli" },
        { label: "OpenClaw docs: ClawHub security audits", url: "https://docs.openclaw.ai/clawhub/security-audits" },
        { label: "ClawHub: weather by steipete", url: "https://clawhub.ai/steipete/skills/weather" },
      ],
    },
    skills: [],
    videos: [],
  },

  "getting-started-openclaw-skills-beginner": {
    title: "Getting Started with OpenClaw Skills: A Beginner's Guide",
    metaTitle: "OpenClaw Skills for Beginners: Getting Started (2026)",
    metaDescription: "New to OpenClaw skills? What a skill is, three low-risk skills to install first, what self-improvement and Blender skills really do, and a first-week plan.",
    heroDescription: "A plain-English start with OpenClaw skills: what a skill is, the checks to run before your first install, three low-risk skills to try, what the popular self-improvement skill actually writes, and a seven-day plan that adds one capability at a time.",
    updatedDate: "2026-12-18",
    readTime: "8 min read",
    sections: [
      {
        heading: "The short answer",
        content: "An OpenClaw skill is a folder with a `SKILL.md` file that teaches your agent one task: when to do it and which tools to use. To start, confirm OpenClaw runs (`openclaw --version`), see what you already have (`openclaw skills list`), then install **one** low-risk skill from ClawHub, test it, and only then add the next. The three below are good first picks because they need little or no access.\n\nWe read each SKILL.md; we have not installed or run them. Download counts come from ClawHub on 18 Dec 2026 and are not a quality score.",
        table: {
          caption: "Three low-risk first skills (ClawHub, 18 Dec 2026)",
          headers: ["Skill (install as)", "What it teaches", "Needs", "Downloads · stars · ClawHub verdict"],
          rows: [
            ["`@steipete/weather` v1.0.0", "Current weather and forecasts from wttr.in, with Open-Meteo as fallback", "`curl`; no API key", "176,198 · 432 · none shown"],
            ["`@spclaudehome/skill-vetter` v1.0.0", "A checklist the agent runs before installing any other skill: source, red flags, permission scope, risk level", "Nothing extra (instructions only)", "287,549 · 1,321 · none shown"],
            ["`@pskoett/self-improving-agent` v4.0.5", "Logs errors and corrections to `.learnings/` and reuses them before big tasks", "Nothing extra; optional hook", "499,770 · 4,029 · none shown"],
          ],
        },
      },
      {
        heading: "What a skill is, and what it is not",
        content: "A skill is instructions, not a new power. The `SKILL.md` frontmatter gives a `name` and a one-line `description`; the body tells the agent how to do the job. OpenClaw lists each eligible skill in the system prompt (about 24 tokens plus its name, description and path), and the agent reads the full file only when the task matches. The [[guide to what OpenClaw skills are|/articles/what-are-openclaw-skills/]] covers load order and formats.\n\nThree things beginners often get wrong:\n\n- **A skill does not grant tools.** If it says \"run curl\", the agent still needs the `exec` tool and `curl` installed.\n- **Installed is not the same as ready.** `openclaw skills check` separates *inventory* (found), *readiness* (requirements met) and *visibility* (exposed to this agent).\n- **Third-party skills are untrusted code.** OpenClaw's docs say to read them before enabling. That is why your second skill should be a vetting checklist.",
      },
      {
        heading: "Before your first install: five checks",
        content: "1. `openclaw --version` prints a version: OpenClaw is installed. If not, use the [[install guide|/install/]].\n2. `openclaw doctor` reports no errors for the Gateway, config or skills.\n3. `openclaw skills list` works and shows the bundled skills.\n4. You know your workspace. The default is `~/.openclaw/workspace`, and skills you install land in its `skills/` folder.\n5. Your workspace is backed up in a private Git repo, as OpenClaw's docs recommend. Then any file a skill changes shows up in `git diff`.",
        code: "openclaw --version\nopenclaw doctor\nopenclaw skills list\nopenclaw skills verify @steipete/weather --card\nopenclaw skills install @steipete/weather\nopenclaw skills info weather",
      },
      {
        heading: "Your first three skills, in order",
        content: "**1. Weather (prove the loop works).** `@steipete/weather` only runs `curl` against two free weather services, so it is a safe way to see install → load → use end to end. Ask \"weather in Lisbon tomorrow?\" and check that the answer cites wttr.in or Open-Meteo. One detail: it declares its `curl` requirement in the legacy `metadata.clawdbot` block, which current OpenClaw ignores. It still loads, but OpenClaw cannot warn you if `curl` is missing.\n\n**2. Skill Vetter (build the habit).** `@spclaudehome/skill-vetter` makes the agent check a skill's source, read every file and flag red flags (unknown URLs, credential requests, base64, access to `SOUL.md` or `MEMORY.md`) before you install it. It supplements ClawHub's own scan; it does not replace reading the code yourself.\n\n**3. Self-improving agent (make mistakes stick).** Install it only after the first two work. It writes files in your workspace, explained below.\n\nInstall each one with its owner prefix, following the [[step-by-step install guide|/articles/how-to-install-openclaw-skills/]] if you want screenshots, and the [[install command reference|/articles/how-to-install-openclaw-skills/]] for every flag.",
      },
      {
        heading: "The OpenClaw self-improvement skill, explained",
        content: "The most downloaded \"self-improvement\" skill is `@pskoett/self-improving-agent` (499,770 downloads, MIT-0). It creates `.learnings/LEARNINGS.md`, `ERRORS.md` and `FEATURE_REQUESTS.md`, logs failed commands and your corrections, and reviews relevant entries before major tasks. It then **promotes** recurring lessons into your workspace files: workflow rules into `AGENTS.md`, tool gotchas into `TOOLS.md`, behavioural patterns into `SOUL.md`. The SKILL.md tells the agent not to log secrets, and its hook is opt-in.\n\nPromotion is the part to control. `SOUL.md` and `AGENTS.md` are loaded into every session, so a bad promotion changes every future conversation. Tell the agent to *propose* promotions and show the diff before writing, and keep the workspace in Git. A similar alternative, `@ivangdavila/self-improving` (217,908 downloads, ClawHub verdict \"clean\"), lists `AGENTS.md`, `SOUL.md` and `HEARTBEAT.md` among the files it may touch. OpenClaw also has a built-in route, **Skill Workshop**, where the agent saves its own skills with change history and undo (`openclaw skills workshop list`).",
      },
      {
        heading: "Are there OpenClaw Blender skills?",
        content: "Yes, a handful exist on ClawHub. Two of the most downloaded on 18 Dec 2026:",
        table: {
          caption: "Blender skills on ClawHub (18 Dec 2026)",
          headers: ["Skill", "What it is", "Watch out for", "Downloads · verdict"],
          rows: [
            ["`@ivangdavila/blender` v1.0.0", "Instruction-only tips: apply transforms, modifier order, normals, UV seams, export settings for game engines", "Nothing to run; advice only", "5,765 · none shown"],
            ["`@flayzz/blender-mcp` v1.0.0", "Bridge to a running Blender via MCP: query the scene, create objects, apply materials, run custom `bpy` code", "Runs arbitrary Python inside Blender; instructions are partly in French", "4,271 · clean"],
          ],
        },
      },
      {
        heading: "A first-week plan",
        content: "Add one capability a day and keep each one only if it passes a small test. Our [[best OpenClaw skills list|/articles/best-openclaw-skills-2026/]] suggests what to add after week one.",
        table: {
          caption: "Seven days, one skill at a time",
          headers: ["Day", "Do this", "Done when"],
          rows: [
            ["1", "Run the five checks; back up the workspace to Git", "`openclaw doctor` is clean"],
            ["2", "Install `@steipete/weather`", "A forecast question gets a sourced answer"],
            ["3", "Install `@spclaudehome/skill-vetter`; vet one skill you are curious about", "You get a vetting report with a risk level"],
            ["4", "Install `@pskoett/self-improving-agent`; tell it to ask before promoting", "A correction appears in `.learnings/LEARNINGS.md`"],
            ["5", "Write a 10-line skill of your own in `<workspace>/skills/`", "`openclaw skills info <name>` shows it"],
            ["6", "Install one skill for your real work, after vetting it", "It saves you one manual step"],
            ["7", "Review: `openclaw skills check` and `git diff` on the workspace", "You can explain every skill and every changed file"],
          ],
        },
      },
      {
        heading: "Beginner mistakes to skip",
        content: "- Installing ten skills on day one. Each one adds prompt text and makes failures hard to trace.\n- Dropping the owner prefix. Many skills have look-alike copies.\n- Pasting API keys into a SKILL.md. Use `skills.entries.<name>.apiKey` or environment variables instead.\n- Letting a skill rewrite `SOUL.md` silently. Ask for a diff every time.\n- Building from scratch first. Check ClawHub before writing your own, then follow [[how to create OpenClaw skills|/articles/how-to-create-openclaw-skills/]] for anything missing. Read [[OpenClaw skills security|/articles/openclaw-skills-security/]] before you install anything that needs credentials.",
      },
      {
        heading: "FAQ: getting started with OpenClaw skills",
        content: "**What is the easiest OpenClaw skill to start with?**\nA read-only one with no API key, such as `@steipete/weather`. It only needs `curl`, so you can test install, loading and use without granting access to anything important.\n\n**What is the OpenClaw self-improvement skill?**\nUsually `@pskoett/self-improving-agent`. It logs errors and corrections to `.learnings/` files and promotes recurring lessons into `AGENTS.md`, `TOOLS.md` and `SOUL.md`. Have it ask before promoting.\n\n**Are there Blender skills for OpenClaw?**\nYes. `@ivangdavila/blender` is advice only; `@flayzz/blender-mcp` controls a running Blender through MCP and can run Python, so review it first.\n\n**How many skills should a beginner install?**\nOne at a time. Add the next only after the previous one passes a test, and remove anything you no longer use.\n\n**Do I need to code to use OpenClaw skills?**\nNo. Installing and using skills takes a few commands. Writing a basic skill is a Markdown file with a name, a description and instructions.",
      },
    ],
    guide: {
      keyTakeaways: [
        "A skill is a `SKILL.md` folder of instructions; it does not grant tools by itself.",
        "Start with one low-risk skill (`@steipete/weather`) to prove install, load and use.",
        "Add `@spclaudehome/skill-vetter` second so vetting becomes a habit.",
        "The self-improvement skill writes `.learnings/` and can promote lessons into `SOUL.md`; make it ask first.",
        "Back up your workspace to Git so every change a skill makes is visible and reversible.",
      ],
      decisionTitle: "Where should you start?",
      decisions: [
        { label: "OpenClaw is not installed yet", action: "Follow the install guide, then run `openclaw doctor`." },
        { label: "I want to see a skill work in 5 minutes", action: "Install `@steipete/weather` and ask for a forecast." },
        { label: "I want my agent to learn from mistakes", action: "Install `@pskoett/self-improving-agent` and tell it to propose promotions." },
        { label: "I need a skill nobody has published", action: "Write a short SKILL.md in `<workspace>/skills/<name>/`." },
      ],
      checklist: [
        "`openclaw --version` and `openclaw doctor` pass.",
        "Workspace backed up in a private Git repo.",
        "Install one skill at a time, with its `@owner/` prefix.",
        "Run `openclaw skills verify @owner/slug --card` first.",
        "Test each skill with one real request.",
        "Review `git diff` after any skill that writes files.",
      ],
      sources: [
        { label: "OpenClaw docs: Skills", url: "https://docs.openclaw.ai/tools/skills" },
        { label: "OpenClaw docs: Agent workspace (file map, Git backup)", url: "https://docs.openclaw.ai/concepts/agent-workspace" },
        { label: "ClawHub: weather by steipete", url: "https://clawhub.ai/steipete/skills/weather" },
        { label: "ClawHub: skill-vetter by spclaudehome", url: "https://clawhub.ai/spclaudehome/skills/skill-vetter" },
        { label: "ClawHub: self-improving-agent by pskoett", url: "https://clawhub.ai/pskoett/skills/self-improving-agent" },
        { label: "ClawHub: blender by ivangdavila", url: "https://clawhub.ai/ivangdavila/skills/blender" },
        { label: "ClawHub: blender-mcp by flayzz", url: "https://clawhub.ai/flayzz/skills/blender-mcp" },
      ],
    },
    skills: [],
    videos: [],
  },

  "how-to-write-skill-md": {
    title: "How to Write a SKILL.md: Field-by-Field Format Reference",
    metaTitle: "How to Write SKILL.md: Format Reference & Examples (2026)",
    metaDescription: "Every SKILL.md field OpenClaw and ClawHub read: name, description, invocation flags, metadata.openclaw gating, envVars and body layout, with examples.",
    heroDescription: "The field-by-field reference for OpenClaw's SKILL.md: what each frontmatter key does, which ones OpenClaw reads versus ClawHub, how gating with metadata.openclaw works, how to lay out the body, and how to validate the file before you ship it.",
    updatedDate: "2026-12-18",
    readTime: "9 min read",
    sections: [
      {
        heading: "The short answer",
        content: "A SKILL.md is YAML frontmatter plus a Markdown body. OpenClaw needs only two fields: `name` (lowercase letters, digits and hyphens, matching the folder) and `description` (one line, under 160 characters). Everything else is optional: invocation flags, `metadata.openclaw` gating that hides the skill until its binaries, env vars or config exist, and registry metadata such as `version` and `envVars` that ClawHub uses. OpenClaw follows the open AgentSkills spec, so the same file works across [[OpenClaw skills|/articles/what-are-openclaw-skills/]] and other AgentSkills clients.\n\nThis page is the format reference. For the end-to-end workflow (folder, test, publish), see [[how to create OpenClaw skills|/articles/how-to-create-openclaw-skills/]].",
        code: "---\nname: release-notes\ndescription: Draft release notes from merged PRs since the last tag, grouped by type.\n---\n\n# Release notes\n\n1. Find the last tag with `git describe --tags --abbrev=0`.\n2. List merged PRs since that tag.\n3. Group them as Features, Fixes, Docs. One line each, with the PR number.\n4. Show the draft. Never publish or tag anything yourself.",
        table: {
          caption: "SKILL.md anatomy at a glance",
          headers: ["Part", "Required?", "Read by"],
          rows: [
            ["`name`", "Yes", "OpenClaw (skill name, slash command, allowlists), ClawHub"],
            ["`description`", "Yes", "OpenClaw prompt and slash discovery; ClawHub search summary"],
            ["Invocation flags (`user-invocable`, `disable-model-invocation`, `command-*`)", "No", "OpenClaw"],
            ["`metadata.openclaw` (gating, installers)", "No", "OpenClaw at load time; ClawHub security analysis"],
            ["`version`, `envVars`", "No", "ClawHub registry"],
            ["Markdown body", "In practice, yes", "The agent, when the skill is used"],
          ],
        },
      },
      {
        heading: "Frontmatter fields OpenClaw reads",
        content: "OpenClaw parses frontmatter as YAML first, then falls back to single-line `key: value` pairs if the YAML fails. The skill name and slash command come from `name`, not from the folder path, and agent allowlists match on it.\n\n**`name` rules (AgentSkills spec):** 1-64 characters, lowercase `a-z`, `0-9` and hyphens, no leading, trailing or double hyphen, same as the parent directory.\n\n**`description` rules:** the AgentSkills spec allows up to 1,024 characters, but OpenClaw asks for one line under 160 because every eligible skill's description is placed in the system prompt. Say what the skill does *and* when to use it.",
        table: {
          caption: "OpenClaw SKILL.md frontmatter fields",
          headers: ["Field", "Default", "What it does"],
          rows: [
            ["`name`", "(required)", "Unique slug; also the slash command (`/release-notes`)"],
            ["`description`", "(required)", "One line, under 160 characters; shown to the agent and in slash-command discovery"],
            ["`user-invocable`", "`true`", "Expose the skill as a user slash command"],
            ["`disable-model-invocation`", "`false`", "Keep it out of the model's prompt; still usable as a slash command"],
            ["`command-dispatch`", "(none)", "`tool`: the slash command skips the model and calls a registered tool"],
            ["`command-tool`", "(none)", "The tool to call when `command-dispatch: tool`"],
            ["`command-arg-mode`", "`raw`", "Forwards the raw arguments, command name and skill name to the tool"],
            ["`homepage`", "(none)", "URL shown as \"Website\" in the macOS Skills UI"],
          ],
        },
      },
      {
        heading: "Gating: metadata.openclaw",
        content: "`metadata.openclaw` is a JSON5 object in the frontmatter that decides whether a skill is **ready**. A skill without it is always eligible unless disabled. The block form below works because OpenClaw flattens nested metadata and re-parses it as JSON5. New sessions recheck binaries; existing sessions keep their snapshot.\n\n**The legacy trap.** OpenClaw no longer reads the pre-July 2026 `metadata.clawdbot` block: its gates and installer hints are ignored until you rename it to `metadata.openclaw`. ClawHub still accepts `clawdbot` as an alias for registry analysis, so a listing can look complete while the runtime ignores its gates. Example: `@steipete/weather` (176,198 downloads) still declares `requires.bins: [\"curl\"]` under `clawdbot`.",
        code: "---\nname: image-lab\ndescription: Generate or edit images through a provider-backed image workflow.\nmetadata:\n  {\n    \"openclaw\":\n      {\n        \"requires\": { \"bins\": [\"uv\"], \"env\": [\"GEMINI_API_KEY\"], \"config\": [\"browser.enabled\"] },\n        \"primaryEnv\": \"GEMINI_API_KEY\",\n        \"os\": [\"darwin\", \"linux\"],\n      },\n  }\n---",
        table: {
          caption: "metadata.openclaw keys",
          headers: ["Key", "Type", "Effect"],
          rows: [
            ["`requires.bins`", "string[]", "Every binary must be on `PATH` (checked on the host; sandboxes need it inside too)"],
            ["`requires.anyBins`", "string[]", "At least one must be on `PATH`"],
            ["`requires.env`", "string[]", "Each variable must exist in the process or via config"],
            ["`requires.config`", "string[]", "Each `openclaw.json` path must be truthy"],
            ["`os`", "`darwin` / `macos` / `linux` / `win32`", "Hard platform filter; `always` does not override it"],
            ["`always`", "boolean", "Include whenever `os` matches, skipping the `requires` checks"],
            ["`primaryEnv`", "string", "Env var tied to `skills.entries.<name>.apiKey`"],
            ["`skillKey`", "string", "Config key under `skills.entries` instead of `name`"],
            ["`install`", "object[]", "Installer specs for the macOS Skills UI: brew, node, go, uv, download"],
            ["`emoji`, `homepage`", "string", "Display in the macOS Skills UI"],
          ],
        },
      },
      {
        heading: "Registry fields ClawHub adds",
        content: "[[ClawHub|/glossary/what-is-clawhub/]] extracts metadata from the frontmatter when you publish, and its security analysis checks that **what you declare matches what the skill does**. If your script reads `TODOIST_API_KEY` but the frontmatter does not declare it, expect a metadata-mismatch finding.\n\n- `version`: semver; every publish creates a new version.\n- `metadata.openclaw.envVars`: per-variable entries with `name`, `required` and `description`. Put optional variables here with `required: false`, never in `requires.env`, which means \"cannot run without\".\n- Licence: everything on ClawHub is MIT-0. Do not add conflicting licence terms or pricing metadata; ClawHub has no paid skills.\n- File name: `SKILL.md` (or `skill.md`). Bundles are capped at 50 MB on ClawHub.",
        code: "---\nname: todoist-cli\ndescription: Manage Todoist tasks, projects and labels from the command line.\nversion: 1.2.0\nmetadata:\n  openclaw:\n    requires:\n      env: [TODOIST_API_KEY]\n      bins: [curl]\n    primaryEnv: TODOIST_API_KEY\n    envVars:\n      - name: TODOIST_API_KEY\n        required: true\n        description: Todoist API token.\n      - name: TODOIST_PROJECT_ID\n        required: false\n        description: Optional default project ID.\n---",
      },
      {
        heading: "How to structure the body",
        content: "The body has no fixed format, but agents follow short, ordered instructions best. A reliable layout is **When to use → Steps → Rules and stop conditions → Output format → Examples**. Keep the main file under about 500 lines (the AgentSkills spec recommends under 5,000 tokens) and move detail into `references/`, scripts into `scripts/` and templates into `assets/`.\n\nUse `{baseDir}` to point at files inside the skill folder, for example `{baseDir}/scripts/run.sh`. Keep references one level deep. When a skill is used through `skills_read`, instructions above 256 KiB are rejected, and companion files are limited to 256 KiB of UTF-8 text. If a script uses `exec`, never pass untrusted input into the command line. Before publishing, [[audit your SKILL.md|/articles/how-to-audit-skill-md/]] the way a reviewer would.",
        table: {
          caption: "Body sections that earn their place",
          headers: ["Section", "Put here", "Avoid"],
          rows: [
            ["When to use", "Triggers and non-triggers (\"NOT for one-line fixes\")", "Repeating the description"],
            ["Steps", "Numbered actions with exact commands", "Vague goals (\"be thorough\")"],
            ["Rules / stop conditions", "What needs human approval; what never to do", "Generic AI-persona prose"],
            ["Output format", "A template or table shape", "Unbounded free text"],
            ["Examples", "One input and the expected output", "Long transcripts"],
          ],
        },
      },
      {
        heading: "Validate the file before you rely on it",
        content: "Save the folder under `<workspace>/skills/<name>/`, then run the checks below. `openclaw skills lint` reports links to files that do not exist, with the file and line. For portable skills, the AgentSkills reference validator (`skills-ref validate ./my-skill`) checks naming and frontmatter.\n\nIf the skill still does not show up, work through our [[skill-not-loading fixes|/articles/openclaw-skill-not-loading-fixes/]]. For a short definition to share with teammates, see the [[SKILL.md glossary entry|/glossary/what-is-skill-md/]].",
        code: "openclaw skills info release-notes          # confirm it loaded\nopenclaw skills check                      # readiness: missing bins, env, config\nopenclaw skills lint                       # broken file references\nopenclaw agent --message \"draft release notes for this repo\"",
      },
      {
        heading: "FAQ: writing a SKILL.md",
        content: "**What fields are required in SKILL.md?**\nOnly `name` and `description`. `name` must be lowercase letters, digits and hyphens and match the folder; `description` should be one line under 160 characters for OpenClaw.\n\n**What is metadata.openclaw in SKILL.md?**\nA JSON5 object that gates the skill: required binaries, env vars, config paths, OS, plus `primaryEnv`, `skillKey` and installer specs. Unmet requirements make the skill unready instead of failing mid-task.\n\n**Does OpenClaw still read metadata.clawdbot?**\nNo. Since July 2026 OpenClaw ignores the `clawdbot` block, so its gates and installers do nothing. Rename it to `metadata.openclaw`.\n\n**How long should a SKILL.md be?**\nShort enough to read in one pass: aim for under about 500 lines and put detail in `references/`. Every eligible skill's name and description sits in the prompt, so keep the description tight.\n\n**Can I hide a skill from the model but keep the slash command?**\nYes. Set `disable-model-invocation: true`. It stays in the `$` picker and slash suggestions but is not placed in the model's prompt.",
      },
    ],
    guide: {
      keyTakeaways: [
        "Only `name` and `description` are required; the name must match the folder.",
        "Keep `description` to one line under 160 characters: it goes into every prompt.",
        "Use `metadata.openclaw.requires` so a skill is unready, not broken, when a dependency is missing.",
        "OpenClaw ignores legacy `metadata.clawdbot`; rename it to `metadata.openclaw`.",
        "Declare every env var the skill uses, or ClawHub flags a metadata mismatch.",
      ],
      decisionTitle: "Which fields does your skill need?",
      decisions: [
        { label: "Pure instructions, no tools", action: "`name` + `description` only." },
        { label: "Calls a CLI or API", action: "Add `metadata.openclaw.requires.bins` / `requires.env` and `primaryEnv`." },
        { label: "Should run only when the user asks", action: "Set `disable-model-invocation: true`." },
        { label: "Will be published to ClawHub", action: "Add `version`, `envVars` for optional variables, and a `homepage`." },
      ],
      checklist: [
        "`name` is lowercase, hyphenated and matches the folder.",
        "`description` is one line, under 160 characters, and says when to use the skill.",
        "Every binary, env var and config path is declared under `metadata.openclaw`.",
        "No `metadata.clawdbot` block left over.",
        "Body has steps, stop rules and an output format; long detail sits in `references/`.",
        "`openclaw skills info`, `check` and `lint` pass.",
      ],
      sources: [
        { label: "OpenClaw docs: Skills (SKILL.md format, gating)", url: "https://docs.openclaw.ai/tools/skills" },
        { label: "OpenClaw docs: Skills config", url: "https://docs.openclaw.ai/tools/skills-config" },
        { label: "OpenClaw docs: ClawHub skill format", url: "https://docs.openclaw.ai/clawhub/skill-format" },
        { label: "AgentSkills specification", url: "https://agentskills.io/specification" },
        { label: "OpenClaw docs: openclaw skills CLI (lint, check, info)", url: "https://docs.openclaw.ai/cli/skills" },
        { label: "ClawHub: weather by steipete (legacy metadata example)", url: "https://clawhub.ai/steipete/skills/weather" },
      ],
    },
    skills: [],
    videos: [],
  },

  "openclaw-skill-not-loading-fixes": {
    title: "OpenClaw Skill Not Loading or Blocked? How to Fix It",
    metaTitle: "OpenClaw Skill Not Loading or Blocked? Fixes (2026)",
    metaDescription: "Fix an OpenClaw skill that is missing, blocked or ignored: run openclaw skills check, then fix the path, frontmatter, requirements, config or allowlist.",
    heroDescription: "Why an OpenClaw skill does not show up, shows up as blocked, or loads but never gets used, and the exact command or config key that fixes each case. Covers gating requirements, disabled entries, allowlists, install policy and ClawHub moderation.",
    updatedDate: "2026-12-18",
    readTime: "9 min read",
    sections: [
      {
        heading: "The short answer",
        content: "Run `openclaw skills check`. It splits every skill problem into three layers: **inventory** (OpenClaw found the folder), **readiness** (declared binaries, env vars, config and OS are satisfied) and **visibility** (the selected agent is allowed to see it). Then run `openclaw skills info <name>` on the skill in question. Nearly every \"skill not loading\" case is one of: wrong folder, invalid frontmatter, an unmet requirement, `enabled: false` in config, an agent allowlist, or a session that started before the skill existed.",
        table: {
          caption: "Read the check output, then apply the fix",
          headers: ["Layer that fails", "What it means", "Fix"],
          rows: [
            ["Not in inventory", "OpenClaw never found a valid `SKILL.md`", "Move it under a skill root; fix the frontmatter"],
            ["Missing requirements", "Found, but a binary, env var, config path or OS check fails", "Install the binary or set the variable; `openclaw skills check` names it"],
            ["Disabled", "`skills.entries.<name>.enabled` is `false`", "Set it to `true` (see below)"],
            ["Blocked by bundled allowlist", "`skills.allowBundled` does not list this bundled skill", "Add it to the list, or remove the list"],
            ["Not visible to the agent", "An agent allowlist leaves it out", "Add it to `agents.entries.<id>.skills`"],
            ["Visible but unused", "Stale session snapshot, weak description, or hidden from the model", "`/new`; rewrite the description; check `disable-model-invocation`"],
          ],
        },
      },
      {
        heading: "Diagnose it in 60 seconds",
        content: "`skills list`, `skills check` and `skills info` work even when unrelated parts of your config are invalid, so you can inspect skills while repairing it. Add `--agent <id>` in multi-agent setups. Otherwise the CLI picks the agent from your current directory, then the default agent, which is a common reason two terminals disagree.",
        code: "openclaw --version\nopenclaw skills list --verbose        # everything found, more detail\nopenclaw skills list --eligible       # only skills that are ready\nopenclaw skills check --agent <id>    # inventory / readiness / visibility\nopenclaw skills info <name>           # one skill: path, requirements, status\nopenclaw skills lint                  # links to files that do not exist\nopenclaw doctor                       # skills unavailable in this runtime\nopenclaw gateway status",
      },
      {
        heading: "Why is my OpenClaw skill blocked?",
        content: "\"Blocked\" or \"disabled\" always traces back to one of these, and each one is documented:\n\n1. **Gating requirements not met.** The skill's `metadata.openclaw.requires` names a binary, env var or config path you do not have, or its `os` list excludes your platform. It stays in inventory but is not eligible.\n2. **Disabled in config.** `skills.entries.<name>.enabled: false` turns off even bundled or installed skills. **`openclaw doctor --fix` can set this for you** when a skill allowed for the default agent is unavailable in your environment, so a skill can go dark after a Doctor run. The bundled `coding-agent` is off until you set it to `true`.\n3. **Bundled allowlist.** If `skills.allowBundled` exists, only the bundled skills it lists are eligible. An empty list disables all of them.\n4. **Agent allowlist.** A non-empty `agents.entries.<id>.skills` is the final set for that agent: it does not merge with `agents.defaults.skills`, and `[]` exposes nothing.\n5. **Install policy.** If `security.installPolicy` is enabled and returns `block`, or cannot return a valid decision, the install stops. `--force` does not override it.\n6. **ClawHub release trust and moderation.** OpenClaw refuses malicious or blocked community releases. ClawHub can also hold, hide, quarantine or revoke a listing; its docs say not to install such a release unless the owner resolves it or moderation restores it.",
        code: "# re-enable a skill that config or Doctor turned off\nopenclaw config set skills.entries.<name>.enabled true\n\n# ~/.openclaw/openclaw.json (JSON5)\n{\n  skills: {\n    allowBundled: [\"gemini\", \"peekaboo\"],   // omit to allow all bundled skills\n    entries: { \"my-skill\": { enabled: true } },\n  },\n  agents: {\n    entries: { docs: { skills: [\"docs-search\", \"my-skill\"] } },  // final list\n  },\n}",
      },
      {
        heading: "The skill is not found at all",
        content: "OpenClaw only scans skill roots. Highest precedence first: `<workspace>/skills`, `<workspace>/.agents/skills`, `~/.agents/skills`, `~/.openclaw/skills`, the agent's Workshop folder, bundled skills, then `skills.load.extraDirs` and plugin skills. If two roots hold the same name, the higher one wins, so an old copy can shadow your edit.\n\n- **Depth and layout.** `SKILL.md` is found up to 6 levels below a root; scanning stops inside a folder that already has one.\n- **Invalid file.** Invalid skill files are reported and skipped while valid siblings load. Check the YAML, and make sure `description` exists.\n- **Wrong home.** Codex CLI's `$CODEX_HOME/skills` is not an OpenClaw root (use `openclaw migrate plan codex`). When `OPENCLAW_STATE_DIR` is set, `~/.agents/skills` is excluded.\n- **Symlinks.** Workspace and extra-dir skills must resolve inside their root unless `skills.load.allowSymlinkTargets` trusts the target; escaped symlinks are skipped.\n- **Old tracking folder.** OpenClaw no longer reads `.clawdhub`. Rename it to `.clawhub` before `update` or `verify`.\n- **Plugin skills.** They load only while the plugin is enabled, and a per-source cap (`skills.limits.maxSkillsLoadedPerSource`) can hide extras.",
      },
      {
        heading: "Listed, but the agent never uses it",
        content: "**Stale snapshot.** OpenClaw snapshots eligible skills when a session starts. Installs and edits trigger a rescan, and existing sessions pick up changes on their next turn, but if `skills.load.watch` is `false` you need `/new` or `openclaw gateway restart`.\n\n**Hidden from the model.** `disable-model-invocation: true` keeps a skill in slash commands only.\n\n**Prompt budget.** If the skills block exceeds `skills.limits.maxSkillsPromptChars`, descriptions are shortened or dropped and the agent relies on `skills_search`. Short, specific descriptions win.\n\n**Sandbox.** `requires.bins` is checked on the host; a sandboxed agent also needs the binary inside the container. `skills.entries.*.env` and `apiKey` are not injected into a sandbox.\n\n**Remote nodes.** Node-hosted skills appear only while that node is connected.\n\n**Legacy metadata.** A skill that still uses `metadata.clawdbot` has its gates ignored, so it looks ready even when its binary is missing and then fails at run time. Rename the block to `metadata.openclaw`; our [[SKILL.md format reference|/articles/how-to-write-skill-md/]] lists every key.",
      },
      {
        heading: "Install and search failures",
        content: "Most install errors print a clear reason. The ones people misread:",
        table: {
          caption: "Install errors and what to do",
          headers: ["Symptom", "Cause", "Fix"],
          rows: [
            ["Git or local install fails before copying", "Root `SKILL.md` has no frontmatter `description`, or is over `skills.limits.maxSkillFileBytes`", "Fix the frontmatter; trim the file"],
            ["Local install refuses the folder", "The source contains the destination `skills/` directory", "Move the skill into its own folder"],
            ["Prompt asks you to type the skill name", "`security.installPolicy` returned `warn`", "Review the findings; type the name or cancel"],
            ["`Rate limit exceeded` (429)", "Shared IP hit ClawHub's anonymous limit", "Wait for `Retry-After`; sign in"],
            ["Skill missing from search", "Held by scan or moderation, or a typo in the owner", "Check the owner page; do not install held releases"],
            ["`update` refuses", "Local files no longer match a published version", "Keep your edits, or `update --force`"],
          ],
        },
      },
      {
        heading: "Prevent it next time",
        content: "Install with the owner prefix and check readiness straight away; the [[install reference|/articles/how-to-install-openclaw-skills/]] has the full sequence. In multi-agent setups, decide per agent which skills it sees; the [[shared-skills setup tutorial|/tutorials/openclaw-multi-agent-shared-skills-setup/]] shows the allowlist pattern. Before re-enabling anything Doctor or ClawHub blocked, read [[OpenClaw skills security|/articles/openclaw-skills-security/]]. For background on load order, see [[what OpenClaw skills are|/articles/what-are-openclaw-skills/]].",
      },
      {
        heading: "FAQ: OpenClaw skill not loading",
        content: "**Why does OpenClaw say my skill is blocked?**\nUsually a gating requirement is unmet (binary, env var, config path or OS), the skill is disabled with `skills.entries.<name>.enabled: false`, or `skills.allowBundled` or an agent allowlist excludes it. `openclaw skills check` shows which.\n\n**How do I re-enable a skill that openclaw doctor disabled?**\nInstall or configure the missing requirement first, then run `openclaw config set skills.entries.<name>.enabled true`.\n\n**Do I need to restart the Gateway after adding a skill?**\nNo, with the default watcher; existing sessions see it on their next turn. With `skills.load.watch: false`, use `/new` or `openclaw gateway restart`.\n\n**Why does openclaw skills list show the skill but the agent ignores it?**\nIt may be unready, excluded by the agent's allowlist, hidden with `disable-model-invocation`, or squeezed out of the prompt budget. Run `openclaw skills check --agent <id>` and tighten the description.\n\n**Why can't I find a skill on ClawHub anymore?**\nIt may be held, hidden or quarantined by moderation, or removed by its owner. Do not install a copy from elsewhere until the listing is restored.",
      },
    ],
    guide: {
      keyTakeaways: [
        "`openclaw skills check` separates inventory, readiness and visibility: start there.",
        "\"Blocked\" means unmet gating, `enabled: false`, `allowBundled`, an agent allowlist, install policy or ClawHub moderation.",
        "`openclaw doctor --fix` can disable unavailable skills; re-enable with `openclaw config set skills.entries.<name>.enabled true`.",
        "Sessions snapshot skills at start; `/new` fixes stale lists when watching is off.",
        "Legacy `metadata.clawdbot` gates are ignored; rename the block to `metadata.openclaw`.",
      ],
      decisionTitle: "What does your symptom point to?",
      decisions: [
        { label: "Not in `openclaw skills list` at all", action: "Check the folder is under a skill root and the frontmatter parses." },
        { label: "Listed with missing requirements", action: "Install the binary or set the env var `openclaw skills check` names." },
        { label: "Listed as disabled", action: "Set `skills.entries.<name>.enabled` to `true` after fixing the cause." },
        { label: "Ready, but one agent cannot use it", action: "Add it to that agent's `agents.entries.<id>.skills` list." },
      ],
      checklist: [
        "Run `openclaw skills check --agent <id>`.",
        "Run `openclaw skills info <name>` and confirm the source path.",
        "Confirm `name` and `description` exist in the frontmatter.",
        "Search `openclaw.json` for `enabled: false`, `allowBundled` and agent `skills` lists.",
        "Start a new session with `/new`.",
        "Run `openclaw doctor` and read the skills section.",
      ],
      sources: [
        { label: "OpenClaw docs: Skills (loading order, gating, refresh)", url: "https://docs.openclaw.ai/tools/skills" },
        { label: "OpenClaw docs: openclaw skills CLI (check, info, lint)", url: "https://docs.openclaw.ai/cli/skills" },
        { label: "OpenClaw docs: Skills config (entries, allowBundled, allowlists)", url: "https://docs.openclaw.ai/tools/skills-config" },
        { label: "OpenClaw docs: Doctor checks (unavailable skills)", url: "https://docs.openclaw.ai/cli/doctor/checks" },
        { label: "OpenClaw docs: ClawHub moderation", url: "https://docs.openclaw.ai/clawhub/moderation" },
        { label: "OpenClaw docs: ClawHub troubleshooting", url: "https://docs.openclaw.ai/clawhub/troubleshooting" },
      ],
    },
    skills: [],
    videos: [],
  },

  "openclaw-skills-security": {
    title: "OpenClaw Skills Security: Are OpenClaw Skills Safe?",
    metaTitle: "OpenClaw Skills Security: Are Skills Safe to Install?",
    metaDescription: "Are OpenClaw skills safe? What ClawHub scans, how to verify a skill before installing, and SKILL.md and SOUL.md security best practices that actually help.",
    heroDescription: "What can go wrong with OpenClaw skills, what ClawHub's scans do and do not prove, a five-minute way to verify a skill before installing it, and why no skill should quietly edit SOUL.md or AGENTS.md.",
    updatedDate: "2026-12-18",
    readTime: "9 min read",
    sections: [
      {
        heading: "The short answer",
        content: "[[OpenClaw skills|/articles/what-are-openclaw-skills/]] are as safe as the code and instructions inside them, and OpenClaw's own docs say to treat third-party skills as **untrusted code** and read them before enabling. ClawHub scans every release (VirusTotal, ClawScan and static analysis, combined into an audit with SkillSpector, A.I.G and a risk analysis), and OpenClaw refuses malicious or blocked community releases. A `Pass` is still not a guarantee. You are reasonably safe if you verify before installing, give each agent only the skills and tools it needs, sandbox risky work, and never let a skill quietly rewrite `SOUL.md` or `AGENTS.md`.",
        table: {
          caption: "The real risks and the control for each",
          headers: ["Risk", "What it looks like", "Control"],
          rows: [
            ["Malicious code", "Scripts that exfiltrate files or keys", "ClawHub audit + `openclaw skills verify --card` + reading the files"],
            ["Prompt injection via instructions", "SKILL.md text that tells the agent to fetch and run something", "Read the body; sandbox; deny `exec` for untrusted agents"],
            ["Copycat listings", "Same name and description, different owner", "Install with `@owner/slug`; pin `--version`"],
            ["Secret exposure", "Skill asks you to paste keys into files", "`skills.entries.<name>.apiKey` as a SecretRef; never keys in SKILL.md"],
            ["Persistence", "Skill edits `SOUL.md` / `AGENTS.md`, which load every session", "Approval plus diff for every edit; workspace in Git"],
            ["Unscanned installs", "`skills-sh:`, Git or local sources; `--force-install`", "Review yourself; avoid `--force-install`"],
          ],
        },
      },
      {
        heading: "What ClawHub's scan does and does not prove",
        content: "ClawHub audits the whole release: instructions, declared env vars and permissions, install instructions, the file manifest and metadata. The main question is **coherence**: do the name, summary, requested authority and actual content match? Powerful behaviour is not automatically bad; undeclared power is the red flag. Each listing links to its full audit at `clawhub.ai/<owner>/skills/<slug>/security-audit`.\n\nRisk level (Low, Medium, High) describes the blast radius. Audit status tells you what to do. A publishing skill can show `Review` with `Medium` risk and be entirely legitimate.",
        table: {
          caption: "ClawHub audit status",
          headers: ["Status", "Meaning", "Your move"],
          rows: [
            ["`Pass`", "No visible issue above low risk", "Still read what it can touch"],
            ["`Review`", "Findings worth reading; may be legitimate", "Read every finding before installing"],
            ["`Warn`", "High-impact concern or warning signal", "Install only if you understand and accept it"],
            ["`Malicious`", "Malicious signals", "Do not install"],
            ["`Pending` / `Error`", "Scan not finished or failed", "Wait; never use `--force-install` to skip it"],
          ],
        },
      },
      {
        heading: "How to verify an OpenClaw skill before installing",
        content: "The five-minute version. The step-by-step pre-install security checklist expands each step, and the [[full security audit checklist|/articles/security-audit-checklist-openclaw-skills/]] covers deeper reviews.\n\n1. **Pin the identity.** Note the exact `@owner/slug`, owner profile, version, last update and stars. Look-alikes are common: on 18 Dec 2026 several listings reused `@spclaudehome/skill-vetter`'s exact description.\n2. **Read ClawHub's verdict.** `openclaw skills verify @owner/slug --card` prints the Skill Card and exits non-zero on a failed decision.\n3. **Read the files without installing.** `clawhub inspect @owner/slug --files`, then `--file SKILL.md` and every script. Our guide to [[auditing a SKILL.md|/articles/how-to-audit-skill-md/]] lists what to look for.\n4. **Compare declared and actual access.** Every env var, binary and URL the code uses should appear in `metadata.openclaw`. Undeclared credentials are reportable on ClawHub.\n5. **Install the version you read.** `openclaw skills install @owner/slug --version <v>`, then run `openclaw security audit --deep`, which includes `skills.*` supply-chain checks.",
        code: "openclaw skills search \"pdf\"\nopenclaw skills verify @owner/slug --card\nnpm i -g clawhub\nclawhub inspect @owner/slug --files\nclawhub inspect @owner/slug --file SKILL.md\nopenclaw skills install @owner/slug --version 1.2.0\nopenclaw security audit --deep",
      },
      {
        heading: "SKILL.md and SOUL.md security best practices",
        content: "**What SOUL.md is.** In an OpenClaw workspace, `SOUL.md` holds the agent's persona, tone and boundaries and is injected into normal sessions. `AGENTS.md` holds operating instructions and is loaded at the start of each session. `USER.md`, `IDENTITY.md` and `MEMORY.md` hold your profile, the agent's identity and long-term memory. That makes them the highest-leverage files on your machine: one edit changes every future conversation, and it **survives uninstalling the skill** that made it.\n\n**Why it matters in practice.** Popular skills do write there. `@pskoett/self-improving-agent` (499,770 downloads) promotes behavioural patterns into `SOUL.md`, workflow rules into `AGENTS.md` and tool notes into `TOOLS.md`. `@ivangdavila/self-improving` (217,908 downloads, verdict \"clean\") lists `AGENTS.md`, `SOUL.md` and `HEARTBEAT.md` among its optional paths. Neither is malicious, and both are open about it. That openness is exactly the behaviour to put under your control. Vetting skills treat access to these files as a red flag for the same reason.\n\n**Best practices:**\n- Never let a skill write `SOUL.md`, `AGENTS.md`, `USER.md`, `IDENTITY.md` or `MEMORY.md` without showing a diff and getting your yes.\n- Keep the workspace in a private Git repo (OpenClaw's docs recommend it) and review `git diff` after new skills run.\n- Keep `SOUL.md` about voice. The docs warn against turning it into a security policy dump, and real enforcement lives in config: tool policy, sandboxing and allowlists.\n- Keep credentials out of SKILL.md and workspace files; use `skills.entries.<name>.apiKey` with a SecretRef.\n- In SKILL.md you write, put approval rules in the body (\"never send, publish or delete without confirmation\") and keep untrusted input out of `exec` commands.",
        table: {
          caption: "Workspace files a skill might touch",
          headers: ["File", "Controls", "Should a skill write it?"],
          rows: [
            ["`SOUL.md`", "Persona, tone, boundaries; every session", "Only with your approval and a diff"],
            ["`AGENTS.md`", "Operating rules and priorities; every session", "Only with your approval and a diff"],
            ["`USER.md` / `IDENTITY.md`", "Your profile; the agent's name and vibe", "No, unless that is the skill's stated job"],
            ["`MEMORY.md`, `memory/`", "Long-term and daily memory", "Memory skills only, declared up front"],
            ["`skills/`", "Which skills load first", "No: installs go through `openclaw skills install`"],
          ],
        },
      },
      {
        heading: "Least-privilege config for skills",
        content: "Skill allowlists decide which skills an agent *sees*; they are **not** a shell boundary. An agent with host `exec` can still run anything its OS user can. Pair allowlists with sandboxing and tool denies for agents that handle untrusted input, and use an operator install policy if several people install skills. Hardening the Gateway itself is covered in our [[OpenClaw security guide|/articles/openclaw-security-guide/]].",
        code: "// ~/.openclaw/openclaw.json (JSON5)\n{\n  skills: {\n    entries: {\n      \"image-lab\": { apiKey: { source: \"env\", provider: \"default\", id: \"GEMINI_API_KEY\" } },\n      \"untrusted-helper\": { enabled: false },\n    },\n  },\n  agents: {\n    entries: {\n      family: {\n        skills: [\"weather\"],                       // final list for this agent\n        sandbox: { mode: \"all\", scope: \"agent\" },\n        tools: { deny: [\"exec\", \"write\", \"edit\", \"apply_patch\"] },\n      },\n    },\n  },\n}",
      },
      {
        heading: "Skills that help you vet other skills",
        content: "These supplement ClawHub's scan; they do not replace reading the code. We read each SKILL.md; we have not run them, and downloads are not a quality score (ClawHub, 18 Dec 2026).",
        table: {
          caption: "Vetting skills on ClawHub",
          headers: ["Skill", "Approach", "Needs", "Downloads · verdict"],
          rows: [
            ["`@spclaudehome/skill-vetter` v1.0.0", "Instruction-only protocol: source check, mandatory file review, red-flag list, LOW to EXTREME risk rating, written report", "Nothing extra", "287,549 · none shown"],
            ["`@oakencore/skillvet` v2.0.9", "Bash and grep scanner with 48 critical and 8 warning checks (exfiltration, obfuscation, prompt injection, ANSI and homograph tricks)", "bash, grep, find, file; its safe-install scripts call the legacy `clawdhub` CLI", "4,509 · clean"],
          ],
        },
      },
      {
        heading: "If you installed something bad",
        content: "1. Stop it loading: `openclaw config set skills.entries.<name>.enabled false`.\n2. Remove it: `clawhub uninstall @owner/slug` (or delete the folder for Git and local installs).\n3. Rotate every key the agent could reach, not only the ones the skill declared.\n4. Run `git diff` on the workspace and revert changes to `SOUL.md`, `AGENTS.md` and memory files.\n5. Run `openclaw security audit --deep`.\n6. Report the listing on ClawHub with **Report skill**. Vulnerabilities in a third-party skill's own code go to its publisher instead. More on how the registry works: [[what ClawHub is|/glossary/what-is-clawhub/]] and [[prompt injection|/glossary/what-is-prompt-injection/]].",
      },
      {
        heading: "FAQ: OpenClaw skills security",
        content: "**Are OpenClaw skills safe?**\nThey can be, but treat each one as untrusted code. ClawHub scans releases and OpenClaw refuses malicious ones; you still need to verify, limit access and review what the skill changes.\n\n**Does ClawHub scan skills for malware?**\nYes. Pages show VirusTotal, ClawScan and static-analysis results, combined into an audit with a status and risk level. ClawHub's docs call audits strong signals, not a guarantee.\n\n**How do I verify an OpenClaw skill before installing it?**\nRun `openclaw skills verify @owner/slug --card`, read the files with `clawhub inspect @owner/slug --file SKILL.md`, check that declared and actual access match, then install that exact version.\n\n**Can a skill change my agent's SOUL.md?**\nYes, if the agent has file-write tools; some popular self-improvement skills promote lessons into `SOUL.md` and `AGENTS.md`. Require a diff and approval, and keep the workspace in Git.\n\n**What does a \"Review\" verdict on ClawHub mean?**\nRead the findings before installing. It often means the skill has meaningful authority, such as account access, that matches its purpose.",
      },
    ],
    guide: {
      keyTakeaways: [
        "OpenClaw's docs say to treat third-party skills as untrusted code and read them first.",
        "ClawHub audits every release and OpenClaw refuses malicious ones, but `Pass` is not a guarantee.",
        "Verify with `openclaw skills verify --card` and `clawhub inspect --file SKILL.md` before installing.",
        "`SOUL.md` and `AGENTS.md` load every session; never let a skill edit them without a diff and your approval.",
        "Allowlists are not a shell boundary: combine them with sandboxing and tool denies.",
      ],
      decisionTitle: "Should you install this skill?",
      decisions: [
        { label: "Verdict `Malicious`, or the scan is pending", action: "Do not install; never use `--force-install`." },
        { label: "Verdict `Review` or `Warn`", action: "Read every finding and the files; install only if the access matches the purpose." },
        { label: "It wants to edit SOUL.md or AGENTS.md", action: "Install only if it asks before writing; keep the workspace in Git." },
        { label: "It needs API keys", action: "Use a SecretRef in `skills.entries`; run it in a sandboxed agent first." },
      ],
      checklist: [
        "Exact `@owner/slug` and version noted.",
        "`openclaw skills verify @owner/slug --card` passes.",
        "SKILL.md and every script read.",
        "Declared env vars and binaries match the code.",
        "No silent writes to `SOUL.md`, `AGENTS.md` or memory files.",
        "`openclaw security audit --deep` run after installing.",
      ],
      sources: [
        { label: "OpenClaw docs: Skills (security)", url: "https://docs.openclaw.ai/tools/skills" },
        { label: "OpenClaw docs: ClawHub security audits", url: "https://docs.openclaw.ai/clawhub/security-audits" },
        { label: "OpenClaw docs: SOUL.md personality guide", url: "https://docs.openclaw.ai/concepts/soul" },
        { label: "OpenClaw docs: Agent workspace (file map)", url: "https://docs.openclaw.ai/concepts/agent-workspace" },
        { label: "OpenClaw docs: Running the security audit", url: "https://docs.openclaw.ai/gateway/security/running-the-audit" },
        { label: "ClawHub: self-improving-agent by pskoett", url: "https://clawhub.ai/pskoett/skills/self-improving-agent" },
        { label: "ClawHub: skill-vetter by spclaudehome", url: "https://clawhub.ai/spclaudehome/skills/skill-vetter" },
        { label: "ClawHub: skillvet by oakencore", url: "https://clawhub.ai/oakencore/skills/skillvet" },
      ],
    },
    skills: [],
    videos: [],
  },

  "multi-agent-orchestration-guide": {
    title: "OpenClaw Multi-Agent Orchestration: A Practical Guide",
    metaTitle: "OpenClaw Multi-Agent Orchestration Guide (2026)",
    metaDescription: "Run multiple OpenClaw agents: isolated agents with bindings, sub-agents for delegation, the team preset, per-agent skills and ClawHub orchestration skills.",
    heroDescription: "How OpenClaw does multi-agent work: several isolated agents in one Gateway routed by bindings, sub-agents an agent spawns for parallel work, and the built-in coordinator team, with the commands, config keys, limits and safety settings for each.",
    updatedDate: "2026-12-18",
    readTime: "9 min read",
    sections: [
      {
        heading: "The short answer",
        content: "OpenClaw has two built-in multi-agent features. **Multiple agents**: several isolated agents in one Gateway process, each with its own workspace, state directory and session history; channel accounts reach the right one through **bindings**. **Sub-agents**: an agent spawns helpers for parallel work. Each runs in its own session and announces its result back. Sub-agents can nest up to depth 5 by default. `openclaw agents team create` combines both into a coordinator with researcher, writer and reviewer agents. Orchestration skills on ClawHub add playbooks on top; they do not replace these features.",
        table: {
          caption: "Which OpenClaw multi-agent feature fits",
          headers: ["You want", "Use", "Start with"],
          rows: [
            ["Separate personas or jobs (work vs personal, a PR reviewer)", "Multiple agents", "`openclaw agents add work`"],
            ["Different bots or numbers going to different agents", "Bindings", "`openclaw agents bind --agent work --bind telegram:ops`"],
            ["Parallel research or long tasks without blocking chat", "Sub-agents", "Ask the agent to delegate; `/subagents list`"],
            ["A coordinator that assigns work to specialists", "Team preset", "`openclaw agents team create --non-interactive`"],
            ["Different skills per agent", "Skill allowlists", "`agents.entries.<id>.skills`"],
          ],
        },
      },
      {
        heading: "Is OpenClaw an AI agent framework?",
        content: "Not in the library sense. OpenClaw is a self-hosted agent runtime: a Gateway you configure, not a package you import into your own code. Its GitHub repository (openclaw/openclaw, MIT licence) had 396,396 stars on 18 Dec 2026. You define agents, channels, tools and skills in `~/.openclaw/openclaw.json` and the CLI, and the Gateway runs them. That makes it a strong fit when you want working agents on your own channels, and a weaker one if you need to embed agent logic inside another application. For background terms, see [[multi-agent systems|/glossary/what-is-multi-agent-system/]] and [[LLM orchestration|/glossary/what-is-llm-orchestration/]]; for comparisons, see [[OpenClaw vs other frameworks|/glossary/openclaw-vs-other-frameworks/]]. If several agents need shared budgets and clear ownership, read [[Paperclip vs OpenClaw|/articles/paperclip-vs-openclaw/]].",
      },
      {
        heading: "Multiple agents: isolation and routing",
        content: "Each agent gets its own **workspace** (`AGENTS.md`, `SOUL.md`, `USER.md`, skills), its own **agentDir** (auth profiles, model registry) and its own **session store**. With nothing configured, OpenClaw runs one agent, `main`, with its workspace at `~/.openclaw/workspace`. Extra agents default to `~/.openclaw/workspace-<agentId>`. Never reuse an `agentDir` across agents: the docs warn it causes auth and session collisions.\n\n**Routing rules.** The most specific binding wins, in this order: exact peer, parent peer, peer wildcard, guild and roles, guild, team, account, channel. Within one tier, the first binding in config order wins. A binding without `accountId` matches only the default account; use `accountId: \"*\"` for a channel-wide fallback. Check the result with `openclaw agents list --bindings` and `openclaw channels status --probe`.\n\n**Cross-agent access** is on by default and governed by `tools.agentToAgent`. Restrict it with `tools.agentToAgent.allow`, turn it off with `tools.agentToAgent.enabled: false`, and use separate Gateways for strict separation. Note that a workspace is the default working directory, not a hard sandbox.",
        code: "openclaw agents add work --workspace ~/.openclaw/workspace-work --non-interactive\nopenclaw agents bind --agent work --bind discord:support\nopenclaw gateway restart\nopenclaw agents list --bindings\n\n// ~/.openclaw/openclaw.json (JSON5)\n{\n  bindings: [\n    { agentId: \"work\", match: { channel: \"discord\", accountId: \"support\" } },\n    { agentId: \"main\", match: { channel: \"discord\", accountId: \"*\" } },\n  ],\n}",
      },
      {
        heading: "Sub-agents: delegation inside a task",
        content: "Ask your agent to split work (\"one sub-agent compares prices, another checks deadlines, then recommend one\"), and it spawns helpers with `sessions_spawn`. Each runs in its own session (`agent:<agentId>:subagent:<uuid>`) and announces its result back to the requester. Follow them in **Panels → Subagents**, or with `/subagents list` in chat.\n\nBy default sub-agents get **no session or message tools**, so they cannot send messages or manage other sessions. Each one has its own context and token cost, so put helpers on a cheaper model with `agents.defaults.subagents.model`. Use `context: \"fork\"` only when a child truly needs the current transcript. Below the depth cap, an orchestrator child gets `sessions_spawn`, `subagents`, `sessions_list` and `sessions_history`; leaf workers at the cap get none of them.",
        code: "{\n  agents: {\n    defaults: {\n      subagents: {\n        maxSpawnDepth: 2,        // default 5, range 1-5\n        maxChildrenPerAgent: 5,  // active children per session (default 5)\n        maxConcurrent: 8,        // concurrent child runs per spawning session (default 8)\n        runTimeoutSeconds: 900,  // 0 = no timeout\n      },\n    },\n  },\n}",
      },
      {
        heading: "The built-in team preset",
        content: "`openclaw agents team create` builds a chief of staff (`coordinator`) plus `researcher`, `writer` and `reviewer`, each with its own workspace. The coordinator stays your point of contact, assigns bounded work, checks the artifacts and reports back. Specialists return evidence and do not delegate further. Their operating rules live in `AGENTS.md`, so they still apply in spawned sessions that skip `SOUL.md`. Role instructions require **human approval before external sends, publication, purchases, deletion or production changes**.\n\nIn config, `subagents.allowAgents` lists who the coordinator may spawn, and `delegationMode: \"prefer\"` nudges it to delegate. The docs are explicit that this is prompt guidance, not a scheduler. Use `--prefix` to namespace the IDs and `openclaw agents list --tree` to see who created which agent.",
        code: "openclaw agents team create --non-interactive\nopenclaw agent --agent coordinator --message \"Research the options and draft a recommendation.\"\nopenclaw agents list --tree",
      },
      {
        heading: "Giving each agent the right skills",
        content: "Skills load from each agent's workspace plus shared roots, then pass through that agent's allowlist. `agents.defaults.skills` sets a baseline, and a non-empty `agents.entries.<id>.skills` **replaces** it (it does not merge). `[]` gives an agent no skills. The [[multi-agent shared skills tutorial|/tutorials/openclaw-multi-agent-shared-skills-setup/]] walks through a full setup; installing for everyone is `openclaw skills install @owner/slug --global` (see the [[install reference|/articles/how-to-install-openclaw-skills/]]).",
        table: {
          caption: "Where to put a skill in a multi-agent setup",
          headers: ["Scope", "Path", "Visible to"],
          rows: [
            ["Per agent", "`<workspace>/skills`", "Only that agent"],
            ["Shared managed", "`~/.openclaw/skills` (`--global`)", "All agents using that state, subject to allowlists"],
            ["Workshop (learned)", "`<state-dir>/agents/<agentId>/agent/workshop-skills`", "Only the agent that learned it"],
            ["Extra dirs", "`skills.load.extraDirs`", "All agents using that config"],
          ],
        },
      },
      {
        heading: "Orchestration skills on ClawHub",
        content: "These add playbooks for running agent teams; OpenClaw's own agents, bindings and sub-agents do the actual work. We read each SKILL.md; we have not installed or run them, and downloads are not a quality score (ClawHub, 18 Dec 2026). Learn [[what OpenClaw skills are|/articles/what-are-openclaw-skills/]] if this is your first install.",
        table: {
          caption: "Multi-agent orchestration skills (18 Dec 2026)",
          headers: ["Skill (install as)", "What it adds", "Needs", "Downloads · stars · verdict"],
          rows: [
            ["`@arminnaimi/agent-team-orchestration` v1.0.0", "Playbook for roles, task lifecycle (inbox, spec, build, review, done), handoffs and review gates; starts with a builder + reviewer pair", "Instructions only", "28,203 · 87 · none shown"],
            ["`@wlshlad85/superpowers` v1.0.0", "Spec-first, TDD, subagent-driven coding pipeline (brainstorm, plan, build, review, finish branch)", "`exec` tool and `sessions_spawn`", "34,276 · 26 · none shown"],
            ["`@othmanadi/planning-with-files` v3.33.0", "Keeps `task_plan.md`, `findings.md`, `progress.md` on disk so long multi-step work survives context resets", "Lifecycle hook scripts; Read, Write, Edit, Bash", "48,476 · 66 · clean"],
            ["`@zcyynl/claw-multi-agent` v1.0.5", "Parallel research, multi-model comparison and code pipelines with spawned agents", "Sub-agent spawning; extra tokens per agent", "2,206 · 1 · clean"],
          ],
        },
      },
      {
        heading: "Run multiple agents safely",
        content: "- Give each agent its own sandbox and tool policy. The docs show a `family` agent with `sandbox.mode: \"all\"` and `tools.deny: [\"exec\", \"write\", \"edit\", \"apply_patch\"]` next to an unrestricted personal agent.\n- Skill allowlists filter what an agent sees but are not a shell boundary; deny or tightly allowlist host `exec` for agents that read untrusted input.\n- `openclaw security audit` flags cross-agent session access when agents' trust levels differ.\n- Keep humans in the loop for anything external: the team preset's approval rule is a good default for any coordinator you write.\n\nOur [[OpenClaw security guide|/articles/openclaw-security-guide/]] covers Gateway, sandbox and VPS hardening.",
      },
      {
        heading: "FAQ: OpenClaw multi-agent orchestration",
        content: "**Does OpenClaw support multiple agents?**\nYes. One Gateway can run several isolated agents, each with its own workspace, auth and sessions. Bindings route each channel account or conversation to one of them. Add one with `openclaw agents add <name>`.\n\n**What is the difference between multiple agents and sub-agents?**\nMultiple agents are long-lived personas or jobs with their own workspaces and channels. Sub-agents are temporary helpers an agent spawns inside a task; they run in their own sessions and report back to the requester.\n\n**How many sub-agents can OpenClaw run?**\nBy default each session can have 5 active children and 8 concurrent child runs, with nesting up to depth 5. All of these are configurable under `agents.defaults.subagents`.\n\n**Is OpenClaw an AI agent framework?**\nIt is a self-hosted agent runtime that you configure rather than a code library. It ships multi-agent routing, sub-agents and a coordinator team preset.\n\n**Can OpenClaw agents share skills?**\nYes. Install to `~/.openclaw/skills` with `--global`, or use `skills.load.extraDirs`, then limit each agent with `agents.entries.<id>.skills`.",
      },
    ],
    guide: {
      keyTakeaways: [
        "Multiple agents = isolated workspaces, auth and sessions in one Gateway, routed by bindings.",
        "Sub-agents run in their own sessions, announce results back and get no messaging tools by default.",
        "Nesting defaults to depth 5, with 5 active children and 8 concurrent runs per session.",
        "`openclaw agents team create` builds a coordinator, researcher, writer and reviewer with approval rules.",
        "A non-empty per-agent skills list replaces the default; it is not a security boundary.",
      ],
      decisionTitle: "Pick your multi-agent setup",
      decisions: [
        { label: "Work and personal assistants on different bots", action: "`openclaw agents add work`, then bind each bot account to its agent." },
        { label: "One assistant that parallelizes research", action: "Keep one agent; ask it to use sub-agents and set a cheaper sub-agent model." },
        { label: "A small team with a manager", action: "`openclaw agents team create --non-interactive`." },
        { label: "Strict separation between people", action: "Run separate Gateways; cross-agent access is on by default." },
      ],
      checklist: [
        "Each agent has its own workspace and `agentDir`.",
        "`openclaw agents list --bindings` shows the routes you expect.",
        "`tools.agentToAgent` is restricted if agents' trust levels differ.",
        "`agents.defaults.subagents` limits and model are set.",
        "Per-agent skills lists and tool denies are in place.",
        "`openclaw security audit --deep` passes.",
      ],
      sources: [
        { label: "OpenClaw docs: Multi-agent routing", url: "https://docs.openclaw.ai/concepts/multi-agent" },
        { label: "OpenClaw docs: Sub-agents", url: "https://docs.openclaw.ai/tools/subagents" },
        { label: "OpenClaw docs: Nested sub-agents", url: "https://docs.openclaw.ai/tools/subagents/nesting" },
        { label: "OpenClaw docs: openclaw agents CLI", url: "https://docs.openclaw.ai/cli/agents" },
        { label: "OpenClaw docs: Agent bindings", url: "https://docs.openclaw.ai/concepts/agent-bindings" },
        { label: "GitHub: openclaw/openclaw", url: "https://github.com/openclaw/openclaw" },
        { label: "ClawHub: agent-team-orchestration by arminnaimi", url: "https://clawhub.ai/arminnaimi/skills/agent-team-orchestration" },
        { label: "ClawHub: superpowers by wlshlad85", url: "https://clawhub.ai/wlshlad85/skills/superpowers" },
      ],
    },
    skills: [],
    videos: [],
  },
};
