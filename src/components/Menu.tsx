"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";

export function Menu({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const { totalItems } = useCart();
  const pathname = usePathname();

  function isActive(path: string) {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  }

  useEffect(() => {
    if (!listRef.current) return;
    const items = listRef.current.querySelectorAll("li");
    items.forEach((li, i) => {
      li.classList.remove("in");
      if (isOpen) {
        setTimeout(() => li.classList.add("in"), 120 + i * 70);
      }
    });
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.documentElement.classList.add("scroll-lock");
    } else {
      document.documentElement.classList.remove("scroll-lock");
    }
    return () => {
      document.documentElement.classList.remove("scroll-lock");
    };
  }, [isOpen]);

  return (
    <div
      className={`menu${isOpen ? " open" : ""}`}
      id="menu"
      aria-hidden={!isOpen}
    >
      <div className="menu-backdrop" onClick={onClose}></div>
      <div className="menu-panel">
        <div className="menu-inner">
          <div className="menu-top">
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
              <span>Giestar</span>
            </div>
            <button
              className="menu-close"
              onClick={onClose}
              aria-label="Close menu"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <ul className="menu-links" ref={listRef}>
            <li>
              <Link
                href="/"
                onClick={onClose}
                style={{
                  opacity: isActive("/") ? 1 : 0.7,
                  borderBottom: isActive("/") ? "2px solid var(--brand-light)" : "2px solid transparent",
                  display: "inline-block",
                  paddingBottom: "0.15em",
                }}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/products"
                onClick={onClose}
                style={{
                  opacity: isActive("/products") ? 1 : 0.7,
                  borderBottom: isActive("/products") ? "2px solid var(--brand-light)" : "2px solid transparent",
                  display: "inline-block",
                  paddingBottom: "0.15em",
                }}
              >
                Shop
              </Link>
            </li>
            <li>
              <Link
                href="/orders"
                onClick={onClose}
                style={{
                  opacity: isActive("/orders") ? 1 : 0.7,
                  borderBottom: isActive("/orders") ? "2px solid var(--brand-light)" : "2px solid transparent",
                  display: "inline-block",
                  paddingBottom: "0.15em",
                }}
              >
                Orders
              </Link>
            </li>

          </ul>
        </div>
      </div>
    </div>
  );
}
