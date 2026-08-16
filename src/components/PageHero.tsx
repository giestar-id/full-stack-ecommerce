"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function PageHero({
  lines,
  img,
  images,
  children,
  tagline,
}: {
  lines: [string, string];
  img?: string;
  images?: string[];
  children?: ReactNode;
  tagline?: string;
}) {
  const bgRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const [imgIdx, setImgIdx] = useState(0);

  const src = images?.[imgIdx] ?? img ?? "";

  useEffect(() => {
    if (!images || images.length < 2) return;
    const timer = setInterval(
      () => setImgIdx((prev) => (prev + 1) % images.length),
      4000,
    );
    return () => clearInterval(timer);
  }, [images]);

  useEffect(() => {
    function updateParallax() {
      if (!heroRef.current || !bgRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
      bgRef.current.style.transform = `translateY(${progress * 12}%)`;
    }
    updateParallax();
    window.addEventListener("scroll", updateParallax, { passive: true });
    window.addEventListener("resize", updateParallax, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateParallax);
      window.removeEventListener("resize", updateParallax);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        minHeight: "55vh",
        padding: "5rem 1.5rem 3rem",
        overflow: "hidden",
        color: "#fff",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: -10,
          overflow: "hidden",
        }}
      >
        <div
          ref={bgRef}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "-16%",
            height: "132%",
            width: "100%",
            willChange: "transform",
          }}
        >
          <img
            key={src}
            src={src}
            alt=""
            fetchPriority="high"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "opacity 800ms ease",
            }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to bottom,rgba(15,47,99,0.6),rgba(15,47,99,0.3),rgba(15,47,99,0.7))",
          }}
        />
      </div>
      {images && images.length > 1 && (
        <div
          style={{
            position: "absolute",
            bottom: "1.5rem",
            left: "1.5rem",
            display: "flex",
            gap: "0.4rem",
            zIndex: 10,
          }}
        >
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setImgIdx(i)}
              style={{
                width: "2rem",
                height: "0.2rem",
                borderRadius: "62.5rem",
                border: "none",
                background: i === imgIdx ? "#fff" : "rgba(255,255,255,0.3)",
                cursor: "pointer",
                transition: "background 300ms",
                padding: 0,
              }}
            />
          ))}
        </div>
      )}
      <div style={{ paddingTop: "2rem" }}>
        <h2
          className="h-stacked"
          style={{
            fontSize: "clamp(2.5rem, 8vw, 5.5rem)",
            lineHeight: "0.92",
            color: "#fff",
            marginTop: "0.75rem",
          }}
        >
          <span className="clip in">
            <span>{lines[0]}</span>
          </span>
          <span className="clip in">
            <span>{lines[1]}</span>
          </span>
        </h2>
        {tagline && (
          <p
            style={{
              fontSize: "clamp(1rem, 2.5vw, 1.8rem)",
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: "-0.01em",
              color: "rgba(255,255,255,0.8)",
              marginTop: "0.75rem",
            }}
          >
            {tagline}
          </p>
        )}
      </div>
      {children && (
        <div
          style={{
            marginTop: "auto",
            paddingTop: "2rem",
            display: "flex",
            flexWrap: "wrap",
            gap: "1rem",
            alignItems: "flex-end",
          }}
        >
          {children}
        </div>
      )}
    </section>
  );
}
