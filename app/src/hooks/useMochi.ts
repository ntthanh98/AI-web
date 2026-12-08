import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { createDemoTransport } from "../machine/demoTransport";
import { initialState, reducer } from "../machine/machine";
import type { AssistantTransport } from "../machine/transport";
import type { Connection, Face, Locale, Speed } from "../machine/types";
import { useReducedMotion } from "./useReducedMotion";

export function useMochi(locale: Locale) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const reducedMotion = useReducedMotion();
  const transport = useRef<AssistantTransport | null>(null);
  const connection = useRef(state.connection);
  connection.current = state.connection;

  useEffect(() => {
    const demo = createDemoTransport({ locale, speed: state.speed });
    transport.current = demo;
    const off = demo.on((event) => {
      if (event.type === "phase") dispatch({ type: "set_phase", phase: event.phase });
      if (event.type === "caption") dispatch({ type: "set_caption", caption: event.caption });
      if (event.type === "emotion") dispatch({ type: "set_emotion", emotion: event.emotion });
    });
    return () => {
      off();
      demo.dispose();
      transport.current = null;
    };
  }, [locale, state.speed]);

  useEffect(() => {
    dispatch({ type: "set_reducing_motion", on: reducedMotion });
  }, [reducedMotion]);

  useEffect(() => {
    if (state.phase !== "speaking") return;
    let frame = 0;
    let level = 0;
    const tick = (now: number) => {
      const target = state.reducingMotion ? 0.45 : 0.35 + 0.45 * Math.abs(Math.sin(now / 90));
      level += (target - level) * (target > level ? 0.63 : 0.3);
      dispatch({ type: "set_mouth", level });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      dispatch({ type: "set_mouth", level: 0 });
    };
  }, [state.phase, state.reducingMotion]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) dispatch({ type: "set_mouth", level: 0 });
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const talk = useCallback(() => {
    if (connection.current === "offline") {
      dispatch({ type: "retry" });
      return;
    }
    dispatch({ type: "start_talk" });
    transport.current?.startListening();
  }, []);

  const finishTalk = useCallback(() => {
    dispatch({ type: "finish_talk" });
    transport.current?.finishListening();
  }, []);

  const submitText = useCallback((text: string) => {
    if (text.trim().length === 0) return;
    dispatch({ type: "typing_submit", text });
    transport.current?.sendText(text);
  }, []);

  const abort = useCallback(() => {
    dispatch({ type: "abort" });
    transport.current?.abort();
  }, []);

  const actions = useMemo(
    () => ({
      talk,
      finishTalk,
      submitText,
      abort,
      retry: () => dispatch({ type: "retry" }),
      toggleMode: () => dispatch({ type: "toggle_mode" }),
      toggleSettings: () => dispatch({ type: "toggle_settings" }),
      setSettings: (open: boolean) => dispatch({ type: "set_settings", open }),
      openInput: (open: boolean) => dispatch({ type: "set_input", open }),
      toggleInput: () => dispatch({ type: "toggle_input" }),
      setMini: (mini: boolean) => dispatch({ type: "set_mini", mini }),
      togglePin: () => dispatch({ type: "toggle_pin" }),
      previewFace: (face: Face | null) => dispatch({ type: "preview_face", face }),
      setParticles: (on: boolean) => dispatch({ type: "set_particles", on }),
      setSpeed: (speed: Speed) => dispatch({ type: "set_speed", speed }),
      setConnection: (next: Connection) => {
        if (next === "offline") transport.current?.abort();
        dispatch({ type: "set_connection", connection: next });
      },
    }),
    [talk, finishTalk, submitText, abort],
  );

  return { state, actions };
}

export type Mochi = ReturnType<typeof useMochi>;
