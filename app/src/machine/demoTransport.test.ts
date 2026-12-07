import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDemoTransport, type TransportEvent } from "./demoTransport";

const phases = (events: TransportEvent[]) =>
  events.flatMap((e) => (e.type === "phase" ? [e.phase] : []));

describe("demo transport", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("runs the whole listening → thinking → speaking → idle cycle", () => {
    const events: TransportEvent[] = [];
    const transport = createDemoTransport({ locale: "vi", speed: "normal" });
    transport.on((e) => events.push(e));

    transport.startListening();
    expect(phases(events)).toEqual(["listening"]);

    vi.advanceTimersByTime(2200);
    expect(phases(events)).toEqual(["listening", "thinking"]);

    vi.advanceTimersByTime(1200);
    expect(phases(events)).toEqual(["listening", "thinking", "speaking"]);
    expect(events.some((e) => e.type === "caption")).toBe(true);
    expect(events.some((e) => e.type === "emotion")).toBe(true);

    vi.advanceTimersByTime(30000);
    expect(phases(events).at(-1)).toBe("idle");
  });

  it("restarts without leaving a stale cycle behind", () => {
    const events: TransportEvent[] = [];
    const transport = createDemoTransport({ locale: "vi", speed: "normal" });
    transport.on((e) => events.push(e));

    transport.startListening();
    vi.advanceTimersByTime(1000);
    transport.startListening();
    vi.advanceTimersByTime(1300);
    expect(phases(events)).toEqual(["listening", "listening"]);

    vi.advanceTimersByTime(1000);
    expect(phases(events)).toEqual(["listening", "listening", "thinking"]);
  });

  it("ignores empty text", () => {
    const events: TransportEvent[] = [];
    const transport = createDemoTransport({ locale: "vi", speed: "normal" });
    transport.on((e) => events.push(e));

    transport.sendText("   ");
    vi.advanceTimersByTime(5000);
    expect(events).toEqual([]);
  });

  it("answers typed text in the active locale", () => {
    const events: TransportEvent[] = [];
    const transport = createDemoTransport({ locale: "en", speed: "normal" });
    transport.on((e) => events.push(e));

    transport.sendText("hello");
    vi.advanceTimersByTime(700);
    expect(phases(events)).toEqual(["thinking", "speaking"]);
    const caption = events.find((e) => e.type === "caption");
    expect(caption && caption.type === "caption" ? caption.caption : "").toMatch(/Đào|Hi|Hello/);
  });

  it("aborts and stops the cycle", () => {
    const events: TransportEvent[] = [];
    const transport = createDemoTransport({ locale: "vi", speed: "normal" });
    transport.on((e) => events.push(e));

    transport.startListening();
    transport.abort();
    vi.advanceTimersByTime(30000);
    expect(phases(events)).toEqual(["listening", "idle"]);
  });

  it("speeds up in fast mode", () => {
    const events: TransportEvent[] = [];
    const transport = createDemoTransport({ locale: "vi", speed: "fast" });
    transport.on((e) => events.push(e));

    transport.startListening();
    vi.advanceTimersByTime(1500);
    expect(phases(events)).toEqual(["listening", "thinking"]);
  });

  it("stops emitting after dispose", () => {
    const events: TransportEvent[] = [];
    const transport = createDemoTransport({ locale: "vi", speed: "normal" });
    transport.on((e) => events.push(e));

    transport.startListening();
    transport.dispose();
    vi.advanceTimersByTime(30000);
    expect(phases(events)).toEqual(["listening"]);
  });
});
