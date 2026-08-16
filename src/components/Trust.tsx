"use client";

import { useEffect, useRef, useState, useCallback } from "react";

const trustSlides = [
  {
    headline: ["Premium", "Quality", "Fashion", "Wear"],
    img: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&h=800&fit=crop",
    name: "Premium Quality",
    role: "100% Satisfaction Guaranteed",
    alt: "Premium fashion quality",
  },
  {
    headline: ["Fast", "Free", "Global", "Shipping"],
    img: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=800&fit=crop",
    name: "Free Shipping",
    role: "On all orders over $50",
    alt: "Fast shipping",
  },
  {
    headline: ["Easy", "Hassle", "Free", "Returns"],
    img: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&h=800&fit=crop",
    name: "Easy Returns",
    role: "30-day return policy",
    alt: "Easy returns",
  },
];

export function Trust() {
  const [trustIdx, setTrustIdx] = useState(0);
  const trustRef = useRef<HTMLElement>(null);
  const ghostWordsRef = useRef<(HTMLSpanElement | null)[]>([]);

  const setTrust = useCallback(
    (idx: number) => {
      const newIdx = (idx + trustSlides.length) % trustSlides.length;
      setTrustIdx(newIdx);
    },
    []
  );

  useEffect(() => {
    function updateGhostParallax() {
      if (!trustRef.current) return;
      const rect = trustRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(
        1,
        Math.max(0, (vh - rect.top) / (vh + rect.height))
      );
      ghostWordsRef.current.forEach((w) => {
        if (!w) return;
        const [from, to] = w.dataset.px!.split(",").map(parseFloat);
        const x = from + (to - from) * progress;
        w.style.transform = `translateX(${x}%)`;
      });
    }

    updateGhostParallax();
    window.addEventListener("scroll", updateGhostParallax, { passive: true });
    window.addEventListener("resize", updateGhostParallax, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateGhostParallax);
      window.removeEventListener("resize", updateGhostParallax);
    };
  }, []);

  useEffect(() => {
    const els = trustRef.current?.querySelectorAll(".inview");
    if (!els) return;
    els.forEach((el, i) => {
      const el2 = el as HTMLElement;
      const y = parseFloat(el2.dataset.inviewY || "0");
      const scale = parseFloat(el2.dataset.inviewScale || "1");
      const rotate = parseFloat(el2.dataset.rotate || "0");
      const delay = parseInt(el2.dataset.inviewDelay || "0", 10);
      setTimeout(() => {
        el2.style.transform = `translateY(${y}px) scale(${scale}) rotate(${rotate}deg)`;
        el2.style.opacity = "0";
        el2.style.transition = `transform 900ms cubic-bezier(0.2,0.9,0.2,1) ${delay}ms, opacity 900ms cubic-bezier(0.2,0.9,0.2,1) ${delay}ms`;
        requestAnimationFrame(() => {
          el2.style.transform = `translateY(0) scale(1) rotate(${rotate}deg)`;
          el2.style.opacity = "1";
        });
      }, 100 + i * 100);
    });
  }, []);

  const s = trustSlides[trustIdx];

  return (
    <section className="trust" id="trust" ref={trustRef}>
      <div className="trust-top">
        <div
          className="pct-badge inview"
          data-inview-scale="0.9"
        >
          <span className="val">100%</span>
          <span className="cap">
            Authentic fashion, guaranteed
          </span>
        </div>
        <div
          className="badge-card inview"
          data-inview-y="24"
          data-inview-delay="120"
        >
          <span className="badge-chip">#01</span>
          <div>
            <div className="badge-title">
              Trusted by fashion lovers everywhere
            </div>
            <p className="badge-body">
              From casual wear to designer pieces, our collection is
              curated for style that stands out.
            </p>
          </div>
        </div>
      </div>

      <div
        className="ghost-heading"
        id="ghostHeading"
        aria-hidden="true"
      >
        <div className="ghost-row">
          <span className="clip">
            <span
              className="ghost-word"
              data-px="-3,3"
              ref={(el) => {
                ghostWordsRef.current[0] = el;
              }}
            >
              {s.headline[0]}
            </span>
          </span>
          <span className="clip">
            <span
              className="ghost-word"
              data-px="3,-3"
              ref={(el) => {
                ghostWordsRef.current[1] = el;
              }}
            >
              {s.headline[1]}
            </span>
          </span>
        </div>
        <div className="ghost-row">
          <span className="clip">
            <span
              className="ghost-word ink"
              data-px="-2,4"
              ref={(el) => {
                ghostWordsRef.current[2] = el;
              }}
            >
              {s.headline[2]}
            </span>
          </span>
          <span className="clip">
            <span
              className="ghost-word"
              data-px="4,-3"
              ref={(el) => {
                ghostWordsRef.current[3] = el;
              }}
            >
              {s.headline[3]}
            </span>
          </span>
        </div>
      </div>

      <div
        className="coach-card inview"
        data-inview-y="60"
        data-inview-scale="0.92"
        data-rotate="6"
      >
        <img
          src={s.img}
          alt={s.alt}
          style={{ transition: "opacity 600ms ease" }}
        />
        <div className="coach-caption">
          <div className="n">{s.name}</div>
          <div className="r">{s.role}</div>
        </div>
      </div>

      <div className="trust-controls">
        <button
          className="arrow-btn outline prev"
          aria-label="Previous coach"
          onClick={() => setTrust(trustIdx - 1)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
        <div className="dots dark" role="tablist" aria-label="Coaches">
          {trustSlides.map((_, i) => (
            <button
              key={i}
              aria-current={i === trustIdx ? "true" : "false"}
              data-idx={i}
              onClick={() => setTrust(i)}
            >
              <span className="d"></span>
            </button>
          ))}
        </div>
        <button
          className="arrow-btn solid"
          aria-label="Next coach"
          onClick={() => setTrust(trustIdx + 1)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </section>
  );
}
