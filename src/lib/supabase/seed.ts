import { createClient } from "@supabase/supabase-js";
import { products, categories, allSizes } from "../products";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

export async function seedDatabase() {
  console.log("Starting seed...");

  // 1. Insert Categories
  const categoryIds: Record<string, string> = {};
  for (let i = 0; i < categories.length; i++) {
    const cat = categories[i];
    if (cat === "All") continue;

    const { data, error } = await supabase
      .from("categories")
      .upsert(
        { name: cat, slug: cat.toLowerCase().replace(/ /g, "-"), sort_order: i },
        { onConflict: "slug" }
      )
      .select()
      .single();

    if (error) {
      console.error("Error inserting category:", cat, error);
    } else {
      categoryIds[cat] = data.id;
    }
  }

  // 2. Insert Products
  for (const prod of products) {
    const catId = categoryIds[prod.category];
    
    // We convert the numeric ID from products.ts to a slug
    const slug = prod.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + prod.id;

    const { data, error } = await supabase
      .from("products")
      .upsert(
        {
          name: prod.name,
          slug,
          description: prod.description,
          price: prod.price,
          weight_gram: 1000, // Default 1kg
          stock: 100, // Default 100
          category_id: catId,
          status: "active",
          images: [prod.img], // Use the single image as array
        },
        { onConflict: "slug" }
      )
      .select()
      .single();

    if (error) {
      console.error("Error inserting product:", prod.name, error);
    } else {
      console.log("Inserted product:", data.name);
      
      // Optionally insert sizes/colors as variants if needed.
      // For now we keep it simple since the PRD says variants are optional
      // and we just rely on size/color in cart item snapshot.
    }
  }

  console.log("Seed complete!");
}

if (process.argv[1] && process.argv[1].endsWith("seed.ts")) {
  seedDatabase().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
}
