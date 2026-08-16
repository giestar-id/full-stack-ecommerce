"use client";

import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });

  const fetchCustomers = async (page = 1, searchQuery = "") => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/customers?page=${page}&limit=10&search=${encodeURIComponent(searchQuery)}`
      );
      if (res.ok) {
        const json = await res.json();
        setCustomers(json.data);
        setMeta(json.meta);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCustomers(1, search);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 600, letterSpacing: "-0.02em" }}>Customers</h1>
        <p style={{ color: "var(--ink-soft)", fontSize: "0.85rem", marginTop: "0.25rem" }}>
          View and manage registered customers.
        </p>
      </div>

      <div
        style={{
          background: "var(--surface)",
          borderRadius: "var(--radius-card)",
          border: "1px solid var(--hairline)",
          overflow: "hidden",
        }}
      >
        {/* Toolbar */}
        <div
          style={{
            padding: "1rem 1.5rem",
            borderBottom: "1px solid var(--hairline)",
            display: "flex",
            gap: "1rem",
          }}
        >
          <form
            onSubmit={handleSearch}
            style={{ display: "flex", flex: 1, maxWidth: "24rem", position: "relative" }}
          >
            <Search
              size={16}
              style={{
                position: "absolute",
                left: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--ink-soft)",
              }}
            />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "0.5rem 1rem 0.5rem 2.5rem",
                borderRadius: "0.5rem",
                border: "1px solid var(--hairline)",
                background: "var(--background)",
                fontSize: "0.85rem",
                color: "var(--ink)",
                outline: "none",
              }}
            />
          </form>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
            <thead style={{ background: "rgba(0,0,0,0.02)", textAlign: "left" }}>
              <tr>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Customer</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Email</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Phone</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Orders</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Joined</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ padding: "3rem", textAlign: "center", color: "var(--ink-soft)" }}>
                    Loading...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: "3rem", textAlign: "center", color: "var(--ink-soft)" }}>
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} style={{ borderTop: "1px solid var(--hairline)" }}>
                    <td style={{ padding: "1rem 1.5rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <div
                          style={{
                            width: "2.25rem",
                            height: "2.25rem",
                            borderRadius: "50%",
                            background: "var(--ink)",
                            color: "#fff",
                            display: "grid",
                            placeItems: "center",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            flexShrink: 0,
                          }}
                        >
                          {(c.full_name || c.email || "?").charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 500 }}>{c.full_name || "—"}</span>
                      </div>
                    </td>
                    <td style={{ padding: "1rem 1.5rem", color: "var(--ink-soft)" }}>{c.email}</td>
                    <td style={{ padding: "1rem 1.5rem" }}>{c.phone || "—"}</td>
                    <td style={{ padding: "1rem 1.5rem" }}>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          padding: "0.2rem 0.6rem",
                          borderRadius: "1rem",
                          background: "rgba(0,0,0,0.04)",
                          fontWeight: 600,
                        }}
                      >
                        {c.order_count}
                      </span>
                    </td>
                    <td style={{ padding: "1rem 1.5rem", color: "var(--ink-soft)" }}>
                      {new Date(c.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div
          style={{
            padding: "1rem 1.5rem",
            borderTop: "1px solid var(--hairline)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "0.85rem",
          }}
        >
          <div style={{ color: "var(--ink-soft)" }}>
            Showing {customers.length} of {meta.total} customers
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              disabled={meta.page <= 1}
              onClick={() => fetchCustomers(meta.page - 1, search)}
              style={{
                padding: "0.4rem 0.75rem",
                borderRadius: "0.25rem",
                border: "1px solid var(--hairline)",
                background: "var(--surface)",
                color: "var(--ink)",
                cursor: meta.page <= 1 ? "default" : "pointer",
                opacity: meta.page <= 1 ? 0.5 : 1,
              }}
            >
              Previous
            </button>
            <button
              disabled={meta.page >= meta.totalPages}
              onClick={() => fetchCustomers(meta.page + 1, search)}
              style={{
                padding: "0.4rem 0.75rem",
                borderRadius: "0.25rem",
                border: "1px solid var(--hairline)",
                background: "var(--surface)",
                color: "var(--ink)",
                cursor: meta.page >= meta.totalPages ? "default" : "pointer",
                opacity: meta.page >= meta.totalPages ? 0.5 : 1,
              }}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
