export interface Product {
  id: number;
  name: string;
  category: "Clothing" | "Shoes" | "Accessories";
  brand: string;
  price: number;
  img: string;
  badge?: string;
  description: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
}

export const products: Product[] = [
  {
    id: 1,
    name: "Classic Denim Jacket",
    category: "Clothing",
    brand: "Levi's",
    price: 89,
    img: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&h=600&fit=crop",
    badge: "Best Seller",
    description:
      "A timeless denim jacket crafted from premium cotton with a comfortable lived-in feel. Features classic button closure, chest pockets, and adjustable waist tabs.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Indigo", hex: "#3b5a7c" },
      { name: "Black", hex: "#1a1a1a" },
      { name: "Light Wash", hex: "#7a9bcb" },
    ],
  },
  {
    id: 2,
    name: "Running Sneakers Pro",
    category: "Shoes",
    brand: "Nike",
    price: 129,
    img: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&h=600&fit=crop",
    description:
      "Lightweight performance sneakers with responsive cushioning and breathable mesh upper. Designed for comfort during your daily run or gym session.",
    sizes: ["7", "8", "9", "10", "11", "12"],
    colors: [
      { name: "White", hex: "#f5f5f5" },
      { name: "Black", hex: "#1a1a1a" },
      { name: "Navy", hex: "#1b2838" },
    ],
  },
  {
    id: 3,
    name: "Cotton Crew Neck Tee",
    category: "Clothing",
    brand: "H&M",
    price: 29,
    img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&h=600&fit=crop",
    badge: "New",
    description:
      "Essential everyday tee made from 100% organic cotton. Soft, breathable, and built to last. A wardrobe staple with a relaxed fit and ribbed crew neck.",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "White", hex: "#ffffff" },
      { name: "Black", hex: "#1a1a1a" },
      { name: "Heather Grey", hex: "#b8b8b8" },
      { name: "Forest", hex: "#2d5a3d" },
    ],
  },
  {
    id: 4,
    name: "Leather Crossbody Bag",
    category: "Accessories",
    brand: "Zara",
    price: 65,
    img: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&h=600&fit=crop",
    description:
      "Sleek crossbody bag crafted from genuine leather with a adjustable strap. Features multiple compartments to keep your essentials organized.",
    sizes: ["One Size"],
    colors: [
      { name: "Tan", hex: "#c4956a" },
      { name: "Black", hex: "#1a1a1a" },
      { name: "Brown", hex: "#6b4423" },
    ],
  },
  {
    id: 5,
    name: "Tailored Fit Chinos",
    category: "Clothing",
    brand: "Uniqlo",
    price: 79,
    img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=600&fit=crop",
    badge: "Sale",
    description:
      "Modern tailored chinos in stretch cotton twill for all-day comfort. Features a slim straight leg, front slant pockets, and button closure.",
    sizes: ["28", "30", "32", "34", "36"],
    colors: [
      { name: "Khaki", hex: "#c3b091" },
      { name: "Navy", hex: "#1b2838" },
      { name: "Olive", hex: "#556b2f" },
    ],
  },
  {
    id: 6,
    name: "Premium Leather Boots",
    category: "Shoes",
    brand: "Puma",
    price: 199,
    img: "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800&h=600&fit=crop",
    description:
      "Handcrafted leather boots with a rugged lug sole and cushioned insole. Built with premium full-grain leather that ages beautifully over time.",
    sizes: ["7", "8", "9", "10", "11", "12"],
    colors: [
      { name: "Brown", hex: "#5c3a21" },
      { name: "Black", hex: "#1a1a1a" },
    ],
  },
  {
    id: 7,
    name: "Wool Blend Scarf",
    category: "Accessories",
    brand: "H&M",
    price: 45,
    img: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=600&fit=crop",
    description:
      "Luxuriously soft wool blend scarf with a classic herringbone pattern. Generous length allows for versatile styling options.",
    sizes: ["One Size"],
    colors: [
      { name: "Charcoal", hex: "#4a4a4a" },
      { name: "Burgundy", hex: "#6e2c3d" },
      { name: "Camel", hex: "#c19a6b" },
    ],
  },
  {
    id: 8,
    name: "Summer Linen Shirt",
    category: "Clothing",
    brand: "Zara",
    price: 59,
    img: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&h=600&fit=crop",
    badge: "New",
    description:
      "Lightweight linen shirt perfect for warm weather. Features a relaxed fit, button-down collar, and chest pocket. Gets softer with every wash.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "White", hex: "#ffffff" },
      { name: "Sky Blue", hex: "#87ceeb" },
      { name: "Natural", hex: "#f5deb3" },
    ],
  },
  {
    id: 9,
    name: "Casual Canvas Sneakers",
    category: "Shoes",
    brand: "Adidas",
    price: 75,
    img: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&h=600&fit=crop",
    description:
      "Classic canvas sneakers with a vulcanized rubber sole. Simple, versatile, and built for everyday wear.",
    sizes: ["7", "8", "9", "10", "11", "12"],
    colors: [
      { name: "White", hex: "#f5f5f5" },
      { name: "Black", hex: "#1a1a1a" },
      { name: "Navy", hex: "#1b2838" },
    ],
  },
  {
    id: 10,
    name: "Aviator Sunglasses",
    category: "Accessories",
    brand: "Ray-Ban",
    price: 39,
    img: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&h=600&fit=crop",
    badge: "Best Seller",
    description:
      "Iconic aviator sunglasses with UV400 protection and a lightweight metal frame. Gradient lenses reduce glare while maintaining a classic look.",
    sizes: ["One Size"],
    colors: [
      { name: "Gold/Green", hex: "#d4a843" },
      { name: "Silver/Blue", hex: "#a8b8c8" },
    ],
  },
  {
    id: 11,
    name: "Slim Fit Cardigan",
    category: "Clothing",
    brand: "Uniqlo",
    price: 95,
    img: "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=800&h=600&fit=crop",
    description:
      "Fine knit cardigan in a slim silhouette. Features ribbed cuffs and hem, front button closure, and two welt pockets. Perfect for layering.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Heather Grey", hex: "#b8b8b8" },
      { name: "Navy", hex: "#1b2838" },
      { name: "Burgundy", hex: "#6e2c3d" },
    ],
  },
  {
    id: 12,
    name: "Lifestyle Slip-Ons",
    category: "Shoes",
    brand: "Adidas",
    price: 109,
    img: "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800&h=600&fit=crop",
    description:
      "Effortless slip-on sneakers with a knit upper and memory foam insole. Lightweight, breathable, and perfect for casual everyday wear.",
    sizes: ["7", "8", "9", "10", "11", "12"],
    colors: [
      { name: "Grey", hex: "#808080" },
      { name: "Black", hex: "#1a1a1a" },
      { name: "Beige", hex: "#d4c5a9" },
    ],
  },
];

