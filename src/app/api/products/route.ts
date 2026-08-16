import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const limit = parseInt(searchParams.get("limit") || "50");
    const supabase = await createClient();

    let query = supabase
      .from("products")
      .select(`
        *,
        categories (
          name
        ),
        product_variants (
          id,
          name,
          price_override,
          stock
        )
      `)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (category) {
      // Find category ID first or join. Since we join, we could filter by category name, 
      // but Supabase JS filter on nested table is trickier.
      // Easiest is to just fetch the category ID first.
      const { data: catData } = await supabase
        .from("categories")
        .select("id")
        .eq("name", category)
        .single();
      
      if (catData) {
        query = query.eq("category_id", catData.id);
      }
    }

    const { data, error } = await query;

    if (error) {
      console.error("Products API error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Transform data to match storefront format slightly
    const formattedData = data.map((p: any) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      description: p.description,
      price: p.price,
      weight_gram: p.weight_gram,
      stock: p.stock,
      category: p.categories?.name,
      images: p.images,
      img: p.images?.[0] || "",
      variants: p.product_variants || [],
    }));

    return NextResponse.json(formattedData);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
