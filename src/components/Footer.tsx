"use client";

import Link from "next/link";

export function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer-cta">
        <div>
          <span className="eyebrow light">Stay in the loop</span>
          <h2 className="h-stacked" style={{ color: "#fff" }}>
            Join our newsletter
          </h2>
        </div>
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            width: "100%",
            maxWidth: "24rem",
          }}
        >
          <input
            type="email"
            placeholder="your@email.com"
            style={{
              flex: 1,
              borderRadius: "62.5rem",
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(255,255,255,0.08)",
              padding: "0.7rem 1.25rem",
              fontSize: "0.8rem",
              fontFamily: "inherit",
              color: "#fff",
              outline: "none",
            }}
          />
          <button
            className="pill light"
            style={{ flexShrink: 0 }}
          >
            Subscribe
          </button>
        </div>
      </div>
      <div className="footer-cols">
        <div className="footer-brand">
          <div className="brand" style={{ justifyContent: "flex-start" }}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ width: "1.25rem", height: "1.25rem" }}
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M4 8c4 2 12 2 16 0" />
              <path d="M4 16c4-2 12-2 16 0" />
            </svg>
            <span style={{ fontSize: "1.125rem" }}>Giestar</span>
          </div>
          <p className="footer-blurb">
            Your destination for premium fashion and footwear. Quality
            clothing, shoes, and accessories with fast worldwide shipping.
          </p>
          <address className="footer-addr">
            <a href="mailto:hello@giestar.com">hello@giestar.com</a>
            <a href="tel:+12125550148">+1 (212) 555-0148</a>
            <span className="muted">120 Court Lane, New York</span>
          </address>
        </div>
        <nav>
          <div className="col-heading">Shop</div>
          <div className="col-nav">
            <Link href="/products">All Products</Link>
            <Link href="/products?category=Clothing">Clothing</Link>
            <Link href="/products?category=Shoes">Shoes</Link>
            <Link href="/products?category=Accessories">Accessories</Link>
          </div>
        </nav>
        <nav>
          <div className="col-heading">Help</div>
          <div className="col-nav">
            <a href="#faq">FAQ</a>
            <a href="#shipping">Shipping Info</a>
            <a href="#returns">Returns & Exchanges</a>
            <a href="#size-guide">Size Guide</a>
          </div>
        </nav>
        <nav>
          <div className="col-heading">Company</div>
          <div className="col-nav">
            <a href="#about">About Us</a>
            <a href="#careers">Careers</a>
            <a href="#contact">Contact</a>
            <a href="#blog">Blog</a>
          </div>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Giestar Shop. All rights reserved.</span>
        <nav aria-label="Social">
          <a href="#instagram">Instagram</a>
          <a href="#x">X</a>
          <a href="#youtube">YouTube</a>
          <a href="#tiktok">TikTok</a>
        </nav>
        <nav aria-label="Legal">
          <a href="#privacy">Privacy</a>
          <a href="#terms">Terms</a>
        </nav>
      </div>
    </footer>
  );
}
