"use client";

import { brands } from "@/lib/products";
import Link from "next/link";

export function Brands() {
  const doubled = [...brands, ...brands];
  return (
    <section className="brands">
      <div className="brands-head">
        <span className="eyebrow dark">Top Brands</span>
        <h2 className="brands-title">The labels you love</h2>
      </div>
      <div className="brands-scroll">
        <div className="brands-track">
          {doubled.map((brand, i) => (
            <Link
              key={`${brand.name}-${i}`}
              href="/products"
              className="brand-chip"
            >
              <span
                className="brand-chip-ring"
                style={{ borderColor: brand.color }}
              >
                <img src={brand.logo} alt={brand.name} />
              </span>
              <span className="brand-chip-name">{brand.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