export const categories = ["All", "Clothing", "Shoes", "Accessories"];

export interface Brand {
  name: string;
  logo: string;
  color: string;
}

export const brands: Brand[] = [
  { name: "Nike", logo: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=80&h=80&fit=crop", color: "#000000" },
  { name: "Adidas", logo: "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=80&h=80&fit=crop", color: "#1a472a" },
  { name: "Puma", logo: "https://images.unsplash.com/photo-1608236415056-7b2d8ef5704a?w=80&h=80&fit=crop", color: "#e30613" },
  { name: "Zara", logo: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=80&h=80&fit=crop", color: "#0f0f0f" },
  { name: "H&M", logo: "https://images.unsplash.com/photo-1603400521630-9f2de124b33b?w=80&h=80&fit=crop", color: "#e10000" },
  { name: "Uniqlo", logo: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=80&h=80&fit=crop", color: "#c41e3a" },
  { name: "Levi's", logo: "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=80&h=80&fit=crop", color: "#1a3a5c" },
  { name: "Ray-Ban", logo: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=80&h=80&fit=crop", color: "#2c2c2c" },
];

export const allBrands = brands.map((b) => b.name);

export const allSizes = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "28",
  "30",
  "32",
  "34",
  "36",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "One Size",
];

export function getProductById(id: number): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, limit);
}
