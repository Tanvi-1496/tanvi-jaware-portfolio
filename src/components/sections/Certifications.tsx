import { certifications } from "@/lib/content";
import { formatMonth } from "@/lib/format";
import { Section } from "../ui/Section";
import { ArrowUpRight, AwardIcon, ChartIcon, FileIcon, HeartIcon, MedalIcon, StarIcon, TrophyIcon } from "../ui/icons";

const ICONS = { trophy: TrophyIcon, award: AwardIcon, chart: ChartIcon, heart: HeartIcon, medal: MedalIcon, star: StarIcon };
const KIND = { certificate: "Certificate", letter: "Letter", award: "Award" };

export function Certifications() {
  const { certificates, achievements } = certifications;
  return (
    <Section id="certifications" index="06" label="Certifications & achievements" title="Recognition along the way">
      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div data-reveal>
          <h3 className="eyebrow mb-4">Certificates & letters</h3>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {certificates.map((c) => {
              const href = c.file ?? c.url;
              return (
                <li key={c.id} className="flex items-start gap-4 p-5">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-bg/40 text-lavender">
                    <FileIcon size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <p className="font-medium text-fg">{c.title}</p>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-faint">
                        {KIND[c.kind]}
                        {c.date ? ` · ${formatMonth(c.date)}` : ""}
                      </p>
                    </div>
                    <p className="text-sm text-lavender">{c.issuer}</p>
                    <p className="mt-1 text-sm text-muted">{c.description}</p>
                    {href ? (
                      <a href={href} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-gold hover:text-fg">
                        <span className="link-underline">View {KIND[c.kind].toLowerCase()}</span> <ArrowUpRight size={13} />
                      </a>
                    ) : (
                      <p className="mt-2 font-mono text-[11px] text-faint">Available on request</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div data-reveal>
          <h3 className="eyebrow mb-4">Achievements</h3>
          <ul className="space-y-3">
            {achievements.map((a) => {
              const Icon = ICONS[a.icon];
              return (
                <li key={a.id} className="glass card flex items-start gap-4 p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-soft text-gold">
                    <Icon size={18} />
                  </span>
                  <div>
                    <p className="font-medium text-fg">{a.title}</p>
                    <p className="text-sm text-muted">{a.detail}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Section>
  );
}
