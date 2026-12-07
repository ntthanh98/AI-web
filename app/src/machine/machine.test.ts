import { describe, expect, it } from "vitest";
import { initialState, reducer, talkLabelKey, type State } from "./machine";

const start = (over: Partial<State> = {}): State => ({ ...initialState, ...over });

describe("reducer", () => {
  it("starts a manual conversation from idle", () => {
    expect(reducer(start(), { type: "start_talk" })).toMatchObject({
      phase: "listening",
      mouthLevel: 0,
    });
  });

  it("restarts cleanly when talk is pressed while speaking", () => {
    const speaking = start({ phase: "speaking", mouthLevel: 0.8, caption: "hi" });
    expect(reducer(speaking, { type: "start_talk" })).toMatchObject({
      phase: "listening",
      mouthLevel: 0,
    });
  });

  it("does not start listening while offline", () => {
    const offline = start({ phase: "offline", connection: "offline" });
    expect(reducer(offline, { type: "start_talk" }).phase).toBe("offline");
  });

  it("moves listening to thinking on finish", () => {
    expect(reducer(start({ phase: "listening" }), { type: "finish_talk" }).phase).toBe(
      "thinking",
    );
  });

  it("ignores finish when not listening", () => {
    expect(reducer(start({ phase: "idle" }), { type: "finish_talk" }).phase).toBe("idle");
  });

  it("submits trimmed text", () => {
    expect(reducer(start(), { type: "typing_submit", text: "  hello  " })).toMatchObject({
      phase: "thinking",
      caption: "",
    });
  });

  it("ignores empty text", () => {
    const before = start();
    expect(reducer(before, { type: "typing_submit", text: "   " })).toEqual(before);
  });

  it("clears the mouth when a non-speaking phase arrives", () => {
    const speaking = start({ phase: "speaking", mouthLevel: 0.7 });
    expect(reducer(speaking, { type: "set_phase", phase: "idle" }).mouthLevel).toBe(0);
  });

  it("keeps the mouth when speaking starts", () => {
    const state = start({ mouthLevel: 0.4 });
    expect(reducer(state, { type: "set_phase", phase: "speaking" }).mouthLevel).toBe(0.4);
  });

  it("aborts to idle", () => {
    expect(reducer(start({ phase: "speaking", mouthLevel: 0.9 }), { type: "abort" })).toMatchObject(
      { phase: "idle", mouthLevel: 0 },
    );
  });

  it("goes offline and back", () => {
    const offline = reducer(start({ phase: "speaking", mouthLevel: 0.5 }), {
      type: "set_connection",
      connection: "offline",
    });
    expect(offline).toMatchObject({ phase: "offline", mouthLevel: 0, connection: "offline" });
    expect(reducer(offline, { type: "set_connection", connection: "online" })).toMatchObject({
      phase: "idle",
      connection: "online",
    });
  });

  it("retries only while offline", () => {
    const offline = start({ phase: "offline", connection: "offline" });
    expect(reducer(offline, { type: "retry" })).toMatchObject({
      phase: "idle",
      connection: "online",
    });
    const online = start();
    expect(reducer(online, { type: "retry" })).toEqual(online);
  });

  it("toggles mode and mini", () => {
    expect(reducer(start(), { type: "toggle_mode" }).mode).toBe("auto");
    expect(
      reducer(start({ settingsOpen: true, inputOpen: true }), { type: "set_mini", mini: true }),
    ).toMatchObject({ mini: true, settingsOpen: false, inputOpen: false });
  });

  it("keeps one preview face at a time", () => {
    const previewed = reducer(start(), { type: "preview_face", face: "wink" });
    expect(previewed.previewFace).toBe("wink");
    expect(reducer(previewed, { type: "preview_face", face: null }).previewFace).toBeNull();
  });
});

describe("talkLabelKey", () => {
  it("asks to retry while offline", () => {
    expect(talkLabelKey(start({ connection: "offline", phase: "offline" }))).toBe("button.retry");
  });

  it("sends speech once listening in manual mode", () => {
    expect(talkLabelKey(start({ phase: "listening" }))).toBe("button.sendSpeech");
  });

  it("starts in auto mode", () => {
    expect(talkLabelKey(start({ mode: "auto" }))).toBe("button.autoStart");
  });

  it("holds to talk at rest", () => {
    expect(talkLabelKey(start())).toBe("button.holdToTalk");
  });
});
