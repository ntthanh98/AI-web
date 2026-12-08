import styles from "./App.module.css";
import { MochiWindow } from "./components/MochiWindow";
import { useMochi } from "./hooks/useMochi";
import { useI18n } from "./i18n";
import { DOCS_URL } from "./links";

export default function App() {
  const { t } = useI18n();
  const mochi = useMochi();

  return (
    <main className={styles.stage}>
      <header className={styles.top}>
        <span className={styles.badge}>py-xiaozhi</span>
        <a className={styles.docsLink} href={DOCS_URL} target="_blank" rel="noreferrer">
          {t("shell.docs")} ↗
        </a>
      </header>

      <div className={styles.center}>
        <MochiWindow mochi={mochi} t={t} />
      </div>

      <p className={styles.note}>{t("shell.note")}</p>
    </main>
  );
}
