"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import styles from "./ModelAnimation.module.css";

const letters = "OMNISCIENT READER VIEWPOINT".split("");

export default function ModelAnimation() {
  const [particles, setParticles] = useState<
    { id: number; char: string; left: number; delay: number }[]
  >([]);

  useEffect(() => {
    // Generate particles
    const particleCount = 20;
    const newParticles = Array.from({ length: particleCount }).map((_, i) => ({
      id: i,
      char: letters[Math.floor(Math.random() * letters.length)],
      left: Math.random() * 100, // Random horizontal position %
      delay: Math.random() * 5, // Random delay
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.imageWrapper}>
        <Image
          src="/photos/model.jpg"
          alt="Model"
          width={300}
          height={400}
          className={styles.modelImage}
          priority
        />
        {/* Letters container positioned relative to image */}
        <div className={styles.lettersContainer}>
          {particles.map((p) => (
            <span
              key={p.id}
              className={styles.letter}
              style={{
                left: `${p.left}%`,
                animationDelay: `${p.delay}s`,
              }}
            >
              {p.char}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
