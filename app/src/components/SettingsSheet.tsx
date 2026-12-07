import { useEffect, useRef, useState } from "react";
import type { Mochi } from "../hooks/useMochi";
import { LOCALES } from "../i18n";
import { APP_VERSION, DOCS_URL, REPO_URL } from "../links";
import type { Locale } from "../machine/types";
import { FaceGallery } from "./FaceGallery";
import styles from "./SettingsSheet.module.css";

type Tab = "display" | "conversation" | "face" | "about";

export function SettingsSheet({
  mochi,
  t,
  locale,
  setLocale,
  onClose,
}: {
  mochi: Mochi;
  t: (key: string) => string;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<Tab>("display");
  const closeButton = useRef<HTMLButtonElement>(null);
  const { state, actions } = mochi;

  useEffect(() => {
    closeButton.current?.focus();
  }, []);

  const tabs: { id: Tab; label: string }[] = [
    { id: "display", label: t("settings.display") },
    { id: "conversation", label: t("settings.conversation") },
    { id: "face", label: t("settings.face") },
    { id: "about", label: t("settings.about") },
  ];

  return (
    <div
      className={styles.sheet}
      role="dialog"
      aria-modal="true"
      aria-label={t("settings.title")}
      data-testid="settings-sheet"
    >
      <div className={styles.header}>
        <h2 className={styles.title}>{t("settings.title")}</h2>
        <button
          ref={closeButton}
          type="button"
          className={styles.button}
          onClick={onClose}
          aria-label={t("settings.close")}
        >
          ×
        </button>
      </div>

      <div className={styles.tabs} role="tablist" aria-label={t("settings.title")}>
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`${styles.button} ${styles.tab}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className={styles.body} role="tabpanel">
        {tab === "display" && (
          <>
            <div className={styles.row}>
              <span>{t("settings.language")}</span>
              <div className={styles.group}>
                {LOCALES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles.button} ${styles.option}`}
                    aria-pressed={locale === item.id}
                    onClick={() => setLocale(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.row}>
              <span>{t("settings.particles")}</span>
              <div className={styles.group}>
                <button
                  type="button"
                  className={`${styles.button} ${styles.option}`}
                  aria-pressed={state.particles}
                  onClick={() => actions.setParticles(true)}
                >
                  {t("settings.particlesOn")}
                </button>
                <button
                  type="button"
                  className={`${styles.button} ${styles.option}`}
                  aria-pressed={!state.particles}
                  onClick={() => actions.setParticles(false)}
                >
                  {t("settings.particlesOff")}
                </button>
              </div>
            </div>

            <div className={styles.row}>
              <span>{t("settings.motion")}</span>
              <span className={styles.value}>
                {state.reducingMotion ? t("settings.motionReduced") : t("settings.motionFull")}
              </span>
            </div>
          </>
        )}

        {tab === "conversation" && (
          <>
            <div className={styles.row}>
              <span>{state.mode === "auto" ? t("mode.auto") : t("mode.manual")}</span>
              <button
                type="button"
                className={`${styles.button} ${styles.option}`}
                onClick={actions.toggleMode}
              >
                {state.mode === "auto" ? t("mode.switchToManual") : t("mode.switchToAuto")}
              </button>
            </div>

            <div className={styles.row}>
              <span>{t("settings.offline")}</span>
              <div className={styles.group}>
                <button
                  type="button"
                  className={`${styles.button} ${styles.option}`}
                  aria-pressed={state.connection === "online"}
                  onClick={() => actions.setConnection("online")}
                >
                  Online
                </button>
                <button
                  type="button"
                  className={`${styles.button} ${styles.option}`}
                  aria-pressed={state.connection === "offline"}
                  onClick={() => actions.setConnection("offline")}
                >
                  Offline
                </button>
              </div>
            </div>
            <p className={styles.hint}>{t("settings.offlineHint")}</p>

            <div className={styles.row}>
              <span>{t("settings.speed")}</span>
              <div className={styles.group}>
                {(
                  [
                    ["fast", t("settings.speedFast")],
                    ["normal", t("settings.speedNormal")],
                    ["slow", t("settings.speedSlow")],
                  ] as const
                ).map(([speed, label]) => (
                  <button
                    key={speed}
                    type="button"
                    className={`${styles.button} ${styles.option}`}
                    aria-pressed={state.speed === speed}
                    onClick={() => actions.setSpeed(speed)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === "face" && (
          <>
            <FaceGallery
              previewFace={state.previewFace}
              onPreview={actions.previewFace}
              t={t}
            />
            <p className={styles.hint}>{t("settings.faceHint")}</p>
          </>
        )}

        {tab === "about" && (
          <>
            <div className={styles.aboutLine}>
              <span>{t("settings.version")}</span>
              <span className={styles.value}>{APP_VERSION}</span>
            </div>
            <a className={styles.link} href={DOCS_URL} target="_blank" rel="noreferrer">
              {t("settings.docs")}
            </a>
            <a className={styles.link} href={REPO_URL} target="_blank" rel="noreferrer">
              {t("settings.github")}
            </a>
            <p className={styles.note}>{t("settings.note")}</p>
          </>
        )}
      </div>
    </div>
  );
}

