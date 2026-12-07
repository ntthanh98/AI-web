import { clampCaption, pickReply, randomEmotion } from "./replies";
import type { AssistantTransport, DemoTransportOptions, TransportEvent } from "./transport";

export type { TransportEvent } from "./transport";

const SPEED_FACTOR = { fast: 0.65, normal: 1, slow: 1.5 } as const;

const LISTENING_MS = 2200;
const THINKING_MS = 1200;
const TEXT_THINKING_MS = 700;

export function createDemoTransport({
  locale,
  speed,
  rng = Math.random,
}: DemoTransportOptions): AssistantTransport {
  const factor = SPEED_FACTOR[speed];
  const listeners = new Set<(event: TransportEvent) => void>();
  let timers: ReturnType<typeof setTimeout>[] = [];
  let disposed = false;
  let lastText = "";

  const emit = (event: TransportEvent) => {
    if (disposed) return;
    for (const listener of listeners) listener(event);
  };

  const clearTimers = () => {
    for (const timer of timers) clearTimeout(timer);
    timers = [];
  };

  const later = (ms: number, fn: () => void) => {
    const timer = setTimeout(fn, Math.round(ms * factor));
    timers.push(timer);
  };

  const speak = (text: string) => {
    const caption = clampCaption(pickReply(locale, text, rng));
    emit({ type: "caption", caption });
    emit({ type: "emotion", emotion: randomEmotion(rng) });
    emit({ type: "phase", phase: "speaking" });
    const duration = Math.min(9000, Math.max(1800, 320 * caption.length));
    later(duration, () => emit({ type: "phase", phase: "idle" }));
  };

  const think = (ms: number, text: string) => {
    emit({ type: "phase", phase: "thinking" });
    later(ms, () => speak(text));
  };

  return {
    startListening() {
      clearTimers();
      emit({ type: "phase", phase: "listening" });
      later(LISTENING_MS, () => think(THINKING_MS, lastText));
    },

    finishListening() {
      clearTimers();
      think(THINKING_MS, lastText);
    },

    sendText(text: string) {
      const trimmed = text.trim();
      if (trimmed.length === 0) return;
      clearTimers();
      lastText = trimmed;
      think(TEXT_THINKING_MS, trimmed);
    },

    abort() {
      clearTimers();
      emit({ type: "phase", phase: "idle" });
    },

    dispose() {
      disposed = true;
      clearTimers();
      listeners.clear();
    },

    on(cb: (event: TransportEvent) => void) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
  };
}
