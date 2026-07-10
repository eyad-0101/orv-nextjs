"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import styles from "../world/page.module.css"; // Reuse styling
import Link from "next/link";
import LoadingScreen from "@/components/LoadingScreen";

interface WikiItem {
  name: string;
  url: string;
  category: string;
  slug: string;
}

export default function Constellations() {
  const [items, setItems] = useState<WikiItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/scrape")
      .then((res) => res.json())
      .then((data) => {
        // Constellations are under characters.Constellations
        if (data.characters && data.characters["Constellations"]) {
          setItems(data.characters["Constellations"]);
        } else {
          // Fallback if data structure slightly varies or if looking for subcategories
          // But based on scraper, it should be direct.
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch data", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className={styles.pageBackground}>
      <Navbar />

      <main className={styles.world}>
        <div
          className={styles.worldList}
          style={{ width: "600px", maxWidth: "95%" }}
        >
          <div className={styles.worldListTitle}>
            <div className={styles.worldListButtons}>
              <button className="far fa-window-minimize"></button>
              <button className="far fa-window-maximize"></button>
              <Link href="/">
                <button type="button" className="far fa-window-close"></button>
              </Link>
            </div>
            <p className={styles.titleText}>&lt; Constellations &gt;</p>
          </div>

          <div style={{ maxHeight: "400px", overflowY: "auto" }}>
            {loading ? (
              <LoadingScreen />
            ) : items.length > 0 ? (
              items.map((item, idx) => (
                <p key={idx}>
                  <Link
                    href={`/constellations/${item.slug}`}
                    style={{ color: "inherit", textDecoration: "none" }}
                  >
                    {item.name}
                  </Link>
                </p>
              ))
            ) : (
              <p>No constellations found.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
