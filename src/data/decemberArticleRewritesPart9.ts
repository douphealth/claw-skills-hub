import type { ArticleRewrite } from "./decemberArticleRewritesPart1";

// Every step checked 2026-12-25 against docs.openclaw.ai and OpenClaw 2026.12.20 (latest stable release that day).
// Steps from the old article that the official docs do not support were removed, not reworded.
// `videos` is left out on purpose: the article keeps the two videos it already has.
const D = "https://docs.openclaw.ai";

export const decemberArticleRewritesPart9: Record<string, Omit<ArticleRewrite, "videos">> = {
  "openclaw-security-guide": {
    title: "OpenClaw Security Guide: Safe Permissions, Sandboxing, and VPS Best Practices",
    metaTitle: "OpenClaw Security Guide (2026): Sandbox, Permissions, VPS",
    metaDescription: "How to secure OpenClaw step by step: turn on the sandbox, check skills, harden a VPS, set exec approvals and move secrets. Each step links to the official docs.",
    heroDescription: "The steps that matter for a safe OpenClaw setup, in order, each with the official documentation page beside it. Checked on 25 December 2026 against OpenClaw 2026.12.20.",
    updatedDate: "2026-12-25",
    readTime: "10 min read",
    sections: [
      {
        heading: "The short answer",
        content: `OpenClaw is built for one trusted operator, or one team whose members trust each other, per Gateway. Its network defaults are careful, but two things are open until you change them: **the sandbox is off**, and **shell commands on the Gateway run without asking you**. So keep the Gateway on loopback, turn the sandbox on, set exec approvals, move keys out of plain text, and run \`openclaw security audit\` after every change.\n\nWe checked each step on 25 December 2026 against the official documentation and OpenClaw 2026.12.20, the latest stable release that day ([[release notes|https://github.com/openclaw/openclaw/releases/tag/v2026.12.20]]). New versions often appear several times a week, so open the linked page before you copy a setting. We read the documentation; we did not run a penetration test.`,
        table: {
          caption: "What OpenClaw does by default, and what to change",
          headers: ["Control", "Default", "What to do", "Source"],
          rows: [
            ["Gateway address", "This machine only (loopback); all interfaces inside a container", "Leave `gateway.bind` on `loopback` on a normal host", `[[Network exposure|${D}/gateway/security/network-exposure]]`],
            ["Gateway login", "Required, even on loopback", "Use a long random token; the audit warns below 24 characters", `[[Network exposure|${D}/gateway/security/network-exposure]]`],
            ["Direct messages from strangers", "Most channels answer with a pairing code", "Keep `pairing` or an allowlist, never `open`", `[[Access control|${D}/gateway/security/access-control]]`],
            ["Sandbox for tools", "Off", "Turn it on (Layer 1)", `[[Sandboxing|${D}/gateway/sandboxing]]`],
            ["Shell commands on the host", "Run without approval", "Set an approval policy (Layer 4)", `[[Trust model|${D}/gateway/security/trust-model]]`],
            ["Keys in config files", "Plain text is accepted", "Move them to SecretRefs (Layer 4)", `[[Secrets|${D}/gateway/secrets]]`],
          ],
        },
      },
      {
        heading: "Why skills are the first thing to check",
        content: `On 2 February 2026 VirusTotal reported that it had analysed more than 3,016 OpenClaw skills and that hundreds showed malicious characteristics ([[VirusTotal|https://blog.virustotal.com/2026/02/from-automation-to-infection-how.html]]). Five days later OpenClaw announced that every skill published to ClawHub is scanned with VirusTotal ([[OpenClaw blog|https://openclaw.ai/blog/virustotal-partnership]]).\n\nA skill has no permission switch of its own. The \`requires\` block in SKILL.md only decides whether the skill loads ([[Skills|${D}/tools/skills]]). What it can do is set by your tool policy, sandbox and exec approvals. That is why the four layers below are about OpenClaw's own controls and not about what a skill says about itself.`,
      },
      {
        heading: "Layer 1: Turn on the sandbox",
        content: `Two different things are often mixed up. **The agent sandbox** runs the agent's commands and file tools in a container. **The Gateway in Docker** puts OpenClaw itself in a container. The second is optional and does not switch on the first ([[Docker install|${D}/install/docker]]).\n\nOpenClaw calls the sandbox a strong limit, not a perfect boundary. The Gateway, plugins and MCP tools keep running on the host ([[What gets sandboxed|${D}/gateway/sandboxing/what-gets-sandboxed]]). The example below writes out the documented defaults, so you can see what you get.`,
        code: `// ~/.openclaw/openclaw.json (JSON5): merge into your config
{
  agents: {
    defaults: {
      sandbox: {
        mode: "all",              // off (default) | non-main | all
        scope: "agent",           // one container per agent
        workspaceAccess: "none",  // none | ro | rw
        docker: {
          network: "none",        // no internet from the sandbox
          readOnlyRoot: true,
          capDrop: ["ALL"],
        },
      },
    },
  },
}

// then, in a terminal:
// openclaw doctor --fix        builds the sandbox image (npm install)
// openclaw sandbox explain     shows the settings in effect`,
        table: {
          caption: "Sandbox steps",
          headers: ["Step", "Detail", "Source"],
          rows: [
            ["1. Choose a mode", "`all` sandboxes every session. `non-main` leaves your own main session on the host", `[[Modes and scope|${D}/gateway/sandboxing/modes-scope-and-backend]]`],
            ["2. Build the image", "Sandboxed runs fail until the image exists. From an npm install, `openclaw doctor --fix` builds it", `[[Images and setup|${D}/gateway/sandboxing/images-and-setup]]`],
            ["3. Keep the container limits", "No network, read-only root, no Linux capabilities and `no-new-privileges` are already the defaults", `[[Docker backend|${D}/gateway/sandboxing/docker-backend]]`],
            ["4. Mount as little as possible", "Extra folders in `docker.binds` are read-write unless you add `:ro`", `[[Bind mounts|${D}/gateway/sandbox-vs-tool-policy-vs-elevated]]`],
            ["5. Never mount the Docker socket into a sandbox", "It gives the sandbox control of the host", `[[Docker backend|${D}/gateway/sandboxing/docker-backend]]`],
            ["6. Close the way out", "`tools.elevated` runs commands outside the sandbox and is on by default. Set `tools.elevated.enabled: false` if you do not need it", `[[Elevated|${D}/gateway/sandbox-vs-tool-policy-vs-elevated]]`],
            ["7. Apply changes", "Stop the Gateway, then run `openclaw sandbox recreate --all`, or old containers can keep old settings", `[[Sandbox CLI|${D}/cli/sandbox]]`],
          ],
        },
      },
      {
        heading: "If you also run the Gateway in Docker",
        content: `Use the official image, \`ghcr.io/openclaw/openclaw\`, or its Docker Hub mirror \`openclaw/openclaw\`; the docs say to avoid unofficial mirrors ([[Docker install|${D}/install/docker]]). Do not start the Gateway container with \`--network none\`. That setting belongs on the sandbox; the Gateway needs the network to reach your model provider and your channels.\n\nA read-only root works for the Gateway only if you give it writable storage for its state, workspaces, cache and \`/tmp\` ([[Read-only container root|${D}/install/docker]]). Treat the mounted config folder like a password: OAuth tokens are stored there in plain text ([[Docker storage|${D}/install/docker/networking-and-storage]]).`,
      },
      {
        heading: "Layer 2: Check a skill before you install it",
        content: `OpenClaw's documentation says to treat third-party skills as untrusted code and to read them before enabling ([[Skills|${D}/tools/skills]]). These commands show ClawHub's stored result and then install the exact version you looked at. Replace \`@owner/slug\` and the version number.`,
        code: `openclaw skills verify @owner/slug --card
npm i -g clawhub
clawhub inspect @owner/slug --files
clawhub inspect @owner/slug --file SKILL.md
openclaw skills install @owner/slug --version 1.2.0
openclaw security audit --deep`,
        table: {
          caption: "Skill checks",
          headers: ["Step", "Detail", "Source"],
          rows: [
            ["1. Verify", "`verify` reads the stored scan and exits with an error when ClawHub's decision is `fail`. It does not start a new scan", `[[Skills CLI|${D}/cli/skills]]`],
            ["2. Read the audit status", "`Pass`, `Review`, `Warn`, `Malicious`, `Pending` or `Error`. A `Pass` is a good sign, not a guarantee", `[[ClawHub audits|${D}/clawhub/security-audits]]`],
            ["3. Compare claim and content", "Do the name, the requested keys and the files fit together? Our guide to [[auditing a SKILL.md|/articles/how-to-audit-skill-md/]] lists what to look for", `[[ClawHub audits|${D}/clawhub/security-audits]]`],
            ["4. Know what is not scanned", "`skills-sh:` listings are shown as not scanned by ClawHub. Git and local installs do not come from ClawHub, so read them yourself", `[[Skills CLI|${D}/cli/skills]]`],
            ["5. Do not skip a scan", "`--force-install` installs a GitHub-backed skill before its scan is complete", `[[Skills CLI|${D}/cli/skills]]`],
            ["6. Add your own gate", "`security.installPolicy` runs your command before each install and can block it", `[[Install policy|${D}/tools/skills-config]]`],
          ],
        },
      },
      {
        heading: "Layer 3: Harden the VPS",
        content: `Secure your own way into the server before you install OpenClaw. If you use Tailscale, test a second SSH session over it before you restrict public SSH, so you do not lock yourself out ([[Linux server|${D}/vps]]).\n\nOn Debian or Ubuntu the official Ansible installer does much of this for you: a firewall that leaves only SSH open, fail2ban for SSH, unattended security upgrades and a separate \`openclaw\` user. It does not harden the Gateway's systemd unit ([[Ansible|${D}/install/ansible]]).\n\nOpenClaw's documentation does not cover SSH key policy, auditd or host-wide AppArmor and SELinux profiles. Use your Linux distribution's own security guide for those.`,
        code: `# On your computer: reach the Gateway through SSH, not through an open port
ssh -N -L 18789:127.0.0.1:18789 user@gateway-host

# On the server: only what you meant to expose should be open
nmap -p- YOUR_SERVER_IP

# Backup that is checked after it is written
openclaw backup create --output ~/Backups/openclaw --verify`,
        table: {
          caption: "VPS steps",
          headers: ["Step", "Detail", "Source"],
          rows: [
            ["1. Separate user", "Run the Gateway as its own OS user. Do not add that user to the `docker` group, which equals root", `[[Secrets and storage|${D}/gateway/security/secrets-and-storage]], [[Ansible|${D}/install/ansible]]`],
            ["2. Keep the Gateway on loopback", "Reach it through an SSH tunnel or Tailscale Serve", `[[Remote access|${D}/gateway/remote]]`],
            ["3. Close the firewall", "Published Docker ports bypass normal UFW rules. Put those rules in the `DOCKER-USER` chain", `[[Network exposure|${D}/gateway/security/network-exposure]]`],
            ["4. Lock the files", "`~/.openclaw` with mode `700`, `openclaw.json` with `600`. `openclaw security audit --fix` sets both", `[[Secrets and storage|${D}/gateway/security/secrets-and-storage]]`],
            ["5. Encrypt the disk", "Use full-disk encryption on the Gateway host", `[[Secrets and storage|${D}/gateway/security/secrets-and-storage]]`],
            ["6. Update Node.js", "Node 26.15.1 or newer is recommended; 24.24.0 or newer on the 24 line is supported", `[[Node.js|${D}/install/node]]`],
            ["7. Back up, encrypted", "Backups contain credentials and chat history. If one leaks, change the credentials", `[[Backups|${D}/install/backups]]`],
          ],
        },
      },
      {
        heading: "Layer 4: Approvals, tools and secrets",
        content: `The \`cautious\` preset runs commands on your allowlist, asks you about the rest, and refuses if nobody answers. Stop the Gateway first; the command will not run while the Gateway is up ([[Exec approvals|${D}/tools/exec-approvals]]).\n\n**One detail to watch:** the preset also sets the command host to \`gateway\`, which is your machine. If you turned on the sandbox in Layer 1, set the host back to \`auto\` so commands stay in the container.\n\nApprovals reduce accidents. The docs are clear that they are not a security boundary between users.`,
        code: `openclaw gateway stop
openclaw exec-policy preset cautious
openclaw exec-policy set --host auto     # keep commands in the sandbox
openclaw gateway start
openclaw exec-policy show

# Find plain-text keys, then move them step by step
openclaw secrets audit --check
openclaw secrets configure --plan-out /tmp/openclaw-secrets-plan.json
openclaw secrets apply --from /tmp/openclaw-secrets-plan.json --dry-run
openclaw secrets apply --from /tmp/openclaw-secrets-plan.json
openclaw secrets reload`,
        table: {
          caption: "Permission and secret steps",
          headers: ["Step", "Detail", "Source"],
          rows: [
            ["1. Set exec approvals", "Preset `cautious`, or `deny-all` if no agent needs a shell on this machine", `[[Exec approvals|${D}/tools/exec-approvals]]`],
            ["2. Remove admin tools from exposed agents", "For agents that read untrusted content, deny `group:automation`, `sessions_spawn` and `sessions_send`", `[[Tool permissions|${D}/gateway/security/tool-permissions]]`],
            ["3. Separate conversations", "If several people can message the bot, set `session.dmScope` to `per-channel-peer`", `[[Access control|${D}/gateway/security/access-control]]`],
            ["4. Limit agents to their own sessions", "Without a sandbox, an agent can read and message every session on the Gateway. Set `tools.sessions.visibility`", `[[Trust model|${D}/gateway/security/trust-model]]`],
            ["5. Move keys to SecretRefs", "They can point to an environment variable, a file, a password manager or OpenClaw's own store", `[[Secrets|${D}/gateway/secrets]]`],
            ["6. Remove the leftovers", "An agent with file or shell tools can read any plain-text key it can reach, including `.env` files and old backups", `[[Secrets at runtime|${D}/gateway/secrets/runtime-model]]`],
            ["7. Use separate accounts", "Do not sign a shared or business agent in to personal accounts or password managers", `[[Secrets and storage|${D}/gateway/security/secrets-and-storage]]`],
            ["8. Plan for prompt injection", "Web pages, emails and files can carry instructions. Give `exec`, `browser` and web tools only to agents that need them", `[[Prompt injection|${D}/gateway/security/prompt-injection]]`],
          ],
        },
      },
      {
        heading: "Run the security audit, and know what it does not fix",
        content: `\`openclaw security audit\` reads your config and files and changes nothing. \`--deep\` also checks the running Gateway. \`--fix\` turns open group policies into allowlists and tightens file permissions. It does **not** change tokens or keys, switch off tools, change how the Gateway is exposed, or remove plugins and skills ([[Security CLI|${D}/cli/security]]).\n\nFix findings in this order: open chats with tools enabled, public network exposure, remote browser control, file permissions, then plugins ([[Running the audit|${D}/gateway/security/running-the-audit]]).`,
        code: `openclaw security audit
openclaw security audit --deep
openclaw security audit --fix`,
      },
      {
        heading: "If you think something went wrong",
        content: `**Contain it.** Stop the Gateway, set \`gateway.bind\` to \`loopback\`, switch off Tailscale Funnel or Serve, and set risky chats to \`dmPolicy: "disabled"\`.\n\n**Change the secrets.** Start with the Gateway token or password, then remote clients, then every model and channel key. Paired command-line and node tokens keep working after that, so check \`openclaw devices list\` and \`openclaw nodes list\` and remove what you do not know.\n\n**Look back.** Read \`openclaw logs\`, check recent config changes, and run \`openclaw security audit --deep\` again. Changing the token does not stop work that is already running. All steps are in the official [[incident response|${D}/gateway/security/operator-incident-response]] page.`,
      },
      {
        heading: "FAQ: OpenClaw Security",
        content: `**Is OpenClaw safe to use?**\nIt can be, for one trusted operator or team per Gateway. The sandbox and command approvals are off by default, so the result depends on your setup. Turn both on, keep the Gateway on loopback and run \`openclaw security audit\` ([[Security|${D}/gateway/security]]).\n\n**Is the OpenClaw sandbox on by default?**\nNo. Set \`agents.defaults.sandbox.mode\` to \`non-main\` or \`all\` and build the sandbox image first ([[Sandboxing|${D}/gateway/sandboxing]]).\n\n**Does a clean ClawHub scan mean a skill is safe?**\nNo. ClawHub calls its audits strong signals, not a guarantee. Read the SKILL.md and any scripts, and try the skill in a sandboxed agent first. See [[OpenClaw skills security|/articles/openclaw-skills-security/]] for the full process.\n\n**Should I run OpenClaw as root?**\nNo. Give the Gateway its own OS user. The official Ansible installer creates an unprivileged \`openclaw\` user for this ([[Ansible|${D}/install/ansible]]).\n\n**Can a skill access my API keys?**\nYes, if the agent can read them. An agent with file or shell tools can read plain-text keys in \`openclaw.json\`, \`.env\` and old files. Move them to SecretRefs and delete the copies ([[Secrets|${D}/gateway/secrets]]).\n\n**Can several people share one Gateway?**\nOnly if they trust each other. Everyone who can message an agent shares its tool access. Give people who do not trust each other separate Gateways ([[Trust model|${D}/gateway/security/trust-model]]).\n\n**Is NanoClaw more secure than OpenClaw?**\nWe have not tested one against the other, so we do not name a winner. For OpenClaw, the sandbox is optional and off by default. See our [[OpenClaw and NanoClaw comparison|/articles/openclaw-vs-nanoclaw/]].\n\n**What about MCP security?**\nMCP tools run on the host, not in the sandbox, and follow your tool policy. Expose only the tools you need with \`--include\` when you add a server ([[MCP servers|${D}/tools/mcp]]). See our [[MCP guide|/articles/openclaw-mcp-vs-skills/]].`,
      },
    ],
    guide: {
      keyTakeaways: [
        "One Gateway is for one trusted person or team. People who do not trust each other need separate Gateways.",
        "The sandbox is off by default, and shell commands on the Gateway run without approval. Change both.",
        "Sandbox containers already have no network, a read-only root and no Linux capabilities. Running the Gateway in Docker does not turn the sandbox on.",
        "`openclaw exec-policy preset cautious` also moves commands to the host. Set the host back to `auto` if you use the sandbox.",
        "A clean ClawHub audit is a good sign, not a guarantee. Read the skill first.",
        "Checked 25 December 2026 against OpenClaw 2026.12.20.",
      ],
      decisionTitle: "Which setup fits you?",
      decisions: [
        { label: "Only I use it, on my own computer", action: "Keep the Gateway on loopback, set the sandbox to `non-main` or `all`, and use the `cautious` preset." },
        { label: "It runs on a VPS", action: "Use a separate OS user, keep loopback, connect through an SSH tunnel or Tailscale Serve, and leave only SSH open." },
        { label: "My team shares one agent", action: "Fine if everyone trusts each other. Use a dedicated machine or VPS and business accounts only, and sandbox every session." },
        { label: "Strangers can message it", action: "Keep pairing or an allowlist, set the sandbox to `all`, and deny shell, file and automation tools for that agent." },
      ],
      checklist: [
        "`gateway.bind` is `loopback`, or the Gateway sits behind Tailscale Serve or a trusted proxy.",
        "The Gateway token is long and random.",
        "Direct messages use `pairing` or an allowlist; groups need a mention.",
        "`agents.defaults.sandbox.mode` is `all` or `non-main`, and the image is built.",
        "`openclaw sandbox explain` shows no unexpected mounts.",
        "`tools.elevated.enabled` is `false`, unless you need it.",
        "`openclaw exec-policy show` reports the approval policy you wanted.",
        "Every skill was verified and read before it was installed.",
        "The Gateway runs as its own user, not root and not in the `docker` group.",
        "Only SSH and the ports you chose are reachable from outside.",
        "`openclaw secrets audit --check` finds no plain-text keys.",
        "`openclaw security audit --deep` shows no open critical finding, and an encrypted backup exists.",
      ],
      sources: [
        { label: "OpenClaw docs: Security", url: `${D}/gateway/security` },
        { label: "OpenClaw docs: Hardened baselines", url: `${D}/gateway/security/hardened-baseline` },
        { label: "OpenClaw docs: Sandboxing", url: `${D}/gateway/sandboxing` },
        { label: "OpenClaw docs: Exec approvals", url: `${D}/tools/exec-approvals` },
        { label: "OpenClaw docs: Network exposure", url: `${D}/gateway/security/network-exposure` },
        { label: "OpenClaw docs: Secrets management", url: `${D}/gateway/secrets` },
        { label: "OpenClaw docs: ClawHub security audits", url: `${D}/clawhub/security-audits` },
        { label: "OpenClaw docs: Linux server", url: `${D}/vps` },
        { label: "OpenClaw 2026.12.20 release notes", url: "https://github.com/openclaw/openclaw/releases/tag/v2026.12.20" },
        { label: "VirusTotal: malicious OpenClaw skills (2 Feb 2026)", url: "https://blog.virustotal.com/2026/02/from-automation-to-infection-how.html" },
      ],
    },
    skills: [],
  },
};