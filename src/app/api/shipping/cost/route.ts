import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

const RAJAONGKIR_API_KEY = process.env.RAJAONGKIR_API_KEY!;
const BASE_URL = "https://api.rajaongkir.com/starter";
const DEFAULT_ORIGIN = "153"; // Jakarta Selatan

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { destination, weight, courier } = body;

    if (!destination || !weight || !courier) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Try to get origin from settings if available, else use default
    let origin = DEFAULT_ORIGIN;
    try {
      const supabase = await createServiceClient();
      const { data: setting } = await supabase
        .from("settings")
        .select("value")
        .eq("key", "rajaongkir_origin")
        .single();
      
      if (setting && setting.value) {
        origin = setting.value;
      }
    } catch (e) {
      // ignore if table doesn't exist or other db error
    }

    const response = await fetch(`${BASE_URL}/cost`, {
      method: "POST",
      headers: {
        key: RAJAONGKIR_API_KEY,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        origin,
        destination,
        weight: weight.toString(),
        courier, // e.g., 'jne', 'pos', 'tiki'
      }).toString(),
    });

    const data = await response.json();

    if (data.rajaongkir.status.code !== 200) {
      throw new Error(data.rajaongkir.status.description);
    }

    return NextResponse.json(data.rajaongkir.results[0]);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
