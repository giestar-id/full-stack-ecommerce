"use client";

import { useEffect, useState } from "react";
import { Search, Eye, Filter } from "lucide-react";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  
  // Modal State
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [newTracking, setNewTracking] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);

  const fetchOrders = async (page = 1, status = "") => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders?page=${page}&limit=10&status=${status}`);
      if (res.ok) {
        const json = await res.json();
        setOrders(json.data);
        setMeta(json.meta);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newFilter = e.target.value;
    setStatusFilter(newFilter);
    fetchOrders(1, newFilter);
  };

  const openOrderDetails = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedOrder(data);
        setNewStatus(data.status);
        setNewTracking(data.tracking_number || "");
        setIsModalOpen(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSavingStatus(true);
    
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, tracking_number: newTracking })
      });
      
      if (res.ok) {
        setIsModalOpen(false);
        fetchOrders(meta.page, statusFilter);
      } else {
        alert("Failed to update order");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSavingStatus(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING_PAYMENT": return { bg: "rgba(255, 152, 0, 0.1)", text: "#ff9800" };
      case "PAID": return { bg: "rgba(76, 175, 80, 0.1)", text: "#4caf50" };
      case "PROCESSING": return { bg: "rgba(33, 150, 243, 0.1)", text: "#2196f3" };
      case "SHIPPED": return { bg: "rgba(156, 39, 176, 0.1)", text: "#9c27b0" };
      case "COMPLETED": return { bg: "rgba(76, 175, 80, 0.1)", text: "#4caf50" };
      case "CANCELLED": return { bg: "rgba(244, 67, 54, 0.1)", text: "#f44336" };
      default: return { bg: "rgba(158, 158, 158, 0.1)", text: "#9e9e9e" };
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 600, letterSpacing: "-0.02em" }}>Orders</h1>
        <p style={{ color: "var(--ink-soft)", fontSize: "0.85rem", marginTop: "0.25rem" }}>
          Manage customer orders and fulfillments.
        </p>
      </div>

      <div style={{ background: "var(--surface)", borderRadius: "var(--radius-card)", border: "1px solid var(--hairline)", overflow: "hidden" }}>
        {/* Toolbar */}
        <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid var(--hairline)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Filter size={16} color="var(--ink-soft)" />
            <select 
              value={statusFilter}
              onChange={handleFilterChange}
              style={{ padding: "0.5rem 1rem", borderRadius: "0.5rem", border: "1px solid var(--hairline)", background: "var(--background)", fontSize: "0.85rem", color: "var(--ink)", outline: "none" }}
            >
              <option value="">All Statuses</option>
              <option value="PENDING_PAYMENT">Pending Payment</option>
              <option value="PAID">Paid</option>
              <option value="PROCESSING">Processing</option>
              <option value="SHIPPED">Shipped</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
            <thead style={{ background: "rgba(0,0,0,0.02)", textAlign: "left" }}>
              <tr>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Order No</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Date</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Customer</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Total</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)" }}>Status</th>
                <th style={{ padding: "1rem 1.5rem", fontWeight: 600, color: "var(--ink-soft)", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ padding: "3rem", textAlign: "center", color: "var(--ink-soft)" }}>Loading...</td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: "3rem", textAlign: "center", color: "var(--ink-soft)" }}>No orders found.</td>
                </tr>
              ) : (
                orders.map((order) => {
                  const colors = getStatusColor(order.status);
                  return (
                    <tr key={order.id} style={{ borderTop: "1px solid var(--hairline)" }}>
                      <td style={{ padding: "1rem 1.5rem", fontWeight: 500 }}>{order.order_number}</td>
                      <td style={{ padding: "1rem 1.5rem", color: "var(--ink-soft)" }}>{new Date(order.created_at).toLocaleDateString()}</td>
                      <td style={{ padding: "1rem 1.5rem" }}>{order.profiles?.full_name || order.profiles?.email || 'Guest'}</td>
                      <td style={{ padding: "1rem 1.5rem", fontWeight: 500 }}>Rp {order.total.toLocaleString("id-ID")}</td>
                      <td style={{ padding: "1rem 1.5rem" }}>
                        <span style={{ 
                          fontSize: "0.65rem", 
                          padding: "0.2rem 0.5rem", 
                          borderRadius: "1rem", 
                          background: colors.bg, 
                          color: colors.text, 
                          fontWeight: 600,
                          textTransform: "uppercase"
                        }}>
                          {order.status}
                        </span>
                      </td>
                      <td style={{ padding: "1rem 1.5rem", textAlign: "right" }}>
                        <button onClick={() => openOrderDetails(order.id)} style={{ padding: "0.5rem", borderRadius: "0.5rem", background: "rgba(0,0,0,0.03)", color: "var(--ink)", border: "none", cursor: "pointer", display: "inline-flex" }}>
                          <Eye size={14} />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid var(--hairline)", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.85rem" }}>
          <div style={{ color: "var(--ink-soft)" }}>
            Showing {orders.length} of {meta.total} orders
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button 
              disabled={meta.page <= 1} 
              onClick={() => fetchOrders(meta.page - 1, statusFilter)}
              style={{ padding: "0.4rem 0.75rem", borderRadius: "0.25rem", border: "1px solid var(--hairline)", background: "var(--surface)", color: "var(--ink)", cursor: meta.page <= 1 ? "default" : "pointer", opacity: meta.page <= 1 ? 0.5 : 1 }}
            >
              Previous
            </button>
            <button 
              disabled={meta.page >= meta.totalPages} 
              onClick={() => fetchOrders(meta.page + 1, statusFilter)}
              style={{ padding: "0.4rem 0.75rem", borderRadius: "0.25rem", border: "1px solid var(--hairline)", background: "var(--surface)", color: "var(--ink)", cursor: meta.page >= meta.totalPages ? "default" : "pointer", opacity: meta.page >= meta.totalPages ? 0.5 : 1 }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      {isModalOpen && selectedOrder && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}>
          <div style={{ background: "var(--background)", width: "100%", maxWidth: "48rem", maxHeight: "90vh", borderRadius: "var(--radius-card-lg)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "1.5rem", borderBottom: "1px solid var(--hairline)", display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--surface)" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 600 }}>Order Details: {selectedOrder.order_number}</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: "transparent", border: "none", fontSize: "1.5rem", cursor: "pointer", color: "var(--ink-soft)" }}>&times;</button>
            </div>
            
            <div style={{ padding: "1.5rem", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                <div style={{ background: "var(--surface)", padding: "1.25rem", borderRadius: "0.75rem", border: "1px solid var(--hairline)" }}>
                  <h3 style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--ink-soft)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.75rem" }}>Customer Info</h3>
                  <div style={{ fontSize: "0.9rem" }}>
                    <div><strong>Name:</strong> {selectedOrder.address_snapshot?.recipient_name || selectedOrder.profiles?.full_name}</div>
                    <div><strong>Email:</strong> {selectedOrder.profiles?.email}</div>
                    <div><strong>Phone:</strong> {selectedOrder.address_snapshot?.phone || "-"}</div>
                  </div>
                </div>
                
                <div style={{ background: "var(--surface)", padding: "1.25rem", borderRadius: "0.75rem", border: "1px solid var(--hairline)" }}>
                  <h3 style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--ink-soft)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.75rem" }}>Shipping Info</h3>
                  <div style={{ fontSize: "0.9rem" }}>
                    <div><strong>Courier:</strong> {selectedOrder.courier?.toUpperCase()} - {selectedOrder.courier_service}</div>
                    <div><strong>Address:</strong> {selectedOrder.address_snapshot?.detail_address}, {selectedOrder.address_snapshot?.district}, {selectedOrder.address_snapshot?.city}, {selectedOrder.address_snapshot?.province} {selectedOrder.address_snapshot?.postal_code}</div>
                  </div>
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--ink-soft)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.75rem" }}>Items</h3>
                <div style={{ border: "1px solid var(--hairline)", borderRadius: "0.75rem", overflow: "hidden" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                    <thead style={{ background: "var(--surface)", textAlign: "left", borderBottom: "1px solid var(--hairline)" }}>
                      <tr>
                        <th style={{ padding: "0.75rem 1rem", fontWeight: 500 }}>Product</th>
                        <th style={{ padding: "0.75rem 1rem", fontWeight: 500, textAlign: "right" }}>Price</th>
                        <th style={{ padding: "0.75rem 1rem", fontWeight: 500, textAlign: "center" }}>Qty</th>
                        <th style={{ padding: "0.75rem 1rem", fontWeight: 500, textAlign: "right" }}>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.order_items?.map((item: any) => (
                        <tr key={item.id} style={{ borderBottom: "1px solid var(--hairline)" }}>
                          <td style={{ padding: "0.75rem 1rem" }}>
                            <div>{item.name_snapshot}</div>
                            <div style={{ fontSize: "0.75rem", color: "var(--ink-soft)" }}>{item.size} {item.color ? `/ ${item.color}` : ""}</div>
                          </td>
                          <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>Rp {item.price_snapshot.toLocaleString("id-ID")}</td>
                          <td style={{ padding: "0.75rem 1rem", textAlign: "center" }}>{item.qty}</td>
                          <td style={{ padding: "0.75rem 1rem", textAlign: "right", fontWeight: 500 }}>Rp {(item.price_snapshot * item.qty).toLocaleString("id-ID")}</td>
                        </tr>
                      ))}
                      <tr>
                        <td colSpan={3} style={{ padding: "0.75rem 1rem", textAlign: "right", color: "var(--ink-soft)" }}>Subtotal</td>
                        <td style={{ padding: "0.75rem 1rem", textAlign: "right", fontWeight: 500 }}>Rp {selectedOrder.subtotal.toLocaleString("id-ID")}</td>
                      </tr>
                      <tr>
                        <td colSpan={3} style={{ padding: "0.75rem 1rem", textAlign: "right", color: "var(--ink-soft)" }}>Shipping Cost</td>
                        <td style={{ padding: "0.75rem 1rem", textAlign: "right", fontWeight: 500 }}>Rp {selectedOrder.shipping_cost.toLocaleString("id-ID")}</td>
                      </tr>
                      <tr style={{ background: "var(--surface)" }}>
                        <td colSpan={3} style={{ padding: "1rem", textAlign: "right", fontWeight: 600, fontSize: "1rem" }}>Total</td>
                        <td style={{ padding: "1rem", textAlign: "right", fontWeight: 600, fontSize: "1rem", color: "var(--brand)" }}>Rp {selectedOrder.total.toLocaleString("id-ID")}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Status Update Form */}
              <form onSubmit={handleUpdateOrder} style={{ background: "var(--surface)", padding: "1.25rem", borderRadius: "0.75rem", border: "1px solid var(--hairline)" }}>
                <h3 style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--ink-soft)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "1rem" }}>Update Order</h3>
                <div style={{ display: "flex", gap: "1rem", alignItems: "flex-end", flexWrap: "wrap" }}>
                  <div className="field" style={{ flex: 1, minWidth: "200px" }}>
                    <label>Order Status</label>
                    <select 
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      style={{ width: "100%", borderRadius: "0.75rem", border: "1px solid var(--hairline)", background: "var(--background)", padding: "0.75rem 1rem", fontSize: "0.875rem" }}
                    >
                      <option value="PENDING_PAYMENT">Pending Payment</option>
                      <option value="PAID">Paid</option>
                      <option value="PROCESSING">Processing</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                  <div className="field" style={{ flex: 1, minWidth: "200px" }}>
                    <label>Tracking Number (Resi)</label>
                    <input 
                      type="text" 
                      value={newTracking}
                      onChange={(e) => setNewTracking(e.target.value)}
                      placeholder="e.g. JNE123456789"
                      style={{ width: "100%", borderRadius: "0.75rem", border: "1px solid var(--hairline)", background: "var(--background)", padding: "0.75rem 1rem", fontSize: "0.875rem" }}
                    />
                  </div>
                  <button type="submit" disabled={savingStatus} className="pill solid" style={{ padding: "0.75rem 1.5rem" }}>
                    {savingStatus ? "Saving..." : "Update"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
