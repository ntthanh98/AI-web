import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { translate, useI18n } from "./index";
import { vi } from "./vi";

describe("Vietnamese dictionary", () => {
  it("has no empty strings", () => {
    for (const [key, value] of Object.entries(vi)) {
      expect(value.trim(), key).not.toBe("");
    }
  });

  it("has no Chinese characters anywhere", () => {
    for (const [key, value] of Object.entries(vi)) {
      expect(/[\u4e00-\u9fff]/.test(value), key).toBe(false);
    }
  });

  it("translates known keys and falls back to the key", () => {
    expect(translate("status.idle")).toBe("Sẵn sàng");
    expect(translate("nope.missing")).toBe("nope.missing");
  });

  it("marks the document as Vietnamese", () => {
    const { result } = renderHook(() => useI18n());
    expect(result.current.t("status.idle")).toBe("Sẵn sàng");
    expect(document.documentElement.lang).toBe("vi");
  });
});
