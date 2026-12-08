import type { Metadata } from "next";
import Link from "next/link";
import { certifications, education, experience, projects, site, skills } from "@/lib/content";
import { getLeetCode } from "@/lib/data";
import { PrintButton } from "./PrintButton";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Résumé",
  description: `Résumé of ${site.name}: ${site.headline}.`,
  alternates: { canonical: "/resume" },
};

/** A print-optimised, one-to-two-page résumé generated from the same content as the site. */
export default async function ResumePage() {
  const lc = await getLeetCode();
  const applied = skills.categories.map((c) => ({ title: c.title, items: c.items.filter((i) => i.level === "applied").map((i) => i.name) })).filter((c) => c.items.length);
  const featured = projects.filter((p) => p.repo && p.id !== "portfolio").slice(0, 6);

  return (
    <div data-theme="light" className="min-h-screen bg-[#ecebf2] py-8 text-[#15173a] print:bg-white print:py-0">
      <div className="no-print mx-auto mb-5 flex max-w-[820px] items-center justify-between px-4">
        <Link href="/" className="text-sm text-[#4b4e76] hover:text-[#15173a]">
          ← Back to portfolio
        </Link>
        <PrintButton />
      </div>

      <article className="mx-auto max-w-[820px] bg-white px-10 py-10 text-[13px] leading-[1.5] shadow-xl print:max-w-none print:px-0 print:py-0 print:shadow-none">
        <header className="border-b border-[#d9d6ea] pb-4">
          <h1 className="font-display text-[32px] font-semibold leading-none tracking-tight">{site.name}</h1>
          <p className="mt-1.5 text-[14px] font-medium text-[#4a32b5]">{site.headline}</p>
          <p className="mt-2 text-[12px] text-[#4b4e76]">
            {site.location} · {site.email} · github.com/{site.socials.github.username} · linkedin.com/in/{site.socials.linkedin.username} · leetcode.com/u/{site.socials.leetcode.username}
          </p>
        </header>

        <section className="mt-4">
          <p className="text-[#2e3156]">{site.intro}</p>
        </section>

        <ResumeSection title="Education">
          {education.map((e) => (
            <div key={e.id} className="mb-2 break-inside-avoid">
              <div className="flex justify-between gap-4">
                <p className="font-semibold">
                  {e.degree}, <span className="font-normal">{e.institution}{e.affiliation ? ` (${e.affiliation})` : ""}</span>
                </p>
                <p className="shrink-0 text-[#4b4e76]">{e.period ?? e.status}</p>
              </div>
              <p className="text-[#2e3156]">
                {e.score.label}: <strong>{e.score.value}</strong>
                {e.details.length ? ` (${e.details.map((d) => `${d.label} ${d.value}`).join(", ")})` : ""}
                {e.honours.length ? ` · ${e.honours.join(" · ")}` : ""}
              </p>
            </div>
          ))}
        </ResumeSection>

        <ResumeSection title="Experience & training">
          {experience.map((x) => (
            <div key={x.id} className="mb-2.5 break-inside-avoid">
              <div className="flex justify-between gap-4">
                <p className="font-semibold">
                  {x.role}, <span className="font-normal">{x.organisation}</span>
                </p>
                <p className="shrink-0 text-[#4b4e76]">{x.status === "ongoing" ? "Ongoing" : x.period ?? "Completed"}</p>
              </div>
              {x.highlights.length ? (
                <ul className="ml-4 list-disc text-[#2e3156]">
                  {x.highlights.slice(0, 5).map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              ) : x.stack.length ? (
                <p className="text-[#2e3156]">{x.stackLabel ?? "Stack"}: {x.stack.join(", ")}</p>
              ) : null}
            </div>
          ))}
        </ResumeSection>

        <ResumeSection title="Projects">
          {featured.map((p) => (
            <div key={p.id} className="mb-2 break-inside-avoid">
              <p>
                <span className="font-semibold">{p.title}</span>
                {p.role ? <span className="text-[#4b4e76]"> · {p.role}</span> : null}
                <span className="text-[#4b4e76]"> · github.com/{site.socials.github.username}/{p.repo}</span>
              </p>
              <p className="text-[#2e3156]">
                {p.tagline} {p.facts.map((f) => `${f.label}: ${f.value}`).join(" · ")}
              </p>
              <p className="text-[12px] text-[#4b4e76]">{p.stack.join(" · ")}</p>
            </div>
          ))}
        </ResumeSection>

        <ResumeSection title="Skills">
          <div className="grid grid-cols-1 gap-y-1">
            {applied.map((c) => (
              <p key={c.title}>
                <span className="font-semibold">{c.title}:</span> <span className="text-[#2e3156]">{c.items.join(", ")}</span>
              </p>
            ))}
          </div>
        </ResumeSection>

        <ResumeSection title="Certifications & achievements">
          <ul className="ml-4 list-disc text-[#2e3156]">
            {certifications.certificates.map((c) => (
              <li key={c.id}>
                {c.title}, {c.issuer}
              </li>
            ))}
            {certifications.achievements.map((a) => (
              <li key={a.id}>
                {a.title}: {a.detail}
              </li>
            ))}
            <li>LeetCode: {lc.data.solved.all} problems solved (Easy {lc.data.solved.easy}, Medium {lc.data.solved.medium}, Hard {lc.data.solved.hard})</li>
          </ul>
        </ResumeSection>
      </article>
    </div>
  );
}

function ResumeSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      <h2 className="mb-2 border-b border-[#d9d6ea] pb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#946c1d]">{title}</h2>
      {children}
    </section>
  );
}
