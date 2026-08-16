"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { LayoutDashboard, Package, ShoppingBag, FolderTree, LogOut, Settings, Users } from "lucide-react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isAdmin, isLoading, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  // Basic route protection for admin
  useEffect(() => {
    if (!isLoading && !isAdmin) {
      router.replace("/");
    }
  }, [isAdmin, isLoading, router]);

  if (isLoading || !isAdmin) {
    return (
      <div style={{ height: "100vh", display: "grid", placeItems: "center" }}>
        <p style={{ color: "var(--ink-soft)" }}>Checking permissions...</p>
      </div>
    );
  }

  const menu = [
    { name: "Overview", href: "/admin", icon: <LayoutDashboard size={18} /> },
    { name: "Orders", href: "/admin/orders", icon: <ShoppingBag size={18} /> },
    { name: "Products", href: "/admin/products", icon: <Package size={18} /> },
    { name: "Categories", href: "/admin/categories", icon: <FolderTree size={18} /> },
    { name: "Customers", href: "/admin/customers", icon: <Users size={18} /> },
    { name: "Settings", href: "/admin/settings", icon: <Settings size={18} /> },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--background)", color: "var(--ink)" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: "16rem",
          background: "var(--surface)",
          borderRight: "1px solid var(--hairline)",
          display: "flex",
          flexDirection: "column",
          position: "sticky",
          top: 0,
          height: "100vh",
        }}
      >
        <div style={{ padding: "2rem 1.5rem" }}>
          <Link href="/" style={{ textDecoration: "none", color: "inherit", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ fontSize: "1.25rem", fontWeight: 600, letterSpacing: "-0.02em" }}>Giestar</span>
            <span style={{ fontSize: "0.6rem", background: "var(--brand)", color: "#fff", padding: "0.2rem 0.5rem", borderRadius: "1rem", fontWeight: 600 }}>ADMIN</span>
          </Link>
        </div>

        <nav style={{ flex: 1, padding: "0 1rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          {menu.map((item) => {
            const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== "/admin");
            return (
              <Link
                key={item.name}
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.75rem 1rem",
                  borderRadius: "var(--radius-pill)",
                  textDecoration: "none",
                  color: isActive ? "#fff" : "var(--ink-soft)",
                  background: isActive ? "var(--ink)" : "transparent",
                  fontSize: "0.85rem",
                  fontWeight: isActive ? 500 : 400,
                  transition: "all 0.2s ease"
                }}
              >
                {item.icon}
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: "1.5rem 1rem" }}>
          <button
            onClick={() => signOut()}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              width: "100%",
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-pill)",
              border: "none",
              background: "transparent",
              color: "var(--accent-red, #ef4444)",
              cursor: "pointer",
              fontSize: "0.85rem",
              textAlign: "left"
            }}
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Header */}
        <header
          style={{
            height: "4rem",
            background: "var(--surface)",
            borderBottom: "1px solid var(--hairline)",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            padding: "0 2rem",
            position: "sticky",
            top: 0,
            zIndex: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span style={{ fontSize: "0.85rem", color: "var(--ink-soft)" }}>{user?.email}</span>
            <div
              style={{
                width: "2rem",
                height: "2rem",
                borderRadius: "50%",
                background: "var(--ink)",
                color: "#fff",
                display: "grid",
                placeItems: "center",
                fontSize: "0.75rem",
                fontWeight: 600,
              }}
            >
              {user?.email?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div style={{ padding: "2rem", flex: 1, overflowY: "auto" }}>
          {children}
        </div>
      </main>
    </div>
  );
}
