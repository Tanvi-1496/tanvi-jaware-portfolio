import type { GitHubData } from "@/lib/integrations/github";
import type { LeetCodeData } from "@/lib/integrations/leetcode";
import type { ActivityItem } from "@/lib/activity";
import type { PipelineData } from "@/lib/integrations/pipeline";
import { site } from "@/lib/content";
import { Section } from "../ui/Section";
import { GitHubPanel } from "../dashboard/GitHubPanel";
import { LeetCodePanel } from "../dashboard/LeetCodePanel";
import { ActivityFeed } from "../dashboard/ActivityFeed";
import { PipelinePanel } from "../dashboard/PipelinePanel";

export function Live(props: {
  github: { data: GitHubData; source: "live" | "snapshot" };
  leetcode: { data: LeetCodeData; source: "live" | "snapshot" };
  pipeline: { data: PipelineData; source: "live" | "snapshot" };
  activity: ActivityItem[];
}) {
  return (
    <Section
      id="live"
      index="07"
      label="Live dashboard"
      title="What I've been building and solving lately"
      intro="Pulled from GitHub, LeetCode and this site's own GitHub Actions on the server, cached for an hour, and backed by snapshots that GitHub Actions refreshes every six hours. Nothing here is typed in by hand."
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7" data-reveal>
          <GitHubPanel data={props.github.data} source={props.github.source} />
        </div>
        <div className="lg:col-span-5" data-reveal>
          <LeetCodePanel data={props.leetcode.data} source={props.leetcode.source} profileUrl={site.socials.leetcode.url} />
        </div>
        <div className="min-w-0 lg:col-span-12" data-reveal>
          <PipelinePanel data={props.pipeline.data} source={props.pipeline.source} />
        </div>
        <div className="glass card p-6 lg:col-span-12" data-reveal>
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-xl font-medium text-fg">Activity stream</h3>
            <p className="font-mono text-[11px] uppercase tracking-wider text-faint">GitHub · LeetCode · updates, de-duplicated</p>
          </div>
          <div className="grid gap-x-8 md:grid-cols-2">
            <ActivityFeed items={props.activity.slice(0, Math.ceil(props.activity.length / 2))} />
            <ActivityFeed items={props.activity.slice(Math.ceil(props.activity.length / 2))} />
          </div>
        </div>
      </div>
    </Section>
  );
}
