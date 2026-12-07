import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMochi } from "./useMochi";

describe("useMochi", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("walks through a spoken answer", () => {
    const { result } = renderHook(() => useMochi("vi"));
    expect(result.current.state.phase).toBe("idle");

    act(() => result.current.actions.talk());
    expect(result.current.state.phase).toBe("listening");

    act(() => {
      vi.advanceTimersByTime(3400);
    });
    expect(result.current.state.phase).toBe("speaking");
    expect(result.current.state.caption.length).toBeGreaterThan(0);
  });

  it("restarts and clears the mouth when talk is pressed while speaking", () => {
    const { result } = renderHook(() => useMochi("vi"));
    act(() => result.current.actions.talk());
    act(() => {
      vi.advanceTimersByTime(3400);
    });
    act(() => result.current.actions.talk());
    expect(result.current.state.phase).toBe("listening");
    expect(result.current.state.mouthLevel).toBe(0);
  });

  it("aborts back to idle", () => {
    const { result } = renderHook(() => useMochi("vi"));
    act(() => result.current.actions.talk());
    act(() => result.current.actions.abort());
    expect(result.current.state.phase).toBe("idle");
    expect(result.current.state.mouthLevel).toBe(0);
  });

  it("submits typed text and ignores blank input", () => {
    const { result } = renderHook(() => useMochi("vi"));
    act(() => result.current.actions.submitText("   "));
    expect(result.current.state.phase).toBe("idle");

    act(() => result.current.actions.submitText("  xin chào  "));
    expect(result.current.state.phase).toBe("thinking");
  });

  it("simulates disconnection and retry", () => {
    const { result } = renderHook(() => useMochi("vi"));
    act(() => result.current.actions.setConnection("offline"));
    expect(result.current.state.phase).toBe("offline");
    act(() => result.current.actions.retry());
    expect(result.current.state.phase).toBe("idle");
    expect(result.current.state.connection).toBe("online");
  });

  it("opens settings and closes the input", () => {
    const { result } = renderHook(() => useMochi("vi"));
    act(() => result.current.actions.openInput(true));
    act(() => result.current.actions.toggleSettings());
    expect(result.current.state.settingsOpen).toBe(true);
    expect(result.current.state.inputOpen).toBe(false);
  });
});
