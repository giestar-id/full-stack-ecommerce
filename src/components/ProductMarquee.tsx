"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { products } from "@/lib/products";

const row1 = products.slice(0, 6);
const row2 = products.slice(6, 12);

export function ProductMarquee() {
  const router = useRouter();
  const { addItem } = useCart();
  const [activeId, setActiveId] = useState<number | null>(null);

  function renderCard(p: (typeof products)[number]) {
    const size = p.sizes[0];
    const color = p.colors[0].name;
    const isActive = activeId === p.id;
    return (
      <div
        className={`marquee-card${isActive ? " active" : ""}`}
        key={p.id}
        onClick={() => setActiveId(isActive ? null : p.id)}
      >
        <img src={p.img} alt={p.name} loading="lazy" />
        <div className="marquee-card-overlay">
          <div
            className="marquee-card-icon"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/products/${p.id}`);
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7 17L17 7" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              <path d="M17 7H10" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              <path d="M17 7V14" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div className="marquee-card-bottom">
            <div>
              <div className="name">{p.name}</div>
              <div className="price">${p.price}</div>
            </div>
            <div className="actions">
              <button
                className="add"
                onClick={(e) => {
                  e.stopPropagation();
                  addItem({ id: p.id, name: p.name, price: p.price, img: p.img, size, color });
                }}
              >
                Cart
              </button>
              <button
                className="buy"
                onClick={(e) => {
                  e.stopPropagation();
                  addItem({ id: p.id, name: p.name, price: p.price, img: p.img, size, color });
                  router.push("/checkout");
                }}
              >
                Buy
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section
      style={{
        padding: "3rem 0",
        overflow: "hidden",
        background: "var(--background)",
      }}
    >
      <div
        style={{
          padding: "0 1.5rem 2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: "2rem",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <span
            style={{
              fontSize: "0.65rem",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.28em",
              color: "var(--accent)",
            }}
          >
            Shop Now
          </span>
          <h2
            style={{
              fontSize: "2rem",
              fontWeight: 500,
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
              color: "var(--ink)",
              margin: 0,
            }}
          >
            Featured Products
          </h2>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--ink-soft)",
              maxWidth: "32ch",
              lineHeight: 1.5,
              margin: 0,
            }}
          >
            Handpicked essentials for your everyday style — curated with quality in mind.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            flexShrink: 0,
          }}
        >
          <span style={{ width: "2rem", height: "1px", background: "var(--border)" }} />
          <div
            style={{
              width: "3rem",
              height: "3rem",
              borderRadius: "50%",
              background: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7 17L17 7" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              <path d="M17 7H10" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              <path d="M17 7V14" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* Row 1 — scrolls left */}
      <div className="marquee-track">
        {[...row1, ...row1, ...row1].map((p, i) => (
          <div key={`r1-${p.id}-${i}`}>{renderCard(p)}</div>
        ))}
      </div>

      <div style={{ height: "1rem" }} />

      {/* Row 2 — scrolls right */}
      <div className="marquee-track-reverse">
        {[...row2, ...row2, ...row2].map((p, i) => (
          <div key={`r2-${p.id}-${i}`}>{renderCard(p)}</div>
        ))}
      </div>
    </section>
  );
}
