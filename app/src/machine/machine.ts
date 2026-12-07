import type { Action, State } from "./types";

export type { Action, State } from "./types";

export const initialState: State = {
  phase: "idle",
  emotion: "neutral",
  previewFace: null,
  mouthLevel: 0,
  caption: "",
  mode: "manual",
  connection: "online",
  settingsOpen: false,
  inputOpen: false,
  mini: false,
  pinned: false,
  particles: true,
  speed: "normal",
  reducingMotion: false,
};

const IDLE_PHASES: ReadonlySet<string> = new Set(["idle", "listening", "thinking", "offline"]);

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "start_talk":
      if (state.connection === "offline" || state.phase === "offline") return state;
      return { ...state, phase: "listening", mouthLevel: 0 };

    case "finish_talk":
      if (state.phase !== "listening") return state;
      return { ...state, phase: "thinking" };

    case "typing_submit": {
      if (action.text.trim().length === 0) return state;
      if (state.connection === "offline" || state.phase === "offline") return state;
      return { ...state, phase: "thinking", caption: "", mouthLevel: 0 };
    }

    case "set_phase":
      return {
        ...state,
        phase: action.phase,
        mouthLevel: IDLE_PHASES.has(action.phase) ? 0 : state.mouthLevel,
      };

    case "set_caption":
      return { ...state, caption: action.caption };

    case "set_emotion":
      return { ...state, emotion: action.emotion };

    case "set_mouth":
      return { ...state, mouthLevel: Math.min(1, Math.max(0, action.level)) };

    case "abort":
      return { ...state, phase: "idle", mouthLevel: 0 };

    case "toggle_mode":
      return { ...state, mode: state.mode === "manual" ? "auto" : "manual" };

    case "set_connection":
      return action.connection === "offline"
        ? { ...state, connection: "offline", phase: "offline", mouthLevel: 0 }
        : { ...state, connection: "online", phase: "idle", mouthLevel: 0 };

    case "retry":
      if (state.connection !== "offline") return state;
      return { ...state, connection: "online", phase: "idle", mouthLevel: 0 };

    case "toggle_settings":
      return {
        ...state,
        settingsOpen: !state.settingsOpen,
        inputOpen: state.settingsOpen ? state.inputOpen : false,
      };

    case "set_settings":
      return { ...state, settingsOpen: action.open, inputOpen: action.open ? false : state.inputOpen };

    case "toggle_input":
      return { ...state, inputOpen: !state.inputOpen, settingsOpen: false };

    case "set_input":
      return { ...state, inputOpen: action.open, settingsOpen: action.open ? false : state.settingsOpen };

    case "set_mini":
      return action.mini
        ? { ...state, mini: true, settingsOpen: false, inputOpen: false }
        : { ...state, mini: false };

    case "toggle_pin":
      return { ...state, pinned: !state.pinned };

    case "set_particles":
      return { ...state, particles: action.on };

    case "set_speed":
      return { ...state, speed: action.speed };

    case "set_reducing_motion":
      return { ...state, reducingMotion: action.on };

    case "preview_face":
      return { ...state, previewFace: action.face };

    default:
      return state;
  }
}

export type TalkLabelKey =
  | "button.retry"
  | "button.sendSpeech"
  | "button.autoStart"
  | "button.holdToTalk";

export function talkLabelKey(state: State): TalkLabelKey {
  if (state.connection === "offline" || state.phase === "offline") return "button.retry";
  if (state.mode === "auto") return "button.autoStart";
  if (state.phase === "listening") return "button.sendSpeech";
  return "button.holdToTalk";
}
