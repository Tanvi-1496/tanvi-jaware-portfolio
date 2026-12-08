import { site } from "@/lib/content";
import { Section } from "../ui/Section";
import { ArrowUpRight, GitHubIcon, LeetCodeIcon, LinkedInIcon, MailIcon, MapPinIcon } from "../ui/icons";
import { ContactForm } from "./ContactForm";

export function Contact() {
  const links = [
    { href: `mailto:${site.email}`, label: site.email, sub: "E-mail", Icon: MailIcon },
    { href: site.socials.linkedin.url, label: `in/${site.socials.linkedin.username}`, sub: "LinkedIn", Icon: LinkedInIcon },
    { href: site.socials.github.url, label: site.socials.github.username, sub: "GitHub", Icon: GitHubIcon },
    { href: site.socials.leetcode.url, label: site.socials.leetcode.username, sub: "LeetCode", Icon: LeetCodeIcon },
  ];
  return (
    <Section
      id="contact"
      index="09"
      label="Contact"
      title={<>Let's build something <em className="text-lavender">reliable</em>.</>}
      intro="Hiring for DevOps, cloud or software engineering, or have a project in mind? I usually reply within a couple of days."
    >
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div data-reveal>
          <ul className="space-y-3">
            {links.map(({ href, label, sub, Icon }) => (
              <li key={sub}>
                <a
                  href={href}
                  {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="glass card card-interactive group flex items-center gap-4 p-4"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-line text-lavender">
                    <Icon size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[10.5px] uppercase tracking-wider text-faint">{sub}</span>
                    <span className="block truncate text-fg">{label}</span>
                  </span>
                  <ArrowUpRight size={15} className="text-faint transition group-hover:text-fg" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-5 flex items-center gap-2 text-sm text-muted">
            <MapPinIcon size={15} /> {site.location} · open to remote and on-site roles
          </p>
        </div>
        <div className="glass card relative p-6 sm:p-8" data-reveal>
          <ContactForm email={site.email} />
        </div>
      </div>
    </Section>
  );
}
