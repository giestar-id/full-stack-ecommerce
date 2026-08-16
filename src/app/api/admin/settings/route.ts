import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: adminCheck } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (adminCheck?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { data, error } = await supabase
      .from("settings")
      .select("*");

    if (error) throw error;

    // Convert to key-value object
    const settings: Record<string, string> = {};
    (data || []).forEach((s: any) => {
      settings[s.key] = s.value;
    });

    return NextResponse.json(settings);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: adminCheck } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (adminCheck?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await request.json();
    // body is { key: value, key: value, ... }

    for (const [key, value] of Object.entries(body)) {
      await supabase
        .from("settings")
        .upsert(
          { key, value: value as string },
          { onConflict: "key" }
        );
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
