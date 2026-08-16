"use client";

import { useEffect, useState, useMemo } from "react";
import { Footer } from "@/components/Footer";
import { Menu } from "@/components/Menu";
import { Modal } from "@/components/Modal";
import { Navbar } from "@/components/Navbar";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { PageHero } from "@/components/PageHero";
import { products, categories, allSizes, brands, type Product } from "@/lib/products";
import { Brands } from "@/components/Brands";

function setupInview() {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const el = e.target as HTMLElement;
          const y = parseFloat(el.dataset.inviewY || "0");
          const scale = parseFloat(el.dataset.inviewScale || "1");
          const rotate = parseFloat(el.dataset.rotate || "0");
          const delay = parseInt(el.dataset.inviewDelay || "0", 10);
          el.style.transform = `translateY(${y}px) scale(${scale}) rotate(${rotate}deg)`;
          el.style.opacity = "0";
          el.style.transition = `transform 900ms cubic-bezier(0.2,0.9,0.2,1) ${delay}ms, opacity 900ms cubic-bezier(0.2,0.9,0.2,1) ${delay}ms`;
          requestAnimationFrame(() => {
            el.style.transform = `translateY(0) scale(1) rotate(${rotate}deg)`;
            el.style.opacity = "1";
          });
          io.unobserve(el);
        }
      });
    },
    { threshold: 0.1 },
  );
  document.querySelectorAll(".inview").forEach((el) => {
    const el2 = el as HTMLElement;
    const y = parseFloat(el2.dataset.inviewY || "0");
    const scale = parseFloat(el2.dataset.inviewScale || "1");
    const rotate = parseFloat(el2.dataset.rotate || "0");
    el2.style.transform = `translateY(${y}px) scale(${scale}) rotate(${rotate}deg)`;
    el2.style.opacity = "0";
    io.observe(el2);
  });
  return io;
}

type SortKey = "default" | "price-asc" | "price-desc" | "name";

