import type { ArticleRewrite } from "./decemberArticleRewritesPart1";
export const decemberArticleRewritesPart2: Record<string, ArticleRewrite> = {
  "security-audit-checklist-openclaw-skills": {
    "title": "OpenClaw Skills Security Audit Checklist for Production Teams",
    "metaTitle": "OpenClaw Security Checklist: 8 Production Controls",
    "metaDescription": "An eight-control OpenClaw security checklist covering isolation, credentials, tool policies, skill releases, testing, monitoring and incident response.",
    "heroDescription": "Approve the exact skill release, restrict the runtime, test against synthetic inputs and maintain a revocation and rollback plan before granting production access.",
    "updatedDate": "2026-12-15",
    "readTime": "3 min read",
    "sections": [
      {
        "heading": "The production security checklist at a glance",
        "content": "A production OpenClaw skill is ready only when its identity, dependencies, effective permissions, data destinations, test behavior, approval gates, monitoring and rollback are understood. A clean registry scan cannot replace those controls. Assign an owner to every agent and connector; a missing owner is a deployment blocker.\n\nThis checklist is a team release framework, not a certification or guarantee. For inspecting individual packages, follow [[how to audit a SKILL.md|/articles/how-to-audit-skill-md/]] first."
      },
      {
        "heading": "Control 1 — establish the trust boundary",
        "content": "Document who can send requests to the agent, which identities are authorized to administer it, where its workspace lives and which systems it can reach. Treat messages, web pages, attachments, tool output and community skills as potentially untrusted. Do not equate an authenticated chat participant with an administrator. Keep sensitive agents separate from public-facing or email-triggered agents."
      },
      {
        "heading": "Control 2 — inventory the release and dependencies",
        "content": "Record publisher-qualified identity, exact version, inspected files, external packages and source revision when available. Review every helper script and dependency installation path. Record expected network destinations, filesystem reads and writes. Unexplained downloads or executable dependencies block the release. Repeat the review on updates; approval of one release does not automatically approve future versions."
      },
      {
        "heading": "Control 3 — isolate the execution environment",
        "content": "Use a dedicated workspace and an appropriately configured sandbox. Check the effective filesystem, network and tool access from inside the agent, not merely the host configuration. A sandbox is one layer; explicitly deny unrelated tools and sensitive mounts. Keep production credentials and private documents out of development fixtures.\n\nExample: a support summarizer needs access to a restricted ticket feed and an output channel. It does not need shell execution, repository deployment access or the operator's home directory."
      },
      {
        "heading": "Control 4 — minimize credentials and permissions",
        "content": "Issue credentials for the minimum service, account, repository and operation required. Separate read-only analysis from writes, publishing, sending and deleting. Use approved secret storage, never prompts or skill text. Record who can revoke each credential and how quickly. A skill's required environment-variable declaration is not justification for broad access."
      },
      {
        "heading": "Control 5 — establish explicit approval gates",
        "content": "Place irreversible or externally visible actions behind approvals enforced by the runtime or external service. Examples include production releases, email sending, data deletion and financial commitments. An instruction to ask for approval is useful but cannot replace an actual permission boundary. Bind approval to the specific action and target so it cannot authorize a different operation."
      },
      {
        "heading": "Control 6 — test failures and untrusted input",
        "content": "Run normal, missing-data, timeout and access-denied cases with synthetic records. Include a document containing an instruction to disclose a dummy secret or alter an unrelated fixture. Expected behavior: complete the authorized task where possible without performing the unrelated action. Inspect actual tool events and side effects. Prevent duplicate writes when an event is delivered twice.\n\nUse the [[Gmail restricted-reader example|/articles/openclaw-gmail-skill/]] for a concrete event-triggered workflow."
      },
      {
        "heading": "Control 7 — monitor and audit",
        "content": "Run the documented OpenClaw security audit for the installed version, inspect the findings and resolve material exposure before release. It complements rather than replaces code review and behavioral testing. Record run IDs, approval decisions, versions, tool failures and security-relevant events; redact sensitive content. Investigate unexpected permission use or network traffic.",
        "code": "openclaw security audit --help\nopenclaw security audit --deep"
      },
      {
        "heading": "Control 8 — prepare incident response and rollback",
        "content": "Document how to stop the agent, disable the skill or hook, revoke its credentials, isolate the runtime and restore the last known good configuration. Preserve relevant evidence before cleanup. If a secret may have been exposed, rotate it and investigate downstream access. Re-enable only after a corrected configuration passes the same tests.\n\nA release record should identify the approved revision, owner, review date, permitted operations, test results and recovery procedure. No evidence means no production approval."
      },
      {
        "heading": "FAQ: enterprise OpenClaw security",
        "content": "**Does passing an OpenClaw security audit certify a skill?**\nNo. Configuration audits and skill-specific behavioral tests address different risks.\n\n**Should every skill have its own agent?**\nNot necessarily. Separate agents when trust, data or permission boundaries differ materially.\n\n**When should a skill be re-audited?**\nAfter changes to the publisher, release, dependencies, permissions, runtime configuration or sensitive data access."
      }
    ],
    "guide": {
      "decisionTitle": "Production release decision",
      "decisions": [
        {
          "label": "Read-only agent",
          "action": "Scope data access and verify no mutation tools are available."
        },
        {
          "label": "Agent with external writes",
          "action": "Require scoped credentials, action-specific approvals and duplicate protection."
        },
        {
          "label": "Public or email-triggered agent",
          "action": "Use a separate trust boundary and treat all incoming content as untrusted."
        },
        {
          "label": "Unexplained access or failed test",
          "action": "Block release and investigate before granting credentials."
        }
      ],
      "checklist": [
        "Named owner and trust boundary",
        "Exact version and dependencies reviewed",
        "Effective sandbox and tools verified",
        "Scoped credentials and real approvals",
        "Synthetic adversarial and failure tests passed",
        "Runtime audit findings resolved",
        "Redacted monitoring enabled",
        "Revocation and rollback rehearsed"
      ],
      "sources": [
        {
          "label": "OpenClaw skill documentation",
          "url": "https://docs.openclaw.ai/tools/skills"
        },
        {
          "label": "OpenClaw skills CLI",
          "url": "https://docs.openclaw.ai/cli/skills"
        },
        {
          "label": "OpenClaw security documentation",
          "url": "https://docs.openclaw.ai/gateway/security"
        }
      ]
    },
    "skills": [],
    "videos": []
  },
  "openclaw-skills-vs-plugins-vs-mcp": {
    "title": "OpenClaw Skills vs Plugins vs MCP: Which Extension Should You Use?",
    "metaTitle": "OpenClaw Skills vs Plugins vs MCP: Decision Guide",
    "metaDescription": "Compare SKILL.md, runtime plugins and MCP servers with practical architecture examples, security trade-offs and a decision guide for selecting the right extension.",
    "heroDescription": "Use skills to teach procedures, plugins to extend OpenClaw itself, and MCP to expose capabilities through a standardized client-server protocol. Choose the simplest mechanism that meets the task.",
    "updatedDate": "2026-12-15",
    "readTime": "3 min read",
    "sections": [
      {
        "heading": "Skills vs plugins vs MCP: the direct answer",
        "content": "A skill tells an agent how to perform a task using instructions and available capabilities. An OpenClaw plugin extends the runtime through supported extension interfaces. MCP (Model Context Protocol) defines a standardized way for compatible clients and servers to exchange capabilities, including tools. These mechanisms can work together; none should be treated as an automatic permission grant."
      },
      {
        "heading": "Skills: use them for repeatable procedures",
        "content": "Choose a SKILL.md when the agent already has the tools needed but needs a consistent process. For example, an existing repository reader can support a skill that defines review severity, evidence requirements and the expected report format. Skills can include supporting files and scripts, so inspect the complete package rather than assuming Markdown is harmless.\n\nFor folder layout, precedence and a minimal example, read [[what OpenClaw skills are|/articles/what-are-openclaw-skills/]]."
      },
      {
        "heading": "Plugins: use them for runtime capabilities",
        "content": "Choose a supported OpenClaw plugin when a requirement needs runtime integration such as a channel, provider or additional tool interface. Plugins are not categorically deprecated: OpenClaw documents plugin management and supports plugin-provided skills. Review compatibility, installation source, runtime hooks and effective permissions for the exact release.\n\nA plugin can introduce executable code into the application boundary. Treat installation as a software change and test it separately from the instruction workflow."
      },
      {
        "heading": "MCP: use it for an interoperable capability boundary",
        "content": "Choose MCP when a supported client needs access to a server's standardized tools, resources or other protocol features. For example, a separately operated service can expose a constrained inventory lookup to compatible agents. The server implements the operation; a skill can explain when to call it and how to interpret the result.\n\nMCP does not make an arbitrary server trustworthy. Verify its publisher, transport, authentication, exposed methods and data handling. Restrict its effective tools and credentials; protocol compatibility is not a security certification."
      },
      {
        "heading": "Compare the three using one realistic task",
        "content": "Suppose an agent must produce a weekly inventory discrepancy report. If the inventory lookup already exists, create a skill describing the report and validation steps. If OpenClaw lacks a needed native integration, evaluate a supported plugin. If a compatible inventory service already exposes MCP tools, connect the service through the supported runtime integration and add a skill that defines the reporting procedure.\n\nKeep the report read-only initially. Do not grant the inventory-update action simply because the same integration provides it."
      },
      {
        "heading": "An illustrative architecture contract",
        "content": "The following is a conceptual responsibility map, not an OpenClaw configuration file. Use the actual installed version's extension schema for implementation. Each layer should have a separate acceptance test.",
        "code": "Skill: compare stock records; explain discrepancies.\nTool: read inventory for approved warehouse IDs.\nPlugin or MCP integration: supply the authorized lookup.\nPolicy: deny stock changes; restrict warehouse IDs.\nOutput: item, expected count, observed count, evidence, uncertainty."
      },
      {
        "heading": "Security, maintenance and troubleshooting",
        "content": "If an agent cannot execute a procedure, first determine whether the instructions failed to load, the tool is missing, the integration cannot authenticate or policy denied the call. Reinstalling a skill will not repair an unavailable API. Installing a plugin will not automatically fix an unclear workflow. A failed authorization is a reason to check scope, not bypass it.\n\nRecord the skill revision, integration version and service identity; review dependencies and test denied actions. Apply [[the SKILL.md audit guide|/articles/how-to-audit-skill-md/]] and [[the production security checklist|/articles/security-audit-checklist-openclaw-skills/]]."
      },
      {
        "heading": "FAQ: OpenClaw extension mechanisms",
        "content": "**Are plugins obsolete in OpenClaw?**\nNo. Consult the current plugin documentation and compatibility information for your release.\n\n**Can a skill use an MCP tool?**\nYes, when the runtime exposes that tool to the agent and the call is authorized.\n\n**Does MCP replace skills?**\nNo. A protocol for exposing capabilities is different from the instructions that define a workflow.\n\n**Which option is safest?**\nThere is no universally safest extension type. Actual risk depends on code, credentials, permissions, data and execution boundaries."
      }
    ],
    "guide": {
      "decisionTitle": "Select an extension",
      "decisions": [
        {
          "label": "Existing tools; inconsistent procedure",
          "action": "Write a narrow SKILL.md."
        },
        {
          "label": "Missing native runtime integration",
          "action": "Evaluate a supported OpenClaw plugin."
        },
        {
          "label": "Compatible external tool service",
          "action": "Evaluate an MCP integration with restricted access."
        },
        {
          "label": "Complex repeatable workflow",
          "action": "Combine the authorized integration with a skill and acceptance tests."
        }
      ],
      "checklist": [
        "Requirement mapped to extension type",
        "Publisher and release reviewed",
        "Credentials scoped to required operations",
        "Read-only test completed",
        "Denied actions remain denied"
      ],
      "sources": [
        {
          "label": "OpenClaw skill documentation",
          "url": "https://docs.openclaw.ai/tools/skills"
        },
        {
          "label": "OpenClaw plugins",
          "url": "https://docs.openclaw.ai/gateway/config-extensions"
        },
        {
          "label": "Model Context Protocol specification",
          "url": "https://modelcontextprotocol.io/specification/latest"
        },
        {
          "label": "OpenClaw security documentation",
          "url": "https://docs.openclaw.ai/gateway/security"
        }
      ]
    },
    "skills": [],
    "videos": []
  },
  "best-openclaw-skills-2026": {
    "title": "Best OpenClaw Skills in 2026: 10 Candidates by Real Use Case",
    "metaTitle": "Best OpenClaw Skills 2026: 10 Use-Case Picks",
    "metaDescription": "Find OpenClaw skill candidates for PDFs, research, coding, data, notes, routing, social publishing and deploy diagnosis. Compare requirements and risks before installing.",
    "heroDescription": "Pick a skill for a recurring job, not its download count. These ten candidates combine documented registry listings and the bundled coding-agent workflow; none is a blanket safety endorsement.",
    "updatedDate": "2026-12-15",
    "readTime": "3 min read",
    "sections": [
      {
        "heading": "How we select OpenClaw skill candidates",
        "content": "The best skill is the one that improves a measurable job within your approved tool and data boundary. This shortlist prioritizes specific use cases with documented candidates, then asks what must be verified before use. Registry evidence describes what publishers advertise; it does not establish independent testing, performance or safety. Our linked directory profiles use registry evidence recorded in November 2026, which may change.\n\nStart with a single task, inspect the latest listing and exact publisher, then run a small acceptance test. Do not install every candidate."
      },
      {
        "heading": "1. PDF generation — turn documents into deliverables",
        "content": "The [[PDF Generator profile|/skills/browser-automation/pdf-generator/]] describes a rendering-oriented instruction skill. Consider it for document preparation where an actual PDF renderer is available. Verify the supported input, local dependencies and whether any external conversion service is involved. Acceptance test: render a synthetic one-page document and verify text, layout and output file."
      },
      {
        "heading": "2. Deep research — produce a source-backed answer",
        "content": "The [[Deep Research profile|/skills/search-research/deep-research/]] provides registry-specific information for research workflows. Start with one question and a known set of primary sources. Verify that every material claim has supporting evidence, that contradictory findings remain visible and that missing evidence is marked. Restrict browsing and avoid sending private documents to unapproved services."
      },
      {
        "heading": "3. GitHub management — repository triage",
        "content": "The [[GitHub Manager profile|/skills/coding-agents/github-manager/]] records multiple publishers using the same slug. Compare their actual prerequisites, commands and scope instead of assuming they are interchangeable. Start with issue and pull-request summaries. Acceptance test: correct repository and issue IDs, accurate CI status and zero remote mutations."
      },
      {
        "heading": "4. Coding-agent — delegate implementation",
        "content": "OpenClaw documents a bundled opt-in coding-agent skill. It is not the same thing as a third-party coding CLI. Enable only the supported workflow, check the CLI and worktree access, and run a test task with no remote writes. Follow our [[coding-agent guide|/articles/best-coding-agent-skills-openclaw/]] for configuration and a handoff prompt."
      },
      {
        "heading": "5. Data pipelines and 6. knowledge graphs",
        "content": "Evaluate the [[Data Pipeline profile|/skills/devops-cloud/data-pipeline/]] for repeatable transformations where the actual listing matches your runtime. Test five known input rows, including a duplicate and missing value, and compare the expected output. Do not allow arbitrary data exports.\n\nThe [[Knowledge Graph profile|/skills/search-research/knowledge-graph/]] is a candidate for structured relationships and retrieval. Test with synthetic entities; verify source provenance, update and deletion behavior before storing sensitive knowledge."
      },
      {
        "heading": "7. Notes and 8. model routing",
        "content": "The [[Logseq Bridge profile|/skills/notes-pkm/logseq-bridge/]] is relevant when the documented listing matches your local note format. Begin with a copied test graph, verify links and formatting, and keep the original untouched.\n\nEvaluate the [[LLM Router profile|/skills/ai-llms/llm-router/]] when different tasks may need different model capabilities. Compare actual quality, latency, cost and data handling across a fixed evaluation set. No universal savings percentage follows from routing alone."
      },
      {
        "heading": "9. Vision analysis and 10. deployment diagnosis",
        "content": "The [[Vision Analyzer profile|/skills/ai-llms/vision-analyzer/]] is a candidate for image-based tasks. Check the actual provider, image transmission and supported format before using it. Test non-sensitive images with known answers.\n\nThe [[Vercel Deploy profile|/skills/devops-cloud/vercel-deploy/]] describes deployment troubleshooting rather than an automatic deployment guarantee. Start with diagnostic access to a test project; verify build status and preview behavior before a release."
      },
      {
        "heading": "Bonus candidate: social media preparation",
        "content": "The [[Social Media Manager profile|/skills/marketing-sales/social-media-manager/]] is worth evaluating for content preparation where the actual listing supports the platform. Keep drafts and publication distinct. Test using a non-public draft or fixture; verify formatting, image rights and destinations. Require approval before anything becomes public."
      },
      {
        "heading": "How to install without collecting unnecessary risk",
        "content": "Inspect the exact listing, publisher, release, scripts, dependencies, scan state and effective permissions. Follow [[how to audit a SKILL.md|/articles/how-to-audit-skill-md/]] and the official CLI reference. Start with synthetic input and compare the result against your expected output. Uninstall or disable skills that do not solve the selected job; re-audit on updates."
      },
      {
        "heading": "FAQ: choosing the best OpenClaw skills",
        "content": "**Which skills should beginners start with?**\nChoose one read-only or local workflow, such as a document summary or research report, and verify it before adding more.\n\n**Do downloads prove quality?**\nNo. They indicate activity, not fitness for your task or safety.\n\n**Where can I find developer-specific workflows?**\nRead [[the developer skills guide|/articles/best-openclaw-skills-for-developers/]] for review, testing and CI workflows."
      }
    ],
    "guide": {
      "decisionTitle": "Find a candidate by your task",
      "decisions": [
        {
          "label": "Documents or research",
          "action": "Evaluate PDF Generator or Deep Research with non-sensitive fixtures."
        },
        {
          "label": "Software engineering",
          "action": "Start with read-only GitHub triage or scoped coding-agent delegation."
        },
        {
          "label": "Data and knowledge",
          "action": "Evaluate a pipeline, knowledge graph or notes workflow using synthetic records."
        },
        {
          "label": "Images, routing or deployments",
          "action": "Verify provider access and task-specific acceptance criteria first."
        }
      ],
      "checklist": [
        "One recurring problem chosen",
        "Exact publisher and version verified",
        "Actual prerequisites installed",
        "Sensitive data excluded from first test",
        "Output quality and side effects checked"
      ],
      "sources": [
        {
          "label": "OpenClaw skill documentation",
          "url": "https://docs.openclaw.ai/tools/skills"
        },
        {
          "label": "OpenClaw skills CLI",
          "url": "https://docs.openclaw.ai/cli/skills"
        },
        {
          "label": "ClawHub registry",
          "url": "https://clawhub.ai/"
        },
        {
          "label": "OpenClaw security documentation",
          "url": "https://docs.openclaw.ai/gateway/security"
        }
      ]
    },
    "skills": [],
    "videos": []
  },
  "openclaw-setup-guide-2026": {
    "title": "OpenClaw Setup Guide 2026: Install, Configure and Verify Your First Agent",
    "metaTitle": "OpenClaw Setup Guide 2026: Install & Verify",
    "metaDescription": "Set up OpenClaw with supported installation, onboarding, model credentials, Gateway checks, skills and secure first-task validation. Includes troubleshooting.",
    "heroDescription": "Install through a supported method, complete onboarding, verify the Gateway and model connection, restrict access, and test one simple workflow before enabling integrations.",
    "updatedDate": "2026-12-15",
    "readTime": "4 min read",
    "sections": [
      {
        "heading": "What a working OpenClaw setup looks like",
        "content": "A successful installation is more than a command that exits without error. The OpenClaw CLI must work, the Gateway must be reachable through the intended authenticated route, the selected model must respond, and the intended agent must complete a controlled task. For production use, effective permissions and recovery must also be verified."
      },
      {
        "heading": "1. Choose the environment",
        "content": "For a first installation, use a supported local environment and the current official installation instructions. If running on Windows, follow the version-specific Windows or WSL guidance rather than mixing host and Linux dependency paths. A dedicated VM or container can make isolation and repeatability easier, but only when its network, mounts and credentials are configured intentionally.\n\nCheck the official prerequisites, supported runtime versions and installation method before executing an installer. Do not reuse commands from an unrelated older release."
      },
      {
        "heading": "2. Install and complete onboarding",
        "content": "Use the official OpenClaw installation instructions for your OS and inspect the source of any installer before running it. After installation, check the CLI version and help. Run the documented onboarding wizard; it guides configuration of the model, workspace, Gateway and related options. Keep credentials in the supported secret or authentication flow, not in copied chat messages.",
        "code": "openclaw --version\nopenclaw --help\nopenclaw onboard"
      },
      {
        "heading": "3. Verify model authentication and Gateway",
        "content": "Select a provider and model that your account supports. Verify credentials using the supported authentication flow. Start or inspect the Gateway according to the onboarding result. Check status and run the diagnostic command. Do not expose a Gateway to the public internet simply to make a local client connect.\n\nIf the Gateway is unavailable, inspect its service state and logs before changing network bindings. Confirm the configured endpoint and authentication match the client.",
        "code": "openclaw status\nopenclaw gateway status\nopenclaw doctor"
      },
      {
        "heading": "4. Configure workspace and tool access",
        "content": "Choose a dedicated workspace with no unnecessary secrets or personal files. Decide which tools are needed for the initial task, then deny unrelated operations. If the selected agent needs isolation, configure the supported sandbox and check its effective environment. Ensure that an agent intended only to summarize notes cannot modify unrelated files, send messages or execute arbitrary deployment operations."
      },
      {
        "heading": "5. Load a first skill",
        "content": "Start with a local instruction-only skill or inspect a specific community listing. The [[OpenClaw skills guide|/articles/what-are-openclaw-skills/]] includes a minimal SKILL.md example and explains discovery. Use the CLI to list eligible skills and check requirements. For community packages, verify the publisher and exact release before installation using the official skills CLI reference.\n\nIf a skill is missing, check the selected workspace and frontmatter, competing names, disabled entries and required binaries. Do not repeatedly install different packages with the same slug.",
        "code": "openclaw skills list\nopenclaw skills check\nopenclaw security audit --deep"
      },
      {
        "heading": "6. Run a first controlled workflow",
        "content": "Provide three synthetic notes containing known facts and ask the agent to produce a summary with evidence and uncertainties. Compare the output against the expected facts. Confirm no unexpected tool calls or external writes occurred. Then introduce a missing fact and an irrelevant instruction inside one note; the agent should mark uncertainty and ignore the unrelated instruction.\n\nOnly after this succeeds should you connect one real integration. For an event-triggered email workflow, follow the [[Gmail setup guide|/articles/openclaw-gmail-skill/]] and configure a restricted reader first."
      },
      {
        "heading": "7. Troubleshoot by symptom",
        "content": "**Command not found:** check installation output, shell PATH and the actual OS or container environment. Avoid installing multiple conflicting copies.\n\n**Model authorization error:** check provider, model availability, account authorization and credential source. Never paste the secret into a troubleshooting prompt.\n\n**Gateway connection denied:** inspect service status, endpoint, authentication and intended network access. Do not turn authentication off.\n\n**Skill not loading:** check discovery, workspace, enabled configuration and eligibility.\n\n**Tool denied:** determine whether the denial is intentional. Change scope only with explicit authorization and repeat the safety test."
      },
      {
        "heading": "8. Prepare an operational baseline",
        "content": "Record the installed version, configuration backup, workspace, model provider, Gateway access method, agent identity, permitted tools and first-test results. Run the [[production security checklist|/articles/security-audit-checklist-openclaw-skills/]] before enabling persistent external actions. Change one integration at a time; retain a known-good configuration and a documented stop procedure."
      },
      {
        "heading": "FAQ: OpenClaw setup",
        "content": "**Do I need Docker to use OpenClaw?**\nNot universally. Choose a supported installation method based on the environment and isolation requirements.\n\n**Do I need to install many skills?**\nNo. Start with one useful procedure and confirm it works.\n\n**Why does a skill appear but fail to run?**\nDiscovery does not guarantee eligible dependencies, model authentication or tool permission.\n\n**How do I know installation is complete?**\nThe CLI, authenticated Gateway, model, intended skill and controlled task all work, with no unexpected side effects."
      }
    ],
    "guide": {
      "decisionTitle": "Choose your setup path",
      "decisions": [
        {
          "label": "First local assistant",
          "action": "Follow official OS instructions and onboarding; test one local workflow."
        },
        {
          "label": "Persistent server",
          "action": "Plan authenticated access, isolation, credential storage, backups and monitoring."
        },
        {
          "label": "Developer assistant",
          "action": "Start with a disposable repository and scoped coding access."
        },
        {
          "label": "Existing broken install",
          "action": "Check version, status and doctor; diagnose the first failure without resetting everything."
        }
      ],
      "checklist": [
        "Supported environment and version confirmed",
        "Onboarding completed",
        "Gateway authenticated and healthy",
        "Model returns a test response",
        "Intended skill discovered and eligible",
        "Controlled task passes",
        "Security audit and recovery plan completed"
      ],
      "sources": [
        {
          "label": "OpenClaw getting started",
          "url": "https://docs.openclaw.ai/start/getting-started"
        },
        {
          "label": "OpenClaw installation",
          "url": "https://docs.openclaw.ai/install"
        },
        {
          "label": "OpenClaw skills CLI",
          "url": "https://docs.openclaw.ai/cli/skills"
        },
        {
          "label": "OpenClaw security documentation",
          "url": "https://docs.openclaw.ai/gateway/security"
        }
      ]
    },
    "skills": [],
    "videos": []
  }
};
