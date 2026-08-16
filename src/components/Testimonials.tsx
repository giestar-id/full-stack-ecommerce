"use client";

const testimonials = [
  {
    q: "The quality of the gear is outstanding. My game has improved noticeably since switching to their racket.",
    n: "Alex Chen",
    r: "Verified Buyer",
  },
  {
    q: "Fast shipping and the apparel fits perfectly. Already ordering more for the whole team.",
    n: "Sarah Mendez",
    r: "Verified Buyer",
  },
  {
    q: "Best customer service I've experienced. They helped me find exactly what I needed.",
    n: "David Kim",
    r: "Verified Buyer",
  },
];

export function Testimonials() {
  return (
    <section className="testimonials" id="testimonials">
      <span className="eyebrow dark">What customers say</span>
      <h2 className="h-stacked">
        <span className="clip">
          <span>Loved by</span>
        </span>
        <span className="clip">
          <span>our community</span>
        </span>
      </h2>
      <div className="tst-grid">
        {testimonials.map((t, i) => (
          <div
            key={i}
            className="tst-card inview"
            data-inview-y="40"
            data-inview-delay={i * 120}
          >
            <div>
              <div className="tst-q">&ldquo;</div>
              <p className="tst-body">{t.q}</p>
            </div>
            <div className="tst-foot">
              <div className="tst-name">{t.n}</div>
              <div className="tst-role">{t.r}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
