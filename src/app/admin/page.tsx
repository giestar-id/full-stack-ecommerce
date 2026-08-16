"use client";

import { useEffect, useState } from "react";
import { Package, TrendingUp, Users, ShoppingBag, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const dummyData = [
  { name: 'Mon', revenue: 4000 },
  { name: 'Tue', revenue: 3000 },
  { name: 'Wed', revenue: 2000 },
  { name: 'Thu', revenue: 2780 },
  { name: 'Fri', revenue: 1890 },
  { name: 'Sat', revenue: 2390 },
  { name: 'Sun', revenue: 3490 },
];

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/admin/dashboard");
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return <div>Loading dashboard...</div>;
  }

  const stats = [
    { name: "Total Revenue", value: `Rp ${(data?.stats?.totalRevenue || 0).toLocaleString("id-ID")}`, icon: <TrendingUp size={24} />, trend: "+12.5%" },
    { name: "Active Orders", value: data?.stats?.activeOrders || 0, icon: <ShoppingBag size={24} />, trend: "+5.2%" },
    { name: "Total Products", value: data?.stats?.totalProducts || 0, icon: <Package size={24} />, trend: "0%" },
    { name: "Total Customers", value: data?.stats?.totalCustomers || 0, icon: <Users size={24} />, trend: "+18.1%" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 600, letterSpacing: "-0.02em" }}>Dashboard Overview</h1>
        <p style={{ color: "var(--ink-soft)", fontSize: "0.85rem", marginTop: "0.25rem" }}>
          Welcome back, here's what's happening with your store today.
        </p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.5rem" }}>
        {stats.map((stat, i) => (
          <div
            key={i}
            style={{
              background: "var(--surface)",
              borderRadius: "var(--radius-card)",
              padding: "1.5rem",
              border: "1px solid var(--hairline)",
              display: "flex",
              flexDirection: "column",
              gap: "1rem"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div
                style={{
                  width: "2.5rem",
                  height: "2.5rem",
                  borderRadius: "0.5rem",
                  background: "var(--background)",
                  display: "grid",
                  placeItems: "center",
                  color: "var(--ink)",
                }}
              >
                {stat.icon}
              </div>
              <span style={{ fontSize: "0.75rem", fontWeight: 600, color: stat.trend.startsWith("+") ? "var(--accent-teal)" : "var(--ink-soft)" }}>
                {stat.trend}
              </span>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--ink-soft)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                {stat.name}
              </div>
              <div style={{ fontSize: "1.5rem", fontWeight: 600, marginTop: "0.25rem" }}>
                {stat.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts & Tables Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1.5rem" }}>
        {/* Chart (Mocked for now) */}
        <div style={{ background: "var(--surface)", borderRadius: "var(--radius-card)", padding: "1.5rem", border: "1px solid var(--hairline)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>Revenue Over Time</h3>
            <select style={{ padding: "0.25rem 0.5rem", borderRadius: "0.25rem", border: "1px solid var(--hairline)", fontSize: "0.75rem", background: "var(--background)" }}>
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>This Year</option>
            </select>
          </div>
          <div style={{ height: "300px", width: "100%" }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dummyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--hairline)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--ink-soft)' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--ink-soft)' }} dx={-10} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ color: 'var(--ink-soft)' }}
                />
                <Line type="monotone" dataKey="revenue" stroke="var(--ink)" strokeWidth={2} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Orders */}
        <div style={{ background: "var(--surface)", borderRadius: "var(--radius-card)", padding: "1.5rem", border: "1px solid var(--hairline)", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>Recent Orders</h3>
            <Link href="/admin/orders" style={{ fontSize: "0.75rem", color: "var(--brand)", textDecoration: "none", display: "flex", alignItems: "center", gap: "0.25rem" }}>
              View All <ArrowUpRight size={14} />
            </Link>
          </div>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", flex: 1 }}>
            {data?.recentOrders?.length === 0 ? (
              <div style={{ flex: 1, display: "grid", placeItems: "center", color: "var(--ink-soft)", fontSize: "0.85rem" }}>
                No recent orders
              </div>
            ) : (
              data?.recentOrders?.map((order: any) => (
                <div key={order.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "1rem", borderBottom: "1px solid var(--hairline)" }}>
                  <div>
                    <div style={{ fontSize: "0.85rem", fontWeight: 500 }}>{order.orderNumber}</div>
                    <div style={{ fontSize: "0.7rem", color: "var(--ink-soft)" }}>{order.customer}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "0.85rem", fontWeight: 500 }}>Rp {order.total.toLocaleString("id-ID")}</div>
                    <div style={{ fontSize: "0.6rem", padding: "0.2rem 0.4rem", borderRadius: "0.25rem", background: "rgba(0,0,0,0.05)", display: "inline-block", marginTop: "0.25rem", fontWeight: 600 }}>
                      {order.status}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
