"use client";

import { useMemo, useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import styles from "./page.module.css";
import Link from "next/link";
import Image from "next/image";
import ModelAnimation from "@/components/ModelAnimation";

export default function Home() {
  const [visibleSections, setVisibleSections] = useState<Set<number>>(
    new Set()
  );
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);

  const images = useMemo(
    () => [
      { src: "/photos/img_1.jpeg", alt: "rotatingimage_1", position: 1 },
      { src: "/photos/img_2.jpg", alt: "rotatingimage_2", position: 2 },
      { src: "/photos/img_9.jpg", alt: "rotatingimage_3", position: 3 },
      { src: "/photos/img_8.jpg", alt: "rotatingimage_4", position: 4 },
      { src: "/photos/img_5.jpg", alt: "rotatingimage_5", position: 5 },
      { src: "/photos/img_6.jpg", alt: "rotatingimage_6", position: 6 },
      { src: "/photos/img_10.jpg", alt: "rotatingimage_7", position: 7 },
    ],
    []
  );

  const sections = [
    {
      title: "Scenarios",
      description:
        "Explore the thrilling scenarios that shape the world of ORV. Each scenario brings new challenges and revelations.",
      href: "/scenarios",
      direction: "left",
      image: "/photos/img_1.jpeg",
    },
    {
      title: "Incarnations",
      description:
        "Meet the incarnations - humans who fight to survive in a world turned into a deadly game.",
      href: "/incarnations",
      direction: "right",
      image: "/photos/img_2.jpg",
    },
    {
      title: "Constellations",
      description:
        "Discover the powerful constellations who watch over the scenarios and sponsor their chosen incarnations.",
      href: "/constellations",
      direction: "left",
      image: "/photos/img_9.jpg",
    },
    {
      title: "World",
      description:
        "Learn about the vast world of ORV, including its settings, locations, and lore.",
      href: "/world",
      direction: "right",
      image: "/photos/img_8.jpg",
    },
  ];

  useEffect(() => {
    const observers = sectionRefs.current.map((ref, index) => {
      if (!ref) return null;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setVisibleSections((prev) => new Set(prev).add(index));
            } else {
              // Remove from set to allow animation to repeat
              setVisibleSections((prev) => {
                const newSet = new Set(prev);
                newSet.delete(index);
                return newSet;
              });
            }
          });
        },
        { threshold: 0.1 }
      );

      observer.observe(ref);
      return observer;
    });

    return () => {
      observers.forEach((observer, index) => {
        if (observer && sectionRefs.current[index]) {
          observer.unobserve(sectionRefs.current[index]!);
        }
      });
    };
  }, []);

  return (
    <div className={styles.scrollContainer}>
      <div className={styles.pageBackground}>
        <Navbar />

        {/* Carousel Section */}
        <div className={styles.heroCarousel}>
          <div className={styles.folder}>
            <div
              className={styles.slider}
              style={{ "--quantity": 7 } as React.CSSProperties}
            >
              {images.map((img, index) => (
                <div
                  key={img.position}
                  className={styles.item}
                  style={{ "--position": img.position } as React.CSSProperties}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    width={200}
                    height={250}
                    priority={index < 3}
                    quality={85}
                    loading={index < 3 ? "eager" : "lazy"}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Feature Sections */}
        <div className={styles.sectionsContainer}>
          {sections.map((section, index) => (
            <div
              key={section.title}
              ref={(el) => {
                sectionRefs.current[index] = el;
              }}
              className={`${styles.featureSection} ${
                visibleSections.has(index) ? styles.visible : ""
              } ${
                styles[
                  `animate${
                    section.direction.charAt(0).toUpperCase() +
                    section.direction.slice(1)
                  }`
                ]
              }`}
            >
              {section.direction === "left" ? (
                <>
                  {/* Text on Left */}
                  <div className={styles.featureContent}>
                    <h2 className={styles.featureTitle}>{section.title}</h2>
                    <p className={styles.featureDescription}>
                      {section.description}
                    </p>
                    <Link href={section.href} className={styles.featureButton}>
                      Explore {section.title}
                      <span className={styles.buttonArrow}>→</span>
                    </Link>
                  </div>
                  {/* Image on Right */}
                  <div className={styles.featureImage}>
                    <Image
                      src={section.image}
                      alt={section.title}
                      width={600}
                      height={700}
                      className={styles.sectionImage}
                      priority={index < 2}
                    />
                  </div>
                </>
              ) : (
                <>
                  {/* Image on Left */}
                  <div className={styles.featureImage}>
                    <Image
                      src={section.image}
                      alt={section.title}
                      width={600}
                      height={700}
                      className={styles.sectionImage}
                      priority={index < 2}
                    />
                  </div>
                  {/* Text on Right */}
                  <div className={styles.featureContent}>
                    <h2 className={styles.featureTitle}>{section.title}</h2>
                    <p className={styles.featureDescription}>
                      {section.description}
                    </p>
                    <Link href={section.href} className={styles.featureButton}>
                      Explore {section.title}
                      <span className={styles.buttonArrow}>→</span>
                    </Link>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Custom Animation Section at Bottom */}
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "flex-end", // Stick content to bottom
            justifyContent: "center",
            scrollSnapAlign: "start",
            position: "relative",
            zIndex: 10,
            paddingBottom: 0,
          }}
        >
          <ModelAnimation />
        </div>
      </div>
    </div>
  );
}
