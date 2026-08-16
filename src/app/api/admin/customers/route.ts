import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();

    // Auth Check
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: adminCheck } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (adminCheck?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("profiles")
      .select("*", { count: "exact" })
      .eq("role", "USER");

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    const { data, count, error } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw error;

    // For each customer, get their order count
    const customerIds = (data || []).map((c: any) => c.id);
    let orderCounts: Record<string, number> = {};

    if (customerIds.length > 0) {
      const { data: orders } = await supabase
        .from("orders")
        .select("user_id")
        .in("user_id", customerIds);

      if (orders) {
        for (const order of orders) {
          orderCounts[order.user_id] = (orderCounts[order.user_id] || 0) + 1;
        }
      }
    }

    const enrichedData = (data || []).map((c: any) => ({
      ...c,
      order_count: orderCounts[c.id] || 0,
    }));

    return NextResponse.json({
      data: enrichedData,
      meta: {
        total: count,
        page,
        limit,
        totalPages: count ? Math.ceil(count / limit) : 0,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
