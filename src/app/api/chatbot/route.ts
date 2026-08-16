import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const SYSTEM_PROMPT = `You are Giestar's AI shopping assistant. You help customers with:
- Finding products (fashion items like clothing, shoes, bags, accessories)
- Providing information about sizes, colors, and materials
- Explaining shipping and payment options
- Answering questions about orders and returns
- Giving style recommendations

Rules:
1. Be friendly, concise, and helpful.
2. Always respond in the same language the user speaks (Bahasa Indonesia or English).
3. If asked about specific products, suggest they browse the /products page.
4. For order issues, suggest they check /user/orders or contact support.
5. Never make up product details you don't know.
6. Keep responses short (2-4 sentences max).
7. If asked something unrelated to fashion or shopping, politely redirect.

Store info:
- Name: Giestar Fashion
- Shipping: We use JNE, POS, and TIKI via RajaOngkir API.
- Payment: Midtrans (credit card, bank transfer, e-wallets like GoPay, OVO, Dana).
- Returns: 7-day return policy for defective items.
`;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { messages } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Messages required" }, { status: 400 });
    }

    if (!GEMINI_API_KEY || GEMINI_API_KEY === "YOUR_GEMINI_API_KEY_HERE") {
      // Fallback: simple rule-based responses
      const lastMsg = messages[messages.length - 1].content.toLowerCase();
      let reply = "Hi! I'm Giestar's shopping assistant. How can I help you today?";

      if (lastMsg.includes("size") || lastMsg.includes("ukuran")) {
        reply = "We offer sizes from XS to XXL for most items. You can check specific sizes on each product page. Need help finding a specific item?";
      } else if (lastMsg.includes("shipping") || lastMsg.includes("ongkir") || lastMsg.includes("kirim")) {
        reply = "We ship via JNE, POS, and TIKI. Shipping costs are calculated at checkout based on your city and package weight. Most deliveries take 2-5 days.";
      } else if (lastMsg.includes("payment") || lastMsg.includes("bayar") || lastMsg.includes("pembayaran")) {
        reply = "We accept payments via Midtrans — credit/debit cards, bank transfer, GoPay, OVO, Dana, and more. All transactions are secure! 🔒";
      } else if (lastMsg.includes("return") || lastMsg.includes("refund") || lastMsg.includes("retur")) {
        reply = "We offer a 7-day return policy for defective items. Please contact us through your order page for return requests.";
      } else if (lastMsg.includes("order") || lastMsg.includes("pesanan")) {
        reply = "You can track your orders at /user/orders. If you need help with a specific order, please provide the order number!";
      } else if (lastMsg.includes("hello") || lastMsg.includes("hi") || lastMsg.includes("halo") || lastMsg.includes("hai")) {
        reply = "Hello! 👋 Welcome to Giestar Fashion. I can help you find products, check shipping rates, or answer questions about your orders. What can I do for you?";
      } else if (lastMsg.includes("recommend") || lastMsg.includes("suggest") || lastMsg.includes("rekomendasi")) {
        reply = "Check out our trending items on the /products page! We have a great selection of T-shirts, sneakers, and accessories. Would you like me to help you narrow down your search?";
      }

      return NextResponse.json({ reply });
    }

    // Use Gemini API
    const geminiMessages = [
      {
        role: "user",
        parts: [{ text: SYSTEM_PROMPT }],
      },
      {
        role: "model",
        parts: [{ text: "Understood! I am Giestar's AI shopping assistant. I'll be helpful, concise, and fashion-focused. How can I help?" }],
      },
      ...messages.map((m: any) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
    ];

    const geminiRes = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: geminiMessages,
        generationConfig: {
          maxOutputTokens: 256,
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error("Gemini API Error:", errText);
      throw new Error("Failed to get AI response");
    }

    const geminiData = await geminiRes.json();
    const reply =
      geminiData.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I couldn't process that. Could you try rephrasing?";

    return NextResponse.json({ reply });
  } catch (err: any) {
    console.error("Chatbot API Error:", err);
    return NextResponse.json(
      { reply: "Oops! Something went wrong. Please try again in a moment." },
      { status: 200 }
    );
  }
}
