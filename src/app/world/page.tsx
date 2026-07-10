"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import styles from "./page.module.css";
import Link from "next/link";
import LoadingScreen from "@/components/LoadingScreen";

interface WikiItem {
  name: string;
  url: string;
  slug: string;
}

export default function World() {
  const [data, setData] = useState<Record<string, WikiItem[]>>({});
  const [activeTab, setActiveTab] = useState<string>("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/scrape")
      .then((res) => res.json())
      .then((data) => {
        if (data.world) {
          setData(data.world);
          if (!data.world["All"] && Object.keys(data.world).length > 0) {
            setActiveTab(Object.keys(data.world)[0]);
          }
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch data", err);
        setLoading(false);
      });
  }, []);

  const currentItems = data[activeTab] || [];
  const categories = Object.keys(data).sort();

  return (
    <div className={styles.pageBackground}>
      <Navbar />

      <main className={styles.world}>
        <div
          className={styles.worldList}
          style={{ width: "500px", maxWidth: "95%" }}
        >
          <div className={styles.worldListTitle}>
            <div className={styles.worldListButtons}>
              <button className="far fa-window-minimize"></button>
              <button className="far fa-window-maximize"></button>
              <Link href="/">
                <button type="button" className="far fa-window-close"></button>
              </Link>
            </div>
            <p className={styles.titleText}>&lt; World Locations &gt;</p>
          </div>

          <div
            style={{
              display: "flex",
              gap: "10px",
              marginBottom: "15px",
              overflowX: "auto",
              paddingBottom: "5px",
              borderBottom: "1px solid rgba(255,255,255,0.3)",
            }}
          >
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                style={{
                  background: activeTab === cat ? "white" : "transparent",
                  color: activeTab === cat ? "#35aefd" : "white",
                  border: "1px solid white",
                  borderRadius: "5px",
                  padding: "5px 10px",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {cat}
              </button>
            ))}
            {categories.length === 0 && !loading && (
              <span style={{ color: "white" }}>No categories found</span>
            )}
          </div>

          <div style={{ maxHeight: "400px", overflowY: "auto" }}>
            {loading ? (
              <LoadingScreen />
            ) : currentItems.length > 0 ? (
              currentItems.map((item, idx) => (
                <p key={idx}>
                  <Link
                    href={`/world/${item.slug}`}
                    style={{ color: "inherit", textDecoration: "none" }}
                  >
                    {item.name}
                  </Link>
                </p>
              ))
            ) : (
              <p>No data found.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
