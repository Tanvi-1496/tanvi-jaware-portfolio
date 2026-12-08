import { z } from "zod";

const link = z.object({ label: z.string(), href: z.string() });
const nullableUrl = z.string().url().nullable();

export const siteSchema = z.object({
  name: z.string(),
  shortName: z.string(),
  headline: z.string(),
  roles: z.array(z.string()).min(1),
  tagline: z.string(),
  intro: z.string(),
  about: z.array(z.string()),
  focus: z.array(z.object({ title: z.string(), text: z.string() })),
  location: z.string(),
  email: z.string().email(),
  availability: z.string(),
  socials: z.object({
    github: z.object({ username: z.string(), url: z.string().url() }),
    linkedin: z.object({ username: z.string(), url: z.string().url() }),
    leetcode: z.object({ username: z.string(), url: z.string().url() }),
  }),
  resume: z.object({ pdf: z.string().nullable(), note: z.string().optional() }),
  github: z.object({
    excludeRepos: z.array(z.string()),
    includeForks: z.boolean(),
    newRepoDays: z.number().int().positive(),
    /** owner/name of this portfolio's repository, for the "How this site ships" panel. */
    sourceRepo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
  }),
});

export const educationSchema = z.array(
  z.object({
    id: z.string(),
    degree: z.string(),
    institution: z.string(),
    affiliation: z.string().nullable(),
    period: z.string().nullable(),
    status: z.string(),
    score: z.object({ label: z.string(), value: z.string() }),
    details: z.array(z.object({ label: z.string(), value: z.string() })),
    honours: z.array(z.string()),
  }),
);

export const experienceSchema = z.array(
  z.object({
    id: z.string(),
    kind: z.enum(["internship", "training", "job"]),
    organisation: z.string(),
    role: z.string(),
    period: z.string().nullable(),
    status: z.enum(["ongoing", "completed"]),
    summary: z.string(),
    highlights: z.array(z.string()),
    stack: z.array(z.string()),
    stackLabel: z.string().optional(),
    links: z.array(link),
  }),
);

export const projectCategory = z.enum(["devops", "cloud", "observability", "security", "ai", "web"]);

export const projectsSchema = z.array(
  z.object({
    id: z.string(),
    title: z.string(),
    repo: z.string().nullable(),
    tagline: z.string(),
    description: z.string(),
    categories: z.array(projectCategory).min(1),
    featured: z.boolean(),
    role: z.string().nullable(),
    highlights: z.array(z.string()),
    facts: z.array(z.object({ label: z.string(), value: z.string() })),
    stack: z.array(z.string()),
    architecture: z
      .object({
        caption: z.string(),
        lanes: z.array(z.object({ label: z.string(), nodes: z.array(z.string()).min(1) })),
      })
      .nullable(),
    links: z.object({ live: nullableUrl }),
    image: z.string().nullable(),
  }),
);

export const skillsSchema = z.object({
  legend: z.object({ applied: z.string(), explored: z.string() }),
  categories: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      items: z.array(
        z.object({
          name: z.string(),
          level: z.enum(["applied", "explored"]),
          usedIn: z.array(z.string()),
        }),
      ),
    }),
  ),
});

export const certificationsSchema = z.object({
  certificates: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      issuer: z.string(),
      kind: z.enum(["certificate", "letter", "award"]),
      date: z.string().regex(/^\d{4}(-\d{2})?(-\d{2})?$/).nullable(),
      description: z.string(),
      /** Path under /public, e.g. "/certificates/lt-devops.pdf" */
      file: z.string().startsWith("/").nullable(),
      /** Official verification URL, only if the issuer provides one. */
      url: nullableUrl,
    }),
  ),
  achievements: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      detail: z.string(),
      icon: z.enum(["trophy", "award", "chart", "heart", "medal", "star"]),
    }),
  ),
});

export const updateSource = z.enum(["linkedin", "achievement", "project", "certification", "portfolio", "talk", "other"]);

export const updateSchema = z.object({
  slug: z.string(),
  title: z.string().min(3).max(160),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  source: updateSource,
  url: z.string().url().nullable(),
  tags: z.array(z.string()).default([]),
  body: z.string().max(4000),
});

export const updatesSchema = z.array(updateSchema);

export type Site = z.infer<typeof siteSchema>;
export type Education = z.infer<typeof educationSchema>[number];
export type Experience = z.infer<typeof experienceSchema>[number];
export type Project = z.infer<typeof projectsSchema>[number];
export type ProjectCategory = z.infer<typeof projectCategory>;
export type Skills = z.infer<typeof skillsSchema>;
export type Certifications = z.infer<typeof certificationsSchema>;
export type Update = z.infer<typeof updateSchema>;
export type UpdateSource = z.infer<typeof updateSource>;
