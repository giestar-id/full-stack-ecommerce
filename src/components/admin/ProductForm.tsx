"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";

export function ProductForm({ initialData, categories }: { initialData?: any, categories: any[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    price: 0,
    weight_gram: 1000,
    stock: 0,
    category_id: "",
    status: "active",
    images: [] as string[]
  });

  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        slug: initialData.slug || "",
        description: initialData.description || "",
        price: initialData.price || 0,
        weight_gram: initialData.weight_gram || 1000,
        stock: initialData.stock || 0,
        category_id: initialData.category_id || "",
        status: initialData.status || "active",
        images: initialData.images || []
      });
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const isEdit = !!initialData?.id;
      const url = isEdit ? `/api/admin/products/${initialData.id}` : `/api/admin/products`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        router.push("/admin/products");
      } else {
        const error = await res.json();
        alert("Failed to save product: " + error.error);
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while saving.");
    } finally {
      setLoading(false);
    }
  };

  const addImage = () => {
    if (!imageUrl.trim()) return;
    setFormData(prev => ({ ...prev, images: [...prev.images, imageUrl] }));
    setImageUrl("");
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", maxWidth: "48rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <Link href="/admin/products" style={{ display: "grid", placeItems: "center", width: "2rem", height: "2rem", borderRadius: "0.5rem", background: "var(--surface)", border: "1px solid var(--hairline)", color: "var(--ink)", textDecoration: "none" }}>
          <ArrowLeft size={16} />
        </Link>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 600, letterSpacing: "-0.02em" }}>
          {initialData ? "Edit Product" : "Add New Product"}
        </h1>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        
        <div style={{ background: "var(--surface)", borderRadius: "var(--radius-card)", border: "1px solid var(--hairline)", padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1.5rem" }}>Basic Information</h2>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div className="field">
              <label>Product Name *</label>
              <input 
                type="text" 
                required 
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="e.g. Classic White T-Shirt"
              />
            </div>
            
            <div className="field-row">
              <div className="field" style={{ flex: 1 }}>
                <label>Slug</label>
                <input 
                  type="text" 
                  value={formData.slug} 
                  onChange={(e) => setFormData({...formData, slug: e.target.value})}
                  placeholder="classic-white-tshirt (auto-generated if empty)"
                />
              </div>
              <div className="field" style={{ flex: 1 }}>
                <label>Category *</label>
                <select 
                  required 
                  value={formData.category_id}
                  onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                  style={{ width: "100%", borderRadius: "0.75rem", border: "1px solid var(--hairline)", background: "var(--background)", padding: "0.75rem 1rem", fontSize: "0.875rem", fontFamily: "inherit" }}
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label>Description</label>
              <textarea 
                rows={5} 
                value={formData.description} 
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Describe the product..."
              ></textarea>
            </div>
          </div>
        </div>

        <div style={{ background: "var(--surface)", borderRadius: "var(--radius-card)", border: "1px solid var(--hairline)", padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1.5rem" }}>Pricing & Inventory</h2>
          
          <div className="field-row">
            <div className="field" style={{ flex: 1 }}>
              <label>Price (Rp) *</label>
              <input 
                type="number" 
                required 
                min="0"
                value={formData.price} 
                onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
              />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Stock *</label>
              <input 
                type="number" 
                required 
                min="0"
                value={formData.stock} 
                onChange={(e) => setFormData({...formData, stock: Number(e.target.value)})}
              />
            </div>
          </div>

          <div className="field-row" style={{ marginTop: "1.25rem" }}>
            <div className="field" style={{ flex: 1 }}>
              <label>Weight (gram) *</label>
              <input 
                type="number" 
                required 
                min="1"
                value={formData.weight_gram} 
                onChange={(e) => setFormData({...formData, weight_gram: Number(e.target.value)})}
              />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Status</label>
              <select 
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
                style={{ width: "100%", borderRadius: "0.75rem", border: "1px solid var(--hairline)", background: "var(--background)", padding: "0.75rem 1rem", fontSize: "0.875rem", fontFamily: "inherit" }}
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
        </div>

        <div style={{ background: "var(--surface)", borderRadius: "var(--radius-card)", border: "1px solid var(--hairline)", padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1.5rem" }}>Images</h2>
          
          <div className="field" style={{ marginBottom: "1.5rem" }}>
            <label>Add Image URL (Note: In a real app you would upload to storage)</label>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <input 
                type="text" 
                value={imageUrl} 
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                style={{ flex: 1 }}
              />
              <button 
                type="button" 
                onClick={addImage}
                style={{ padding: "0 1.5rem", borderRadius: "0.75rem", background: "var(--ink)", color: "#fff", border: "none", cursor: "pointer", fontWeight: 500 }}
              >
                Add
              </button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: "1rem" }}>
            {formData.images.map((img, i) => (
              <div key={i} style={{ position: "relative", aspectRatio: "1", borderRadius: "0.5rem", overflow: "hidden", background: "var(--background)", border: "1px solid var(--hairline)" }}>
                <img src={img} alt={`Product ${i}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <button 
                  type="button"
                  onClick={() => removeImage(i)}
                  style={{ position: "absolute", top: "0.25rem", right: "0.25rem", width: "1.5rem", height: "1.5rem", borderRadius: "50%", background: "rgba(255,255,255,0.9)", color: "var(--accent-red)", border: "none", cursor: "pointer", display: "grid", placeItems: "center", fontSize: "0.75rem" }}
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem" }}>
          <Link href="/admin/products" className="pill" style={{ textDecoration: "none", border: "1px solid var(--hairline)", background: "var(--surface)", color: "var(--ink)" }}>
            Cancel
          </Link>
          <button type="submit" disabled={loading} className="pill solid" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Save size={16} />
            {loading ? "Saving..." : "Save Product"}
          </button>
        </div>

      </form>
    </div>
  );
}
