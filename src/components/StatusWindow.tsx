import React from "react";
import styles from "./statuswindow.module.css";

interface StatusWindowProps {
  title: string;
  type?: string;
  attributes: Record<string, string>;
  variant?: "default" | "gold";
}

export default function StatusWindow({
  title,
  type = "Status",
  attributes,
  variant = "default",
}: StatusWindowProps) {
  return (
    <div
      className={`${styles.window} ${
        variant === "gold" ? styles.goldBorder : ""
      }`}
    >
      <div className={styles.title}>
        <span>[ {title} ]</span>
        <span className={styles.typeLabel}>{type}</span>
      </div>
      <div className={styles.content}>
        {Object.entries(attributes).map(([key, value]) => (
          <div key={key} className={styles.row}>
            <span className={styles.label}>{key}:</span>
            <span className={styles.value}>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
