import { describe, expect, it } from "vitest";
import { EMOTION_MAP, faceLabelKey, resolveFace } from "./face";

describe("resolveFace", () => {
  it("shows sadness when offline", () => {
    expect(resolveFace("offline", "neutral", false, null)).toBe("sad");
  });

  it("maps emotions while speaking", () => {
    expect(resolveFace("speaking", "loving", false, null)).toBe("happy");
    expect(resolveFace("speaking", "crying", false, null)).toBe("sad");
  });

  it("falls back to the speaking face for unknown emotions", () => {
    expect(resolveFace("speaking", "neutral", false, null)).toBe("speaking");
    expect(resolveFace("speaking", "martian", false, null)).toBe("speaking");
  });

  it("uses the phase outside of speaking", () => {
    expect(resolveFace("listening", "neutral", false, null)).toBe("listening");
    expect(resolveFace("thinking", "sad", false, null)).toBe("thinking");
  });

  it("sleeps only while idle", () => {
    expect(resolveFace("idle", "neutral", true, null)).toBe("sleepy");
    expect(resolveFace("listening", "neutral", true, null)).toBe("listening");
  });

  it("lets a preview override everything", () => {
    expect(resolveFace("offline", "neutral", false, "wink")).toBe("wink");
    expect(resolveFace("speaking", "loving", false, "surprised")).toBe("surprised");
  });
});

describe("face metadata", () => {
  it("labels every face through i18n", () => {
    expect(faceLabelKey("wink")).toBe("face.wink");
    expect(faceLabelKey("laughing")).toBe("face.laughing");
  });

  it("does not map neutral to an emotion", () => {
    expect(EMOTION_MAP.neutral).toBeUndefined();
  });
});
