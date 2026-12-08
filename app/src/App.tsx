import styles from "./App.module.css";
import { MochiWindow } from "./components/MochiWindow";
import { useMochi } from "./hooks/useMochi";
import { useI18n } from "./i18n";
import { DOCS_URL } from "./links";

export default function App() {
  const { locale, setLocale, t } = useI18n();
  const mochi = useMochi(locale);

  return (
    <main className={styles.stage}>
      <header className={styles.top}>
        <span className={styles.badge}>py-xiaozhi</span>
        <a className={styles.docsLink} href={DOCS_URL} target="_blank" rel="noreferrer">
          {t("shell.docs")} ↗
        </a>
      </header>

      <div className={styles.center}>
        <MochiWindow mochi={mochi} t={t} locale={locale} setLocale={setLocale} />
      </div>

      <p className={styles.note}>{t("shell.note")}</p>
    </main>
  );
}
