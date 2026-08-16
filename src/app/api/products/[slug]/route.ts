import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug: slugOrId } = await params;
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
      .eq("status", "active");

    // Check if UUID or slug
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(slugOrId);
    if (isUuid) {
      query = query.eq("id", slugOrId);
    } else {
      query = query.eq("slug", slugOrId);
    }

    const { data, error } = await query.single();

    if (error || !data) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const formattedData = {
      id: data.id,
      slug: data.slug,
      name: data.name,
      description: data.description,
      price: data.price,
      weight_gram: data.weight_gram,
      stock: data.stock,
      category: data.categories?.name,
      images: data.images,
      img: data.images?.[0] || "",
      variants: data.product_variants || [],
    };

    return NextResponse.json(formattedData);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
