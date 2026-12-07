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

const PERIMETER =
  "M 34 10 H 416 Q 440 10 440 34 V 766 Q 440 790 416 790 H 34 Q 10 790 10 766 V 34 Q 10 10 34 10 Z";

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
  if (reducedMotion) return null;
  const color = SPARK_COLOR[phase];
  const duration = 1 / LAPS_PER_SECOND[phase];
  const talking = phase === "speaking";

  return (
    <svg
      className={styles.particles}
      data-testid="particles"
      data-spark-color={color}
      viewBox="0 0 450 800"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {SPARKS.map((index) => (
        <g
          key={index}
          data-testid="spark"
          opacity={talking ? 0.73 + mouthLevel * 0.27 : 1 - index / 34 / 2}
        >
          <circle r="7" fill={color} opacity="0.15">
            <animateMotion
              dur={`${duration}s`}
              begin={`${-index * 0.0028 * duration}s`}
              repeatCount="indefinite"
              path={PERIMETER}
            />
          </circle>
          <circle r="2" fill={color}>
            <animateMotion
              dur={`${duration}s`}
              begin={`${-index * 0.0028 * duration}s`}
              repeatCount="indefinite"
              path={PERIMETER}
            />
          </circle>
        </g>
      ))}
    </svg>
  );
}