export default function ProductsPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>("default");
  const [showFilters, setShowFilters] = useState(false);
  const [apiProducts, setApiProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { addItem } = useCart();

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch("/api/products");
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setApiProducts(data);
          }
        }
      } catch (e) {
        console.error("Failed to fetch products", e);
      } finally {
        setIsLoading(false);
      }
    }
    fetchProducts();
  }, []);

  const filtered = useMemo(() => {
    const sourceProducts = apiProducts.length > 0 ? apiProducts : products;
    let result: any[] = [...sourceProducts];

    if (activeCategory !== "All") {
      result = result.filter((p) => p.category === activeCategory);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      );
    }

    if (priceMin) {
      const min = parseFloat(priceMin);
      if (!isNaN(min)) result = result.filter((p) => p.price >= min);
    }
    if (priceMax) {
      const max = parseFloat(priceMax);
      if (!isNaN(max)) result = result.filter((p) => p.price <= max);
    }

    if (selectedSizes.length > 0) {
      result = result.filter((p) =>
        p.sizes.some((s: any) => selectedSizes.includes(s)),
      );
    }

    if (selectedBrands.length > 0) {
      result = result.filter((p) => selectedBrands.includes(p.brand));
    }

    switch (sort) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return result;
  }, [activeCategory, search, priceMin, priceMax, selectedSizes, selectedBrands, sort, apiProducts]);

  useEffect(() => {
    const io = setupInview();
    return () => io.disconnect();
  }, [filtered.length, apiProducts]);

  function toggleSize(size: string) {
    setSelectedSizes((prev) =>
      prev.includes(size)
        ? prev.filter((s) => s !== size)
        : [...prev, size],
    );
  }

  return (
    <>
      <main style={{ padding: 0 }}>
        <Navbar onOpenMenu={() => setMenuOpen(true)} />

        <PageHero
          lines={["Style for", "everyone"]}
          tagline="Premium fashion, curated for you"
          images={[
            "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920&h=1080&fit=crop",
            "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1920&h=1080&fit=crop",
            "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=1920&h=1080&fit=crop",
            "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1920&h=1080&fit=crop",
          ]}
        />

        {/* Search + filter toggle */}
        <section style={{ padding: "1.5rem 1.5rem 0" }}>
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <div style={{ flex: 1, minWidth: "14rem", position: "relative" }}>
              <input
                type="text"
                placeholder="Search products…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: "100%",
                  borderRadius: "var(--radius-pill)",
                  border: "1px solid var(--hairline)",
                  background: "var(--surface)",
                  padding: "0.7rem 1rem 0.7rem 2.5rem",
                  fontSize: "0.8rem",
                  fontFamily: "inherit",
                  color: "var(--ink)",
                  outline: "none",
                }}
              />
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  position: "absolute",
                  left: "0.85rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "1rem",
                  height: "1rem",
                  color: "var(--ink-soft)",
                }}
              >
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </div>
            <button
              className="pill"
              onClick={() => setShowFilters(!showFilters)}
              style={{
                background: showFilters ? "var(--ink)" : "var(--surface)",
                color: showFilters ? "#fff" : "var(--ink)",
                fontSize: "0.7rem",
                padding: "0.5rem 1.25rem",
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  width: "0.85rem",
                  height: "0.85rem",
                }}
              >
                <path d="M4 6h16M7 12h10M10 18h4" />
              </svg>
              Filters
            </button>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              style={{
                borderRadius: "var(--radius-pill)",
                border: "1px solid var(--hairline)",
                background: "var(--surface)",
                padding: "0.5rem 1.25rem",
                fontSize: "0.7rem",
                fontFamily: "inherit",
                color: "var(--ink)",
                outline: "none",
                cursor: "pointer",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
              }}
            >
              <option value="default">Sort: Default</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
              <option value="name">Name: A → Z</option>
            </select>
          </div>
        </section>

        {/* Categories */}
        <section style={{ padding: "1rem 1.5rem 0" }}>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className="pill"
                style={{
                  background:
                    activeCategory === cat ? "var(--ink)" : "var(--surface)",
                  color: activeCategory === cat ? "#fff" : "var(--ink)",
                  fontSize: "0.7rem",
                  padding: "0.5rem 1.25rem",
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Brand filter row */}
        <section style={{ padding: "0.75rem 1.5rem 0" }}>
          <div
            style={{
              fontSize: "0.65rem",
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              color: "var(--ink-soft)",
              marginBottom: "0.6rem",
            }}
          >
            Brand
          </div>
          <div className="brand-filter-row">
            {brands.map((brand) => {
              const active = selectedBrands.includes(brand.name);
              return (
                <button
                  key={brand.name}
                  onClick={() =>
                    setSelectedBrands((prev) =>
                      prev.includes(brand.name)
                        ? prev.filter((b) => b !== brand.name)
                        : [...prev, brand.name],
                    )
                  }
                  className={`brand-filter-chip${active ? " active" : ""}`}
                >
                  <span className="brand-filter-dot">
                    <img src={brand.logo} alt={brand.name} />
                  </span>
                  {brand.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Banner */}
        <section style={{ padding: "1.25rem 1.5rem 0" }}>
          <div
            style={{
              borderRadius: "var(--radius-card-lg)",
              overflow: "hidden",
              position: "relative",
              aspectRatio: "21/7",
              background: "var(--brand-deep)",
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1607082349566-187342175e2f?w=1920&h=640&fit=crop"
              alt="Summer Sale"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: 0.5,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                padding: "2rem",
                color: "#fff",
              }}
            >
              <span
                style={{
                  fontSize: "0.65rem",
                  fontWeight: 500,
                  textTransform: "uppercase",
                  letterSpacing: "0.22em",
                  opacity: 0.8,
                }}
              >
                Limited Time
              </span>
              <span
                style={{
                  fontSize: "clamp(1.5rem,4vw,3rem)",
                  fontWeight: 500,
                  lineHeight: 0.95,
                  letterSpacing: "-0.02em",
                  marginTop: "0.5rem",
                }}
              >
                Summer Sale — Up to 40% Off
              </span>
              <span
                style={{
                  fontSize: "0.8rem",
                  opacity: 0.7,
                  marginTop: "0.75rem",
                  maxWidth: "24rem",
                }}
              >
                Premium styles, fresh drops, and iconic brands at unbeatable prices.
              </span>
            </div>
          </div>
        </section>

        {/* Detailed filters panel */}
        {showFilters && (
          <section
            className="inview"
            data-inview-y="12"
            data-inview-delay="0"
            style={{
              padding: "1.5rem",
              margin: "1rem 1.5rem 0",
              borderRadius: "var(--radius-card)",
              background: "var(--surface)",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(12rem, 1fr))",
                gap: "1.5rem",
              }}
            >
              {/* Price range */}
              <div>
                <div
                  style={{
                    fontSize: "0.65rem",
                    fontWeight: 500,
                    textTransform: "uppercase",
                    letterSpacing: "0.18em",
                    color: "var(--ink-soft)",
                    marginBottom: "0.75rem",
                  }}
                >
                  Price Range
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input
                    type="number"
                    placeholder="Min"
                    value={priceMin}
                    onChange={(e) => setPriceMin(e.target.value)}
                    style={{
                      width: "100%",
                      borderRadius: "0.75rem",
                      border: "1px solid var(--hairline)",
                      background: "var(--background)",
                      padding: "0.5rem 0.75rem",
                      fontSize: "0.8rem",
                      fontFamily: "inherit",
                      color: "var(--ink)",
                      outline: "none",
                    }}
                  />
                  <span
                    style={{
                      color: "var(--ink-soft)",
                      alignSelf: "center",
                    }}
                  >
                    —
                  </span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={priceMax}
                    onChange={(e) => setPriceMax(e.target.value)}
                    style={{
                      width: "100%",
                      borderRadius: "0.75rem",
                      border: "1px solid var(--hairline)",
                      background: "var(--background)",
                      padding: "0.5rem 0.75rem",
                      fontSize: "0.8rem",
                      fontFamily: "inherit",
                      color: "var(--ink)",
                      outline: "none",
                    }}
                  />
                </div>
              </div>

              {/* Size filter */}
              <div>
                <div
                  style={{
                    fontSize: "0.65rem",
                    fontWeight: 500,
                    textTransform: "uppercase",
                    letterSpacing: "0.18em",
                    color: "var(--ink-soft)",
                    marginBottom: "0.75rem",
                  }}
                >
                  Size
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: "0.4rem",
                    flexWrap: "wrap",
                  }}
                >
                  {allSizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => toggleSize(size)}
                      style={{
                        borderRadius: "0.5rem",
                        border: selectedSizes.includes(size)
                          ? "1px solid var(--ink)"
                          : "1px solid var(--hairline)",
                        background: selectedSizes.includes(size)
                          ? "var(--ink)"
                          : "var(--background)",
                        color: selectedSizes.includes(size)
                          ? "#fff"
                          : "var(--ink)",
                        padding: "0.3rem 0.65rem",
                        fontSize: "0.7rem",
                        fontFamily: "inherit",
                        cursor: "pointer",
                        transition: "all 200ms",
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: "1rem",
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <button
                className="pill"
                onClick={() => {
                  setPriceMin("");
                  setPriceMax("");
                  setSelectedSizes([]);
                }}
                style={{
                  background: "transparent",
                  color: "var(--ink-soft)",
                  fontSize: "0.65rem",
                  padding: "0.4rem 1rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  cursor: "pointer",
                  border: "none",
                }}
              >
                Clear filters
              </button>
            </div>
          </section>
        )}

        {/* Results count */}
        <div
          style={{
            padding: "1.5rem 1.5rem 0",
            fontSize: "0.75rem",
            color: "var(--ink-soft)",
          }}
        >
          {filtered.length} product{filtered.length !== 1 ? "s" : ""} found
        </div>

        {/* Mini banner */}
        <div
          style={{
            margin: "0 1.5rem",
            borderRadius: "var(--radius-card)",
            background: "var(--surface)",
            padding: "1rem 1.25rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "0.6rem",
                fontWeight: 500,
                textTransform: "uppercase",
                letterSpacing: "0.18em",
                color: "var(--brand)",
              }}
            >
              New Arrivals
            </div>
            <div
              style={{
                fontSize: "0.85rem",
                fontWeight: 500,
                marginTop: "0.2rem",
              }}
            >
              Fresh from the runway
            </div>
          </div>
          <span
            style={{
              borderRadius: "var(--radius-pill)",
              border: "1px solid var(--hairline)",
              padding: "0.4rem 0.9rem",
              fontSize: "0.6rem",
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              whiteSpace: "nowrap",
            }}
          >
            Shop Now
          </span>
        </div>

        {/* Product grid */}
        <section style={{ padding: "1.25rem 1.5rem 5rem" }}>
          <div
            className="product-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(16rem, 1fr))",
              gap: "1.25rem",
            }}
          >
            {filtered.length === 0 && (
              <div
                style={{
                  gridColumn: "1 / -1",
                  textAlign: "center",
                  padding: "4rem 2rem",
                  color: "var(--ink-soft)",
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    width: "3rem",
                    height: "3rem",
                    margin: "0 auto 1rem",
                    opacity: 0.4,
                  }}
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <p style={{ fontSize: "1rem", fontWeight: 500 }}>
                  No products found
                </p>
                <p
                  style={{
                    fontSize: "0.8rem",
                    marginTop: "0.5rem",
                  }}
                >
                  {isLoading ? "Loading products..." : "Try adjusting your search or filters"}
                </p>
              </div>
            )}
            {filtered.map((product, i) => {
              const defaultSize = product.sizes?.[0] || "One Size";
              const defaultColor = product.colors?.[0]?.name || "";
              return (
                  <div
                    key={product.id}
                    className="product-card inview"
                  data-inview-y="30"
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
                    e.currentTarget.style.transform = "translateY(-6px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <Link
                    href={`/products/${product.slug || product.id}`}
                    style={{ textDecoration: "none", color: "inherit" }}
                  >
                    <div
                      className="product-card-img"
                      style={{
                        position: "relative",
                        aspectRatio: "4/3",
                        overflow: "hidden",
                        background: "var(--background)",
                      }}
                    >
                      <img
                        src={product.img}
                        alt={product.name}
                        loading="lazy"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          transition:
                            "transform 500ms cubic-bezier(0.2,0.9,0.2,1)",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = "scale(1.03)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "scale(1)";
                        }}
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&h=300&fit=crop";
                        }}
                      />
                      {product.badge && (
                        <span
                          style={{
                            position: "absolute",
                            top: "0.75rem",
                            left: "0.75rem",
                            borderRadius: "var(--radius-pill)",
                            background:
                              product.badge === "Best Seller"
                                ? "var(--brand)"
                                : product.badge === "New"
                                  ? "var(--accent-teal)"
                                  : "var(--ink)",
                            color: "#fff",
                            fontSize: "0.6rem",
                            fontWeight: 500,
                            textTransform: "uppercase",
                            letterSpacing: "0.1em",
                            padding: "0.3rem 0.75rem",
                          }}
                        >
                          {product.badge}
                        </span>
                      )}
                      <button
                        className="product-card-plus"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          addItem({
                            id: product.id,
                            name: product.name,
                            price: product.price,
                            img: product.img,
                            size: defaultSize,
                            color: defaultColor,
                          });
                        }}
                        aria-label="Add to cart"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </button>
                    </div>
                    <div
                      className="product-card-info"
                      style={{
                        padding: "1.25rem 1.25rem 0.75rem",
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.25rem",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.65rem",
                          color: "var(--ink-soft)",
                          textTransform: "uppercase",
                          letterSpacing: "0.1em",
                        }}
                      >
                        {product.category}
                      </span>
                      <span
                        style={{
                          fontSize: "1.125rem",
                          fontWeight: 500,
                          letterSpacing: "-0.01em",
                        }}
                      >
                        {product.name}
                      </span>
                      <span
                        style={{
                          fontSize: "1rem",
                          fontWeight: 500,
                          color: "var(--brand)",
                        }}
                      >
                        ${product.price}
                      </span>
                    </div>
                  </Link>
                  <div
                    className="product-card-actions"
                    style={{
                      display: "flex",
                      gap: "0.5rem",
                      padding: "0 1.25rem 1.25rem",
                    }}
                  >
                    <button
                      onClick={() => {
                        addItem({
                          id: product.id,
                          name: product.name,
                          price: product.price,
                          img: product.img,
                          size: defaultSize,
                          color: defaultColor,
                        });
                      }}
                      style={{
                        flex: 1,
                        borderRadius: "var(--radius-pill)",
                        border: "1px solid var(--hairline)",
                        background: "var(--surface)",
                        color: "var(--ink)",
                        padding: "0.55rem 0.75rem",
                        fontSize: "0.65rem",
                        fontWeight: 500,
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                        cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={() => {
                        addItem({
                          id: product.id,
                          name: product.name,
                          price: product.price,
                          img: product.img,
                          size: defaultSize,
                          color: defaultColor,
                        });
                        router.push("/checkout");
                      }}
                      style={{
                        flex: 1,
                        borderRadius: "var(--radius-pill)",
                        border: "none",
                        background: "var(--ink)",
                        color: "#fff",
                        padding: "0.55rem 0.75rem",
                        fontSize: "0.65rem",
                        fontWeight: 500,
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                        cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      Buy
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Banner — exclusive drop */}
        <section style={{ padding: "0 1.5rem" }}>
          <div
            style={{
              borderRadius: "var(--radius-card-lg)",
              overflow: "hidden",
              position: "relative",
              aspectRatio: "21/8",
              background: "var(--brand-deep)",
              display: "flex",
              alignItems: "stretch",
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=1920&h=640&fit=crop"
              alt="Exclusive Drop"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: 0.35,
              }}
            />
            <div
              style={{
                position: "relative",
                zIndex: 1,
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                padding: "2rem 2.5rem",
                color: "#fff",
              }}
            >
              <span
                style={{
                  fontSize: "0.6rem",
                  fontWeight: 500,
                  textTransform: "uppercase",
                  letterSpacing: "0.22em",
                  opacity: 0.7,
                }}
              >
                Exclusive Drop
              </span>
              <span
                style={{
                  fontSize: "clamp(1.4rem,3.5vw,2.6rem)",
                  fontWeight: 500,
                  lineHeight: 0.95,
                  letterSpacing: "-0.02em",
                  marginTop: "0.5rem",
                  maxWidth: "20rem",
                }}
              >
                Iconic silhouettes reimagined
              </span>
              <span
                style={{
                  fontSize: "0.75rem",
                  opacity: 0.65,
                  marginTop: "0.75rem",
                  maxWidth: "18rem",
                }}
              >
                Limited-edition colorways from the world&rsquo;s most coveted houses.
              </span>
            </div>
            <div
              style={{
                position: "relative",
                zIndex: 1,
                width: "30%",
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "flex-end",
                padding: "1.5rem",
              }}
            >
              <span
                style={{
                  borderRadius: "var(--radius-pill)",
                  border: "1px solid rgba(255,255,255,0.3)",
                  background: "rgba(255,255,255,0.1)",
                  backdropFilter: "blur(8px)",
                  padding: "0.6rem 1.25rem",
                  fontSize: "0.65rem",
                  fontWeight: 500,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "#fff",
                }}
              >
                Shop the Drop
              </span>
            </div>
          </div>
        </section>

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
