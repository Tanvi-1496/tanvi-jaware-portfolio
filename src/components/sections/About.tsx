import { education, experience, site } from "@/lib/content";
import { Section } from "../ui/Section";

export function About() {
  const ongoing = experience.filter((e) => e.status === "ongoing");
  const btech = education[0];
  const facts = [
    { label: "Based in", value: site.location },
    { label: "Studying", value: `${btech.degree.replace("B.Tech, ", "B.Tech ")}, ${btech.status.split(" · ")[0].toLowerCase()}` },
    { label: btech.score.label, value: btech.score.value },
    { label: "Currently", value: ongoing.map((o) => `${o.role.replace(" Intern", "")} intern @ ${o.organisation}`).join(" · ") || "Open to roles" },
  ];

  return (
    <Section id="about" index="01" label="About" title={<>Engineering the path from <em className="text-lavender">commit</em> to <em className="text-lavender">production</em>.</>}>
      <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5 text-[1.05rem] leading-relaxed text-muted" data-reveal>
          {site.about.map((p, i) => (
            <p key={i} className={i === 0 ? "text-fg/90" : undefined}>
              {p}
            </p>
          ))}

          <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f.label} className="bg-surface-solid/90 p-4">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-faint">{f.label}</dt>
                <dd className="mt-1 text-sm text-fg">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div data-reveal>
          <h3 className="eyebrow mb-4">What I work on</h3>
          <ol className="divide-y divide-line border-y border-line">
            {site.focus.map((f, i) => (
              <li key={f.title} className="group flex gap-4 py-4">
                <span className="font-mono text-xs text-gold/80">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-medium text-fg">{f.title}</p>
                  <p className="mt-0.5 text-sm text-muted">{f.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}
