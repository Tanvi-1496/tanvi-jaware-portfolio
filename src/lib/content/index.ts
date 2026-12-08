import siteJson from "@content/site.json";
import educationJson from "@content/education.json";
import experienceJson from "@content/experience.json";
import projectsJson from "@content/projects.json";
import skillsJson from "@content/skills.json";
import certificationsJson from "@content/certifications.json";
import updatesJson from "@data/updates.json";
import {
  certificationsSchema,
  educationSchema,
  experienceSchema,
  projectsSchema,
  siteSchema,
  skillsSchema,
  updatesSchema,
} from "./schema";

/**
 * All editable content lives in /content as JSON or Markdown.
 * It is validated here at build time, so a typo fails the build in CI
 * instead of breaking the live site.
 */
export const site = siteSchema.parse(siteJson);
export const education = educationSchema.parse(educationJson);
export const experience = experienceSchema.parse(experienceJson);
export const projects = projectsSchema.parse(projectsJson);
export const skills = skillsSchema.parse(skillsJson);
export const certifications = certificationsSchema.parse(certificationsJson);
/** Compiled from content/updates/*.md by scripts/build-content.mjs */
export const updates = updatesSchema
  .parse(updatesJson)
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

export * from "./schema";
