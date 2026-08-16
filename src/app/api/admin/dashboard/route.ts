import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    // Check if user is admin (service role or via auth check)
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: adminCheck } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (adminCheck?.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Fetch Stats
    // 1. Total Revenue (PAID, PROCESSING, SHIPPED, COMPLETED)
    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select("total, status")
      .in("status", ["PAID", "PROCESSING", "SHIPPED", "COMPLETED"]);

    if (ordersError) throw ordersError;
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);

    // 2. Active Orders (PAID, PROCESSING, SHIPPED)
    const activeOrders = orders.filter(o => ["PAID", "PROCESSING", "SHIPPED"].includes(o.status)).length;

    // 3. Total Products
    const { count: totalProducts, error: productsError } = await supabase
      .from("products")
      .select("*", { count: "exact", head: true });
    
    if (productsError) throw productsError;

    // 4. Total Customers (role = USER)
    const { count: totalCustomers, error: customersError } = await supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "USER");

    if (customersError) throw customersError;

    // Recent Orders
    const { data: recentOrders, error: recentError } = await supabase
      .from("orders")
      .select(`
        id,
        order_number,
        total,
        status,
        created_at,
        profiles:user_id (
          full_name,
          email
        )
      `)
      .order("created_at", { ascending: false })
      .limit(5);

    if (recentError) throw recentError;

    return NextResponse.json({
      stats: {
        totalRevenue,
        activeOrders,
        totalProducts: totalProducts || 0,
        totalCustomers: totalCustomers || 0,
      },
      recentOrders: recentOrders.map((o: any) => ({
        id: o.id,
        orderNumber: o.order_number,
        customer: o.profiles?.full_name || o.profiles?.email || 'Guest',
        date: o.created_at,
        total: o.total,
        status: o.status
      }))
    });
  } catch (err: any) {
    console.error("Admin Dashboard API Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
