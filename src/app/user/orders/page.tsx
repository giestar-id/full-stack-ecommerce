"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchOrders() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (*)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (data) {
        setOrders(data);
      }
      setLoading(false);
    }
    fetchOrders();
  }, [supabase]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING_PAYMENT": return <span style={{ background: "rgba(255, 152, 0, 0.1)", color: "#ff9800", padding: "0.25rem 0.5rem", borderRadius: "0.5rem", fontSize: "0.65rem", fontWeight: 600 }}>AWAITING PAYMENT</span>;
      case "PAID": return <span style={{ background: "rgba(76, 175, 80, 0.1)", color: "#4caf50", padding: "0.25rem 0.5rem", borderRadius: "0.5rem", fontSize: "0.65rem", fontWeight: 600 }}>PAID</span>;
      case "PROCESSING": return <span style={{ background: "rgba(33, 150, 243, 0.1)", color: "#2196f3", padding: "0.25rem 0.5rem", borderRadius: "0.5rem", fontSize: "0.65rem", fontWeight: 600 }}>PROCESSING</span>;
      case "SHIPPED": return <span style={{ background: "rgba(156, 39, 176, 0.1)", color: "#9c27b0", padding: "0.25rem 0.5rem", borderRadius: "0.5rem", fontSize: "0.65rem", fontWeight: 600 }}>SHIPPED</span>;
      case "COMPLETED": return <span style={{ background: "rgba(76, 175, 80, 0.1)", color: "#4caf50", padding: "0.25rem 0.5rem", borderRadius: "0.5rem", fontSize: "0.65rem", fontWeight: 600 }}>COMPLETED</span>;
      case "CANCELLED": return <span style={{ background: "rgba(244, 67, 54, 0.1)", color: "#f44336", padding: "0.25rem 0.5rem", borderRadius: "0.5rem", fontSize: "0.65rem", fontWeight: 600 }}>CANCELLED</span>;
      default: return <span>{status}</span>;
    }
  };

  if (loading) return <div>Loading orders...</div>;

  return (
    <div>
      <h2 style={{ fontSize: "1.5rem", fontWeight: 500, marginBottom: "1.5rem" }}>Orders History</h2>
      
      {orders.length === 0 ? (
        <div style={{ padding: "3rem", textAlign: "center", background: "var(--surface)", borderRadius: "var(--radius-card)" }}>
          <p style={{ color: "var(--ink-soft)" }}>You haven't placed any orders yet.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {orders.map((order) => (
            <div key={order.id} style={{ border: "1px solid var(--hairline)", borderRadius: "var(--radius-card)", padding: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--hairline)", paddingBottom: "1rem", marginBottom: "1rem" }}>
                <div>
                  <div style={{ fontSize: "0.75rem", color: "var(--ink-soft)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Order Number</div>
                  <div style={{ fontWeight: 500 }}>{order.order_number}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--ink-soft)", marginTop: "0.25rem" }}>
                    {new Date(order.created_at).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  {getStatusBadge(order.status)}
                </div>
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {order.order_items.map((item: any) => (
                  <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: "0.85rem" }}>{item.name_snapshot}</div>
                      <div style={{ fontSize: "0.7rem", color: "var(--ink-soft)" }}>
                        {item.size} {item.color ? `/ ${item.color}` : ""} &times; {item.qty}
                      </div>
                    </div>
                    <div style={{ fontWeight: 500, fontSize: "0.85rem" }}>
                      Rp {(item.price_snapshot * item.qty).toLocaleString("id-ID")}
                    </div>
                  </div>
                ))}
              </div>
              
              <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid var(--hairline)", paddingTop: "1rem", marginTop: "1rem", fontWeight: 500 }}>
                <span>Total</span>
                <span>Rp {order.total.toLocaleString("id-ID")}</span>
              </div>
              
              {order.tracking_number && (
                <div style={{ marginTop: "1rem", padding: "0.75rem", background: "var(--surface)", borderRadius: "0.5rem", fontSize: "0.8rem" }}>
                  <span style={{ color: "var(--ink-soft)", marginRight: "0.5rem" }}>Tracking ({order.courier.toUpperCase()}):</span>
                  <strong style={{ letterSpacing: "0.05em" }}>{order.tracking_number}</strong>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
