// Rebuilt 18 Dec 2026 after the semantic audit merged /tutorials/build-custom-openclaw-skill/ into this page.
// Facts from docs.openclaw.ai/tools/skills, /cli/skills, /tools/skill-workshop, /clawhub/publishing and
// github.com/openclaw/clawhub docs/cli.md, read on 2026-12-18. The old page and tutorial taught commands that
// do not exist (`npx clawhub@latest create-skill`, `openclaw test-skill`); they are gone.
import type { ArticleRewrite } from "./decemberArticleRewritesPart1";

export const decemberArticleRewritesPart4: Record<string, ArticleRewrite> = {
  "how-to-create-openclaw-skills": {
    title: "How to Create an OpenClaw Skill: SKILL.md, Test, Publish to ClawHub",
    metaTitle: "How to Create an OpenClaw Skill (2026): SKILL.md to ClawHub",
    metaDescription: "Create an OpenClaw skill step by step: folder and SKILL.md, required frontmatter, gating, testing with openclaw skills check, and publishing to ClawHub.",
    heroDescription: "An OpenClaw skill is a folder with one SKILL.md file. This guide walks through the documented steps: where to put it, which frontmatter fields are required, how to make OpenClaw pick it up, how to check it, and how to publish it to ClawHub.",
    updatedDate: "2026-12-18",
    readTime: "9 min read",
    sections: [
      {
        heading: "The short answer",
        content: "Make a folder in your workspace's `skills` directory, put a `SKILL.md` in it with a `name` and a one-line `description` in YAML frontmatter, and write the instructions below it. OpenClaw's file watcher picks it up; start a new session with `/new`, then confirm it with `openclaw skills info <name>` and `openclaw skills check`. To share it, install the `clawhub` CLI, run `clawhub login`, then `clawhub skill publish ./your-skill`.\n\nThere is no `create-skill` scaffolding command. The documented way to start is a folder and a text file.",
        code: "mkdir -p ~/.openclaw/workspace/skills/changelog-writer\n# write ~/.openclaw/workspace/skills/changelog-writer/SKILL.md (template below), then:\nopenclaw skills info changelog-writer\nopenclaw skills check",
      },
      {
        heading: "Step 1: create the folder and SKILL.md",
        content: "Each skill is a directory that contains `SKILL.md`: YAML frontmatter, then markdown instructions. OpenClaw finds a `SKILL.md` up to six levels deep under a skill root, so grouped layouts such as `skills/personal/changelog-writer/` work too. The skill's name comes from the frontmatter `name`, or from the folder name if `name` is missing.\n\nUse `{baseDir}` in the body to point at files that ship with the skill, such as a script or a reference document. For the anatomy of the file itself, see [[what is SKILL.md|/glossary/what-is-skill-md/]].",
        code: "---\nname: changelog-writer\ndescription: Draft a CHANGELOG entry from the staged git diff. Use when the user asks for release notes or a changelog entry.\nmetadata:\n  openclaw:\n    emoji: \"📝\"\n    requires:\n      bins: [\"git\"]\n---\nWhen asked for a changelog entry:\n1. Run `git diff --staged --stat`, then read the staged diff.\n2. Group changes under Added, Changed, Fixed and Removed.\n3. One line per user-visible change; skip refactors and test-only edits.\n4. Follow the format in {baseDir}/FORMAT.md.\n5. Show the entry and ask before writing it to CHANGELOG.md.",
      },
      {
        heading: "Step 2: fill in the frontmatter",
        content: "Only two fields are required. Everything under `metadata.openclaw` is optional and controls when the skill is eligible to load.",
        table: {
          caption: "SKILL.md frontmatter fields documented on docs.openclaw.ai/tools/skills",
          headers: ["Field", "Required?", "What it does"],
          rows: [
            ["`name`", "Yes", "Unique slug: lowercase letters, digits and hyphens; should match the folder name"],
            ["`description`", "Yes", "One line, under 160 characters. The agent reads it to decide when to use the skill"],
            ["`user-invocable`", "No (default `true`)", "Lets you call the skill by name, e.g. `/skill changelog-writer`"],
            ["`disable-model-invocation`", "No (default `false`)", "Stops the model from choosing the skill on its own"],
            ["`metadata.openclaw.requires`", "No", "`bins`, `anyBins`, `env`, `config`: the skill loads only when these are present"],
            ["`metadata.openclaw.os`", "No", "`darwin`, `macos`, `linux`, `win32`: a hard filter that `always` cannot override"],
            ["`metadata.openclaw.always`", "No", "Include the skill whenever `os` matches, skipping `requires`"],
            ["`metadata.openclaw.emoji`, `homepage`", "No", "Display details"],
          ],
        },
      },
      {
        heading: "Step 3: put it where OpenClaw looks",
        content: "When two skills share a name, the one from the higher location wins, and OpenClaw warns when a workspace skill overrides a bundled one. Put a skill you are developing in `<workspace>/skills` so it always takes precedence.\n\n**Gating is an eligibility check, not a security control.** A skill whose `requires` are not met is filtered out at load time; it is not sandboxed when it does load. See [[how to verify a skill before installing|/articles/openclaw-skills-security/]] before you give a skill credentials.",
        table: {
          caption: "Skill locations, highest precedence first",
          headers: ["#", "Location", "Typical use"],
          rows: [
            ["1", "`<workspace>/skills`", "Skills for one workspace; the place to develop"],
            ["2", "`<workspace>/.agents/skills`", "Project agent skills"],
            ["3", "`~/.agents/skills`", "Personal agent skills (default state only)"],
            ["4", "`<state-dir>/skills`", "Managed skills, e.g. installed from ClawHub"],
            ["5", "`<state-dir>/agents/<agentId>/agent/workshop-skills`", "Skills the agent saved through Skill Workshop"],
            ["6", "Bundled", "Skills that ship with OpenClaw"],
            ["7", "`skills.load.extraDirs` and plugin skills", "Lowest precedence"],
          ],
        },
      },
      {
        heading: "Step 4: load and test it",
        content: "The skill watcher (`skills.load.watch`) is on by default, so saving the file triggers a rescan, with a safety rescan every 30 minutes. Sessions snapshot their eligible skills when they start: run `/new` for a fresh session, or `openclaw gateway restart` if you turned the watcher off.\n\nThen check three things: that the skill is listed, that it is eligible, and that the agent uses it for the right request and not for others. `openclaw skills check` separates inventory, readiness and visibility, so it tells you whether a missing binary, environment variable or config value is the reason a skill is not loading. More causes: [[skill-not-loading fixes|/articles/openclaw-skill-not-loading-fixes/]].",
        code: "openclaw skills list --eligible\nopenclaw skills info changelog-writer\nopenclaw skills check            # add --agent <id> for one agent\nopenclaw skills lint             # checks file references; exits 1 on findings\nopenclaw agent --message \"write a changelog entry for my staged changes\"",
      },
      {
        heading: "Step 5: keep it cheap in the prompt",
        content: "Every eligible skill is listed in each session's system prompt: about 97 characters of overhead plus its `name`, `description` and location. The whole block is capped by `skills.limits.maxSkillsPromptChars`; past the cap, descriptions are shortened or dropped. A sharp one-line description is the single biggest lever for both cost and correct triggering: say what the skill does and when to use it, as in the template above.\n\nKeep long reference material in separate files and point to it with `{baseDir}`, so the agent reads it only when the skill runs. [[How to write a SKILL.md|/articles/how-to-write-skill-md/]] covers instruction style in more depth.",
      },
      {
        heading: "Step 6: publish to ClawHub",
        content: "Publishing is done with the separate `clawhub` CLI. New skills start at version `1.0.0`; publishing changed files bumps the patch version automatically, unchanged content is skipped, and `--version` sets one explicitly. Skills on ClawHub are released under MIT-0, and a new release is not public until ClawHub's automated security checks pass. Run with `--dry-run` first to see what would be uploaded.\n\nTo publish several skills from local folders, `clawhub sync --all` publishes every new or changed one. Others install yours with `openclaw skills install @your-handle/your-slug`. Read [[what ClawHub is and how its checks work|/glossary/what-is-clawhub/]].",
        code: "npm i -g clawhub\nclawhub login                    # device flow; use --token <token> in CI\nclawhub whoami\nclawhub skill publish ./changelog-writer --slug changelog-writer --name \"Changelog Writer\" --dry-run\nclawhub skill publish ./changelog-writer --slug changelog-writer --name \"Changelog Writer\"",
      },
      {
        heading: "Skill Workshop and skill-creator",
        content: "**Skill Workshop** is a bundled plugin, on by default, that lets the agent save and update its own learned skills. You can ask for one with `/learn <request>` in chat, and manage them with `openclaw skills workshop list`, `changes`, `show`, `archive` and `restore`. Every change is saved with the previous version so it can be undone; skills unused for 30 days are archived. Set `plugins.entries.skill-workshop.config.autonomous.mode` to `propose` or `off` if you want to approve or stop autonomous changes. The docs say Workshop skills are not the place for hand-written skills: author those in a skill folder as above.\n\n**skill-creator:** the OpenClaw docs mention a bundled skill-creator Python validator and nothing more. We could not find a documented skill-creator command or workflow, so this guide does not describe one.",
      },
      {
        "heading": "How OpenClaw decides which skills load (gating)",
        "content": "OpenClaw filters skills when it loads them, using an optional `metadata.openclaw` block in the frontmatter (JSON5). A skill without that block is always eligible unless you disable it. With it, a skill only becomes **ready** when the machine meets its declared needs, and only **visible** to an agent after allowlists and invocation flags are applied. `openclaw skills check` reports all three states (inventory, readiness, visibility) and names the missing requirement.\n\nDeclare requirements honestly: it stops your skill appearing on machines where it cannot work, and it tells users what it needs before they install it. Note that `requires.bins` is checked on the host, so a sandboxed agent also needs the binary inside its sandbox.",
        "code": "---\nname: image-lab\ndescription: Generate or edit images via a provider-backed image workflow\nmetadata:\n  {\n    \"openclaw\":\n      {\n        \"requires\": { \"bins\": [\"uv\"], \"env\": [\"GEMINI_API_KEY\"], \"config\": [\"browser.enabled\"] },\n        \"primaryEnv\": \"GEMINI_API_KEY\",\n      },\n  }\n---",
        "table": {
          "caption": "Gating fields in metadata.openclaw (docs.openclaw.ai/tools/skills)",
          "headers": [
            "Field",
            "Effect"
          ],
          "rows": [
            [
              "`requires.bins`",
              "Every listed binary must be on `PATH`"
            ],
            [
              "`requires.anyBins`",
              "At least one listed binary must be on `PATH`"
            ],
            [
              "`requires.env`",
              "Each environment variable must exist or be set in config"
            ],
            [
              "`requires.config`",
              "Each `openclaw.json` path must be truthy"
            ],
            [
              "`os`",
              "Hard platform filter: `darwin`/`macos`, `linux`, `win32`"
            ],
            [
              "`always`",
              "Load whenever `os` matches, skipping the `requires` checks"
            ],
            [
              "`primaryEnv`",
              "The env var tied to `skills.entries.<name>.apiKey`"
            ]
          ]
        }
      },
      {
        "heading": "How to avoid typosquatted skill slugs",
        "content": "ClawHub lets different publishers use the same slug, and lookalike names are common. In our 25 November 2026 snapshot of the 1,000 most-downloaded ClawHub skills, 310 shared their name with at least one other publisher, and `weather` alone had 9 publishers.\n\n**When you install:**\n\n1. Always use the owner-qualified form, `openclaw skills install @owner/slug`, copied from the listing you actually read.\n2. Compare the owner handle, download count and listing date with the result you expected; a near-copy with few downloads and a recent date is a warning sign.\n3. Run `openclaw skills verify @owner/slug --card` and read the audit before installing. Our [[verify-before-install guide|/articles/openclaw-skills-security/]] walks through it.\n\n**When you publish:** search first (`clawhub search <name> --exact` matches exact slugs), pick a distinctive slug, and set an explicit one with `clawhub skill publish ./my-skill --slug <slug>`. If someone squats your brand or project name, ClawHub has a documented namespace-claims process."
      },
      {
        heading: "Common mistakes",
        content: "Most first skills fail for one of these six reasons.",
        table: {
          caption: "What goes wrong and how to fix it",
          headers: ["Symptom", "Likely cause", "Fix"],
          rows: [
            ["Skill not listed", "Folder is not under a skill root, or `SKILL.md` is misnamed", "Move it to `<workspace>/skills/<name>/SKILL.md`; run `openclaw skills list`"],
            ["Listed but not eligible", "A `requires` binary, env var or config value is missing, or `os` does not match", "Run `openclaw skills check` and install what it names"],
            ["Old version keeps running", "The session snapshotted skills when it started", "Run `/new`, or `openclaw gateway restart` with the watcher off"],
            ["Ignored by a bundled skill of the same name", "Lower-precedence location", "Rename it, or develop it in `<workspace>/skills`"],
            ["Old frontmatter ignored", "Pre-July 2026 `metadata.clawdbot` block", "Rename it to `metadata.openclaw`"],
            ["Triggers on the wrong requests", "Vague `description`", "Say what it does and when to use it, in one line under 160 characters"],
          ],
        },
      },
      {
        heading: "FAQ: creating OpenClaw skills",
        content: "**What is the minimum an OpenClaw skill needs?**\nA folder with a `SKILL.md` whose frontmatter has `name` and `description`, followed by instructions. Scripts and reference files are optional.\n\n**Do I need to restart OpenClaw after editing a skill?**\nUsually not. The watcher rescans on save. Start a new session with `/new` so the session's skill snapshot includes the change; restart the Gateway only if the watcher is off.\n\n**How do I check that my skill works?**\nRun `openclaw skills info <name>` and `openclaw skills check`, then send a test request with `openclaw agent --message \"...\"` or call it with `/skill <name>`.\n\n**How do I publish a skill to ClawHub?**\nInstall the CLI with `npm i -g clawhub`, run `clawhub login`, then `clawhub skill publish ./your-skill`. Try `--dry-run` first.\n\n**Is there an official skill template or generator?**\nThe docs show a hand-written `SKILL.md` and mention a bundled skill-creator validator; they document no generator command. The template on this page follows the documented format.",
      },
    ],
    guide: {
      keyTakeaways: [
        "A skill is a folder with a `SKILL.md`: frontmatter with `name` and a one-line `description`, then instructions.",
        "Develop it in `<workspace>/skills`, the highest-precedence location.",
        "The watcher reloads on save; start a new session with `/new` to use the change.",
        "Check it with `openclaw skills info <name>`, `openclaw skills check` and `openclaw skills lint`.",
        "Publish with `clawhub login`, then `clawhub skill publish ./your-skill` (try `--dry-run` first).",
      ],
      decisionTitle: "Which way to build your skill",
      decisions: [
        { label: "You want a reusable, reviewable skill", action: "Write a `SKILL.md` by hand in `<workspace>/skills` using the template above" },
        { label: "You want the agent to capture a workflow it just did", action: "Use Skill Workshop: `/learn <request>`, and review it with `openclaw skills workshop show`" },
        { label: "A skill for this already exists on ClawHub", action: "Install it with `openclaw skills install @owner/slug` after you [[audit its SKILL.md|/articles/how-to-audit-skill-md/]]" },
        { label: "You need a new tool, not new instructions", action: "Read [[skills vs plugins vs MCP|/articles/openclaw-skills-vs-plugins-vs-mcp/]] first" },
      ],
      checklist: [
        "`name` is lowercase with hyphens and matches the folder",
        "`description` is one line, under 160 characters, and says when to use the skill",
        "`requires` lists every binary and environment variable the instructions use",
        "`openclaw skills check` shows the skill as ready",
        "A test request triggers it, and an unrelated request does not",
        "`clawhub skill publish --dry-run` uploads only the files you expect",
      ],
      sources: [
        { label: "OpenClaw docs: Skills (create a skill, loading order, frontmatter, gating)", url: "https://docs.openclaw.ai/tools/skills" },
        { label: "OpenClaw docs: skills CLI", url: "https://docs.openclaw.ai/cli/skills" },
        { label: "OpenClaw docs: Skill Workshop", url: "https://docs.openclaw.ai/tools/skill-workshop" },
        { label: "OpenClaw docs: publishing to ClawHub", url: "https://docs.openclaw.ai/clawhub/publishing" },
        { label: "ClawHub CLI reference (docs/cli.md)", url: "https://github.com/openclaw/clawhub/blob/main/docs/cli.md" },
      ],
    },
    skills: [],
    videos: [],
  },
};
