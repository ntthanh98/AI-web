import type { Mochi } from "../hooks/useMochi";
import { statusKey } from "../machine/status";
import { talkLabelKey } from "../machine/machine";
import styles from "./MochiWindow.module.css";

export function MiniMode({ mochi, t }: { mochi: Mochi; t: (key: string) => string }) {
  const { state, actions } = mochi;
  const stopVisible = state.phase === "speaking" || state.phase === "thinking";

  return (
    <div className={styles.mini}>
      <div className={styles.miniHeader}>
        <span className={styles.miniBrand}>Đào</span>
        <div className={styles.miniButtons}>
          <button
            type="button"
            className={`${styles.neonButton} ${styles.miniButton}`}
            aria-pressed={state.pinned}
            aria-label={t("mini.pin")}
            onClick={actions.togglePin}
          >
            {t("mini.pin")}
          </button>
          <button
            type="button"
            className={`${styles.neonButton} ${styles.miniButton}`}
            onClick={() => actions.setMini(false)}
          >
            {t("mini.expand")}
          </button>
        </div>
      </div>

      <div className={styles.miniBottom}>
        <p className={styles.miniStatus}>
          {state.phase === "idle" ? t("mini.ready") : t(statusKey(state.phase))}
        </p>
        <div className={styles.miniControls}>
          <button
            type="button"
            className={`${styles.neonButton} ${styles.miniTalk}`}
            onClick={actions.talk}
          >
            {t(talkLabelKey(state))}
          </button>
          {stopVisible && (
            <button
              type="button"
              className={`${styles.neonButton} ${styles.miniButton}`}
              aria-label={t("button.stopAria")}
              onClick={actions.abort}
            >
              {t("mini.stop")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
