import mergedPages from "./mergedPages.json";
export interface Tutorial {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "All Levels";
  readTime: string;
  publishedDate: string;
  updatedDate: string;
  heroDescription: string;
  sections: TutorialSection[];
}

export interface TutorialSection {
  heading: string;
  content: string;
  codeBlock?: { language: string; code: string };
}

export const tutorials: Tutorial[] = [
  {
    slug: "how-to-install-first-openclaw-skill",
    title: "How to Install Your First OpenClaw Skill (Step-by-Step)",
    metaTitle: "Install Your First OpenClaw Skill: Step-by-Step Guide",
    metaDescription: "Install your first OpenClaw skill: search the ClawHub catalog from the terminal, check the audit, install with @owner/slug, confirm, update or remove.",
    difficulty: "Beginner",
    readTime: "7 min read",
    publishedDate: "2026-02-18",
    updatedDate: "2026-12-18",
    heroDescription: "A start-to-finish walkthrough with a real ClawHub skill that needs no API key: check your version, search the catalog from the terminal, read the security audit, install, confirm, use, update and remove.",
    sections: [
      {
        heading: "The short answer: search, check, install, confirm",
        content: "To install your first OpenClaw skill, search [[ClawHub|/glossary/what-is-clawhub/]] from the terminal with openclaw skills search, read the listing's security audit on clawhub.ai, install with openclaw skills install @owner/slug, then confirm it loaded with openclaw skills info. The skill lands in your agent's workspace skills folder and is available from the next agent turn.\n\nThis walkthrough uses a real listing as the example: **jakelin/ddg-web-search**, a DuckDuckGo search skill that needs no API key, no account and no extra package. On 18 Dec 2026 it showed 33,662 downloads, 28 stars and a ClawHub audit outcome of **Pass** for version 1.0.0. We read its SKILL.md and audit; we have not run it, and downloads are not a quality score.\n\n**You need:** OpenClaw installed, a running Gateway, a terminal on the Gateway host and about ten minutes.",
        codeBlock: { language: "bash", code: "openclaw skills search \"web search\"\nopenclaw skills verify @jakelin/ddg-web-search --card\nopenclaw skills install @jakelin/ddg-web-search\nopenclaw skills info ddg-search" },
      },
      {
        heading: "Step 1: Check your OpenClaw version and Gateway",
        content: "Owner-qualified installs (@owner/slug) and the verify command belong to the current openclaw skills CLI, so start on a current release. The latest release in the official docs on 18 Dec 2026 was v2026.12.14. The list and info commands read the selected Gateway's skill inventory, so the Gateway has to be up.\n\n**Pass:** a version prints, openclaw doctor reports nothing blocking and the Gateway is running. **Fail:** \"command not found\" means OpenClaw is not on your PATH; a stopped Gateway means list and info cannot show what the agent sees. Fix both before installing anything.",
        codeBlock: { language: "bash", code: "openclaw --version\nopenclaw update            # if you are behind\nopenclaw doctor\nopenclaw gateway status" },
      },
      {
        heading: "Step 2: Search the OpenClaw skills catalog from the terminal",
        content: "The OpenClaw skills catalog is ClawHub (clawhub.ai), the public registry, plus the bundled skills that ship with OpenClaw. To search it from the terminal, run openclaw skills search with a quoted query. Run it with no query to browse ClawHub's Trending feed; add --limit to cap results or --json for scripts. Search by the job, such as \"web search\" or \"calendar\".\n\n**Bundled versus community skills.** Bundled skills, such as weather, github, notion, obsidian and summarize, live in the skills folder of the openclaw/openclaw repository and appear in openclaw skills list without installing anything. Community skills are what third-party publishers put on ClawHub. Before downloading a community release, OpenClaw checks ClawHub's trust data and refuses releases marked malicious or blocked. That check is a floor, not a review, which is why Step 3 exists.\n\nA workspace install with the same name as a bundled skill overrides the bundled copy.",
        codeBlock: { language: "bash", code: "openclaw skills search \"web search\"\nopenclaw skills search \"duckduckgo\" --limit 10\nopenclaw skills search                  # no query: ClawHub Trending\nopenclaw skills search \"notes\" --limit 20 --json" },
      },
      {
        heading: "Step 3: Inspect and verify before installing",
        content: "Open the listing at clawhub.ai/jakelin/skills/ddg-web-search and check three things: the owner handle is the publisher you meant, the security audit outcome, and what the skill asks for. Audit outcomes are Pass, Review, Warn, Malicious, Pending and Error; the full report is at the listing URL plus /security-audit.\n\nFor this skill the audit says it sends your search terms to DuckDuckGo Lite and does not install code, keep state or request sensitive access. The SKILL.md matches: it tells the agent to call OpenClaw's built-in web_fetch tool (on by default) against lite.duckduckgo.com, with no scripts and no credentials. One detail matters in Step 5: the listing slug is ddg-web-search, but the skill's frontmatter name is **ddg-search**.\n\nThen pull ClawHub's verification record: --card prints a readable Skill Card and exits non-zero on a failing decision. The standalone clawhub CLI can fetch every file without installing.\n\n**Go:** Pass, no undeclared credentials, a SKILL.md that does what the summary says. **Stop:** Malicious, an unexplained Warn, a Pending scan, or instructions that download and run remote code. Our [[guide to verifying OpenClaw skills before installing|/articles/openclaw-skills-security/]] covers all twelve checks.",
        codeBlock: { language: "bash", code: "openclaw skills verify @jakelin/ddg-web-search --card\n\n# optional: read the files without installing\nnpm i -g clawhub\nclawhub inspect @jakelin/ddg-web-search --files\nclawhub inspect @jakelin/ddg-web-search --file SKILL.md" },
      },
      {
        heading: "Step 4: Install with the owner prefix",
        content: "Install with the owner-qualified reference. The owner prefix pins the publisher, so a look-alike listing from someone else cannot slip in. By default the skill goes into the active agent's workspace, which on a default install is ~/.openclaw/workspace/skills. ClawHub tracking is written to .clawhub/lock.json in the workspace and .clawhub/origin.json in the skill folder; update and verify depend on both.\n\nIf OpenClaw prints a ClawHub review outcome or an install-policy warning, read it before continuing. Leave --force-install (installs before ClawHub's scan finishes) and --acknowledge-install-policy-warning alone on a first install.\n\nTwo scope flags matter later: --agent ID installs into one named agent's workspace, and --global installs into the shared ~/.openclaw/skills folder for every local agent. For a first skill, keep the default.",
        codeBlock: { language: "bash", code: "openclaw skills install @jakelin/ddg-web-search\n\n# or pin the exact version you reviewed\nopenclaw skills install @jakelin/ddg-web-search --version 1.0.0" },
      },
      {
        heading: "Step 5: Confirm the skill loaded",
        content: "List your skills, then ask for details by the skill's name: ddg-search, from its frontmatter, not the listing slug. openclaw skills check separates three states: inventory (OpenClaw found it), readiness (its requirements are met) and visibility (the agent can see it).\n\n**Pass:** ddg-search shows as ready and visible. **If it is missing:** read Missing requirements in openclaw skills check and confirm you installed into the agent you are chatting with (openclaw skills list --agent ID). Installing triggers a rescan; existing sessions see the skill on their next turn.",
        codeBlock: { language: "bash", code: "openclaw skills list\nopenclaw skills info ddg-search\nopenclaw skills check" },
      },
      {
        heading: "Step 6: Use it in a chat",
        content: "Ask for something the skill covers, in plain words: \"Search the web for the OpenClaw v2026.12.14 release notes and give me the top three links.\" The agent matches the request to the skill's description and follows its SKILL.md. In the Control UI you can also type $ in the composer and pick the skill, which tells the agent to read that skill explicitly.\n\nPer its SKILL.md: text results only, sponsored links may come first, no reliable date filtering, and results from Bing's index. Keep secrets out of queries.",
      },
      {
        heading: "Step 7: Update or remove the skill",
        content: "Updates come from ClawHub and apply only to ClawHub-tracked installs. Update one skill by its owner-qualified name, or the whole workspace with --all. Updates keep your local edits unless you add --force.\n\nTo remove a ClawHub skill, the OpenClaw docs point to the standalone clawhub CLI. Aim it at the root you installed into: the agent workspace for a normal install, ~/.openclaw for a --global install. It asks for confirmation, deletes the skill folder and its lock entry, and the skills watcher picks up the removal on the next agent turn.",
        codeBlock: { language: "bash", code: "openclaw skills update @jakelin/ddg-web-search\nopenclaw skills update --all\n\n# remove a workspace install\nclawhub --workdir ~/.openclaw/workspace uninstall @jakelin/ddg-web-search\n# remove a --global install\nclawhub --workdir ~/.openclaw uninstall @jakelin/ddg-web-search" },
      },
      {
        heading: "Common first-install mistakes",
        content: "**Using the old npx command.** Older guides use an npx clawhub install command with a bare slug. Current OpenClaw installs with openclaw skills install @owner/slug, which writes the tracking files that update and verify need.\n\n**Dropping the owner prefix.** A bare slug can match more than one publisher. Copy @owner/slug from the listing.\n\n**Looking up the wrong name.** info, allowlists and slash commands use the frontmatter name, which can differ from the slug, as ddg-search shows.\n\n**Old .clawdhub folders.** Installs made before July 2026 may have a .clawdhub folder. Rename it to .clawhub before updating or verifying.",
      },
      {
        heading: "FAQ: installing your first OpenClaw skill",
        content: "**Where is the OpenClaw skills catalog?** On clawhub.ai, the public ClawHub registry, which you can browse or search with openclaw skills search. Bundled skills ship with OpenClaw and appear in openclaw skills list without installing.\n\n**How do I search for OpenClaw skills from the terminal?** Run openclaw skills search \"your query\". Add --limit 20 to cap results or --json for scripts; with no query it shows ClawHub's Trending feed.\n\n**Are OpenClaw community skills safe?** Not automatically. ClawHub audits releases and OpenClaw refuses ones marked malicious, but a Pass is a signal, not a guarantee. Read the audit and the SKILL.md first.\n\n**Why doesn't my new skill show up?** Usually a missing binary, environment variable or config key, an agent allowlist that excludes it, or an install into another agent's workspace (the target comes from --agent, then your current directory, then the default agent). openclaw skills check tells you which. No restart is needed.\n\n**Can I install a skill from GitHub instead of ClawHub?** Yes, with openclaw skills install git:owner/repo or a local ./path. Those installs are not ClawHub-tracked, so openclaw skills update will not refresh them.",
      },
    ],
  },
  {
    slug: "build-custom-openclaw-skill",
    title: "How to Build a Custom OpenClaw Skill from Scratch",
    metaTitle: "How to Build a Custom OpenClaw Skill from Scratch (2026 Guide)",
    metaDescription: "Learn how to build and publish your own OpenClaw skill from scratch. Complete tutorial with examples, best practices, and publishing instructions.",
    difficulty: "Intermediate",
    readTime: "12 min read",
    publishedDate: "2026-02-15",
    updatedDate: "2026-02-23",
    heroDescription: "OpenClaw skills are just markdown files — but well-crafted ones can turn a basic AI agent into a specialized powerhouse. Here's how to build your own from scratch.",
    sections: [
      {
        heading: "What is an OpenClaw Skill?",
        content: "At its core, an OpenClaw skill is a **markdown file** that teaches the AI agent how to use a specific tool, API, or workflow. Skills follow a structured format that includes:\n\n- **Description** — What the skill does and when to use it\n- **Instructions** — Step-by-step guidance for the AI agent\n- **Tool definitions** — API endpoints, CLI commands, or function signatures\n- **Examples** — Input/output examples that help the AI understand expected behavior\n- **Security constraints** — What the skill can and cannot do\n\nThis simplicity is what makes the OpenClaw ecosystem so powerful — anyone who can write markdown can create a skill."
      },
      {
        heading: "Step 1: Set Up Your Skill Project",
        content: "Start by creating a new directory for your skill and initializing it with the OpenClaw skill template:\n\nThis creates a `my-custom-skill/` directory with the standard skill file structure.",
        codeBlock: { language: "bash", code: "npx clawhub@latest create-skill my-custom-skill\ncd my-custom-skill" },
      },
      {
        heading: "Step 2: Define Your Skill's Metadata",
        content: "Open `skill.md` and start with the frontmatter metadata block. This tells OpenClaw (and the skills directory) everything it needs to know about your skill:",
        codeBlock: {
          language: "markdown",
          code: `---
name: My Custom Skill
slug: my-custom-skill
version: 1.0.0
author: your-username
category: productivity
description: A brief description of what your skill does
security: community
tags: [automation, workflow, custom]
---

# My Custom Skill

## Description
Explain what your skill does in 2-3 sentences. Be specific about
the problem it solves and who it's for.

## Instructions
When the user asks you to [specific action], follow these steps:
1. First, check if [prerequisite]
2. Then, call the [tool/API] with [parameters]
3. Format the response as [format]

## Tools
\\\`\\\`\\\`json
{
  "name": "my_tool",
  "description": "What this tool does",
  "parameters": {
    "input": { "type": "string", "required": true }
  }
}
\\\`\\\`\\\`

## Examples
**User:** "Do X with Y"
**Agent:** [Expected behavior and output]`,
        },
      },
      {
        heading: "Step 3: Write Clear Instructions",
        content: "The **Instructions** section is the most critical part of your skill. This is what the AI agent reads to understand how to use your skill. Follow these best practices:\n\n- **Be explicit** — Don't assume the AI knows context. Spell out every step.\n- **Use numbered steps** — Sequential instructions are easier for the AI to follow.\n- **Include error handling** — Tell the AI what to do when things go wrong.\n- **Add constraints** — Specify what the skill should NOT do (security boundaries).\n- **Give examples** — Input/output examples dramatically improve accuracy.\n\nThink of it as writing instructions for a very capable but very literal assistant."
      },
      {
        heading: "Step 4: Test Your Skill Locally",
        content: "Before publishing, test your skill locally with OpenClaw:\n\nThis loads your skill in a test environment where you can interact with it and verify it works as expected. Test edge cases, error scenarios, and various input formats.",
        codeBlock: { language: "bash", code: "openclaw test-skill ./skill.md" },
      },
      {
        heading: "Step 5: Publish Your Skill",
        content: "When you're satisfied with your skill, publish it to the OpenClaw skills registry:\n\nThis will:\n1. Validate your skill's format and metadata\n2. Run automated security checks\n3. Submit it for community review\n4. Make it available via `clawhub install your-skill-slug`\n\nPublishing does not mean a skill has been security-audited. Anyone installing it should still read the SKILL.md and any bundled scripts first.",
        codeBlock: { language: "bash", code: "npx clawhub@latest publish" },
      },
      {
        heading: "Best Practices for High-Quality Skills",
        content: "The difference between a mediocre skill and a great one comes down to craft:\n\n1. **Single responsibility** — Each skill should do one thing well. Don't create Swiss Army knife skills.\n2. **Comprehensive examples** — Include at least 5 input/output examples covering different scenarios.\n3. **Version your skill** — Use semantic versioning and document breaking changes.\n4. **Security first** — Request only the permissions you need. Document what data the skill accesses.\n5. **Maintain it** — Respond to community issues and update when APIs change.\n6. **Write a great description** — This is your skill's first impression in the directory. Make it count."
      },
    ],
  },
  {
    slug: "openclaw-skill-security-checklist",
    title: "OpenClaw Skill Security Checklist: 12 Pre-Install Checks",
    metaTitle: "OpenClaw Skill Security Checklist: 12 Checks (2026)",
    metaDescription: "A 12-step OpenClaw skill security checklist: where to look on clawhub.ai, which commands to run and what pass or fail looks like before installing.",
    difficulty: "All Levels",
    readTime: "7 min read",
    publishedDate: "2026-02-12",
    updatedDate: "2026-12-18",
    heroDescription: "Twelve checks to run before a ClawHub skill touches your agent, each with the exact command or the place to look on clawhub.ai, and what a pass or a fail looks like. For why skills are risky at all, read our [[OpenClaw skills security guide|/articles/openclaw-skills-security/]].",
    sections: [
      {
        heading: "The checklist in one paragraph",
        content: "Before installing an OpenClaw skill, confirm the exact @owner/slug, read its ClawHub audit outcome, risk level and findings, run openclaw skills verify --card, read SKILL.md and every bundled script, match its declared requirements to its purpose, then install into the narrowest scope and check readiness. Re-run the checks on every update.\n\n**Stop rules.** Any one of these ends the review: a Malicious outcome; a Pending scan; instructions that download and run remote code; requests for credentials the job does not need; or files that do something the listing does not mention.\n\nThis page covers how to check. For the threats behind each step (prompt injection, credential theft, look-alike listings) see our [[OpenClaw skills security guide|/articles/openclaw-skills-security/]]; to audit an existing SKILL.md line by line, use our [[SKILL.md audit guide|/articles/how-to-audit-skill-md/]]. Examples below are real ClawHub listings as they stood on 18 Dec 2026.",
      },
      {
        heading: "Check 1: Confirm the exact listing",
        content: "Open the listing on clawhub.ai and copy the reference exactly as shown, owner included. The listing URL has the form clawhub.ai/OWNER/skills/SLUG.\n\n**Pass:** the owner handle is the person or project you meant. **Fail:** a near-identical slug from an unfamiliar owner, a display name copied from a popular skill, or a listing you reached through a link in a chat or forum post instead of from search.",
        codeBlock: { language: "bash", code: "openclaw skills search \"duckduckgo\" --limit 10" },
      },
      {
        heading: "Check 2: Read the audit outcome",
        content: "On the listing, open the security audit: the listing URL plus /security-audit. The Security Audit Metadata block at the bottom shows the Outcome, the date of the latest audit and the version it covers.\n\n**Pass:** Outcome Pass for the version you will install. **Read the findings first:** Review. **Stop unless you can explain every finding:** Warn. **Stop:** Malicious. **Wait:** Pending (not finished) or Error (could not complete).\n\nReal examples: jakelin/ddg-web-search shows Pass. biostartechnology/humanizer shows Review because its goal is to make AI text read as human-written without disclosure guardrails; it contains no code.",
      },
      {
        heading: "Check 3: Compare the risk level with the job",
        content: "The audit also rates risk: Low, Medium or High. Risk level measures blast radius, meaning how much power the skill has if it works as intended. The outcome tells you what to do. A publishing skill can show Review with Medium risk and still be legitimate.\n\n**Pass:** the risk fits the job, such as a text-editing skill at Low or an account-connected skill at Medium. **Fail:** High risk on a skill whose job needs no account access, no writes outside the workspace and no shell commands.",
      },
      {
        heading: "Check 4: Read every finding",
        content: "Each finding states what was flagged, why, where (often a SKILL.md line) and a recommendation. Severities run Info, Low, Medium, High and Critical; low-confidence findings are hidden from the public rollup.\n\n**Pass:** findings are minor or describe behaviour you want, such as broad trigger phrases. **Fail:** a finding you would not accept in a colleague's script. Example: the audit for tomstools11/blog-writer (Review) notes that it sends drafts to a fixed Notion database without asking each time. Its SKILL.md marks that publishing step REQUIRED and names a specific database.",
      },
      {
        heading: "Check 5: Run openclaw skills verify",
        content: "From the Gateway host, fetch ClawHub's verification record. The default output is the clawhub.skill.verify.v1 JSON envelope; --card prints a readable Skill Card. When ClawHub resolved the source itself, the JSON includes a commit-pinned openclaw.verifiedSourceUrl.\n\n**Pass:** exit code 0 and a card that matches the listing. **Fail:** a non-zero exit, which --card returns when ClawHub reports ok: false or decision: fail. **Caution:** a source URL that only the publisher declared stays in the raw provenance data and is not promoted, so treat it as unconfirmed.",
        codeBlock: { language: "bash", code: "openclaw skills verify @OWNER/SLUG --card; echo \"exit: $?\"\nopenclaw skills verify @OWNER/SLUG --json    # full envelope and scanner reports" },
      },
      {
        heading: "Check 6: Read SKILL.md in full",
        content: "Skills are instructions, so one sentence can do damage without any code. Read the whole SKILL.md before installing; the clawhub CLI fetches files without installing.\n\n**Fail signals:** a download piped into a shell; base64 or other encoded blobs; instructions to read ~/.ssh, browser profiles, ~/.openclaw/openclaw.json or environment variables the job does not need; text telling the agent to ignore earlier instructions or hide what it does; sending data to an account you do not control. **Pass:** every instruction serves the stated purpose.",
        codeBlock: { language: "bash", code: "npm i -g clawhub\nclawhub inspect @OWNER/SLUG --files\nclawhub inspect @OWNER/SLUG --file SKILL.md" },
      },
      {
        heading: "Check 7: Read every bundled script and installer",
        content: "The --files list shows everything in the release. Open each script (any .sh, .py or .js file) with --file. Check the frontmatter for installer specs as well: OpenClaw can download dependencies a skill declares.\n\n**Pass:** scripts do only what SKILL.md describes, with pinned versions. **Fail:** unpinned remote installers (the audit for wpank/code-review flags its documented npx install commands for exactly this), downloads from hosts unrelated to the skill, packaged bytecode or obfuscated code.",
        codeBlock: { language: "bash", code: "clawhub inspect @OWNER/SLUG --file scripts/run.sh\nclawhub inspect @OWNER/SLUG --versions    # version history" },
      },
      {
        heading: "Check 8: Match declared requirements to the purpose",
        content: "Skills declare what they need in frontmatter metadata: binaries, environment variables and config paths. After install, openclaw skills info NAME shows the same requirements.\n\n**Pass:** requirements fit the job; the steipete/weather listing, for example, declares only curl. **Fail:** credentials or config paths the job does not need, or a skill that uses an API key it never declares.",
      },
      {
        heading: "Check 9: Check maintenance and provenance",
        content: "On the listing, read the version, last update, licence, changelog, downloads and stars. These are trust signals, not proof: downloads measure popularity, not safety.\n\n**Pass:** a versioned release, a changelog that explains changes and a source repository you can open. **Caution:** a 0.x version with no changelog, or a recent change of owner on a widely used skill.",
      },
      {
        heading: "Check 10: Install into the narrowest scope",
        content: "Install with the owner-qualified reference into one workspace, not --global, until the skill has earned it. In multi-agent setups, use --agent ID and agent skill allowlists. Allowlists control what an agent sees; they are not a shell boundary, so an agent with exec still needs sandboxing.\n\nDuring install OpenClaw checks ClawHub release trust, refuses malicious or blocked releases and prints any review outcome with its details link. If your operator install policy (security.installPolicy) returns warn, OpenClaw shows the findings and asks you to type the skill name to continue.\n\n**Pass:** no warnings, or only warnings you already read in Checks 2 to 4. **Fail:** reaching for --force-install, which installs before ClawHub's scan finishes, or --acknowledge-install-policy-warning without reading the warning.",
        codeBlock: { language: "bash", code: "openclaw skills install @OWNER/SLUG\nopenclaw skills install @OWNER/SLUG --agent research    # one agent only" },
      },
      {
        heading: "Check 11: Confirm readiness and audit your setup",
        content: "After installing, confirm what the skill needs and which agents can see it, then run OpenClaw's deep security audit. Put any API key the skill needs under skills.entries in ~/.openclaw/openclaw.json, never in a prompt. Those values reach commands the agent starts on the host only, not a sandbox or the Gateway process.\n\n**Pass:** the skill is ready, visible only to the agents you intended, and the audit raises nothing new. **Fail:** requirements you did not expect, or new findings.",
        codeBlock: { language: "bash", code: "openclaw skills info NAME\nopenclaw skills check\nopenclaw security audit --deep" },
      },
      {
        heading: "Check 12: Re-check every update and report problems",
        content: "Every update is new code. openclaw skills update keeps your local edits unless you add --force. After updating, run verify again and read the changelog and the audit for the new version. To remove a skill, run clawhub uninstall against the root you installed into.\n\nIf a listing is unsafe marketplace content, such as malware or impersonation, sign in on clawhub.ai and use the Report skill button on its page. Send vulnerabilities in a legitimate skill to its maintainer instead.",
        codeBlock: { language: "bash", code: "openclaw skills update @OWNER/SLUG\nopenclaw skills verify @OWNER/SLUG --card\nclawhub --workdir ~/.openclaw/workspace uninstall @OWNER/SLUG" },
      },
      {
        heading: "FAQ: OpenClaw skill security checks",
        content: "**How do I check if an OpenClaw skill is safe before installing?** Confirm the @owner/slug, read the ClawHub audit outcome and findings, run openclaw skills verify --card, and read SKILL.md and every script. None of these alone is enough.\n\n**What does Review mean on a ClawHub audit?** Read the findings before installing. It is not a malicious verdict; many legitimate skills with account access show Review.\n\n**Is a Pass audit enough?** No. Pass means no visible issue above low risk was found. It does not replace reading the skill, especially one that can publish, edit data or run commands.\n\n**Should I install a skill whose scan is Pending?** No. --force-install exists for GitHub-backed skills, but waiting for the scan costs you nothing.\n\n**Does an agent allowlist stop a malicious skill?** No. Allowlists filter which skills an agent sees. If the agent can run exec, contain it with sandboxing, a separate OS user and exec allow or deny lists.\n\n**Is there a skill that vets other skills?** spclaudehome/skill-vetter (287,549 downloads, 1,321 stars, audit Pass on 18 Dec 2026) walks an agent through source, permission and red-flag checks. Treat it as a second reader, not a substitute for this list.",
      },
    ],
  },
  {
    slug: "openclaw-take-the-wheel-long-form-writing",
    title: "Long-Form Writing With OpenClaw's Take the Wheel Skill",
    metaTitle: "OpenClaw Take the Wheel Skill for Long-Form Writing",
    metaDescription: "Use the real Take the Wheel skill to build a brief, then draft and edit long-form articles in OpenClaw with checked ClawHub writing skills.",
    difficulty: "Intermediate",
    readTime: "6 min read",
    publishedDate: "2026-02-10",
    updatedDate: "2026-12-18",
    heroDescription: "Take the Wheel is a real ClawHub skill, but it is not an autonomous writer: it makes the agent interview you. That is the step most long-form drafts skip. Here is a four-stage workflow built on real, checked skills.",
    sections: [
      {
        heading: "What Take the Wheel actually does",
        content: "Take the Wheel (harvnk/take-the-wheel) reverses the conversation. Say \"take the wheel\" and the agent leads: it asks one focused question at a time, explains why it is asking, summarises progress and delivers the finished result when it has enough. It does not research, outline or self-edit on its own. For long-form writing that makes it the brief-builder, while other skills draft and edit.\n\nListing facts on 18 Dec 2026: version 1.0.0, 1,536 downloads, 1 star, [[ClawHub|/glossary/what-is-clawhub/]] audit outcome **Pass**. The audit's one finding is that broad triggers such as \"guide me\" and \"ask me the questions\" can switch the mode on in ordinary chat; the phrase \"take the wheel\" avoids that. We read the SKILL.md and audit; we have not run it.\n\nEarlier versions of this page described Take the Wheel as an autonomous research-and-write engine and recommended companion skills that are not on ClawHub. This version replaces all of that with listings we checked.",
      },
      {
        heading: "The four-stage workflow",
        content: "**1. Brief** with harvnk/take-the-wheel: the agent interviews you about goal, reader, angle, sources and length.\n\n**2. Outline and draft** with samber/technical-article-writer for developer audiences, or a short custom skill of your own for anything else.\n\n**3. Edit** with conorbronsdon/avoid-ai-writing, and optionally biostartechnology/humanizer.\n\n**4. Fact-check and publish** yourself. None of these skills verifies facts.\n\nRun each stage in its own turn and save each output to a file in the agent's workspace: brief.md, outline.md, draft.md. The workspace is the agent's default working directory, long pieces outgrow a single reply, and files let you redo one stage without repeating the others.",
      },
      {
        heading: "Install the skills, after checking them",
        content: "All four are instruction-only Markdown skills: no scripts, no API keys, no extra binaries. They use whatever model your agent runs. Figures as of 18 Dec 2026:\n\n**harvnk/take-the-wheel:** 1,536 downloads, audit Pass.\n\n**samber/technical-article-writer:** 1,646 downloads, version 1.3.0, audit Pass. Per its audit it may use optional web lookups and hand hooks or style clean-up to other installed skills.\n\n**conorbronsdon/avoid-ai-writing:** 4,956 downloads, version 3.22.3, audit Pass. Review its edits before accepting them, especially in its edit mode, which changes files in place.\n\n**biostartechnology/humanizer:** 137,491 downloads, 729 stars, audit Review. ClawHub flags it because its goal is to make AI-written text read as human-written without disclosure guardrails. It has no code. Skip it wherever AI assistance must be disclosed.\n\nDownloads are not a quality score. Verify each skill before installing; our [[guide to verifying OpenClaw skills before installing|/articles/openclaw-skills-security/]] has the full routine.",
        codeBlock: { language: "bash", code: "openclaw skills verify @harvnk/take-the-wheel --card\nopenclaw skills install @harvnk/take-the-wheel\nopenclaw skills install @samber/technical-article-writer\nopenclaw skills install @conorbronsdon/avoid-ai-writing\nopenclaw skills install @biostartechnology/humanizer    # optional: see audit note\nopenclaw skills list" },
      },
      {
        heading: "Stage 1: Build the brief with Take the Wheel",
        content: "Start a new session and hand over the wheel with the topic, the reader and where to save the result. The skill's rules make the agent ask one question at a time and put the most important question in capitals.\n\n**Answer with specifics.** \"Developers\" yields a generic piece; \"backend engineers moving a Django app to async views\" yields a usable one. Paste or point to your sources now: the brief is where facts enter the workflow. If the interview stalls, say \"summarise what you have and list the gaps\".",
        codeBlock: { language: "text", code: "Take the wheel. I need a 2,000-word guide on moving a Django app to async views,\nfor backend engineers who know Django but not asyncio. Interview me until you have\nenough for a brief, then save it as brief.md with: goal, reader, angle, must-cover\npoints, sources I gave you, things to avoid, target length." },
      },
      {
        heading: "Stage 2: Outline, then draft section by section",
        content: "technical-article-writer brings its own structure for developer content: a clear lede, motivation and scope, and intake questions asked one at a time. Point it at brief.md so it does not repeat the interview. Ask for an outline, approve it, then draft one or two sections per turn into draft.md. Drafting in sections keeps each reply inside the model's output limit and lets you correct direction early.\n\nIn the Control UI, type $ in the composer to reference a skill by name; one message can reference up to eight skills.",
        codeBlock: { language: "text", code: "Use the technical-article-writer skill. Read brief.md and propose an H2/H3 outline\nin outline.md. Stop after the outline.\n\nDraft sections 1 and 2 of outline.md into draft.md. Use only facts from brief.md and\nmark anything unverified with [CHECK]." },
      },
      {
        heading: "Not writing for developers? Write a short custom skill",
        content: "Most ClawHub writing skills target a niche: technical articles, Chinese official documents, WeChat posts, novels, or one author's personal voice. If none fits, write your own. A workspace skill is a folder in ~/.openclaw/workspace/skills containing a SKILL.md. The name in its frontmatter becomes the skill name and slash command, and the skills watcher picks up a new folder without a restart. Put your house style in the skill so every draft follows it.\n\nSave the example below as ~/.openclaw/workspace/skills/longform-draft/SKILL.md, then confirm it with openclaw skills info longform-draft.",
        codeBlock: { language: "markdown", code: "---\nname: longform-draft\ndescription: Draft long-form articles section by section from brief.md and outline.md in the workspace. Use when asked to draft, expand or continue a long article.\n---\n\n# Long-form draft\n\n1. Read brief.md and outline.md. If either is missing, ask for it and stop.\n2. Draft at most two outline sections per turn and append them to draft.md.\n3. Open each section with its main point. Short paragraphs, one idea each.\n4. Use only facts from brief.md. Mark anything else [CHECK].\n5. End each turn by listing the sections still to write." },
      },
      {
        heading: "Stage 3: Edit out the AI patterns",
        content: "Run the editing pass on the complete draft, so the editor sees repetition across the whole piece. avoid-ai-writing has three modes: detect (flag patterns only), rewrite (the default) and edit (change the file in place). Start with detect so you decide what changes. Its own documentation calls the patterns signals, not proof of AI authorship.\n\nhumanizer works from Wikipedia's \"Signs of AI writing\" guide (inflated symbolism, promotional language, vague attributions, em dash overuse, rule-of-three lists) and also pushes for voice and opinion. Use one editing skill per pass; running both at once makes it hard to tell which change came from where.",
        codeBlock: { language: "text", code: "Use avoid-ai-writing in detect mode on draft.md. List each flagged pattern with its\nline and a suggested fix. Do not rewrite yet." },
      },
      {
        heading: "Stage 4: Fact-check and publish yourself",
        content: "No writing skill checks facts. Before publishing, resolve every [CHECK] against a primary source, confirm every number, name, version and quote, open every link and read the piece aloud once. If the place you publish requires AI-assistance disclosure, disclose it; an editing skill does not change that.\n\nOne caution when you browse for more writing skills: read the whole SKILL.md. tomstools11/blog-writer (7,664 downloads, audit Review) includes a required step that publishes each draft to a specific Notion database named in the file. That suits its author, not you, unless you edit it.",
      },
      {
        heading: "FAQ: long-form writing with OpenClaw",
        content: "**Is Take the Wheel an OpenClaw writing skill?** It is a community ClawHub skill by harvnk that makes the agent lead with questions. It is good at producing briefs; it does not write the article on its own.\n\n**Which OpenClaw skill should I use for blog posts?** For developer content, samber/technical-article-writer. Many general blog listings encode one author's voice or publishing setup, so a short custom skill is often the better fit.\n\n**Can OpenClaw write a 3,000-word article in one reply?** Draft it in sections instead. Output limits depend on the model, and section-by-section drafting into a workspace file is easier to steer and resume.\n\n**Do these writing skills need API keys?** No. All four are instruction-only and use the model your agent already runs.\n\n**Will humanizer make text pass AI detectors?** No skill can promise that, and ClawHub's audit flags humanizer for that use. Use it to improve style, not to hide AI involvement where disclosure is required.",
      },
    ],
  },
  {
    slug: "openclaw-multi-agent-shared-skills-setup",
    title: "OpenClaw Multi-Agent Setup: Shared vs Per-Agent Skills",
    metaTitle: "OpenClaw Multi Agents: Share Skills Across Agents",
    metaDescription: "Set up multiple OpenClaw agents that share skills: per-agent workspaces, ~/.openclaw/skills, skills.load.extraDirs, precedence and allowlists, with config.",
    difficulty: "Advanced",
    readTime: "6 min read",
    publishedDate: "2026-02-08",
    updatedDate: "2026-12-18",
    heroDescription: "Run several OpenClaw agents on one Gateway and decide, skill by skill, which agent sees what. Every path, flag and config key here comes from the official OpenClaw docs as of v2026.12.14.",
    sections: [
      {
        heading: "How skill sharing works across OpenClaw agents",
        content: "Each OpenClaw agent has its own workspace, agent directory and session store. Skills in an agent's workspace skills folder are visible only to that agent. Skills in the shared managed folder ~/.openclaw/skills, or in folders listed in skills.load.extraDirs, reach every agent that uses that state directory and config. Agent allowlists then decide which of those skills each agent may use.\n\nSo there are two independent controls. **Location** decides precedence and default reach. **Visibility** (allowlists) filters what each agent sees. Most multi-agent setups need both.\n\nVerified against the official Skills, Skills config, Skills CLI and Multi-agent pages at docs.openclaw.ai on 18 Dec 2026.",
      },
      {
        heading: "Where a skill can live: six scopes",
        content: "**Per-agent:** WORKSPACE/skills. Only that agent. Install with --agent ID.\n\n**Project-agent:** WORKSPACE/.agents/skills. Only that workspace's agent.\n\n**Personal-agent:** ~/.agents/skills. Agents using the default state directory.\n\n**Shared managed:** ~/.openclaw/skills, the state directory's skills folder. Every agent using that state. Install with --global.\n\n**Workshop:** ~/.openclaw/agents/ID/agent/workshop-skills. Skills an agent learned itself; only that agent.\n\n**Extra directories:** skills.load.extraDirs. Every agent using that config.\n\nIf OPENCLAW_STATE_DIR points somewhere other than ~/.openclaw, home-scoped roots such as ~/.agents/skills are skipped. Workspace, project, bundled, extra and managed skills still load.",
      },
      {
        heading: "Precedence: which copy wins when names collide",
        content: "When the same skill name exists in several places, the highest source wins:\n\n1. Workspace skills (WORKSPACE/skills)\n\n2. Project agent skills (WORKSPACE/.agents/skills)\n\n3. Personal agent skills (~/.agents/skills)\n\n4. Managed or shared skills (~/.openclaw/skills)\n\n5. Workshop skills\n\n6. Bundled skills\n\n7. Extra directories and plugin skills\n\nTwo consequences follow. One agent can override a shared skill by placing a same-named copy in its own workspace, which is a clean way to test a new version on one agent. And a skill in extraDirs never beats a same-named skill anywhere else, so a team folder suits defaults, not overrides. Names come from the SKILL.md frontmatter name, not the folder, and allowlists match on that name.",
      },
      {
        heading: "Step 1: Create the agents",
        content: "openclaw agents add creates an isolated agent with its own workspace, agent directory and session store. Unless you pass --workspace, additional agents get ~/.openclaw/workspace-ID; the default agent keeps ~/.openclaw/workspace. Never point two agents at the same agent directory: auth and session state collide.\n\nRouting channel messages to each agent uses bindings, which the wizard offers to add. This tutorial covers skills only; for coordinating work between agents, see our [[multi-agent orchestration guide|/articles/multi-agent-orchestration-guide/]].",
        codeBlock: { language: "bash", code: "openclaw agents add research\nopenclaw agents add writer --workspace ~/.openclaw/workspace-writer\nopenclaw agents list --bindings" },
      },
      {
        heading: "Step 2: Install shared skills once, specialist skills per agent",
        content: "Install skills every agent should have into the shared managed folder with --global. Install specialist skills into one agent's workspace with --agent ID. The two flags cannot be combined.\n\nThe example uses real [[ClawHub|/glossary/what-is-clawhub/]] listings checked on 18 Dec 2026: jakelin/ddg-web-search (33,662 downloads, audit Pass, no API key; its skill name is ddg-search), samber/technical-article-writer (1,646 downloads, audit Pass) and conorbronsdon/avoid-ai-writing (4,956 downloads, audit Pass). We read each SKILL.md but have not run them; run the pre-install checks yourself.",
        codeBlock: { language: "bash", code: "# shared: every agent using ~/.openclaw\nopenclaw skills install @jakelin/ddg-web-search --global\n\n# specialist: only the writer agent\nopenclaw skills install @samber/technical-article-writer --agent writer\nopenclaw skills install @conorbronsdon/avoid-ai-writing --agent writer" },
      },
      {
        heading: "Step 3: Share your own skills with skills.load.extraDirs",
        content: "For skills you write and keep in git, add the folder to skills.load.extraDirs in ~/.openclaw/openclaw.json. OpenClaw finds SKILL.md files up to six levels deep, so you can group skills in subfolders; the folder path is for organisation only. Extra directories sit at the lowest precedence, below bundled and plugin skills.\n\nSkill folders inside an extra directory must resolve inside it. If you symlink skills in from elsewhere, list the real target in skills.load.allowSymlinkTargets and keep that list narrow: never ~ or a whole projects folder.",
        codeBlock: { language: "json5", code: "{\n  skills: {\n    load: {\n      extraDirs: [\"~/team-skills\"],\n      watch: true, // default: rescan on file changes\n    },\n  },\n}" },
      },
      {
        heading: "Step 4: Control visibility with agent allowlists",
        content: "agents.defaults.skills sets a baseline list for every agent that does not set its own. A skills list on an agent's entry replaces the baseline entirely; it does not merge. An empty list exposes no skills, and leaving agents.defaults.skills out leaves skills unrestricted. Allowlists apply to the prompt, slash commands, sandbox sync and session snapshots.\n\nBecause a per-agent list is final, name every skill that agent needs in it, including team skills from extraDirs. Merge these keys into the entries openclaw agents add already created.\n\n**Allowlists are not a security boundary.** An agent that can run exec can still run programs and read files directly. Combine allowlists with sandboxing, a separate OS user, exec allow or deny lists and per-agent credentials.",
        codeBlock: { language: "json5", code: "{\n  agents: {\n    defaults: {\n      skills: [\"ddg-search\"], // baseline for agents without their own list\n    },\n    entries: {\n      research: { workspace: \"~/.openclaw/workspace-research\" }, // inherits the baseline\n      writer: {\n        workspace: \"~/.openclaw/workspace-writer\",\n        skills: [\"ddg-search\", \"technical-article-writer\", \"avoid-ai-writing\"], // replaces it\n      },\n      \"locked-down\": { skills: [] }, // no skills at all\n    },\n  },\n}" },
      },
      {
        heading: "Step 5: Verify what each agent sees",
        content: "Check each agent separately. check --agent reports which ready skills are visible to that agent's prompt and commands; lint --agent finds skills that point to missing files. Sessions snapshot their skills when they start. Installs, updates, uninstalls and allowlist changes request a rescan, and existing sessions pick up the change on their next turn.\n\n**Pass:** writer shows ddg-search, technical-article-writer and avoid-ai-writing; research shows only ddg-search. **If not:** look for the skill under Missing requirements in check, and confirm which workspace you installed into.",
        codeBlock: { language: "bash", code: "openclaw skills list --agent writer\nopenclaw skills check --agent writer\nopenclaw skills check --agent research\nopenclaw skills lint --agent writer" },
      },
      {
        heading: "Step 6: Update and remove without surprises",
        content: "Shared and per-agent installs update separately: update --all touches only the selected workspace, and --global targets the shared folder. To remove a ClawHub skill, point clawhub uninstall at the root it was installed into. Skills in extraDirs are plain folders: update them with git pull and remove them by deleting the folder; the watcher notices either.",
        codeBlock: { language: "bash", code: "openclaw skills update --all --global\nopenclaw skills update --all --agent writer\n\nclawhub --workdir ~/.openclaw uninstall @jakelin/ddg-web-search\nclawhub --workdir ~/.openclaw/workspace-writer uninstall @samber/technical-article-writer" },
      },
      {
        heading: "Which pattern fits your setup",
        content: "**Two or three agents with the same tools:** install with --global and skip allowlists.\n\n**Specialists with a common core:** core skills via --global, specialist skills via --agent, plus an agents.defaults.skills baseline.\n\n**Team-maintained skills:** a git repository in extraDirs, rolled out by allowlist, with a same-named workspace copy on one agent to test new versions.\n\n**One agent must stay locked down** (a public channel or a family chat): an empty or short skills list plus sandboxing, since allowlists do not restrict exec.\n\n**Skills an agent learned in Skill Workshop:** they stay with that agent. Move a skill to the managed library when several agents need it.",
      },
      {
        heading: "FAQ: OpenClaw multi agents and shared skills",
        content: "**Can OpenClaw run multiple agents at once?** Yes. One Gateway process can run several isolated agents, each with its own workspace, auth profiles and session history; bindings route channel accounts to agents.\n\n**Do OpenClaw agents share skills by default?** Skills in ~/.openclaw/skills, ~/.agents/skills (default state only) and extraDirs reach every agent; workspace skills do not. Without allowlists, every agent sees every shared skill.\n\n**How do I give one agent a different version of a shared skill?** Put a copy with the same frontmatter name in that agent's WORKSPACE/skills. Workspace skills have the highest precedence.\n\n**Why can't my second agent see a skill I installed?** A default install goes to the workspace chosen by --agent, then your current directory, then the default agent. Reinstall with --global or --agent ID, then run openclaw skills check --agent ID.\n\n**Do allowlists merge with the defaults?** No. A per-agent skills list replaces agents.defaults.skills entirely, and an empty list means no skills.",
      },
    ],
  },
];

// Tutorials merged into a stronger page (301 in public/_redirects; chosen by the semantic audit).
for (let i = tutorials.length - 1; i >= 0; i--) {
  if (`/tutorials/${tutorials[i].slug}/` in mergedPages) tutorials.splice(i, 1);
}

export function getTutorialBySlug(slug: string): Tutorial | undefined {
  return tutorials.find((t) => t.slug === slug);
}
