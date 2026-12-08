import { useEffect, useRef, useState } from "react";
import type { Mochi } from "../hooks/useMochi";
import { talkLabelKey } from "../machine/machine";
import { statusKey } from "../machine/status";
import type { Locale } from "../machine/types";
import { MiniMode } from "./MiniMode";
import { MochiFace } from "./MochiFace";
import { SettingsSheet } from "./SettingsSheet";
import { TextInputRow } from "./TextInputRow";
import styles from "./MochiWindow.module.css";

export function MochiWindow({
  mochi,
  t,
  locale,
  setLocale,
}: {
  mochi: Mochi;
  t: (key: string) => string;
  locale: Locale;
  setLocale: (locale: Locale) => void;
}) {
  const { state, actions } = mochi;
  const [closed, setClosed] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [shown, setShown] = useState(state.caption);
  const pressedAt = useRef(0);

  useEffect(() => {
    if (state.reducingMotion || state.phase !== "speaking") {
      setShown(state.caption);
      return;
    }
    let index = 0;
    setShown("");
    const timer = window.setInterval(() => {
      index += 3;
      setShown(state.caption.slice(0, index));
      if (index >= state.caption.length) window.clearInterval(timer);
    }, 24);
    return () => window.clearInterval(timer);
  }, [state.caption, state.phase, state.reducingMotion]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable === true;

      if (event.ctrlKey && event.code === "Space") {
        event.preventDefault();
        actions.talk();
        return;
      }
      if (event.key === "Escape") {
        if (state.settingsOpen) actions.setSettings(false);
        else if (state.inputOpen) actions.openInput(false);
        return;
      }
      if (event.key === "/" && !typing) {
        event.preventDefault();
        actions.openInput(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [actions, state.settingsOpen, state.inputOpen]);

  if (closed) {
    return (
      <div className={styles.closed}>
        <span>Đào</span>
        <button
          type="button"
          className={`${styles.neonButton} ${styles.reopen}`}
          onClick={() => setClosed(false)}
        >
          {t("window.reopen")}
        </button>
      </div>
    );
  }

  const stopVisible = state.phase === "speaking" || state.phase === "thinking";

  return (
    <section
      className={styles.window}
      data-testid="mochi-window"
      data-phase={state.phase}
      data-mini={state.mini}
      data-pinned={state.pinned}
      aria-label={t("app.name")}
    >
      <MochiFace
        phase={state.phase}
        emotion={state.emotion}
        previewFace={state.previewFace}
        mouthLevel={state.mouthLevel}
        reducedMotion={state.reducingMotion}
        particles={state.particles}
      />

      {state.mini ? (
        <MiniMode mochi={mochi} t={t} />
      ) : (
        <>
          <header className={styles.titlebar}>
            <span className={styles.brand}>Đào</span>
            <div className={styles.windowButtons}>
              <button
                type="button"
                className={`${styles.neonButton} ${styles.chromeWide}`}
                onClick={() => actions.setMini(true)}
              >
                {t("window.mini")}
              </button>
              <button
                type="button"
                className={`${styles.neonButton} ${styles.chromeButton}`}
                aria-label={t("window.minimize")}
                onClick={() => setClosed(true)}
              >
                −
              </button>
              <button
                type="button"
                className={`${styles.neonButton} ${styles.chromeButton}`}
                aria-label={t("window.close")}
                onClick={() => setConfirmClose(true)}
              >
                ×
              </button>
            </div>
          </header>

          <p className={styles.status} aria-live="polite">
            {t(statusKey(state.phase))}
          </p>

          <div className={styles.bottom}>
            <button
              type="button"
              className={`${styles.caption} ${state.caption ? "" : styles.captionWaiting}`}
              onClick={() => actions.openInput(true)}
              aria-label={t("caption.typeHere")}
            >
              {state.caption ? shown : t("caption.waiting")}
            </button>

            <div className={styles.controls}>
              <button
                type="button"
                className={`${styles.neonButton} ${styles.talk}`}
                aria-label={t(talkLabelKey(state))}
                onPointerDown={(event) => {
                  event.preventDefault();
                  pressedAt.current = Date.now();
                  actions.talk();
                }}
                onPointerUp={() => {
                  if (Date.now() - pressedAt.current > 400 && state.phase === "listening") {
                    actions.finishTalk();
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    actions.talk();
                  }
                }}
              >
                {t(talkLabelKey(state))}
              </button>

              {stopVisible && (
                <button
                  type="button"
                  className={`${styles.neonButton} ${styles.iconButton}`}
                  aria-label={t("button.stopAria")}
                  onClick={actions.abort}
                >
                  {t("button.stop")}
                </button>
              )}

              <button
                type="button"
                className={`${styles.neonButton} ${styles.iconButton} ${styles.gear}`}
                aria-expanded={state.settingsOpen}
                aria-label={t("settings.title")}
                onClick={() => actions.setSettings(!state.settingsOpen)}
              >
                {t("button.settings")}
              </button>
            </div>

            {state.inputOpen && (
              <TextInputRow
                t={t}
                onSubmit={actions.submitText}
                onClose={() => actions.openInput(false)}
              />
            )}
          </div>

          {state.settingsOpen && (
            <SettingsSheet
              mochi={mochi}
              t={t}
              locale={locale}
              setLocale={setLocale}
              onClose={() => actions.setSettings(false)}
            />
          )}
        </>
      )}

      {confirmClose && (
        <div
          className={styles.dialog}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="mochi-close-title"
        >
          <div className={styles.dialogCard}>
            <h3 className={styles.dialogTitle} id="mochi-close-title">
              {t("window.closeTitle")}
            </h3>
            <p className={styles.dialogText}>{t("window.closeMessage")}</p>
            <div className={styles.dialogActions}>
              <button
                type="button"
                className={`${styles.neonButton} ${styles.dialogAction}`}
                onClick={() => setConfirmClose(false)}
              >
                {t("window.closeStay")}
              </button>
              <button
                type="button"
                className={`${styles.neonButton} ${styles.dialogAction} ${styles.primary}`}
                onClick={() => {
                  setConfirmClose(false);
                  actions.abort();
                  actions.setSettings(false);
                  actions.openInput(false);
                  setClosed(true);
                }}
              >
                {t("window.closeConfirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
