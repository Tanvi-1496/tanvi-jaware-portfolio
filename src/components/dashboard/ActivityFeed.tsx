import type { ActivityItem, ActivitySource } from "@/lib/activity";
import { formatDate } from "@/lib/format";
import { AwardIcon, FileIcon, GitHubIcon, LeetCodeIcon, LinkedInIcon, SparkIcon, TrophyIcon } from "../ui/icons";

const META: Record<ActivitySource, { label: string; Icon: (p: { size?: number }) => React.ReactElement }> = {
  github: { label: "GitHub", Icon: GitHubIcon },
  leetcode: { label: "LeetCode", Icon: LeetCodeIcon },
  linkedin: { label: "LinkedIn", Icon: LinkedInIcon },
  achievement: { label: "Achievement", Icon: TrophyIcon },
  certification: { label: "Certification", Icon: AwardIcon },
  project: { label: "Project", Icon: FileIcon },
  portfolio: { label: "Portfolio", Icon: SparkIcon },
  talk: { label: "Talk", Icon: SparkIcon },
  other: { label: "Update", Icon: SparkIcon },
};

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  if (!items.length) return <p className="text-sm text-muted">No recent activity yet.</p>;
  return (
    <ol className="relative space-y-1">
      {items.map((it) => {
        const { label, Icon } = META[it.source];
        const inner = (
          <>
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-bg/50 text-muted group-hover:text-lavender">
              <Icon size={14} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm text-fg group-hover:text-lavender">{it.title}</span>
              {it.detail ? <span className="mt-0.5 line-clamp-1 block text-xs text-muted">{it.detail}</span> : null}
            </span>
            <span className="shrink-0 text-right font-mono text-[10.5px] leading-5 text-faint">
              <span className="block uppercase tracking-wider">{label}</span>
              <time dateTime={it.date}>{formatDate(it.date, { day: "numeric", month: "short" })}</time>
            </span>
          </>
        );
        return (
          <li key={it.id}>
            {it.url ? (
              <a href={it.url} target={it.url.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="group flex items-start gap-3 rounded-xl p-2.5 transition hover:bg-surface">
                {inner}
              </a>
            ) : (
              <div className="group flex items-start gap-3 rounded-xl p-2.5">{inner}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
