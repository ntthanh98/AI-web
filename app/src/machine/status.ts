import type { Phase } from "./types";

export function statusKey(phase: Phase): string {
  if (phase === "offline") return "status.offline";
  if (phase === "thinking") return "status.thinking";
  if (phase === "listening") return "status.listening";
  if (phase === "speaking") return "status.speaking";
  return "status.idle";
}
