"use client";

import { useEffect, useState } from "react";
import { Save, Store, Truck, CreditCard } from "lucide-react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/admin/settings");
        if (res.ok) {
          const data = await res.json();
          setSettings(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        alert("Settings saved successfully!");
      } else {
        alert("Failed to save settings.");
      }
    } catch (e) {
      console.error(e);
      alert("Error saving settings.");
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  if (loading) return <div>Loading settings...</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", maxWidth: "48rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 600, letterSpacing: "-0.02em" }}>Settings</h1>
          <p style={{ color: "var(--ink-soft)", fontSize: "0.85rem", marginTop: "0.25rem" }}>
            Configure your store settings.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="pill solid"
          style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
        >
          <Save size={16} />
          {saving ? "Saving..." : "Save All"}
        </button>
      </div>

      {/* Store Profile */}
      <div
        style={{
          background: "var(--surface)",
          borderRadius: "var(--radius-card)",
          border: "1px solid var(--hairline)",
          padding: "1.5rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
          <Store size={20} />
          <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>Store Profile</h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div className="field">
            <label>Store Name</label>
            <input
              type="text"
              value={settings.store_name || ""}
              onChange={(e) => updateSetting("store_name", e.target.value)}
              placeholder="Giestar Fashion"
            />
          </div>
          <div className="field">
            <label>Store Description</label>
            <textarea
              rows={3}
              value={settings.store_description || ""}
              onChange={(e) => updateSetting("store_description", e.target.value)}
              placeholder="Premium fashion e-commerce..."
            ></textarea>
          </div>
          <div className="field-row">
            <div className="field" style={{ flex: 1 }}>
              <label>Contact Email</label>
              <input
                type="email"
                value={settings.store_email || ""}
                onChange={(e) => updateSetting("store_email", e.target.value)}
                placeholder="hello@giestar.com"
              />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Contact Phone</label>
              <input
                type="text"
                value={settings.store_phone || ""}
                onChange={(e) => updateSetting("store_phone", e.target.value)}
                placeholder="0812-3456-7890"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Shipping Configuration */}
      <div
        style={{
          background: "var(--surface)",
          borderRadius: "var(--radius-card)",
          border: "1px solid var(--hairline)",
          padding: "1.5rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
          <Truck size={20} />
          <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>Shipping Configuration</h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div className="field">
            <label>RajaOngkir Origin City ID</label>
            <input
              type="text"
              value={settings.rajaongkir_origin || ""}
              onChange={(e) => updateSetting("rajaongkir_origin", e.target.value)}
              placeholder="153 (Jakarta Selatan)"
            />
            <span style={{ fontSize: "0.75rem", color: "var(--ink-soft)", marginTop: "0.25rem", display: "block" }}>
              City ID from RajaOngkir used as the shipping origin for cost calculations.
            </span>
          </div>
          <div className="field">
            <label>Default Product Weight (gram)</label>
            <input
              type="number"
              value={settings.default_product_weight || ""}
              onChange={(e) => updateSetting("default_product_weight", e.target.value)}
              placeholder="1000"
            />
          </div>
        </div>
      </div>

      {/* Payment Configuration */}
      <div
        style={{
          background: "var(--surface)",
          borderRadius: "var(--radius-card)",
          border: "1px solid var(--hairline)",
          padding: "1.5rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
          <CreditCard size={20} />
          <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>Payment Configuration</h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div
            style={{
              padding: "1rem",
              borderRadius: "0.75rem",
              background: "rgba(76, 175, 80, 0.05)",
              border: "1px solid rgba(76, 175, 80, 0.15)",
              fontSize: "0.85rem",
              color: "var(--ink-soft)",
            }}
          >
            <strong style={{ color: "var(--ink)" }}>Midtrans</strong> payment gateway is configured via environment
            variables. To change keys, update <code>.env.local</code> and restart the application.
          </div>

          <div className="field-row">
            <div className="field" style={{ flex: 1 }}>
              <label>Midtrans Mode</label>
              <input
                type="text"
                value={process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true" ? "Production" : "Sandbox"}
                disabled
                style={{ background: "var(--background)", opacity: 0.7 }}
              />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Client Key (masked)</label>
              <input
                type="text"
                value={
                  process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY
                    ? "••••" + process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY.slice(-6)
                    : "Not configured"
                }
                disabled
                style={{ background: "var(--background)", opacity: 0.7 }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
