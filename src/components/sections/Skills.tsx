import { experience, projects, skills } from "@/lib/content";
import { Section } from "../ui/Section";

export function Skills() {
  const names = new Map<string, string>([
    ...projects.map((p) => [p.id, p.title] as [string, string]),
    ...experience.map((x) => [x.id, x.kind === "training" ? "L&T DevOps training" : `${x.organisation} internship`] as [string, string]),
  ]);

  return (
    <Section
      id="skills"
      index="05"
      label="Skills"
      title="Tools I've shipped with, and tools I've explored"
      intro="No proficiency bars. Solid chips are tools I've used hands-on, and hovering one shows where. Outlined chips are tools I've studied but not yet shipped with."
    >
      <div className="mb-8 flex flex-wrap gap-5 text-sm text-muted" data-reveal>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="h-3 w-6 rounded-full border border-violet/40 bg-violet/20" /> {skills.legend.applied}
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="h-3 w-6 rounded-full border border-dashed border-line-strong" /> {skills.legend.explored}
        </span>
      </div>

      <div className="grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {skills.categories.map((c) => (
          <div key={c.id} data-reveal>
            <h3 className="mb-3 flex items-center gap-3 font-display text-lg font-medium text-fg">
              {c.title}
              <span aria-hidden className="h-px flex-1 bg-line" />
            </h3>
            <ul className="flex flex-wrap gap-2">
              {c.items.map((s) => {
                const used = s.usedIn.map((id) => names.get(id)).filter(Boolean) as string[];
                const label = s.level === "explored" ? "Explored" : used.length ? `Used in: ${used.join(", ")}` : "Used hands-on";
                return (
                  <li
                    key={s.name}
                    title={label}
                    className={
                      s.level === "applied"
                        ? "rounded-full border border-violet/35 bg-violet/15 px-3 py-1 text-sm text-fg"
                        : "rounded-full border border-dashed border-line-strong px-3 py-1 text-sm text-muted"
                    }
                  >
                    {s.name}
                    <span className="sr-only"> ({label})</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
