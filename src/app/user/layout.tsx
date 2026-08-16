"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/Navbar";

export default function UserLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const links = [
    { href: "/user/profile", label: "Profile" },
    { href: "/user/addresses", label: "Addresses" },
    { href: "/user/orders", label: "Orders History" },
  ];

  return (
    <main style={{ padding: 0, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar onOpenMenu={() => {}} />
      
      <div style={{ flex: 1, padding: "7rem 1.5rem 3rem", maxWidth: "72rem", margin: "0 auto", width: "100%" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 500, letterSpacing: "-0.02em", marginBottom: "2rem" }}>
          My Account
        </h1>

        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "2rem" }}>
          {/* Desktop uses grid 250px 1fr, handled roughly via media queries usually, here we use flex on large screens */}
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            
            {/* Nav Tabs */}
            <nav style={{ display: "flex", gap: "1rem", overflowX: "auto", borderBottom: "1px solid var(--hairline)", paddingBottom: "0.5rem" }}>
              {links.map((link) => {
                const active = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    style={{
                      padding: "0.5rem 1rem",
                      fontSize: "0.875rem",
                      fontWeight: active ? 600 : 400,
                      color: active ? "var(--ink)" : "var(--ink-soft)",
                      textDecoration: "none",
                      borderBottom: active ? "2px solid var(--ink)" : "2px solid transparent",
                      whiteSpace: "nowrap"
                    }}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Content Area */}
            <div style={{ minHeight: "50vh" }}>
              {children}
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}
