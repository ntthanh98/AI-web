import { afterEach, describe, expect, it, vi } from "vitest";
import { dicts } from "./index";
import { readLocale, writeLocale } from "./storage";
import { vi as viDict } from "./vi";

describe("dictionaries", () => {
  it("cover every key in all three languages", () => {
    const keys = Object.keys(viDict);
    for (const locale of ["en", "zh"] as const) {
      expect(new Set(Object.keys(dicts[locale]))).toEqual(new Set(keys));
    }
  });

  it("has no empty strings", () => {
    for (const locale of ["vi", "en", "zh"] as const) {
      for (const [key, value] of Object.entries(dicts[locale])) {
        expect(value.trim(), `${locale}:${key}`).not.toBe("");
      }
    }
  });
});

describe("locale storage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("defaults to Vietnamese", () => {
    expect(readLocale()).toBe("vi");
  });

  it("round-trips a supported locale", () => {
    writeLocale("zh");
    expect(readLocale()).toBe("zh");
  });

  it("ignores unsupported values", () => {
    localStorage.setItem("mochi.locale", "fr");
    expect(readLocale()).toBe("vi");
  });

  it("survives blocked localStorage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(readLocale()).toBe("vi");
    expect(() => writeLocale("en")).not.toThrow();
  });
});
