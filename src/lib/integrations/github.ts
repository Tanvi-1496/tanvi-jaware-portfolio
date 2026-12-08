import { fetchJson, UpstreamError, type FetchInit } from "./http.ts";

/**
 * GitHub integration — public data only.
 *
 * Uses `GET /users/{username}/repos`, which by definition lists public repositories
 * only, even when a token is supplied. As defence in depth every repo is filtered
 * again on `private === false && visibility === "public"`.
 *
 * A token (optional) only raises the rate limit and unlocks the GraphQL
 * contribution calendar. It never leaves the server.
 */

export interface Repo {
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  topics: string[];
  homepage: string | null;
  createdAt: string;
  pushedAt: string;
  updatedAt: string;
  isFork: boolean;
  isArchived: boolean;
}

export interface GitHubEvent {
  id: string;
  kind: "push" | "create-repo" | "create-ref" | "pull-request" | "release" | "issue" | "public" | "fork";
  repo: string;
  title: string;
  url: string;
  createdAt: string;
  count?: number;
}

export interface ContributionDay {
  date: string;
  count: number;
}

export interface Contributions {
  total: number;
  weeks: ContributionDay[][];
}

export interface GitHubData {
  fetchedAt: string;
  /** true for the initial hand-seeded snapshot (names and dates only). */
  seed?: boolean;
  username: string;
  profile: { publicRepos: number; followers: number; avatarUrl: string | null };
  repos: Repo[];
  events: GitHubEvent[];
  contributions: Contributions | null;
}

export interface GitHubOptions {
  token?: string;
  excludeRepos?: string[];
  includeForks?: boolean;
  revalidate?: number;
}

/* ---------- raw API shapes (only the fields we read) ---------- */
interface RawRepo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics?: string[];
  homepage: string | null;
  created_at: string;
  pushed_at: string;
  updated_at: string;
  fork: boolean;
  archived: boolean;
  private: boolean;
  visibility?: string;
}

interface RawEvent {
  id: string;
  type: string;
  public?: boolean;
  created_at: string;
  repo: { name: string };
  payload: Record<string, any>;
}

const API = "https://api.github.com";

function headers(token?: string): HeadersInit {
  return {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "tanvi-jaware-portfolio",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function normaliseRepos(raw: RawRepo[], opts: Pick<GitHubOptions, "excludeRepos" | "includeForks"> = {}): Repo[] {
  const exclude = new Set((opts.excludeRepos ?? []).map((n) => n.toLowerCase()));
  return raw
    .filter((r) => r.private === false && (r.visibility ?? "public") === "public")
    .filter((r) => opts.includeForks || !r.fork)
    .filter((r) => !exclude.has(r.name.toLowerCase()))
    .map((r) => ({
      name: r.name,
      url: r.html_url,
      description: r.description,
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
      topics: r.topics ?? [],
      homepage: r.homepage || null,
      createdAt: r.created_at,
      pushedAt: r.pushed_at,
      updatedAt: r.updated_at,
      isFork: r.fork,
      isArchived: r.archived,
    }))
    .sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt));
}

const shortRepo = (full: string) => full.split("/")[1] ?? full;

/**
 * Turns the raw public event stream into readable activity, collapsing
 * multiple pushes to the same repository on the same day into one entry.
 */
