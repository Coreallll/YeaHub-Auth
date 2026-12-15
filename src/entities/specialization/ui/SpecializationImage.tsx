import { useState } from "react";
import type { Specialization } from "../model/specializationTypes";
import styles from "./SpecializationImage.module.css";

export default function SpecializationImage({ item }: { item: Specialization }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = item.imageSrc;

  if (!src || src === failedSrc) {
    return (
      <span className={styles.placeholder} aria-hidden="true">
        {item.title.trim().charAt(0).toUpperCase()}
      </span>
    );
  }

  return <img className={styles.image} src={src} alt="" onError={() => setFailedSrc(src)} />;
}
