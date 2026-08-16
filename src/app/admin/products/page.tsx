"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, Edit2, Trash2, Package } from "lucide-react";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });

  const fetchProducts = async (page = 1, searchQuery = "") => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/products?page=${page}&limit=10&search=${encodeURIComponent(searchQuery)}`);
      if (res.ok) {
        const json = await res.json();
        setProducts(json.data);
        setMeta(json.meta);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts(1, search);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchProducts(meta.page, search);
      } else {
        alert("Failed to delete product");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 600, letterSpacing: "-0.02em" }}>Products</h1>
          <p style={{ color: "var(--ink-soft)", fontSize: "0.85rem", marginTop: "0.25rem" }}>
            Manage your store's inventory and products.
          </p>
        </div>
        <Link href="/admin/products/new" className="pill solid" style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}>
          <Plus size={16} /> Add Product
        </Link>
      </div>

      <div style={{ background: "var(--surface)", borderRadius: "var(--radius-card)", border: "1px solid var(--hairline)", overflow: "hidden" }}>
        {/* Toolbar */}
        <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid var(--hairline)", display: "flex", gap: "1rem" }}>
          <form onSubmit={handleSearch} style={{ display: "flex", flex: 1, maxWidth: "24rem", position: "relative" }}>
            <Search size={16} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--ink-soft)" }} />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "0.5rem 1rem 0.5rem 2.5rem", borderRadius: "0.5rem", border: "1px solid var(--hairline)", background: "var(--background)", fontSize: "0.85rem", color: "var(--ink)", outline: "none" }}
            />
          </form>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
            <thead style={{ background: "rgba(0,0,0,0.02)", textAlign: "left" }}>
              <tr>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Product</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Category</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Price</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Stock</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Status</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ padding: "3rem", textAlign: "center", color: "var(--ink-soft)" }}>Loading...</td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: "3rem", textAlign: "center", color: "var(--ink-soft)" }}>No products found.</td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} style={{ borderTop: "1px solid var(--hairline)" }}>
                    <td style={{ padding: "1rem 1.5rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                        <div style={{ width: "3rem", height: "3rem", borderRadius: "0.5rem", overflow: "hidden", background: "var(--background)", flexShrink: 0 }}>
                          {product.images && product.images.length > 0 ? (
                            <img src={product.images[0]} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", color: "var(--ink-soft)" }}>
                              <Package size={16} />
                            </div>
                          )}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{product.name}</div>
                          <div style={{ fontSize: "0.75rem", color: "var(--ink-soft)", marginTop: "0.1rem" }}>{product.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "1rem 1.5rem" }}>{product.categories?.name || "-"}</td>
                    <td style={{ padding: "1rem 1.5rem", fontWeight: 500 }}>Rp {product.price.toLocaleString("id-ID")}</td>
                    <td style={{ padding: "1rem 1.5rem" }}>{product.stock}</td>
                    <td style={{ padding: "1rem 1.5rem" }}>
                      <span style={{ 
                        fontSize: "0.65rem", 
                        padding: "0.2rem 0.5rem", 
                        borderRadius: "1rem", 
                        background: product.status === "active" ? "rgba(76, 175, 80, 0.1)" : "rgba(158, 158, 158, 0.1)", 
                        color: product.status === "active" ? "#4caf50" : "#9e9e9e", 
                        fontWeight: 600,
                        textTransform: "uppercase"
                      }}>
                        {product.status}
                      </span>
                    </td>
                    <td style={{ padding: "1rem 1.5rem", textAlign: "right" }}>
                      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                        <Link href={`/admin/products/${product.id}`} style={{ padding: "0.5rem", borderRadius: "0.5rem", background: "rgba(0,0,0,0.03)", color: "var(--ink)", display: "inline-flex" }}>
                          <Edit2 size={14} />
                        </Link>
                        <button onClick={() => handleDelete(product.id)} style={{ padding: "0.5rem", borderRadius: "0.5rem", background: "rgba(244, 67, 54, 0.1)", color: "#f44336", border: "none", cursor: "pointer", display: "inline-flex" }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid var(--hairline)", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.85rem" }}>
          <div style={{ color: "var(--ink-soft)" }}>
            Showing {products.length} of {meta.total} products
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button 
              disabled={meta.page <= 1} 
              onClick={() => fetchProducts(meta.page - 1, search)}
              style={{ padding: "0.4rem 0.75rem", borderRadius: "0.25rem", border: "1px solid var(--hairline)", background: "var(--surface)", color: "var(--ink)", cursor: meta.page <= 1 ? "default" : "pointer", opacity: meta.page <= 1 ? 0.5 : 1 }}
            >
              Previous
            </button>
            <button 
              disabled={meta.page >= meta.totalPages} 
              onClick={() => fetchProducts(meta.page + 1, search)}
              style={{ padding: "0.4rem 0.75rem", borderRadius: "0.25rem", border: "1px solid var(--hairline)", background: "var(--surface)", color: "var(--ink)", cursor: meta.page >= meta.totalPages ? "default" : "pointer", opacity: meta.page >= meta.totalPages ? 0.5 : 1 }}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
