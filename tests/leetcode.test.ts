import { describe, expect, it } from "vitest";
import { parseLeetCode } from "../src/lib/integrations/leetcode";

const now = Date.UTC(2026, 11, 8);
const fixture = {
  data: {
    allQuestionsCount: [
      { difficulty: "All", count: 4138 },
      { difficulty: "Easy", count: 979 },
      { difficulty: "Medium", count: 2160 },
      { difficulty: "Hard", count: 999 },
    ],
    matchedUser: {
      username: "Tanvi_1496",
      profile: { ranking: 680827 },
      submitStatsGlobal: {
        acSubmissionNum: [
          { difficulty: "All", count: 249, submissions: 280 },
          { difficulty: "Easy", count: 123, submissions: 136 },
          { difficulty: "Medium", count: 111, submissions: 129 },
          { difficulty: "Hard", count: 15, submissions: 15 },
        ],
      },
      submitStats: { totalSubmissionNum: [{ difficulty: "All", count: 251, submissions: 320 }] },
      userCalendar: { streak: 62, totalActiveDays: 158, submissionCalendar: JSON.stringify({ [String(now / 1000 - 86400)]: 3, "1000": 9 }) },
      languageProblemCount: [{ languageName: "Java", problemsSolved: 200 }, { languageName: "Python3", problemsSolved: 40 }],
    },
    recentAcSubmissionList: [{ title: "Two Sum", titleSlug: "two-sum", timestamp: "1765000000" }],
  },
};

describe("parseLeetCode", () => {
  it("extracts solved counts, totals and acceptance rate", () => {
    const d = parseLeetCode(fixture, "Tanvi_1496", now);
    expect(d.solved).toEqual({ all: 249, easy: 123, medium: 111, hard: 15 });
    expect(d.totals.medium).toBe(2160);
    expect(d.acceptanceRate).toBe(87.5);
    expect(d.ranking).toBe(680827);
    expect(d.recent[0]).toEqual({ title: "Two Sum", slug: "two-sum", timestamp: 1765000000 });
  });

  it("keeps only the last year of the submission calendar", () => {
    const d = parseLeetCode(fixture, "Tanvi_1496", now);
    expect(Object.values(d.calendar)).toEqual([3]);
  });

  it("rejects unexpected shapes and unknown users instead of rendering garbage", () => {
    expect(() => parseLeetCode({ data: {} }, "x", now)).toThrow(/schema/);
    expect(() => parseLeetCode({ data: { ...fixture.data, matchedUser: null } }, "ghost", now)).toThrow(/not found/);
  });
});
