import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "./MochiWindow.module.css";

export function TextInputRow({
  t,
  onSubmit,
  onClose,
}: {
  t: (key: string) => string;
  onSubmit: (text: string) => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    input.current?.focus();
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = value.trim();
    if (text.length === 0) return;
    onSubmit(text);
    setValue("");
    onClose();
  };

  return (
    <form className={styles.inputRow} onSubmit={submit}>
      <input
        ref={input}
        className={styles.input}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={t("input.placeholder")}
        aria-label={t("input.placeholder")}
        maxLength={2000}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            onClose();
          }
        }}
      />
      <button type="submit" className={`${styles.neonButton} ${styles.send}`}>
        {t("input.send")}
      </button>
    </form>
  );
}
