"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";

export function Navbar({
  onOpenMenu,
}: {
  onOpenMenu: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const cartRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { items, totalItems, removeItem, updateQuantity } = useCart();
  const { user, profile, signOut } = useAuth();
  const pathname = usePathname();

  function isActive(path: string) {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  }

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 40);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (cartRef.current && !cartRef.current.contains(e.target as Node)) {
        setCartOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const showBg = scrolled;

  return (
    <header
      className="navbar"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        padding: "1.5rem 3rem",
        transition: "background 300ms, box-shadow 300ms, color 300ms",
        background: showBg
          ? "rgba(255,255,255,0.92)"
          : "transparent",
        backdropFilter: showBg ? "blur(12px)" : "none",
        boxShadow: showBg ? "0 1px 0 var(--hairline)" : "none",
        color: showBg ? "var(--ink)" : "#fff",
      }}
    >
      {/* Brand — left */}
      <Link
        href="/"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          fontSize: "1rem",
          fontWeight: 500,
          textTransform: "uppercase",
          letterSpacing: "0.2em",
          textDecoration: "none",
          color: "inherit",
          flexShrink: 0,
        }}
      >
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
        <span>Giestar</span>
      </Link>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Nav links — right */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1.5rem",
        }}
      >
        <Link
          href="/"
          style={{
            display: "none",
            color: "inherit",
            textTransform: "uppercase",
            letterSpacing: "0.14em",
            opacity: isActive("/") ? 1 : 0.8,
            fontWeight: isActive("/") ? 600 : 400,
            textDecoration: "none",
            borderBottom: isActive("/") ? "1px solid currentColor" : "1px solid transparent",
            paddingBottom: "2px",
          }}
          className="nav-desktop-link"
        >
          Home
        </Link>
        <Link
          href="/products"
          style={{
            display: "none",
            color: "inherit",
            textTransform: "uppercase",
            letterSpacing: "0.14em",
            opacity: isActive("/products") ? 1 : 0.8,
            fontWeight: isActive("/products") ? 600 : 400,
            textDecoration: "none",
            borderBottom: isActive("/products") ? "1px solid currentColor" : "1px solid transparent",
            paddingBottom: "2px",
          }}
          className="nav-desktop-link"
        >
          Shop
        </Link>

        <Link
          href="/orders"
          style={{
            display: "none",
            color: "inherit",
            textTransform: "uppercase",
            letterSpacing: "0.14em",
            opacity: isActive("/orders") ? 1 : 0.8,
            fontWeight: isActive("/orders") ? 600 : 400,
            textDecoration: "none",
            borderBottom: isActive("/orders") ? "1px solid currentColor" : "1px solid transparent",
            paddingBottom: "2px",
          }}
          className="nav-desktop-link"
        >
          Orders
        </Link>

        {/* User Account */}
        <div style={{ position: "relative" }} ref={userMenuRef}>
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            aria-label="User account"
            style={{
              background: "none",
              border: 0,
              cursor: "pointer",
              color: "inherit",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.25rem",
            }}
          >
            {user ? (
              <div
                style={{
                  width: "1.75rem",
                  height: "1.75rem",
                  borderRadius: "50%",
                  background: "var(--brand)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  textTransform: "uppercase",
                }}
              >
                {profile?.name ? profile.name.charAt(0) : user.email?.charAt(0)}
              </div>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ width: "1.25rem", height: "1.25rem" }}
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            )}
          </button>

          {/* User dropdown */}
          {userMenuOpen && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 0.5rem)",
                right: 0,
                width: "14rem",
                borderRadius: "var(--radius-card)",
                background: "#fff",
                color: "var(--ink)",
                boxShadow: "0 20px 60px rgba(15,47,99,0.2)",
                border: "1px solid var(--hairline)",
                zIndex: 60,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              {user ? (
                <>
                  <div
                    style={{
                      padding: "1rem",
                      borderBottom: "1px solid var(--hairline)",
                      background: "var(--surface)",
                    }}
                  >
                    <div style={{ fontSize: "0.85rem", fontWeight: 500 }}>
                      {profile?.name || "User"}
                    </div>
                    <div
                      style={{
                        fontSize: "0.7rem",
                        color: "var(--ink-soft)",
                        marginTop: "0.15rem",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {user.email}
                    </div>
                  </div>
                  
                  {profile?.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      style={{
                        padding: "0.75rem 1rem",
                        fontSize: "0.8rem",
                        fontWeight: 500,
                        textDecoration: "none",
                        color: "var(--brand)",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  
                  <Link
                    href="/user"
                    onClick={() => setUserMenuOpen(false)}
                    style={{
                      padding: "0.75rem 1rem",
                      fontSize: "0.8rem",
                      textDecoration: "none",
                      color: "inherit",
                    }}
                  >
                    My Account
                  </Link>
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      signOut();
                    }}
                    style={{
                      padding: "0.75rem 1rem",
                      fontSize: "0.8rem",
                      textAlign: "left",
                      color: "red",
                    }}
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    onClick={() => setUserMenuOpen(false)}
                    style={{
                      padding: "0.75rem 1rem",
                      fontSize: "0.8rem",
                      textDecoration: "none",
                      color: "inherit",
                    }}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/auth/register"
                    onClick={() => setUserMenuOpen(false)}
                    style={{
                      padding: "0.75rem 1rem",
                      fontSize: "0.8rem",
                      textDecoration: "none",
                      color: "inherit",
                      borderTop: "1px solid var(--hairline)",
                    }}
                  >
                    Create Account
                  </Link>
                </>
              )}
            </div>
          )}
        </div>

        {/* Cart icon */}
        <div style={{ position: "relative" }} ref={cartRef}>
          <button
            onClick={() => setCartOpen(!cartOpen)}
            aria-label="Cart"
            style={{
              position: "relative",
              background: "none",
              border: 0,
              cursor: "pointer",
              color: "inherit",
              padding: "0.25rem",
              display: "flex",
              alignItems: "center",
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ width: "1.25rem", height: "1.25rem" }}
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
            </svg>
            {totalItems > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-4px",
                  right: "-6px",
                  minWidth: "1rem",
                  height: "1rem",
                  borderRadius: "62.5rem",
                  background: "var(--brand)",
                  color: "#fff",
                  fontSize: "0.55rem",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0 0.25rem",
                  lineHeight: 1,
                }}
              >
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
          </button>

          {/* Cart dropdown */}
          {cartOpen && (
            <div
              className="cart-dropdown"
              style={{
                position: "absolute",
                top: "calc(100% + 0.5rem)",
                right: 0,
                width: "22rem",
                maxHeight: "24rem",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                borderRadius: "var(--radius-card-lg)",
                background: "#fff",
                color: "var(--ink)",
                boxShadow: "0 20px 60px rgba(15,47,99,0.2)",
                border: "1px solid var(--hairline)",
                zIndex: 60,
              }}
            >
              <div
                style={{
                  padding: "1rem 1.25rem",
                  borderBottom: "1px solid var(--hairline)",
                  fontSize: "0.8rem",
                  fontWeight: 500,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                }}
              >
                Cart ({totalItems})
              </div>

              <div
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "0.5rem 0",
                }}
              >
                {items.length === 0 ? (
                  <div
                    style={{
                      padding: "2rem 1.25rem",
                      textAlign: "center",
                      color: "var(--ink-soft)",
                      fontSize: "0.8rem",
                    }}
                  >
                    Your cart is empty
                  </div>
                ) : (
                  items.map((item) => (
                    <div
                      key={`${item.id}-${item.size}-${item.color}`}
                      style={{
                        display: "flex",
                        gap: "0.75rem",
                        padding: "0.75rem 1.25rem",
                        alignItems: "center",
                      }}
                    >
                      <img
                        src={item.img}
                        alt={item.name}
                        style={{
                          width: "3rem",
                          height: "3rem",
                          borderRadius: "0.5rem",
                          objectFit: "cover",
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: "0.8rem",
                            fontWeight: 500,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.name}
                        </div>
                        <div
                          style={{
                            fontSize: "0.65rem",
                            color: "var(--ink-soft)",
                            marginTop: "0.15rem",
                          }}
                        >
                          {item.size}
                          {item.color ? ` / ${item.color}` : ""}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            marginTop: "0.3rem",
                          }}
                        >
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.size,
                                item.color,
                                item.quantity - 1,
                              )
                            }
                            style={{
                              width: "1.25rem",
                              height: "1.25rem",
                              borderRadius: "50%",
                              border: "1px solid var(--hairline)",
                              background: "var(--surface)",
                              cursor: "pointer",
                              display: "grid",
                              placeItems: "center",
                              fontSize: "0.65rem",
                              color: "inherit",
                            }}
                          >
                            −
                          </button>
                          <span style={{ fontSize: "0.75rem" }}>
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.size,
                                item.color,
                                item.quantity + 1,
                              )
                            }
                            style={{
                              width: "1.25rem",
                              height: "1.25rem",
                              borderRadius: "50%",
                              border: "1px solid var(--hairline)",
                              background: "var(--surface)",
                              cursor: "pointer",
                              display: "grid",
                              placeItems: "center",
                              fontSize: "0.65rem",
                              color: "inherit",
                            }}
                          >
                            +
                          </button>
                          <span
                            style={{
                              marginLeft: "auto",
                              fontSize: "0.75rem",
                              fontWeight: 500,
                            }}
                          >
                            ${item.price * item.quantity}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          removeItem(item.id, item.size, item.color)
                        }
                        style={{
                          background: "none",
                          border: 0,
                          cursor: "pointer",
                          color: "var(--ink-soft)",
                          padding: "0.25rem",
                          flexShrink: 0,
                        }}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          style={{ width: "0.85rem", height: "0.85rem" }}
                        >
                          <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                      </button>
                    </div>
                  ))
                )}
              </div>

              {items.length > 0 && (
                <div
                  style={{
                    borderTop: "1px solid var(--hairline)",
                    padding: "0.75rem 1.25rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.8rem",
                      fontWeight: 500,
                      marginBottom: "0.75rem",
                    }}
                  >
                    <span>Total</span>
                    <span>
                      $
                      {items.reduce(
                        (s, i) => s + i.price * i.quantity,
                        0,
                      )}
                    </span>
                  </div>
                  <Link
                    href="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="pill solid"
                    style={{
                      display: "flex",
                      width: "100%",
                      justifyContent: "center",
                      textDecoration: "none",
                      fontSize: "0.7rem",
                      padding: "0.65rem 1.25rem",
                    }}
                  >
                    Checkout
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile menu burger */}
        <button
          className="burger"
          aria-label="Open menu"
          onClick={onOpenMenu}
          style={{
            width: "2.5rem",
            height: "2.5rem",
            display: "grid",
            placeItems: "center",
            borderRadius: "62.5rem",
            background: showBg
              ? "var(--surface)"
              : "rgba(255,255,255,0.15)",
            border: 0,
            cursor: "pointer",
            backdropFilter: !showBg ? "blur(8px)" : "none",
          }}
        >
          <span
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "5px",
            }}
          >
            <span
              style={{
                display: "block",
                width: "1rem",
                height: "1px",
                background:
                  showBg ? "var(--ink)" : "#fff",
              }}
            ></span>
            <span
              style={{
                display: "block",
                width: "1rem",
                height: "1px",
                background:
                  showBg ? "var(--ink)" : "#fff",
              }}
            ></span>
          </span>
        </button>
      </nav>
    </header>
  );
}
