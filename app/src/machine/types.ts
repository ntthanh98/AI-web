export type Locale = "vi" | "en" | "zh";

export type Phase = "idle" | "listening" | "thinking" | "speaking" | "offline";

export type Face =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "happy"
  | "sleepy"
  | "wink"
  | "surprised"
  | "confused"
  | "shy"
  | "sad"
  | "laughing";

export type Mode = "manual" | "auto";
export type Connection = "online" | "offline";
export type Speed = "fast" | "normal" | "slow";

export interface State {
  phase: Phase;
  emotion: string;
  previewFace: Face | null;
  mouthLevel: number;
  caption: string;
  mode: Mode;
  connection: Connection;
  settingsOpen: boolean;
  inputOpen: boolean;
  mini: boolean;
  pinned: boolean;
  particles: boolean;
  speed: Speed;
  reducingMotion: boolean;
}

export type Action =
  | { type: "start_talk" }
  | { type: "finish_talk" }
  | { type: "typing_submit"; text: string }
  | { type: "set_phase"; phase: Phase }
  | { type: "set_caption"; caption: string }
  | { type: "set_emotion"; emotion: string }
  | { type: "set_mouth"; level: number }
  | { type: "abort" }
  | { type: "toggle_mode" }
  | { type: "set_connection"; connection: Connection }
  | { type: "retry" }
  | { type: "toggle_settings" }
  | { type: "set_settings"; open: boolean }
  | { type: "toggle_input" }
  | { type: "set_input"; open: boolean }
  | { type: "set_mini"; mini: boolean }
  | { type: "toggle_pin" }
  | { type: "set_particles"; on: boolean }
  | { type: "set_speed"; speed: Speed }
  | { type: "set_reducing_motion"; on: boolean }
  | { type: "preview_face"; face: Face | null };
