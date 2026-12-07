import { describe, expect, it } from "vitest";
import { clampCaption, pickReply, randomEmotion, REPLIES } from "./replies";

describe("pickReply", () => {
  it("answers greetings the same way regardless of phrasing", () => {
    expect(pickReply("vi", "Xin chào")).toBe(pickReply("vi", "chào bạn"));
  });

  it("matches keywords in each supported language", () => {
    expect(pickReply("vi", "thời tiết hôm nay thế nào")).toBe(
      pickReply("vi", "cho mình hỏi về thời tiết"),
    );
    expect(pickReply("en", "what is the weather")).toContain("weather");
    expect(pickReply("zh", "今天天气怎么样")).toContain("天气");
  });

  it("falls back to the default reply for unknown text", () => {
    expect(pickReply("vi", "zzz qqq")).toBe(pickReply("vi", "qwerty"));
  });

  it("answers in the requested language", () => {
    const vi = pickReply("vi", "hello");
    const en = pickReply("en", "hello");
    const zh = pickReply("zh", "hello");
    expect(new Set([vi, en, zh]).size).toBe(3);
  });

  it("has at least twelve replies per language", () => {
    for (const locale of ["vi", "en", "zh"] as const) {
      const total = REPLIES.reduce((sum, rule) => sum + rule.replies[locale].length, 0);
      expect(total).toBeGreaterThanOrEqual(12);
    }
  });
});

describe("clampCaption", () => {
  it("keeps short text untouched", () => {
    expect(clampCaption("xin chào", 100)).toBe("xin chào");
  });

  it("truncates long text to the limit with an ellipsis", () => {
    const result = clampCaption("a".repeat(300), 100);
    expect(result).toHaveLength(100);
    expect(result.endsWith("…")).toBe(true);
  });
});

describe("randomEmotion", () => {
  it("picks a demo emotion from the fixed list", () => {
    expect(randomEmotion(() => 0)).toBe("neutral");
    expect(randomEmotion(() => 0.99)).toBe("shy");
    expect(randomEmotion(() => 0.5)).toBe("laughing");
  });
});
