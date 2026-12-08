import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Please enter a valid e-mail address").max(254),
  subject: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().min(10, "Message should be at least 10 characters").max(3000),
  /** Honeypot: real users never see or fill this field. */
  company: z.string().max(0).optional().default(""),
  /** ms timestamp of when the form was rendered; bots submit instantly. */
  startedAt: z.number().int().optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const assistantSchema = z.object({
  question: z.string().trim().min(2).max(500),
});

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
