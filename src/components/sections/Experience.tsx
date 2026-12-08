import { experience } from "@/lib/content";
import { Section } from "../ui/Section";
import { ArrowUpRight } from "../ui/icons";

export function Experience() {
  return (
    <Section
      id="experience"
      index="02"
      label="Experience & training"
      title="Internships and hands-on training"
      intro="Ongoing roles are listed without responsibilities until there's something concrete to show."
    >
      <ol className="relative ml-2 border-l border-line sm:ml-3">
        {experience.map((x) => (
          <li key={x.id} className="relative pb-12 pl-8 last:pb-0 sm:pl-10" data-reveal>
            <span
              aria-hidden
              className={`absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full border-2 ${x.status === "ongoing" ? "pulse-dot border-ok bg-bg" : x.kind === "training" ? "border-gold bg-bg" : "border-violet bg-bg"}`}
            />
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
              {x.status === "ongoing" ? (
                <span className="rounded-full bg-ok/15 px-2 py-0.5 text-ok">Ongoing</span>
              ) : (
                <span className="rounded-full bg-surface px-2 py-0.5 text-faint">Completed</span>
              )}
              {x.kind === "training" ? <span className="rounded-full bg-gold-soft px-2 py-0.5 text-gold">Training</span> : null}
              {x.period ? <span className="text-faint">{x.period}</span> : null}
            </div>
            <h3 className="mt-3 font-display text-xl font-medium text-fg sm:text-2xl">{x.role}</h3>
            <p className="text-lavender">{x.organisation}</p>
            <p className="mt-3 max-w-3xl text-muted">{x.summary}</p>
            {x.highlights.length ? (
              <ul className="mt-4 grid max-w-3xl gap-2 text-sm text-muted sm:grid-cols-2">
                {x.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" />
                    {h}
                  </li>
                ))}
              </ul>
            ) : null}
            {x.stack.length ? (
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {x.stackLabel ? <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-faint">{x.stackLabel}</span> : null}
                {x.stack.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
            ) : null}
            {x.links.length ? (
              <div className="mt-4 flex flex-wrap gap-4 text-sm">
                {x.links.map((l) => {
                  const external = l.href.startsWith("http");
                  return (
                    <a key={l.href} href={l.href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="inline-flex items-center gap-1 text-lavender hover:text-fg">
                      <span className="link-underline">{l.label}</span> {external ? <ArrowUpRight size={14} /> : null}
                    </a>
                  );
                })}
              </div>
            ) : null}
          </li>
        ))}
      </ol>
    </Section>
  );
}
