import type { Face, Phase } from "./types";

export const EMOTION_MAP: Record<string, Face> = {
  happy: "happy",
  loving: "happy",
  excited: "happy",
  relaxed: "happy",
  sleepy: "sleepy",
  winking: "wink",
  surprised: "surprised",
  shocked: "surprised",
  confused: "confused",
  embarrassed: "shy",
  sad: "sad",
  crying: "sad",
  laughing: "laughing",
  funny: "laughing",
  silly: "laughing",
  thinking: "thinking",
};

export const FACES: Face[] = [
  "idle",
  "listening",
  "thinking",
  "speaking",
  "happy",
  "sleepy",
  "wink",
  "surprised",
  "confused",
  "shy",
  "sad",
  "laughing",
];

export function resolveFace(
  phase: Phase,
  emotion: string,
  sleepy: boolean,
  previewFace: Face | null,
): Face {
  if (previewFace) return previewFace;
  if (phase === "offline") return "sad";
  if (phase === "speaking") return EMOTION_MAP[emotion] ?? "speaking";
  if (phase === "idle" && sleepy) return "sleepy";
  return phase;
}

export function faceLabelKey(face: Face): string {
  return `face.${face}`;
}
