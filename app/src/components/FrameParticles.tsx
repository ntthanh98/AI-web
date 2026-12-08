import { useEffect, useRef, useState } from "react";
import type { Phase } from "../machine/types";
import styles from "./MochiFace.module.css";

const SPARK_COLOR: Record<Phase, string> = {
  idle: "#98faff",
  listening: "#6affdb",
  thinking: "#b88cff",
  speaking: "#98faff",
  offline: "#ff91a9",
};

const LAPS_PER_SECOND: Record<Phase, number> = {
  idle: 0.17,
  listening: 0.33,
  thinking: 0.45,
  speaking: 0.3,
  offline: 0.1,
};

const INSET = 10;
const CORNER = 24;
const FALLBACK = { width: 450, height: 800 };

/** Rounded-rect perimeter in pixel space, matching MochiFace.qml's `perimeter`. */
function perimeterPath(width: number, height: number): string {
  const i = INSET;
  const c = CORNER;
  const w = width;
  const h = height;
  return [
    `M ${i + c} ${i}`,
    `H ${w - i - c}`,
    `Q ${w - i} ${i} ${w - i} ${i + c}`,
    `V ${h - i - c}`,
    `Q ${w - i} ${h - i} ${w - i - c} ${h - i}`,
    `H ${i + c}`,
    `Q ${i} ${h - i} ${i} ${h - i - c}`,
    `V ${i + c}`,
    `Q ${i} ${i} ${i + c} ${i}`,
    "Z",
  ].join(" ");
}

const SPARKS = Array.from({ length: 34 }, (_, index) => index);

export function FrameParticles({
  phase,
  mouthLevel,
  reducedMotion,
}: {
  phase: Phase;
  mouthLevel: number;
  reducedMotion: boolean;
}) {
  const host = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState(FALLBACK);

  useEffect(() => {
    const element = host.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const box = entry.contentRect;
      if (box.width > 0 && box.height > 0) {
        setSize({ width: Math.round(box.width), height: Math.round(box.height) });
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  if (reducedMotion) return null;

  const color = SPARK_COLOR[phase];
  const duration = 1 / LAPS_PER_SECOND[phase];
  const talking = phase === "speaking";
  const path = perimeterPath(size.width, size.height);

  return (
    <svg
      ref={host}
      className={styles.particles}
      data-testid="particles"
      data-spark-color={color}
      viewBox={`0 0 ${size.width} ${size.height}`}
      aria-hidden="true"
    >
      {SPARKS.map((index) => (
        <g
          key={index}
          data-testid="spark"
          opacity={talking ? 0.73 + mouthLevel * 0.27 : 1 - index / 34}
        >
          <circle r="7" fill={color} opacity="0.15">
            <animateMotion
              dur={`${duration}s`}
              begin={`${-index * 0.0028 * duration}s`}
              repeatCount="indefinite"
              path={path}
            />
          </circle>
          <circle r="2" fill={color}>
            <animateMotion
              dur={`${duration}s`}
              begin={`${-index * 0.0028 * duration}s`}
              repeatCount="indefinite"
              path={path}
            />
          </circle>
        </g>
      ))}
    </svg>
  );
}
