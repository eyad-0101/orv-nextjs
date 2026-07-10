"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import styles from "./search.module.css";

interface WikiItem {
  name: string;
  url: string;
  category: string;
  slug: string;
}

interface ScrapedData {
  characters: Record<string, WikiItem[]>;
  world: Record<string, WikiItem[]>;
  scenarios: Record<string, WikiItem[]>;
}

export default function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [data, setData] = useState<ScrapedData | null>(null);
  const [results, setResults] = useState<WikiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Auto-focus input
    inputRef.current?.focus();

    // Fetch all data for search index
    fetch("/api/scrape")
      .then((res) => res.json())
      .then((fetchedData) => {
        setData(fetchedData);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Search data fetch failed", err);
        setLoading(false);
      });

    // Close on Escape key
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  useEffect(() => {
    if (!query || !data) {
      setResults([]);
      return;
    }

    const lowerQuery = query.toLowerCase();
    const allResults: WikiItem[] = [];

    // Helper to search within a category group
    const searchGroup = (
      group: Record<string, WikiItem[]>,
      type: "character" | "world" | "scenario"
    ) => {
      Object.entries(group).forEach(([subcat, items]) => {
        items.forEach((item) => {
          if (item.name.toLowerCase().includes(lowerQuery)) {
            // Add a type field for display purposes if needed, or just push
            allResults.push({ ...item, category: `${subcat} (${type})` });
          }
        });
      });
    };

    if (data.characters) searchGroup(data.characters, "character");
    if (data.world) searchGroup(data.world, "world");
    if (data.scenarios) searchGroup(data.scenarios, "scenario");

    // Limit results for performance
    setResults(allResults.slice(0, 20));
  }, [query, data]);

  // Determine the correct route based on item category hint we added or infer it
  const getLink = (item: WikiItem) => {
    // We added specific markers in the category string above " (type)"
    // But strictly, we can use the original category or the folder structure.
    // Scenarios -> /scenarios/[slug]
    // World -> /world/[slug]
    // Characters -> /incarnations/[slug] or /constellations/[slug] ?
    // Actually all characters use /incarnations/[slug] logic except Constellations which have their own file but share logic?
    // Wait, I made a specific /constellations route.

    // Let's refine the routing logic:
    if (item.category.includes("Constellations"))
      return `/constellations/${item.slug}`;
    if (item.category.includes("scenario")) return `/scenarios/${item.slug}`;
    if (item.category.includes("world")) return `/world/${item.slug}`;

    // Fallback for characters
    return `/incarnations/${item.slug}`;
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.container} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <span className={styles.systemPrompt}>
            [Star Stream Search System]
          </span>
          <button onClick={onClose} className={styles.closeBtn}>
            X
          </button>
        </div>

        <div className={styles.inputWrapper}>
          <input
            ref={inputRef}
            type="text"
            className={styles.input}
            placeholder="Enter query..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className={styles.searchIcon}>🔍</div>
        </div>

        <div className={styles.results}>
          {loading && (
            <div className={styles.loading}>Initializing Search Index...</div>
          )}

          {!loading && query && results.length === 0 && (
            <div className={styles.noResults}>
              No results found in the Star Stream.
            </div>
          )}

          {results.map((item, idx) => (
            <Link
              href={getLink(item)}
              key={idx}
              onClick={onClose}
              className={styles.resultItem}
            >
              <span className={styles.itemName}>{item.name}</span>
              <span className={styles.itemCategory}>
                {item.category.replace(/\(.*\)/, "")}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
