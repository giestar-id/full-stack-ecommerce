"use client";

const stats = [
  { v: "10K+", l: "Happy customers" },
  { v: "500+", l: "Products available" },
  { v: "50+", l: "Countries shipped" },
  { v: "15", l: "Years in business" },
];

export function Stats() {
  return (
    <section className="stats" id="stats">
      <span className="eyebrow light">By the numbers</span>
      <h2 className="h-stacked">
        <span className="clip">
          <span>A brand that</span>
        </span>
        <span className="clip">
          <span>delivers</span>
        </span>
      </h2>
      <div className="stats-grid">
        {stats.map((s, i) => (
          <div
            key={i}
            className="stat-cell inview"
            data-inview-y="30"
            data-inview-delay={i * 110}
          >
            <div className="stat-val">{s.v}</div>
            <div className="stat-lbl">{s.l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
