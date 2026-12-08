import { describe, expect, it } from "vitest";
import { clampCaption, pickReply, randomEmotion, REPLIES } from "./replies";

describe("pickReply", () => {
  it("answers greetings the same way regardless of phrasing", () => {
    expect(pickReply("Xin chào")).toBe(pickReply("chào bạn"));
  });

  it("matches Vietnamese keywords", () => {
    expect(pickReply("thời tiết hôm nay thế nào")).toBe(
      pickReply("cho mình hỏi về thời tiết"),
    );
    expect(pickReply("thời tiết")).toContain("thời tiết");
  });

  it("falls back to the default reply for unknown text", () => {
    expect(pickReply("zzz qqq")).toBe(pickReply("qwerty"));
  });

  it("only answers in Vietnamese", () => {
    const sample = [
      pickReply("xin chào"),
      pickReply("thời tiết"),
      pickReply("kể chuyện"),
      pickReply("qqq"),
    ];
    for (const reply of sample) {
      expect(/[\u4e00-\u9fff]/.test(reply)).toBe(false);
      expect(reply).not.toMatch(/\b(the|weather|hello)\b/i);
    }
  });

  it("has at least twelve replies", () => {
    const total = REPLIES.reduce((sum, rule) => sum + rule.replies.length, 0);
    expect(total).toBeGreaterThanOrEqual(12);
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
