"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar from "@/components/Navbar";
import styles from "../incarnations/page.module.css";
import Link from "next/link";
import LoadingScreen from "@/components/LoadingScreen";
// reusing the incarnation page styles for the slider animation as requested

interface WikiItem {
  name: string;
  url: string;
  category: string;
  slug: string;
}

interface SliderItem {
  image: string;
  title: string;
  categoryKey: string;
  description1: string;
  description2: string;
}

export default function Scenarios() {
  const [active, setActive] = useState(0);
  const [data, setData] = useState<Record<string, WikiItem[]>>({});
  const [showList, setShowList] = useState<string | null>(null);
  const [sliderItems, setSliderItems] = useState<SliderItem[]>([]);

  // Images for scenario text types if needed, or generic
  const categoryImages: Record<string, string> = {
    "Main Scenarios": "/photos/img_4.jpg",
    "Sub Scenarios": "/photos/img_13.jpg",
    "Hidden Scenarios": "/photos/img_12.jpg",
    "Bounty Scenarios": "/photos/img_11.jpg",
    "All Scenarios": "/photos/img_7.jpg",
    default: "/photos/img_7.jpg",
  };

  const getCategoryImage = (catName: string): string => {
    if (categoryImages[catName]) return categoryImages[catName];
    return categoryImages["default"];
  };

  const setDiameterValue = useCallback(() => {
    if (typeof window !== "undefined") {
      const slider = document.querySelector(`.${styles.slider}`);
      if (slider) {
        const widthSlider = slider.clientWidth;
        const heightSlider = slider.clientHeight;
        const calculatedDiameter = Math.sqrt(
          Math.pow(widthSlider, 2) + Math.pow(heightSlider, 2)
        );
        document.documentElement.style.setProperty(
          "--diameter",
          `${calculatedDiameter}px`
        );
      }
    }
  }, []);

  useEffect(() => {
    setDiameterValue();
    let timeoutId: NodeJS.Timeout;
    const debouncedResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(setDiameterValue, 150);
    };
    window.addEventListener("resize", debouncedResize);
    return () => {
      window.removeEventListener("resize", debouncedResize);
      clearTimeout(timeoutId);
    };
  }, [setDiameterValue]);

  useEffect(() => {
    fetch("/api/scrape")
      .then((res) => res.json())
      .then((data) => {
        if (data.scenarios) {
          setData(data.scenarios);

          const newSliderItems: SliderItem[] = Object.keys(data.scenarios)
            .map((key) => {
              if (key === "All" && Object.keys(data.scenarios).length > 1)
                return null;

              return {
                title: key,
                categoryKey: key,
                image: getCategoryImage(key),
                description1: `Overview of ${key}.`,
                description2: `${data.scenarios[key].length} scenarios found.`,
              };
            })
            .filter((item): item is SliderItem => item !== null);

          if (newSliderItems.length === 0 && data.scenarios["All"]) {
            newSliderItems.push({
              title: "All Scenarios",
              categoryKey: "All",
              image: getCategoryImage("default"),
              description1: "List of all scenarios.",
              description2: "Click to explore.",
            });
          }

          setSliderItems(newSliderItems);
        }
      })
      .catch((err) => console.error("Failed to fetch data", err));
  }, []);

  const handleNext = useCallback(() => {
    if (active < sliderItems.length - 1) setActive(active + 1);
  }, [active, sliderItems.length]);

  const handlePrev = useCallback(() => {
    if (active > 0) setActive(active - 1);
  }, [active]);

  const handleShowList = (categoryKey: string) => {
    setShowList(categoryKey);
  };

  const closeList = () => setShowList(null);

  const currentListItems = showList ? data[showList] || [] : [];

  return (
    <div className={styles.pageBackground}>
      <Navbar />

      <main>
        {showList ? (
          // List View Overlay
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 200,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              background: "rgba(0,0,0,0.8)",
              backdropFilter: "blur(5px)",
            }}
          >
            <div
              style={{
                width: "500px",
                maxHeight: "80vh",
                background: "#35aefd",
                padding: "20px",
                borderRadius: "10px",
                display: "flex",
                flexDirection: "column",
                color: "white",
                border: "2px solid white",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "20px",
                  borderBottom: "1px solid white",
                }}
              >
                <h2>{showList}</h2>
                <button
                  onClick={closeList}
                  style={{
                    background: "none",
                    border: "none",
                    color: "white",
                    fontSize: "24px",
                    cursor: "pointer",
                  }}
                >
                  X
                </button>
              </div>
              <div style={{ overflowY: "auto" }}>
                {currentListItems.length > 0 ? (
                  currentListItems.map((item, idx) => (
                    <p
                      key={idx}
                      style={{
                        padding: "10px",
                        borderBottom: "1px solid rgba(255,255,255,0.2)",
                      }}
                    >
                      <Link
                        href={`/scenarios/${item.slug}`}
                        style={{
                          color: "white",
                          textDecoration: "none",
                          display: "block",
                        }}
                      >
                        {item.name}
                      </Link>
                    </p>
                  ))
                ) : (
                  <p>No data found for this category.</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          // Slider View
          <section className={styles.slider}>
            {sliderItems.length > 0 ? (
              <>
                <div className={styles.list}>
                  {sliderItems.map((item, index) => (
                    <div
                      key={index}
                      className={`${styles.item} ${
                        index === active ? styles.active : ""
                      }`}
                    >
                      <div
                        className={styles.img}
                        style={{
                          backgroundImage: `url(${item.image})`,
                        }}
                      ></div>
                      <div className={styles.content}>
                        <h2>{item.title}</h2>
                        <p>{item.description1}</p>
                        <p>{item.description2}</p>
                        <button
                          onClick={() => handleShowList(item.categoryKey)}
                        >
                          Click here to know more
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className={styles.arrows}>
                  <button
                    id="prev"
                    onClick={handlePrev}
                    className={active === 0 ? styles.dNone : ""}
                    aria-label="Previous"
                  >
                    <i className="fa-solid fas fa-arrow-left">←</i>
                  </button>
                  <button
                    id="next"
                    onClick={handleNext}
                    className={
                      active === sliderItems.length - 1 ? styles.dNone : ""
                    }
                    aria-label="Next"
                  >
                    <i className="fa-solid fas fa-arrow-right">→</i>
                  </button>
                </div>
              </>
            ) : (
              <LoadingScreen />
            )}
          </section>
        )}
      </main>
    </div>
  );
}
