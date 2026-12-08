import { useEffect, useState } from "react";
import { resolveFace } from "../machine/face";
import type { Face, Phase } from "../machine/types";
import { FrameParticles } from "./FrameParticles";
import styles from "./MochiFace.module.css";

const SMILE: Face[] = ["happy", "laughing"];
const OPEN: Face[] = ["speaking", "surprised", "laughing"];

export interface MochiFaceProps {
  phase: Phase;
  emotion: string;
  previewFace: Face | null;
  mouthLevel: number;
  reducedMotion: boolean;
  particles: boolean;
}

export function MochiFace({
  phase,
  emotion,
  previewFace,
  mouthLevel,
  reducedMotion,
  particles,
}: MochiFaceProps) {
  const [blink, setBlink] = useState(false);
  const [sleepy, setSleepy] = useState(false);
  const expression = resolveFace(phase, emotion, sleepy, previewFace);
  const talking = phase === "speaking" && !previewFace;
  const smile = SMILE.includes(expression);
  const openMouth = talking || OPEN.includes(expression);
  const dot = expression === "listening" || expression === "shy";

  useEffect(() => {
    setSleepy(false);
    if (phase !== "idle") return;
    const timer = window.setTimeout(() => setSleepy(true), 75000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (reducedMotion || talking || previewFace || phase === "offline") {
      setBlink(false);
      return;
    }
    let closed = 0;
    let open = 0;
    let cancelled = false;

    const schedule = () => {
      if (cancelled) return;
      closed = window.setTimeout(() => {
        setBlink(true);
        open = window.setTimeout(() => {
          setBlink(false);
          schedule();
        }, 125);
      }, 2700 + Math.random() * 2300);
    };

    schedule();
    return () => {
      cancelled = true;
      window.clearTimeout(closed);
      window.clearTimeout(open);
      setBlink(false);
    };
  }, [reducedMotion, talking, previewFace, phase]);

  const eyeWidth = expression === "listening" || expression === "surprised" ? 27 : 24;

  const mouthWidth = dot ? 5.7 : openMouth ? 16 : expression === "sleepy" || expression === "thinking" ? 11 : 23;
  const mouthHeight = talking
    ? (0.03 + mouthLevel * 0.16) * 100
    : openMouth
      ? 12
      : dot
        ? mouthWidth
        : 3.4;
  const mouthVisible = openMouth || (!smile && expression !== "sad");

  return (
    <div className={styles.root} data-testid="mochi-face" data-expression={expression}>
      {particles && (
        <FrameParticles phase={phase} mouthLevel={mouthLevel} reducedMotion={reducedMotion} />
      )}

      <div className={styles.face}>
        {[0, 1].map((index) => {
          const squint =
            (expression === "thinking" && index === 1) ||
            (expression === "wink" && index === 0) ||
            (expression === "confused" && index === 1);
          const rotation =
            expression === "sad" ? (index ? 13 : -13) : expression === "confused" ? (index ? -14 : 7) : 0;
          const width = eyeWidth;
          const height =
            blink && !previewFace
              ? 0.13
              : squint
                ? 0.36
                : expression === "sleepy"
                  ? 0.17
                  : expression === "shy"
                    ? 0.72
                    : expression === "listening"
                      ? 1.16
                      : 1;

          const left =
            (index ? 77 : 23) + (expression === "thinking" ? 5.5 : 0);

          return (
            <div
              key={index}
              data-testid={`eye-${index}`}
              className={styles.eye}
              style={{
                left: `${left}%`,
                top: `${expression === "thinking" && index === 0 ? 26.5 : 30}%`,
                width: `${width}%`,
                height: `${(width * height) / 0.63}%`,
                transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
              }}
            >
              {smile && !(blink && !previewFace) ? (
                <svg className={styles.smileEye} data-testid="smile-eye" viewBox="0 0 100 48" aria-hidden="true">
                  <path
                    d="M12 20 Q50 -19 88 20"
                    fill="none"
                    stroke="#cafff4"
                    strokeWidth="16"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <span className={styles.pill} />
              )}
            </div>
          );
        })}

        {mouthVisible && (
          <div
            data-testid="mouth"
            className={styles.mouth}
            style={{
              left: `${50 + (expression === "thinking" || expression === "confused" ? 9 : 0)}%`,
              top: "76%",
              width: `${mouthWidth}%`,
              height: `${mouthHeight / 0.63}%`,
            }}
          >
            {openMouth && mouthHeight > 6.5 && <span className={styles.hole} />}
          </div>
        )}

        {!openMouth && (smile || expression === "sad") && (
          <svg
            data-testid="curved-mouth"
            className={styles.curvedMouth}
            viewBox="0 0 100 40"
            aria-hidden="true"
          >
            <path
              d={smile ? "M8 16 Q50 48 92 16" : "M8 16 Q50 -18 92 16"}
              fill="none"
              stroke="#cafff4"
              strokeWidth="13.3"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>
    </div>
  );
}
