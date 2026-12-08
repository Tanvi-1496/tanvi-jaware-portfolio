import { describe, expect, it } from "vitest";
import { contactSchema, escapeHtml } from "../src/lib/validation";
import { rateLimit } from "../src/lib/rate-limit";

describe("contact validation", () => {
  it("accepts a normal message", () => {
    expect(contactSchema.safeParse({ name: "Recruiter", email: "r@example.com", message: "Hello, are you available?" }).success).toBe(true);
  });
  it("rejects bad e-mail, short message and a filled honeypot", () => {
    expect(contactSchema.safeParse({ name: "A B", email: "nope", message: "Hello there friend" }).success).toBe(false);
    expect(contactSchema.safeParse({ name: "A B", email: "a@b.co", message: "hi" }).success).toBe(false);
    expect(contactSchema.safeParse({ name: "A B", email: "a@b.co", message: "Hello there friend", company: "spam inc" }).success).toBe(false);
  });
  it("escapes HTML before it goes into an e-mail", () => {
    expect(escapeHtml(`<img src=x onerror="a">&'`)).toBe("&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;");
  });
});

describe("rateLimit", () => {
  it("blocks after the limit and resets after the window", () => {
    const key = `t-${Math.random()}`;
    const t = 1_000_000;
    expect(rateLimit(key, 2, 1000, t).ok).toBe(true);
    expect(rateLimit(key, 2, 1000, t).ok).toBe(true);
    const blocked = rateLimit(key, 2, 1000, t + 10);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfter).toBe(1);
    expect(rateLimit(key, 2, 1000, t + 1001).ok).toBe(true);
  });
});
