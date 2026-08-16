"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Menu } from "@/components/Menu";
import { Modal } from "@/components/Modal";
import { Navbar } from "@/components/Navbar";
import { getProductById, getRelatedProducts } from "@/lib/products";
import { Brands } from "@/components/Brands";
import { useCart } from "@/lib/cart-context";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [product, setProduct] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const cart = useCart();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);
          
          // Fetch related (same category)
          if (data.category) {
             const relatedRes = await fetch(`/api/products?category=${encodeURIComponent(data.category)}&limit=4`);
             if (relatedRes.ok) {
               const relatedData = await relatedRes.json();
               setRelated(relatedData.filter((p: any) => p.id !== data.id));
             }
          }
        } else {
          // fallback to hardcoded
          const hardcoded = getProductById(Number(params.id));
          if (hardcoded) {
            setProduct(hardcoded);
            setRelated(getRelatedProducts(hardcoded));
          }
        }
      } catch (e) {
        console.error("Failed to fetch product", e);
        const hardcoded = getProductById(Number(params.id));
        if (hardcoded) {
          setProduct(hardcoded);
          setRelated(getRelatedProducts(hardcoded));
        }
      } finally {
        setIsLoading(false);
      }
    }
    fetchProduct();
  }, [params.id]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const el = e.target as HTMLElement;
            const y = parseFloat(el.dataset.inviewY || "0");
            const delay = parseInt(el.dataset.inviewDelay || "0", 10);
            el.style.transform = `translateY(${y}px)`;
            el.style.opacity = "0";
            el.style.transition = `transform 900ms cubic-bezier(0.2,0.9,0.2,1) ${delay}ms, opacity 900ms cubic-bezier(0.2,0.9,0.2,1) ${delay}ms`;
            requestAnimationFrame(() => {
              el.style.transform = `translateY(0)`;
              el.style.opacity = "1";
            });
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.1 },
    );
    document.querySelectorAll(".inview").forEach((el) => {
      (el as HTMLElement).style.opacity = "0";
      io.observe(el);
    });
    return () => io.disconnect();
  }, [related.length]);

  const handleAddToCart = () => {
    if (!product) return;
    cart.addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      img: product.img,
      size: selectedSize || product.sizes?.[0] || "One Size",
      color: selectedColor || product.colors?.[0]?.name || "",
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (isLoading) {
    return (
      <main style={{ padding: "8rem 2rem", textAlign: "center" }}>
        <p style={{ color: "var(--ink-soft)" }}>Loading product...</p>
      </main>
    );
  }

  if (!product) {
    return (
      <main style={{ padding: "8rem 2rem", textAlign: "center" }}>
        <p style={{ color: "var(--ink-soft)" }}>Product not found</p>
        <Link
          href="/products"
          className="pill solid"
          style={{ marginTop: "1rem", display: "inline-flex" }}
        >
          Back to shop
        </Link>
      </main>
    );
  }

  return (
    <>
      <main style={{ padding: 0 }}>
        <Navbar onOpenMenu={() => setMenuOpen(true)} />

        {/* Product detail */}
          <section
            className="product-detail-section"
            style={{
              padding: "6rem 1.5rem 3rem",
            }}
          >
            <div
              className="product-detail-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "3rem",
                maxWidth: "72rem",
                margin: "0 auto",
              }}
            >
            {/* Image */}
            <div
              style={{
                borderRadius: "var(--radius-card-lg)",
                overflow: "hidden",
                background: "var(--surface)",
                aspectRatio: "1",
                position: "relative",
              }}
            >
              <img
                src={product.img}
                alt={product.name}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
                onError={(e) => {
                  e.currentTarget.src =
                    "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&h=800&fit=crop";
                }}
              />
              {product.badge && (
                <span
                  style={{
                    position: "absolute",
                    top: "1rem",
                    left: "1rem",
                    borderRadius: "var(--radius-pill)",
                    background:
                      product.badge === "Best Seller"
                        ? "var(--brand)"
                        : product.badge === "New"
                          ? "var(--accent-teal)"
                          : "var(--ink)",
                    color: "#fff",
                    fontSize: "0.65rem",
                    fontWeight: 500,
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    padding: "0.35rem 0.85rem",
                  }}
                >
                  {product.badge}
                </span>
              )}
            </div>

            {/* Info */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1.25rem",
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: "0.7rem",
                    color: "var(--ink-soft)",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                  }}
                >
                  {product.category}
                </span>
                <h1
                  className="product-detail-title"
                  style={{
                    fontSize: "2.5rem",
                    fontWeight: 500,
                    letterSpacing: "-0.02em",
                    lineHeight: 1,
                    marginTop: "0.5rem",
                  }}
                >
                  {product.name}
                </h1>
                <div
                  className="product-detail-price"
                  style={{
                    fontSize: "2rem",
                    fontWeight: 500,
                    color: "var(--brand)",
                    marginTop: "0.75rem",
                  }}
                >
                  ${product.price}
                </div>
              </div>

              <p
                style={{
                  fontSize: "0.875rem",
                  color: "var(--ink-soft)",
                  lineHeight: 1.7,
                }}
              >
                {product.description}
              </p>

              {/* Colors */}
              {product.colors && product.colors.length > 0 && (
                <div>
                  <div
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 500,
                      textTransform: "uppercase",
                      letterSpacing: "0.18em",
                      color: "var(--ink-soft)",
                      marginBottom: "0.6rem",
                    }}
                  >
                    Color{product.colors.length > 1 ? "s" : ""}
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    {product.colors.map((c: any) => (
                      <button
                        key={c.name}
                        onClick={() => setSelectedColor(c.name)}
                        title={c.name}
                        style={{
                          width: "2rem",
                          height: "2rem",
                          borderRadius: "var(--radius-pill)",
                          border:
                            selectedColor === c.name
                              ? "2px solid var(--ink)"
                              : "2px solid var(--hairline)",
                          background: c.hex,
                          cursor: "pointer",
                          transition: "border-color 200ms",
                          display: "grid",
                          placeItems: "center",
                        }}
                      >
                        {selectedColor === c.name && (
                          <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke={
                              c.hex === "#ffffff" ||
                              c.hex === "#f5f5f5" ||
                              c.hex === "#f5deb3"
                                ? "var(--ink)"
                                : "#fff"
                            }
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ width: "0.6rem", height: "0.6rem" }}
                          >
                            <path d="M3 8l3 3 7-7" />
                          </svg>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {product.sizes && product.sizes.length > 0 &&
                product.sizes[0] !== "One Size" && (
                  <div>
                    <div
                      style={{
                        fontSize: "0.7rem",
                        fontWeight: 500,
                        textTransform: "uppercase",
                        letterSpacing: "0.18em",
                        color: "var(--ink-soft)",
                        marginBottom: "0.6rem",
                      }}
                    >
                      Size
                    </div>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      {product.sizes.map((s: any) => (
                        <button
                          key={s}
                          onClick={() => setSelectedSize(s)}
                          style={{
                            borderRadius: "0.5rem",
                            border: `1px solid ${selectedSize === s ? "var(--ink)" : "var(--hairline)"}`,
                            background:
                              selectedSize === s
                                ? "var(--ink)"
                                : "var(--background)",
                            color:
                              selectedSize === s ? "#fff" : "var(--ink)",
                            padding: "0.4rem 0.85rem",
                            fontSize: "0.75rem",
                            fontFamily: "inherit",
                            cursor: "pointer",
                            transition: "all 200ms",
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              {/* Add to cart + Buy */}
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                <button
                  className="pill solid"
                  onClick={handleAddToCart}
                  style={{
                    background: added
                      ? "var(--accent-teal)"
                      : "var(--ink)",
                  }}
                >
                  {added ? (
                    <>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ width: "1rem", height: "1rem" }}
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ width: "1rem", height: "1rem" }}
                      >
                        <circle cx="9" cy="21" r="1" />
                        <circle cx="20" cy="21" r="1" />
                        <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
                      </svg>
                      Add to Cart
                    </>
                  )}
                </button>
                <button
                  className="pill"
                  onClick={() => {
                    handleAddToCart();
                    setTimeout(() => router.push("/checkout"), 300);
                  }}
                  style={{
                    background: "transparent",
                    border: "1px solid var(--hairline)",
                    color: "var(--ink)",
                  }}
                >
                  Buy
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Related products */}
        {related.length > 0 && (
          <section
            style={{
              padding: "2rem 1.5rem 5rem",
              borderTop: "1px solid var(--hairline)",
            }}
          >
            <div style={{ maxWidth: "72rem", margin: "0 auto" }}>
              <span
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 500,
                  textTransform: "uppercase",
                  letterSpacing: "0.22em",
                  color: "var(--ink-soft)",
                }}
              >
                You may also like
              </span>
              <div
                className="related-grid"
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fill, minmax(14rem, 1fr))",
                  gap: "1.25rem",
                  marginTop: "1.5rem",
                }}
              >
                {related.map((r, i) => (
                  <Link
                    key={r.id}
                    href={`/products/${r.slug || r.id}`}
                    className="inview"
                    data-inview-y="24"
                    data-inview-delay={i * 80}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      borderRadius: "var(--radius-card)",
                      background: "var(--surface)",
                      overflow: "hidden",
                      transition:
                        "transform 400ms cubic-bezier(0.2,0.9,0.2,1)",
                      textDecoration: "none",
                      color: "inherit",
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
                        aspectRatio: "1",
                        overflow: "hidden",
                        background: "var(--background)",
                      }}
                    >
                      <img
                        src={r.img}
                        alt={r.name}
                        loading="lazy"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    </div>
                    <div style={{ padding: "1rem" }}>
                      <div
                        style={{
                          fontSize: "0.65rem",
                          color: "var(--ink-soft)",
                          textTransform: "uppercase",
                          letterSpacing: "0.1em",
                        }}
                      >
                        {r.category}
                      </div>
                      <div
                        style={{
                          fontSize: "0.9rem",
                          fontWeight: 500,
                          marginTop: "0.2rem",
                        }}
                      >
                        {r.name}
                      </div>
                      <div
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 500,
                          color: "var(--brand)",
                          marginTop: "0.2rem",
                        }}
                      >
                        ${r.price}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <Brands />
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
