import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MochiFace } from "./MochiFace";

const baseProps = {
  phase: "idle" as const,
  emotion: "neutral",
  previewFace: null,
  mouthLevel: 0,
  reducedMotion: false,
  particles: true,
};

describe("MochiFace", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("maps the emotion while speaking", () => {
    render(<MochiFace {...baseProps} phase="speaking" emotion="loving" />);
    expect(screen.getByTestId("mochi-face")).toHaveAttribute("data-expression", "happy");
  });

  it("looks sad when offline", () => {
    render(<MochiFace {...baseProps} phase="offline" />);
    expect(screen.getByTestId("mochi-face")).toHaveAttribute("data-expression", "sad");
  });

  it("lets a preview expression win", () => {
    render(<MochiFace {...baseProps} previewFace="wink" />);
    expect(screen.getByTestId("mochi-face")).toHaveAttribute("data-expression", "wink");
  });

  it("renders 34 sparks in the phase colour", () => {
    render(<MochiFace {...baseProps} phase="thinking" />);
    expect(screen.getAllByTestId("spark")).toHaveLength(34);
    expect(screen.getByTestId("particles")).toHaveAttribute("data-spark-color", "#b88cff");
  });

  it("drops particles when reduced motion is on", () => {
    render(<MochiFace {...baseProps} reducedMotion />);
    expect(screen.queryByTestId("particles")).toBeNull();
  });

  it("drops particles when the setting is off", () => {
    render(<MochiFace {...baseProps} particles={false} />);
    expect(screen.queryByTestId("particles")).toBeNull();
  });

  it("falls asleep after 75 seconds idle", () => {
    render(<MochiFace {...baseProps} />);
    act(() => {
      vi.advanceTimersByTime(75000);
    });
    expect(screen.getByTestId("mochi-face")).toHaveAttribute("data-expression", "sleepy");
  });

  it("does not fall asleep while listening", () => {
    render(<MochiFace {...baseProps} phase="listening" />);
    act(() => {
      vi.advanceTimersByTime(75000);
    });
    expect(screen.getByTestId("mochi-face")).toHaveAttribute("data-expression", "listening");
  });

  it("draws the idle mouth line and no smile arcs", () => {
    render(<MochiFace {...baseProps} />);
    expect(screen.getByTestId("mouth")).toBeInTheDocument();
    expect(screen.queryByTestId("smile-eye")).toBeNull();
  });

  it("draws smile arcs instead of pill eyes", () => {
    render(<MochiFace {...baseProps} previewFace="happy" />);
    expect(screen.getAllByTestId("smile-eye")).toHaveLength(2);
    expect(screen.queryByTestId("mouth")).toBeNull();
    expect(screen.getByTestId("curved-mouth")).toBeInTheDocument();
  });
});
