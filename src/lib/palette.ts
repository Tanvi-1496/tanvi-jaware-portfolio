import type { PaletteItem } from "@/components/ui/CommandPalette";
import { projects, site } from "./content";

/** Builds the command palette's entries from content, so new projects appear automatically. */
export function paletteItems(resumeHref: string): PaletteItem[] {
  const sections: [string, string, string?][] = [
    ["top", "Home"],
    ["about", "About"],
    ["experience", "Experience & training"],
    ["education", "Education"],
    ["projects", "Projects"],
    ["skills", "Skills"],
    ["certifications", "Certifications & achievements"],
    ["live", "Live dashboard", "GitHub · LeetCode · pipeline"],
    ["updates", "Latest updates", "LinkedIn posts"],
    ["contact", "Contact"],
  ];
  return [
    ...sections.map(([id, label, hint]) => ({ id: `s-${id}`, label, hint, group: "Go to" as const, href: `#${id}` })),
    ...projects.map((p) => ({
      id: `p-${p.id}`,
      label: p.title,
      hint: p.categories.join(" · "),
      group: "Projects" as const,
      href: `#proj-${p.id}`,
      keywords: `${p.tagline} ${p.stack.join(" ")}`,
    })),
    { id: "l-resume", label: "Résumé", hint: site.resume.pdf ? "PDF" : "print / save as PDF", group: "Links", href: resumeHref, keywords: "cv resume" },
    { id: "l-github", label: "GitHub profile", hint: `@${site.socials.github.username}`, group: "Links", href: site.socials.github.url },
    { id: "l-linkedin", label: "LinkedIn profile", hint: site.socials.linkedin.username, group: "Links", href: site.socials.linkedin.url },
    { id: "l-leetcode", label: "LeetCode profile", hint: site.socials.leetcode.username, group: "Links", href: site.socials.leetcode.url },
    { id: "l-source", label: "Source code of this site", hint: site.github.sourceRepo, group: "Links", href: `https://github.com/${site.github.sourceRepo}` },
    { id: "a-theme", label: "Toggle light / dark theme", group: "Actions", action: "theme", keywords: "dark light mode" },
    { id: "a-email", label: "Copy e-mail address", group: "Actions", action: "copy-email", keywords: "mail contact" },
  ];
}
