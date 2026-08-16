import { NextResponse } from "next/server";

const RAJAONGKIR_API_KEY = process.env.RAJAONGKIR_API_KEY!;
const BASE_URL = "https://api.rajaongkir.com/starter";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type"); // 'province' or 'city'
    const provinceId = searchParams.get("provinceId");

    let url = `${BASE_URL}/province`;
    if (type === "city") {
      url = `${BASE_URL}/city`;
      if (provinceId) {
        url += `?province=${provinceId}`;
      }
    }

    const response = await fetch(url, {
      headers: {
        key: RAJAONGKIR_API_KEY,
      },
      signal: AbortSignal.timeout(8000),
    });

    const data = await response.json();

    if (data.rajaongkir.status.code !== 200) {
      throw new Error(data.rajaongkir.status.description);
    }

    return NextResponse.json(data.rajaongkir.results);
  } catch (err: any) {
    console.error("RajaOngkir API error:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
