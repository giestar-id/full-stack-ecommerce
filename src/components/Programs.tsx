"use client";

import Link from "next/link";

const categories = [
  {
    i: "01",
    name: "Pro Rackets",
    desc: "Precision-engineered rackets for power and control.",
    href: "/products",
  },
  {
    i: "02",
    name: "Performance Apparel",
    desc: "High-tech fabrics designed for comfort and mobility.",
    href: "/products",
  },
  {
    i: "03",
    name: "Footwear",
    desc: "Court shoes built for speed, grip, and durability.",
    href: "/products",
  },
  {
    i: "04",
    name: "Accessories",
    desc: "Grips, bags, caps, and more to complete your kit.",
    href: "/products",
  },
];

export function Programs() {
  return (
    <section className="programs" id="programs">
      <span className="eyebrow dark">Shop by category</span>
      <h2 className="h-stacked">
        <span className="clip">
          <span>Everything</span>
        </span>
        <span className="clip">
          <span>you need</span>
        </span>
      </h2>
      <div className="programs-list">
        {categories.map((p, i) => (
          <Link
            key={p.i}
            className="program-row inview"
            data-inview-y="26"
            data-inview-delay={i * 90}
            href={p.href}
          >
            <span className="program-idx">{p.i}</span>
            <div className="program-info">
              <div className="program-name">{p.name}</div>
              <div className="program-desc">{p.desc}</div>
            </div>
            <span className="program-arrow">
              <span className="a-inner">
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
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
