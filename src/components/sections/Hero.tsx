import Image from "next/image";
import portrait from "../../../public/images/tanvi-jaware.jpg";
import { site } from "@/lib/content";
import type { GitHubData } from "@/lib/integrations/github";
import type { LeetCodeData } from "@/lib/integrations/leetcode";
import { timeAgo } from "@/lib/format";
import { ParticleField } from "../ui/ParticleField";
import { ArrowRight, DownloadIcon, GitHubIcon, LeetCodeIcon, LinkedInIcon, MailIcon, MapPinIcon } from "../ui/icons";

export function Hero({ github, leetcode, resumeHref }: { github: GitHubData; leetcode: LeetCodeData; resumeHref: string }) {
  const latest = github.repos[0];
  return (
    <section id="top" className="relative isolate overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24">
      <ParticleField className="-z-10 opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)]" />
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
        {/* Copy */}
        <div className="order-2 lg:order-1">
          <p className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted">
            <span aria-hidden className="pulse-dot h-2 w-2 rounded-full bg-ok" />
            {site.availability}
          </p>

          <h1 className="font-display text-5xl font-medium leading-[1.02] tracking-tight text-fg sm:text-6xl">
            {site.name}
          </h1>

          <p className="mt-4 text-lg font-medium text-lavender sm:text-xl">{site.roles[0]}</p>
          {site.roles.length > 1 ? (
            <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-muted sm:text-base">
              {site.roles.slice(1).map((r, i) => (
                <span key={r} className="flex items-center gap-3">
                  {i > 0 ? <span aria-hidden className="h-1 w-1 rounded-full bg-gold" /> : null}
                  {r}
                </span>
              ))}
            </p>
          ) : null}

          <p className="mt-7 max-w-xl font-display text-2xl italic leading-snug text-fg/90 sm:text-[1.7rem]">
            {site.tagline}
          </p>
          <p className="mt-5 max-w-xl leading-relaxed text-muted">{site.intro}</p>

          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#projects" className="btn btn-primary">
              View my projects <ArrowRight size={16} />
            </a>
            <a href={resumeHref} className="btn btn-ghost">
              <DownloadIcon size={16} /> Download résumé
            </a>
            <a href="#contact" className="btn btn-ghost">
              <MailIcon size={16} /> Contact me
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
            <li>
              <a href={site.socials.github.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-fg">
                <GitHubIcon size={16} /> <span className="link-underline">Explore GitHub</span>
              </a>
            </li>
            <li>
              <a href={site.socials.linkedin.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-fg">
                <LinkedInIcon size={15} /> <span className="link-underline">Connect on LinkedIn</span>
              </a>
            </li>
            <li>
              <a href={site.socials.leetcode.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-fg">
                <LeetCodeIcon size={15} /> <span className="link-underline">LeetCode</span>
              </a>
            </li>
            <li className="inline-flex items-center gap-2 text-faint">
              <MapPinIcon size={15} /> {site.location}
            </li>
          </ul>
        </div>

        {/* Portrait */}
        <div className="order-1 flex justify-center lg:order-2 lg:justify-end">
          <figure className="relative w-full max-w-[330px] sm:max-w-[400px] lg:max-w-[430px]">
            <div aria-hidden className="absolute -inset-6 -z-10 rounded-[40px] bg-[radial-gradient(closest-side,var(--glow-violet),transparent)] blur-2xl" />
            <div className="float-slow rounded-[30px] border border-gold/40 bg-[#f4f3f6] p-2 shadow-[0_40px_80px_-30px_rgb(10_8_40/0.7)]">
              <Image
                src={portrait}
                alt="Portrait of Tanvi Jaware, smiling, in a maroon striped shirt"
                priority
                placeholder="blur"
                sizes="(min-width: 1024px) 430px, (min-width: 640px) 400px, 330px"
                className="h-auto w-full rounded-[24px]"
              />
            </div>

            {/* Live status: real numbers from the GitHub and LeetCode integrations */}
            <figcaption className="absolute rounded-2xl border border-line-strong bg-surface-solid/95 shadow-[var(--shadow)] backdrop-blur-xl -bottom-8 -left-3 w-[92%] p-4 font-mono text-[11.5px] leading-relaxed sm:-left-10 sm:w-[340px]">
              <p className="mb-2 text-faint">
                <span className="text-gold">$</span> portfolio status --live<span className="caret ml-0.5 text-lavender">▍</span>
              </p>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                <dt className="text-faint">github</dt>
                <dd className="truncate text-fg">
                  <span className="text-ok">●</span> {github.profile.publicRepos} public repos
                  {latest ? <span className="text-faint"> · pushed {timeAgo(latest.pushedAt)}</span> : null}
                </dd>
                <dt className="text-faint">leetcode</dt>
                <dd className="truncate text-fg">
                  <span className="text-ok">●</span> {leetcode.solved.all} solved
                  <span className="text-faint"> · E{leetcode.solved.easy} M{leetcode.solved.medium} H{leetcode.solved.hard}</span>
                </dd>
                <dt className="text-faint">focus</dt>
                <dd className="truncate text-fg">
                  <span className="text-ok">●</span> CI/CD · IaC · observability
                </dd>
              </dl>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
