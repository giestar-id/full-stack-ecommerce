import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Get or create cart
    let { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (!cart) {
      const { data: newCart, error } = await supabase
        .from("carts")
        .insert({ user_id: user.id })
        .select("id")
        .single();
      
      if (error) throw error;
      cart = newCart;
    }

    // 2. Get cart items
    const { data: items, error } = await supabase
      .from("cart_items")
      .select(`
        *,
        products (
          id, name, price, images
        )
      `)
      .eq("cart_id", cart.id);

    if (error) throw error;

    const formattedItems = items.map((item: any) => ({
      id: item.products.id,
      name: item.products.name,
      price: item.products.price,
      img: item.products.images?.[0] || "",
      size: item.size,
      color: item.color,
      quantity: item.qty,
      cartItemId: item.id
    }));

    return NextResponse.json(formattedItems);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    // Support single item or array of items (for merge)
    const itemsToUpsert = Array.isArray(body) ? body : [body];

    const { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .single();
      
    if (!cart) {
      return NextResponse.json({ error: "Cart not found" }, { status: 404 });
    }

    for (const item of itemsToUpsert) {
      // Check if exists
      const { data: existing } = await supabase
        .from("cart_items")
        .select("id, qty")
        .eq("cart_id", cart.id)
        .eq("product_id", item.id)
        .eq("size", item.size || 'One Size')
        .eq("color", item.color || '')
        .maybeSingle();

      if (existing) {
        if (item.replaceQty) {
           await supabase
            .from("cart_items")
            .update({ qty: item.quantity })
            .eq("id", existing.id);
        } else {
           await supabase
            .from("cart_items")
            .update({ qty: existing.qty + item.quantity })
            .eq("id", existing.id);
        }
      } else {
        await supabase
          .from("cart_items")
          .insert({
            cart_id: cart.id,
            product_id: item.id,
            qty: item.quantity,
            size: item.size || 'One Size',
            color: item.color || ''
          });
      }
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    const size = searchParams.get("size");
    const color = searchParams.get("color");

    const { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (!cart || !productId) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    await supabase
      .from("cart_items")
      .delete()
      .eq("cart_id", cart.id)
      .eq("product_id", productId)
      .eq("size", size || 'One Size')
      .eq("color", color || '');

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
