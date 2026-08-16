"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName, sort_order: categories.length })
      });
      if (res.ok) {
        setNewName("");
        fetchCategories();
      } else {
        alert("Failed to create category");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category? Make sure no products are using it.")) return;
    
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchCategories();
      } else {
        alert("Failed to delete category");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", maxWidth: "48rem" }}>
      <div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 600, letterSpacing: "-0.02em" }}>Categories</h1>
        <p style={{ color: "var(--ink-soft)", fontSize: "0.85rem", marginTop: "0.25rem" }}>
          Manage product categories.
        </p>
      </div>

      <div style={{ background: "var(--surface)", borderRadius: "var(--radius-card)", border: "1px solid var(--hairline)", padding: "1.5rem" }}>
        <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1rem" }}>Add New Category</h3>
        <form onSubmit={handleCreate} style={{ display: "flex", gap: "1rem" }}>
          <input 
            type="text" 
            placeholder="Category Name" 
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
            style={{ flex: 1, padding: "0.75rem 1rem", borderRadius: "0.75rem", border: "1px solid var(--hairline)", background: "var(--background)", fontSize: "0.875rem" }}
          />
          <button type="submit" disabled={creating} className="pill solid" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Plus size={16} /> {creating ? "Adding..." : "Add"}
          </button>
        </form>
      </div>

      <div style={{ background: "var(--surface)", borderRadius: "var(--radius-card)", border: "1px solid var(--hairline)", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
          <thead style={{ background: "rgba(0,0,0,0.02)", textAlign: "left" }}>
            <tr>
              <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Name</th>
              <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Slug</th>
              <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Sort Order</th>
              <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} style={{ padding: "3rem", textAlign: "center", color: "var(--ink-soft)" }}>Loading...</td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: "3rem", textAlign: "center", color: "var(--ink-soft)" }}>No categories found.</td>
              </tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat.id} style={{ borderTop: "1px solid var(--hairline)" }}>
                  <td style={{ padding: "1rem 1.5rem", fontWeight: 500 }}>{cat.name}</td>
                  <td style={{ padding: "1rem 1.5rem", color: "var(--ink-soft)" }}>{cat.slug}</td>
                  <td style={{ padding: "1rem 1.5rem" }}>{cat.sort_order}</td>
                  <td style={{ padding: "1rem 1.5rem", textAlign: "right" }}>
                    <button onClick={() => handleDelete(cat.id)} style={{ padding: "0.5rem", borderRadius: "0.5rem", background: "rgba(244, 67, 54, 0.1)", color: "#f44336", border: "none", cursor: "pointer", display: "inline-flex" }}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
