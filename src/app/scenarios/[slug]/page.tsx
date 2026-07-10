"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import styles from "../../world/page.module.css"; // Reuse world styles for consistency
import Link from "next/link";
import LoadingScreen from "@/components/LoadingScreen";
import StatusWindow from "@/components/StatusWindow";
import { useParams } from "next/navigation";

interface WikiPageDetails {
  title: string;
  description: string;
  image?: string;
  attributes: Record<string, string>;
  content: string[];
}

export default function ScenarioDetail() {
  const { slug } = useParams();
  const [data, setData] = useState<WikiPageDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    fetch(`/api/scrape/detail?slug=${slug}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
          setData(data);
        } else {
          console.error(data.error);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch detail data", err);
        setLoading(false);
      });
  }, [slug]);

  return (
    <div className={styles.pageBackground}>
      <Navbar />

      <main className={styles.world}>
        <div
          className={styles.worldList}
          style={{
            width: "800px",
            maxWidth: "90%",
            maxHeight: "80vh",
            overflowY: "auto",
          }}
        >
          <div className={styles.worldListTitle}>
            <div className={styles.worldListButtons}>
              <button className="far fa-window-minimize"></button>
              <button className="far fa-window-maximize"></button>
              <Link href="/scenarios">
                <button type="button" className="far fa-window-close"></button>
              </Link>
            </div>
            <p className={styles.titleText}>
              &lt; {loading ? "Loading..." : data?.title || "Scenario Details"}{" "}
              &gt;
            </p>
          </div>

          <div style={{ padding: "0 10px" }}>
            {loading ? (
              <LoadingScreen />
            ) : data ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "20px",
                }}
              >
                {data.image && (
                  <div style={{ alignSelf: "center", margin: "20px 0" }}>
                    <img
                      src={data.image}
                      alt={data.title}
                      style={{
                        maxWidth: "100%",
                        maxHeight: "300px",
                        border: "2px solid white",
                        borderRadius: "10px",
                      }}
                    />
                  </div>
                )}

                <div className="description">
                  <p style={{ whiteSpace: "pre-wrap", lineHeight: "1.6" }}>
                    {data.description}
                  </p>
                </div>

                {Object.keys(data.attributes).length > 0 && (
                  <StatusWindow
                    title="Scenario Details"
                    type="Scenario"
                    attributes={data.attributes}
                  />
                )}
              </div>
            ) : (
              <p>Failed to load data.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
