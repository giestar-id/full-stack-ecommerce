import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY!;
const MIDTRANS_URL = process.env.MIDTRANS_IS_PRODUCTION === "true" 
  ? "https://app.midtrans.com/snap/v1/transactions"
  : "https://app.sandbox.midtrans.com/snap/v1/transactions";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { address, courier, shippingCost, items, subtotal, total } = body;

    // 1. Generate Order Number
    const orderNumber = `GS-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // 2. Insert Order
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        order_number: orderNumber,
        status: "PENDING_PAYMENT",
        subtotal,
        shipping_cost: shippingCost,
        total,
        courier: courier.code,
        courier_service: courier.service,
        address_snapshot: address,
      })
      .select("id")
      .single();

    if (orderError) throw orderError;

    // 3. Insert Order Items
    const orderItems = items.map((item: any) => ({
      order_id: order.id,
      product_id: item.id,
      name_snapshot: item.name,
      price_snapshot: item.price,
      qty: item.quantity,
      weight_snapshot: 1000, // assuming 1kg default
      size: item.size,
      color: item.color,
    }));

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItems);

    if (itemsError) throw itemsError;

    // 4. Request Snap Token to Midtrans
    const authString = Buffer.from(`${MIDTRANS_SERVER_KEY}:`).toString('base64');
    
    const midtransBody = {
      transaction_details: {
        order_id: orderNumber,
        gross_amount: Math.round(total), // Midtrans expects integer
      },
      customer_details: {
        first_name: address.recipient_name,
        email: user.email,
        phone: address.phone,
      },
      item_details: items.map((item: any) => ({
        id: item.id.toString(),
        price: Math.round(item.price),
        quantity: item.quantity,
        name: item.name.substring(0, 50),
      })).concat({
        id: 'SHIPPING',
        price: Math.round(shippingCost),
        quantity: 1,
        name: 'Shipping Cost',
      }),
    };

    const midtransRes = await fetch(MIDTRANS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": `Basic ${authString}`
      },
      body: JSON.stringify(midtransBody)
    });

    const midtransData = await midtransRes.json();
    
    if (!midtransRes.ok) {
      console.error("Midtrans Error:", midtransData);
      throw new Error("Failed to generate payment token");
    }

    // 5. Create Payment record
    await supabase.from("payments").insert({
      order_id: order.id,
      status: "pending",
      raw_response: midtransData
    });

    // 6. Clear user cart since it's checked out
    // You would typically delete the cart_items here
    // But since the frontend uses Context, we can just let it clearCart()

    return NextResponse.json({ 
      token: midtransData.token, 
      redirect_url: midtransData.redirect_url,
      order_id: orderNumber
    });
    
  } catch (err: any) {
    console.error("Checkout API Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
