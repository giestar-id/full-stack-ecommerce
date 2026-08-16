"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchAddresses() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", user.id);

      if (data) setAddresses(data);
      setLoading(false);
    }
    fetchAddresses();
  }, [supabase]);

  if (loading) return <div>Loading addresses...</div>;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 500 }}>Saved Addresses</h2>
        <button className="pill solid" style={{ fontSize: "0.75rem", padding: "0.4rem 1rem" }}>Add New</button>
      </div>
      
      {addresses.length === 0 ? (
        <div style={{ padding: "3rem", textAlign: "center", background: "var(--surface)", borderRadius: "var(--radius-card)" }}>
          <p style={{ color: "var(--ink-soft)" }}>You haven't saved any addresses yet.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(16rem, 1fr))", gap: "1rem" }}>
          {addresses.map((addr) => (
            <div key={addr.id} style={{ border: "1px solid var(--hairline)", borderRadius: "var(--radius-card)", padding: "1.25rem" }}>
              <div style={{ fontWeight: 500, marginBottom: "0.25rem" }}>{addr.recipient_name}</div>
              <div style={{ fontSize: "0.85rem", color: "var(--ink-soft)", marginBottom: "0.5rem" }}>{addr.phone}</div>
              <p style={{ fontSize: "0.85rem", lineHeight: 1.5 }}>
                {addr.detail_address}<br/>
                {addr.district}, {addr.city}<br/>
                {addr.province}, {addr.postal_code}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
