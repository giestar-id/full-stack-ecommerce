import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import crypto from "crypto";

const MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY!;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Verify signature
    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
      transaction_id,
      payment_type
    } = body;

    const hash = crypto.createHash("sha512")
      .update(`${order_id}${status_code}${gross_amount}${MIDTRANS_SERVER_KEY}`)
      .digest("hex");

    if (hash !== signature_key) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }

    const supabase = await createServiceClient();

    // Find the order
    const { data: order } = await supabase
      .from("orders")
      .select("id")
      .eq("order_number", order_id)
      .single();

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Determine status
    let newStatus = "PENDING_PAYMENT";
    if (transaction_status === "capture" || transaction_status === "settlement") {
      if (fraud_status === "challenge") {
        newStatus = "PENDING_PAYMENT";
      } else {
        newStatus = "PAID";
      }
    } else if (transaction_status === "cancel" || transaction_status === "deny" || transaction_status === "expire") {
      newStatus = "CANCELLED";
    } else if (transaction_status === "pending") {
      newStatus = "PENDING_PAYMENT";
    }

    // Update Order Status
    await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", order.id);

    // Update Payment record
    await supabase
      .from("payments")
      .update({
        status: transaction_status,
        midtrans_transaction_id: transaction_id,
        payment_type: payment_type,
        raw_response: body
      })
      .eq("order_id", order.id);

    // Log status history
    await supabase
      .from("order_status_history")
      .insert({
        order_id: order.id,
        to_status: newStatus,
        note: `Midtrans Webhook: ${transaction_status}`
      });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Webhook Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
