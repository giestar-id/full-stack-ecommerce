"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const collections = [
  {
    img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=400&fit=crop",
    brand: "Summer Sale",
    title: "Up to 50% Off",
    cta: "Shop the sale",
    alt: "Clothing collection",
  },
  {
    img: "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=400&h=400&fit=crop",
    brand: "New Arrivals",
    title: "Autumn Collection",
    cta: "View the line",
    alt: "Shoe collection",
  },
  {
    img: "https://images.unsplash.com/photo-1608236415058-3a8898de10d1?w=400&h=400&fit=crop",
    brand: "Premium",
    title: "Signature Wear",
    cta: "Browse now",
    alt: "Fashion accessories",
  },
];

export function Hero({
  onOpenModal,
}: {
  onOpenModal: () => void;
}) {
  const [colIdx, setColIdx] = useState(0);
  const bgRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  const setCollection = useCallback((idx: number) => {
    setColIdx((idx + collections.length) % collections.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(
      () => setColIdx((prev) => (prev + 1) % collections.length),
      3800,
    );
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    function updateHeroParallax() {
      if (!heroRef.current || !bgRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(
        1,
        Math.max(0, (vh - rect.top) / (vh + rect.height)),
      );
      bgRef.current.style.transform = `translateY(${progress * 12}%)`;
    }
    updateHeroParallax();
    window.addEventListener("scroll", updateHeroParallax, { passive: true });
    window.addEventListener("resize", updateHeroParallax, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateHeroParallax);
      window.removeEventListener("resize", updateHeroParallax);
    };
  }, []);

  const c = collections[colIdx];

  return (
    <section className="hero" id="hero" ref={heroRef}>
      <div className="hero-bg">
        <div className="hero-bg-inner" ref={bgRef}>
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920&h=1080&fit=crop"
            alt="Fashion store backdrop"
            fetchPriority="high"
          />
        </div>
        <div className="hero-bg-overlay"></div>
      </div>
      <div className="hero-title-wrap" style={{ paddingTop: "5rem" }}>
        <h1 className="hero-title" id="heroTitle">
          <span style={{ display: "block" }}>
            <span className="clip">
              <span>Your</span>
            </span>{" "}
            <span className="clip">
              <span>Style,</span>
            </span>{" "}
            <span className="clip">
              <span>Our</span>
            </span>
          </span>
          <span style={{ display: "block" }}>
            <span className="clip">
              <span>Clothes</span>
            </span>
          </span>
        </h1>
      </div>

      <div className="hero-bottom">
        <h2 className="tagline" id="heroTagline">
          <span className="clip">
            <span>Dress Better,</span>
          </span>
          <span className="clip">
            <span>Live Better</span>
          </span>
        </h2>
        <div className="hero-right">
          <div
            className="collection inview"
            data-inview-y="28"
            data-inview-delay="650"
          >
            <Link href="/products" className="collection-card">
              <img
                src={c.img}
                alt={c.alt}
                loading="lazy"
                style={{
                  opacity: 0,
                  transition: "opacity 350ms cubic-bezier(0.2,0.9,0.2,1)",
                }}
                onLoad={(e) => (e.currentTarget.style.opacity = "1")}
              />
              <div className="collection-meta">
                <span className="brand-lbl">{c.brand}</span>
                <span className="title-lbl">{c.title}</span>
                <span className="cta-lbl">{c.cta} →</span>
              </div>
            </Link>
            <div
              className="dots light"
              role="tablist"
              aria-label="Collections"
            >
              {collections.map((_, i) => (
                <button
                  key={i}
                  aria-current={i === colIdx ? "true" : "false"}
                  data-idx={i}
                  onClick={() => setCollection(i)}
                >
                  <span className="d"></span>
                </button>
              ))}
            </div>
          </div>
          <div
            className="membership inview"
            data-inview-y="28"
            data-inview-delay="780"
          >
            <div className="membership-left">
              <span className="membership-value">10K+</span>
              <div className="avatars">
                <span style={{ background: "#5790e6" }}></span>
                <span style={{ background: "#c2e029" }}></span>
                <span style={{ background: "#0b6e97" }}></span>
                <span style={{ background: "#ffffff" }}></span>
              </div>
              <span className="membership-cap">Happy customers</span>
            </div>
            <div className="membership-img">
              <img
                src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=600&fit=crop"
                alt="Customer with shopping bag"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
