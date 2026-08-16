"use client";

import { useState } from "react";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Menu } from "@/components/Menu";
import { Modal } from "@/components/Modal";
import { Navbar } from "@/components/Navbar";
import { PageHero } from "@/components/PageHero";
import { products } from "@/lib/products";

const dummyOrders = [
  {
    id: "BL-2026-001",
    date: "Jul 15, 2026",
    status: "Delivered",
    total: 158,
    items: [
      { name: "Classic Denim Jacket", qty: 1, price: 89 },
      { name: "Cotton Crew Neck Tee", qty: 2, price: 29 },
    ],
  },
  {
    id: "BL-2026-002",
    date: "Jul 20, 2026",
    status: "Shipped",
    total: 129,
    items: [{ name: "Running Sneakers Pro", qty: 1, price: 129 }],
  },
];

const statusColors: Record<string, string> = {
  Delivered: "var(--accent-teal)",
  Shipped: "var(--brand)",
  Processing: "var(--brand-light)",
};

export default function OrdersPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [searchId, setSearchId] = useState("");

  const foundOrders = searchId.trim()
    ? dummyOrders.filter((o) =>
        o.id.toLowerCase().includes(searchId.trim().toLowerCase()),
      )
    : null;

  return (
    <>
      <main style={{ padding: 0 }}>
        <Navbar onOpenMenu={() => setMenuOpen(true)} />

        <PageHero
          lines={["My", "Orders"]}
          tagline="Enter your order number to track your purchase"
          img="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1920&h=1080&fit=crop"
        >
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              alignItems: "center",
              width: "100%",
              maxWidth: "28rem",
            }}
          >
            <div style={{ position: "relative", flex: 1 }}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  position: "absolute",
                  left: "1rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "1rem",
                  height: "1rem",
                  color: "rgba(255,255,255,0.5)",
                }}
              >
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <input
                type="text"
                placeholder="e.g. BL-2026-001 or BL-2026-002"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                style={{
                  width: "100%",
                  borderRadius: "62.5rem",
                  border: "1px solid rgba(255,255,255,0.25)",
                  background: "rgba(255,255,255,0.12)",
                  backdropFilter: "blur(8px)",
                  padding: "0.75rem 1rem 0.75rem 2.75rem",
                  fontSize: "0.85rem",
                  fontFamily: "inherit",
                  color: "#fff",
                  outline: "none",
                }}
              />
            </div>
          </div>
          <p
            style={{
              fontSize: "0.7rem",
              opacity: 0.6,
              color: "#fff",
              marginTop: "0",
            }}
          >
            Try: BL-2026-001, BL-2026-002
          </p>
        </PageHero>

        <section style={{ padding: "2rem 1.5rem 5rem", maxWidth: "64rem", margin: "0 auto" }}>
          {foundOrders === null ? (
            <>
              {/* Featured graphic section */}
              <div
                style={{
                  borderRadius: "var(--radius-card-lg)",
                  background: "linear-gradient(135deg, #0f2f63 0%, #1a4a8a 50%, #2d6bcb 100%)",
                  padding: "3rem 2.5rem",
                  marginBottom: "3rem",
                  color: "#fff",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    right: "-2rem",
                    top: "-2rem",
                    width: "16rem",
                    height: "16rem",
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.06)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    right: "4rem",
                    bottom: "-3rem",
                    width: "10rem",
                    height: "10rem",
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.04)",
                  }}
                />
                <h3
                  style={{
                    fontSize: "clamp(1.5rem, 4vw, 2.2rem)",
                    fontWeight: 500,
                    letterSpacing: "-0.02em",
                    lineHeight: "1.1",
                    position: "relative",
                  }}
                >
                  Track Your Order
                </h3>
                <p
                  style={{
                    fontSize: "0.85rem",
                    opacity: 0.7,
                    marginTop: "0.75rem",
                    maxWidth: "24rem",
                    lineHeight: "1.6",
                    position: "relative",
                  }}
                >
                  Enter your order number above to check the status of your
                  purchase. You can find your order number in your confirmation
                  email.
                </p>
              </div>
            </>
          ) : foundOrders.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "4rem 1rem",
                color: "var(--ink-soft)",
              }}
            >
              <p>No order found with that number</p>
              <Link
                href="/products"
                className="pill solid"
                style={{ display: "inline-flex", marginTop: "1rem", textDecoration: "none" }}
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {dummyOrders.map((order) => (
                <div
                  key={order.id}
                  style={{
                    borderRadius: "var(--radius-card)",
                    background: "var(--surface)",
                    padding: "1.5rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "1rem",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 500,
                        }}
                      >
                        {order.id}
                      </div>
                      <div
                        style={{
                          fontSize: "0.7rem",
                          color: "var(--ink-soft)",
                          marginTop: "0.15rem",
                        }}
                      >
                        {order.date}
                      </div>
                    </div>
                    <span
                      style={{
                        borderRadius: "var(--radius-pill)",
                        background: statusColors[order.status] || "var(--surface)",
                        color: "#fff",
                        fontSize: "0.6rem",
                        fontWeight: 500,
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                        padding: "0.25rem 0.75rem",
                      }}
                    >
                      {order.status}
                    </span>
                  </div>
                  <div
                    style={{
                      borderTop: "1px solid var(--hairline)",
                      paddingTop: "0.75rem",
                    }}
                  >
                    {order.items.map((item, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "0.8rem",
                          padding: "0.25rem 0",
                        }}
                      >
                        <span>
                          {item.name}{" "}
                          <span style={{ color: "var(--ink-soft)" }}>
                            &times; {item.qty}
                          </span>
                        </span>
                        <span>${item.price * item.qty}</span>
                      </div>
                    ))}
                  </div>
                  <div
                    style={{
                      borderTop: "1px solid var(--hairline)",
                      paddingTop: "0.75rem",
                      marginTop: "0.75rem",
                      display: "flex",
                      justifyContent: "space-between",
                      fontWeight: 500,
                      fontSize: "0.85rem",
                    }}
                  >
                    <span>Total</span>
                    <span>${order.total}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Collection showcase — always visible */}
        <section
          style={{
            padding: "0 1.5rem 5rem",
            maxWidth: "64rem",
            margin: "0 auto",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1rem",
              borderRadius: "var(--radius-card-lg)",
              overflow: "hidden",
            }}
          >
            <Link
              href="/products?category=Clothing"
              style={{
                position: "relative",
                aspectRatio: "4/3",
                display: "flex",
                alignItems: "flex-end",
                padding: "1.5rem",
                textDecoration: "none",
                color: "#fff",
                overflow: "hidden",
                borderRadius: "var(--radius-card)",
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&h=450&fit=crop"
                alt="Clothing"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transition: "transform 500ms cubic-bezier(0.2,0.9,0.2,1)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.04)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(to top, rgba(15,47,99,0.7) 0%, transparent 60%)",
                }}
              />
              <div style={{ position: "relative" }}>
                <div
                  style={{
                    fontSize: "0.65rem",
                    fontWeight: 500,
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    opacity: 0.8,
                  }}
                >
                  Collection
                </div>
                <div
                  style={{
                    fontSize: "1.5rem",
                    fontWeight: 500,
                    letterSpacing: "-0.02em",
                    marginTop: "0.15rem",
                  }}
                >
                  Clothing
                </div>
                <div
                  style={{
                    fontSize: "0.75rem",
                    opacity: 0.7,
                    marginTop: "0.25rem",
                    textDecoration: "underline",
                  }}
                >
                  Shop now →
                </div>
              </div>
            </Link>
            <Link
              href="/products?category=Shoes"
              style={{
                position: "relative",
                aspectRatio: "4/3",
                display: "flex",
                alignItems: "flex-end",
                padding: "1.5rem",
                textDecoration: "none",
                color: "#fff",
                overflow: "hidden",
                borderRadius: "var(--radius-card)",
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&h=450&fit=crop"
                alt="Shoes"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transition: "transform 500ms cubic-bezier(0.2,0.9,0.2,1)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.04)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(to top, rgba(15,47,99,0.7) 0%, transparent 60%)",
                }}
              />
              <div style={{ position: "relative" }}>
                <div
                  style={{
                    fontSize: "0.65rem",
                    fontWeight: 500,
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    opacity: 0.8,
                  }}
                >
                  Collection
                </div>
                <div
                  style={{
                    fontSize: "1.5rem",
                    fontWeight: 500,
                    letterSpacing: "-0.02em",
                    marginTop: "0.15rem",
                  }}
                >
                  Shoes
                </div>
                <div
                  style={{
                    fontSize: "0.75rem",
                    opacity: 0.7,
                    marginTop: "0.25rem",
                    textDecoration: "underline",
                  }}
                >
                  Shop now →
                </div>
              </div>
            </Link>
          </div>
          <div style={{ height: "3rem" }} />
          <div
            style={{
              fontSize: "0.75rem",
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: "0.22em",
              color: "var(--ink-soft)",
              marginBottom: "1rem",
            }}
          >
            Popular Products
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(14rem, 1fr))",
              gap: "1rem",
            }}
          >
            {products.slice(4, 8).map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.id}`}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  borderRadius: "var(--radius-card)",
                  background: "var(--surface)",
                  overflow: "hidden",
                  textDecoration: "none",
                  color: "inherit",
                  transition: "transform 400ms cubic-bezier(0.2,0.9,0.2,1)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div
                  style={{
                    aspectRatio: "4/3",
                    overflow: "hidden",
                    background: "var(--background)",
                  }}
                >
                  <img
                    src={p.img}
                    alt={p.name}
                    loading="lazy"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>
                <div style={{ padding: "0.75rem 1rem" }}>
                  <div
                    style={{
                      fontSize: "0.6rem",
                      color: "var(--ink-soft)",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                    }}
                  >
                    {p.category}
                  </div>
                  <div
                    style={{
                      fontSize: "0.9rem",
                      fontWeight: 500,
                      marginTop: "0.15rem",
                    }}
                  >
                    {p.name}
                  </div>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      fontWeight: 500,
                      color: "var(--brand)",
                      marginTop: "0.15rem",
                    }}
                  >
                    ${p.price}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <Footer />
      </main>

      <Menu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
