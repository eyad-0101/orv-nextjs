import React from "react";
import styles from "./loading.module.css";

export default function LoadingScreen() {
  return (
    <div className={styles.container}>
      <div className={styles.loader}></div>
      <div className={styles.text}>System Initializing...</div>
      <div className={styles.subtext}>[ downloading scenario data ]</div>
    </div>
  );
}
