import { FACES, faceLabelKey } from "../machine/face";
import type { Face } from "../machine/types";
import styles from "./SettingsSheet.module.css";

export function FaceGallery({
  previewFace,
  onPreview,
  t,
}: {
  previewFace: Face | null;
  onPreview: (face: Face | null) => void;
  t: (key: string) => string;
}) {
  return (
    <div className={styles.faces}>
      <button
        type="button"
        className={`${styles.button} ${styles.faceButton}`}
        aria-pressed={previewFace === null}
        onClick={() => onPreview(null)}
      >
        {t("settings.faceAuto")}
      </button>
      {FACES.map((face) => (
        <button
          key={face}
          type="button"
          className={`${styles.button} ${styles.faceButton}`}
          aria-pressed={previewFace === face}
          onClick={() => onPreview(face)}
        >
          {t(faceLabelKey(face))}
        </button>
      ))}
    </div>
  );
}
