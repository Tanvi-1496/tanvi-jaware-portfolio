import { site } from "@/lib/content";
import { GitHubIcon, LeetCodeIcon, LinkedInIcon } from "../ui/icons";

export function Footer({ builtAt }: { builtAt: string }) {
  const commit = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-lg text-fg">
            {site.name}
            <span className="text-gold">.</span>
          </p>
          <p className="mt-1 font-mono text-[11px] text-faint">
            Next.js · Vercel · synced from GitHub & LeetCode · rendered {builtAt}
            {commit ? (
              <>
                {" · "}
                <a className="hover:text-fg" href={`${site.socials.github.url}/tanvi-jaware-portfolio/commit/${commit}`} target="_blank" rel="noopener noreferrer">
                  {commit}
                </a>
              </>
            ) : null}
          </p>
        </div>
        <div className="flex items-center gap-4 text-muted">
          <a href={site.socials.github.url} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-fg">
            <GitHubIcon size={18} />
          </a>
          <a href={site.socials.linkedin.url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-fg">
            <LinkedInIcon size={17} />
          </a>
          <a href={site.socials.leetcode.url} target="_blank" rel="noopener noreferrer" aria-label="LeetCode" className="hover:text-fg">
            <LeetCodeIcon size={17} />
          </a>
          <a href={`${site.socials.github.url}/tanvi-jaware-portfolio`} target="_blank" rel="noopener noreferrer" className="font-mono text-xs hover:text-fg">
            source ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
