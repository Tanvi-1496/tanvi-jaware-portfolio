import { education } from "@/lib/content";
import { Section } from "../ui/Section";
import { TrophyIcon } from "../ui/icons";

export function Education() {
  return (
    <Section id="education" index="03" label="Education" title="A consistent academic record">
      <ol className="grid gap-5 md:grid-cols-3">
        {education.map((e, i) => (
          <li key={e.id} className="glass card relative flex flex-col p-6" data-reveal style={{ transitionDelay: `${i * 80}ms` }}>
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-faint">
              <span>{e.period ?? e.status}</span>
              {e.period ? <span>{e.status}</span> : null}
            </div>
            <h3 className="mt-4 font-display text-xl font-medium leading-snug text-fg">{e.degree}</h3>
            <p className="mt-1 text-sm text-muted">
              {e.institution}
              {e.affiliation ? <span className="text-faint"> · {e.affiliation}</span> : null}
            </p>

            <div className="mt-6 border-t border-line pt-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-faint">{e.score.label}</p>
              <p className="mt-1 font-display text-4xl font-medium tracking-tight text-gold">{e.score.value}</p>
              {e.details.length ? (
                <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  {e.details.map((d) => (
                    <div key={d.label} className="flex gap-1.5">
                      <dt className="text-faint">{d.label}</dt>
                      <dd className="font-medium text-fg">{d.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>

            {e.honours.length ? (
              <ul className="mt-5 space-y-2">
                {e.honours.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm text-fg">
                    <TrophyIcon size={16} className="mt-0.5 shrink-0 text-gold" />
                    {h}
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ol>
    </Section>
  );
}
