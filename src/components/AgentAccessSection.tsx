import CopyButton from "@/components/CopyButton";
import SectionHeading from "@/components/SectionHeading";
import manifest from "@/agent/tools.json";

const MCP_URL = "https://openclaw-skillshub.com/mcp";
const ADD_COMMAND = `claude mcp add --transport http openclaw-guides ${MCP_URL}`;

const Copyable = ({ title, text, label }: { title: string; text: string; label: string }) => (
  <div>
    <p className="mb-2 text-sm font-medium text-foreground">{title}</p>
    <div className="flex items-center gap-2 rounded-lg border border-border bg-background py-1.5 pl-4 pr-1.5">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap [scrollbar-width:none] py-1.5 font-mono text-[13px] text-foreground" tabIndex={0} aria-label={title}>{text}</code>
      <CopyButton text={text} label={label} />
    </div>
  </div>
);

/** How an AI agent reads this site: the MCP endpoint, its tools and the plain-text copies. */
const AgentAccessSection = () => (
  <section id="agents" className="py-16 sm:py-24" aria-labelledby="agents-heading">
    <div className="container mx-auto px-4 sm:px-6">
      <SectionHeading id="agents-heading" title="Let your AI agent look it up">
        Connect the site to any MCP client and your agent can search these guides and check a skill's publisher before it installs anything. Read-only, free, no sign-in.
      </SectionHeading>
      <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div className="min-w-0 space-y-6">
          <Copyable title="MCP endpoint (Streamable HTTP)" text={MCP_URL} label="Copy the MCP endpoint" />
          <Copyable title="Add it to Claude Code" text={ADD_COMMAND} label="Copy the Claude Code command" />
          <p className="text-sm leading-relaxed text-muted-foreground">
            No MCP? Every page has a Markdown copy: add <code className="font-mono text-foreground">index.md</code> to its address. The full list is in{" "}
            <a href="/llms.txt" className="text-primary">llms.txt</a>.
          </p>
        </div>
        <dl className="divide-y divide-border border-y border-border">
          {manifest.tools.map((tool) => (
            <div key={tool.name} className="py-4">
              <dt className="font-mono text-sm text-primary">{tool.name}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{tool.description.split(". ")[0].replace(/\.$/, "")}.</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  </section>
);

export default AgentAccessSection;
