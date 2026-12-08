import { getGitHub, getLeetCode, getPipeline } from "@/lib/data";
import { buildActivity } from "@/lib/activity";
import { site, updates } from "@/lib/content";
import { siteUrl } from "@/lib/format";
import { Nav } from "@/components/ui/Nav";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { Assistant } from "@/components/ui/Assistant";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { paletteItems } from "@/lib/palette";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Education } from "@/components/sections/Education";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { Certifications } from "@/components/sections/Certifications";
import { Live } from "@/components/sections/Live";
import { Updates } from "@/components/sections/Updates";
import { ResumeBand } from "@/components/sections/ResumeBand";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";

/** Incremental Static Regeneration: the page is static and rebuilt at most once an hour. */
export const revalidate = 3600;

export default async function Home() {
  const [github, leetcode, pipeline] = await Promise.all([getGitHub(), getLeetCode(), getPipeline()]);
  const activity = buildActivity({ github: github.data, leetcode: leetcode.data, updates, newRepoDays: site.github.newRepoDays }, 14);
  const resumeHref = site.resume.pdf ?? "/resume?print=1";
  const assistantEnabled = Boolean(process.env.GEMINI_API_KEY);
  const builtAt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date()) + " IST";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.roles[0],
    description: site.intro,
    url: siteUrl(),
    image: `${siteUrl()}/images/tanvi-jaware.jpg`,
    email: `mailto:${site.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Mumbai", addressCountry: "IN" },
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "Vidyalankar Institute of Technology" },
      { "@type": "EducationalOrganization", name: "Vidyalankar Polytechnic" },
    ],
    knowsAbout: ["DevOps", "Cloud Engineering", "CI/CD", "Terraform", "Kubernetes", "Docker", "Observability", "DevSecOps", "Full-stack development"],
    sameAs: [site.socials.github.url, site.socials.linkedin.url, site.socials.leetcode.url],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Nav resumeHref={resumeHref} />
      <main id="main">
        <Hero github={github.data} leetcode={leetcode.data} resumeHref={resumeHref} />
        <About />
        <Experience />
        <Education />
        <Projects github={github.data} source={github.source} />
        <Skills />
        <Certifications />
        <Live github={github} leetcode={leetcode} pipeline={pipeline} activity={activity} />
        <Updates />
        <ResumeBand resumeHref={resumeHref} isPdf={Boolean(site.resume.pdf)} />
        <Contact />
      </main>
      <Footer builtAt={builtAt} />
      <RevealObserver />
      <CommandPalette items={paletteItems(resumeHref)} email={site.email} />
      {assistantEnabled ? <Assistant /> : null}
    </>
  );
}
