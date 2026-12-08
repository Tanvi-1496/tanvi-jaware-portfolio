import { site, updates } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { Section } from "../ui/Section";
import { ArrowUpRight, LinkedInIcon } from "../ui/icons";

const SOURCE_LABEL: Record<string, string> = {
  linkedin: "LinkedIn post",
  achievement: "Achievement",
  project: "New project",
  certification: "Certification",
  portfolio: "Portfolio",
  talk: "Talk",
  other: "Update",
};

export function Updates() {
  const items = updates.slice(0, 6);
  return (
    <Section
      id="updates"
      index="08"
      label="Latest updates"
      title="Posts, milestones and news"
      intro="My latest LinkedIn posts and milestones. Each one is published through a GitHub issue form and deploys automatically."
    >
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map((u) => (
          <article key={u.slug} className="glass card card-interactive flex flex-col p-6" data-reveal>
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
              <span className={u.source === "linkedin" ? "inline-flex items-center gap-1.5 text-lavender" : "text-gold"}>
                {u.source === "linkedin" ? <LinkedInIcon size={12} /> : null}
                {SOURCE_LABEL[u.source] ?? "Update"}
              </span>
              <time dateTime={u.date} className="text-faint">
                {formatDate(`${u.date}T12:00:00Z`)}
              </time>
            </div>
            <h3 className="mt-3 font-display text-lg font-medium leading-snug text-fg">{u.title}</h3>
            <p className="mt-2 line-clamp-5 whitespace-pre-line text-sm leading-relaxed text-muted">{u.body}</p>
            {u.tags.length ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {u.tags.map((t) => (
                  <span key={t} className="chip">
                    #{t}
                  </span>
                ))}
              </div>
            ) : null}
            {u.url ? (
              <a href={u.url} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 pt-5 text-sm text-lavender hover:text-fg">
                <span className="link-underline">{u.source === "linkedin" ? "Read on LinkedIn" : "Read more"}</span> <ArrowUpRight size={13} />
              </a>
            ) : null}
          </article>
        ))}

        <a
          href={site.socials.linkedin.url}
          target="_blank"
          rel="noopener noreferrer"
          className="card group flex flex-col justify-between rounded-[1.25rem] border border-dashed border-line-strong p-6 transition hover:border-lavender"
          data-reveal
        >
          <LinkedInIcon size={22} />
          <div className="mt-8">
            <p className="font-display text-lg font-medium text-fg">Follow along on LinkedIn</p>
            <p className="mt-1 text-sm text-muted">Day-to-day learning, projects and DevOps notes.</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm text-lavender group-hover:text-fg">
              Connect on LinkedIn <ArrowUpRight size={13} />
            </span>
          </div>
        </a>
      </div>
    </Section>
  );
}