export function normaliseEvents(raw: RawEvent[], username: string): GitHubEvent[] {
  const out: GitHubEvent[] = [];
  const pushIndex = new Map<string, GitHubEvent>();

  for (const e of raw) {
    if (e.public === false) continue;
    // Only the user's own repositories, plus PRs/forks (contributions to others).
    const owned = e.repo.name.toLowerCase().startsWith(`${username.toLowerCase()}/`);
    if (!owned && e.type !== "PullRequestEvent" && e.type !== "ForkEvent") continue;
    const repo = shortRepo(e.repo.name);
    const repoUrl = `https://github.com/${e.repo.name}`;
    const p = e.payload ?? {};

    switch (e.type) {
      case "PushEvent": {
        const day = e.created_at.slice(0, 10);
        const key = `${repo}:${day}`;
        const commits = typeof p.size === "number" ? p.size : Array.isArray(p.commits) ? p.commits.length : 1;
        const existing = pushIndex.get(key);
        if (existing) {
          existing.count = (existing.count ?? 0) + commits;
          existing.title = `Pushed ${existing.count} commit${existing.count === 1 ? "" : "s"} to ${repo}`;
        } else {
          const ev: GitHubEvent = {
            id: `gh-push-${key}`,
            kind: "push",
            repo,
            title: `Pushed ${commits} commit${commits === 1 ? "" : "s"} to ${repo}`,
            url: `${repoUrl}/commits`,
            createdAt: e.created_at,
            count: commits,
          };
          pushIndex.set(key, ev);
          out.push(ev);
        }
        break;
      }
      case "CreateEvent":
        if (p.ref_type === "repository") {
          out.push({ id: `gh-repo-${repo}`, kind: "create-repo", repo, title: `Created repository ${repo}`, url: repoUrl, createdAt: e.created_at });
        } else if (p.ref_type === "tag") {
          out.push({ id: `gh-${e.id}`, kind: "create-ref", repo, title: `Tagged ${p.ref} in ${repo}`, url: `${repoUrl}/releases/tag/${encodeURIComponent(p.ref)}`, createdAt: e.created_at });
        }
        break;
      case "PublicEvent":
        out.push({ id: `gh-repo-${repo}`, kind: "public", repo, title: `Made ${repo} public`, url: repoUrl, createdAt: e.created_at });
        break;
      case "PullRequestEvent": {
        const pr = p.pull_request ?? {};
        const merged = p.action === "closed" && pr.merged;
        if (p.action !== "opened" && !merged) break;
        out.push({
          id: `gh-${e.id}`,
          kind: "pull-request",
          repo,
          title: `${merged ? "Merged" : "Opened"} PR #${p.number ?? pr.number ?? ""}${pr.title ? `: ${pr.title}` : ""} in ${repo}`,
          url: pr.html_url ?? repoUrl,
          createdAt: e.created_at,
        });
        break;
      }
      case "ReleaseEvent":
        if (p.action !== "published") break;
        out.push({ id: `gh-${e.id}`, kind: "release", repo, title: `Released ${p.release?.tag_name ?? "a new version"} of ${repo}`, url: p.release?.html_url ?? repoUrl, createdAt: e.created_at });
        break;
      case "IssuesEvent":
        if (p.action !== "opened") break;
        out.push({ id: `gh-${e.id}`, kind: "issue", repo, title: `Opened issue #${p.issue?.number}: ${p.issue?.title ?? ""} in ${repo}`.trim(), url: p.issue?.html_url ?? repoUrl, createdAt: e.created_at });
        break;
      case "ForkEvent":
        out.push({ id: `gh-${e.id}`, kind: "fork", repo, title: `Forked ${e.repo.name}`, url: p.forkee?.html_url ?? repoUrl, createdAt: e.created_at });
        break;
      default:
        break; // stars, comments etc. are noise for a portfolio
    }
  }
  return out;
}

const CONTRIB_QUERY = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;

export async function fetchContributions(username: string, token: string, init: FetchInit = {}): Promise<Contributions> {
  const res = await fetchJson<any>(`${API}/graphql`, {
    ...init,
    method: "POST",
    headers: { ...headers(token), "Content-Type": "application/json" },
    body: JSON.stringify({ query: CONTRIB_QUERY, variables: { login: username } }),
  });
  const cal = res?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) throw new UpstreamError("GitHub GraphQL returned no contribution calendar");
  return {
    total: cal.totalContributions,
    weeks: cal.weeks.map((w: any) => w.contributionDays.map((d: any) => ({ date: d.date, count: d.contributionCount }))),
  };
}

export async function fetchGitHub(username: string, opts: GitHubOptions = {}): Promise<GitHubData> {
  const init: FetchInit = {
    headers: headers(opts.token),
    next: { revalidate: opts.revalidate ?? 3600, tags: ["github"] },
  };
  const u = encodeURIComponent(username);

  const [user, rawRepos, rawEvents] = await Promise.all([
    fetchJson<any>(`${API}/users/${u}`, init),
    fetchJson<RawRepo[]>(`${API}/users/${u}/repos?type=owner&sort=pushed&per_page=100`, init),
    fetchJson<RawEvent[]>(`${API}/users/${u}/events/public?per_page=60`, init).catch(() => [] as RawEvent[]),
  ]);

  let contributions: Contributions | null = null;
  if (opts.token) {
    contributions = await fetchContributions(username, opts.token, { next: init.next }).catch(() => null);
  }

  return {
    fetchedAt: new Date().toISOString(),
    username,
    profile: { publicRepos: user.public_repos ?? 0, followers: user.followers ?? 0, avatarUrl: user.avatar_url ?? null },
    repos: normaliseRepos(rawRepos, opts),
    events: normaliseEvents(rawEvents, username),
    contributions,
  };
}
