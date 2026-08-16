import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    
    const { data: adminCheck } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (adminCheck?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { data, error } = await supabase
      .from("orders")
      .select(`
        *,
        order_items (*),
        profiles:user_id (full_name, email, phone)
      `)
      .eq("id", id)
      .single();

    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    
    const { data: adminCheck } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (adminCheck?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await request.json();
    const { status, tracking_number } = body;
    
    // Update order
    const { data, error } = await supabase
      .from("orders")
      .update({
        status,
        tracking_number
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    // Log status history
    await supabase
      .from("order_status_history")
      .insert({
        order_id: id,
        to_status: status,
        note: tracking_number ? `Tracking added: ${tracking_number}` : `Status updated manually by admin`
      });

    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
