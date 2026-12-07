import type { Phase, Speed } from "./types";

export type TransportEvent =
  | { type: "phase"; phase: Phase }
  | { type: "caption"; caption: string }
  | { type: "emotion"; emotion: string };

export interface AssistantTransport {
  startListening(): void;
  finishListening(): void;
  sendText(text: string): void;
  abort(): void;
  dispose(): void;
  on(cb: (event: TransportEvent) => void): () => void;
}

export interface DemoTransportOptions {
  locale: "vi" | "en" | "zh";
  speed: Speed;
  rng?: () => number;
}
