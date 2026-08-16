# Implementasi PRD E-Commerce Giestar — Implementation Plan

## Ringkasan

Menerapkan PRD e-commerce single-seller ke project **Giestar** yang sudah ada. Project saat ini adalah **frontend-only** (Next.js 16 + Tailwind CSS v4 + TypeScript) dengan data produk hardcoded dan tanpa backend. Plan ini akan menambahkan backend Supabase, autentikasi, admin dashboard, integrasi RajaOngkir, Midtrans, dan AI Chatbot — **tanpa mengubah desain UI storefront yang sudah ada**.

---

## Analisis Gap: Project Saat Ini vs PRD

| Fitur PRD | Status Saat Ini | Yang Perlu Dikerjakan |
|---|---|---|
| Autentikasi (Login/Register) | ❌ Tidak ada | Implementasi penuh dengan Supabase Auth |
| Katalog Produk dari DB | ❌ Hardcoded di `products.ts` | Migrasi ke Supabase, buat API routes |
| Cart persistence | ⚠️ State only (hilang saat refresh) | localStorage + merge saat login + DB |
| Checkout + Ongkir RajaOngkir | ❌ Form statis, bank transfer manual | Integrasi RajaOngkir API |
| Pembayaran Midtrans | ❌ Tidak ada | Integrasi Midtrans Snap + webhook |
| Dashboard User (profil, alamat, histori) | ❌ Tidak ada | Buat halaman baru |
| Dashboard Admin (CRUD + analitik) | ❌ Tidak ada | Buat modul admin lengkap |
| AI Chatbot | ❌ Tidak ada | Widget chat + API route |
| Order Status Machine | ❌ Tidak ada | Implementasi state machine penuh |
| Settings (API keys) | ❌ Tidak ada | Halaman admin settings |

---

## User Review Required

> [!IMPORTANT]
> **Supabase Project**: Saya akan menggunakan kredensial Supabase yang ada di `kredential.txt`. Pastikan project Supabase sudah dibuat dan accessible. Apakah URL Supabase-nya sudah ada?

> [!WARNING]
> **Kredensial di `kredential.txt`**: File ini berisi API keys yang seharusnya ada di `.env.local`, bukan di file yang di-commit. Setelah implementasi, file ini harus dihapus dan keys di-rotate.

> [!IMPORTANT]
> **Mata Uang**: PRD menggunakan konteks Indonesia (Rupiah, RajaOngkir). Saat ini storefront menampilkan harga dalam USD ($). Apakah ingin diubah ke Rupiah (Rp)?

---

## Open Questions

1. **URL Supabase**: Apa URL project Supabase yang akan digunakan? (diperlukan untuk `.env.local`)
2. **Mata uang**: Ubah ke Rupiah atau tetap USD?
3. **Email Service**: Apakah sudah ada akun Resend atau SMTP untuk mengirim email konfirmasi order?
4. **Kota Asal Pengiriman**: Kota mana yang akan dijadikan default warehouse/asal pengiriman di RajaOngkir?

---

## Proposed Changes

### Fase 1 — Fondasi (Setup Supabase, Auth, Data dari DB)

---

#### [NEW] `.env.local`
- Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RAJAONGKIR_API_KEY`, `MIDTRANS_*`, `ENCRYPTION_SECRET_KEY`

#### [NEW] `src/lib/supabase/client.ts`
- Supabase client browser-side (menggunakan anon key)

#### [NEW] `src/lib/supabase/server.ts`
- Supabase client server-side (menggunakan service role key, untuk API routes)

#### [NEW] `src/lib/supabase/middleware.ts`
- Middleware untuk refresh session token

#### [MODIFY] `package.json`
- Tambah dependencies: `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `crypto-js` (untuk enkripsi API keys)

---

#### [NEW] `supabase/schema.sql`
Schema database sesuai PRD:
- `profiles` (extend auth.users): id, name, phone, avatar_url, role
- `addresses`: user_id, label, recipient_name, phone, province/city/district, postal_code, detail, rajaongkir_area_id, is_primary
- `categories`: name, slug, image_url, sort_order
- `products`: name, slug, description, price, weight_gram, stock, category_id, status, images[]
- `product_variants` (opsional)
- `cart_items`: user_id/session_id, product_id, variant_id, qty
- `orders`: user_id, order_number, status, subtotal, shipping_cost, total, courier, tracking_number, address_snapshot
- `order_items`: order_id, product_id, name_snapshot, price_snapshot, qty, weight_snapshot
- `payments`: order_id, midtrans_transaction_id, payment_type, status, raw_response
- `order_status_history`: order_id, from_status, to_status, changed_by, note
- `settings`: key, value (encrypted)
- `chat_sessions`, `chat_messages`
- RLS policies untuk semua tabel

---

#### [NEW] `src/app/auth/login/page.tsx`
- Form login (email + password) dengan desain yang konsisten dengan UI Giestar
- Menggunakan Supabase Auth `signInWithPassword`

#### [NEW] `src/app/auth/register/page.tsx`
- Form register (nama, email, password, konfirmasi password)
- Supabase Auth `signUp`

#### [NEW] `src/app/auth/forgot-password/page.tsx`
- Form reset password

#### [NEW] `src/app/auth/callback/route.ts`
- OAuth callback handler

#### [NEW] `src/lib/auth-context.tsx`
- Auth context provider (user session, role check)
- Wrap di `Providers.tsx`

#### [MODIFY] `src/components/Providers.tsx`
- Tambah `AuthProvider` wrapper

#### [MODIFY] `src/components/Navbar.tsx`
- Tambah icon user/login di navbar
- Tampilkan nama user jika sudah login
- Tambah link ke dashboard user
- Tambah link ke admin dashboard jika role admin

---

#### [NEW] `src/app/api/products/route.ts`
- GET: List produk dari Supabase (filter, search, sort, pagination)

#### [NEW] `src/app/api/products/[slug]/route.ts`
- GET: Detail produk by slug

#### [NEW] `src/app/api/categories/route.ts`
- GET: List kategori dari Supabase

#### [NEW] `src/lib/supabase/seed.ts`
- Script untuk seed data produk dari `products.ts` yang ada ke Supabase

#### [MODIFY] `src/app/products/page.tsx`
- Fetch data produk dari API bukan dari hardcoded `products.ts`
- Tetap menggunakan UI/layout yang sama persis

#### [MODIFY] `src/app/products/[id]/page.tsx`
- Ubah routing dari `[id]` (number) ke `[slug]` (string) — atau tetap `[id]` dengan UUID
- Fetch dari API

---

### Fase 2 — Transaksi (Cart DB, Checkout, RajaOngkir, Midtrans)

---

#### [MODIFY] `src/lib/cart-context.tsx`
- Persist cart ke localStorage untuk guest
- Sinkron cart ke Supabase `cart_items` saat user login
- Auto-merge guest cart saat login

#### [NEW] `src/app/api/cart/route.ts`
- GET/POST/PUT/DELETE: CRUD cart items (untuk user yang login)

---

#### [NEW] `src/app/api/shipping/cost/route.ts`
- POST: Proxy ke RajaOngkir API
- Input: origin (dari settings), destination (dari alamat user), weight (gram)
- Output: list kurir + layanan + ongkir + estimasi hari

#### [NEW] `src/app/api/regions/route.ts`
- GET: List provinsi/kota/kecamatan dari RajaOngkir (untuk dropdown alamat)

---

#### [MODIFY] `src/app/checkout/page.tsx`
- Tambah step pilih/tambah alamat pengiriman
- Tampilkan pilihan kurir dari RajaOngkir (berdasarkan berat total cart + alamat)
- Tampilkan ringkasan: subtotal + ongkir = total
- Tombol "Bayar" → generate Midtrans Snap token
- Popup Snap / redirect ke halaman pembayaran
- **UI tetap konsisten** dengan desain Giestar yang sudah ada (rounded cards, warna brand, typography Montserrat)

#### [NEW] `src/app/api/checkout/route.ts`
- POST: Validasi stok, buat order, generate Snap token Midtrans
- Idempotency check (1 cart = 1 pending order)

#### [NEW] `src/app/api/webhooks/midtrans/route.ts`
- POST: Terima notifikasi dari Midtrans
- Verifikasi signature SHA512
- Update status order + payment di DB
- Kurangi stok saat status PAID

#### [NEW] `src/app/checkout/success/page.tsx`
- Halaman "Terima kasih" setelah pembayaran berhasil

---

#### [NEW] `src/app/user/page.tsx` (Dashboard User)
- Redirect ke profil

#### [NEW] `src/app/user/profile/page.tsx`
- Form profil: nama, email, HP, ganti password
- UI style konsisten dengan Giestar

#### [NEW] `src/app/user/addresses/page.tsx`
- CRUD alamat pengiriman
- Dropdown provinsi/kota/kecamatan dari RajaOngkir
- Tandai alamat utama

#### [NEW] `src/app/user/orders/page.tsx`
- Histori pesanan dengan status badge (Menunggu Pembayaran, Diproses, Dikirim, Selesai, Dibatalkan)
- Detail per order (items, ongkir, resi)

#### [NEW] `src/app/api/user/profile/route.ts`
#### [NEW] `src/app/api/user/addresses/route.ts`
#### [NEW] `src/app/api/user/addresses/[id]/route.ts`
#### [NEW] `src/app/api/user/orders/route.ts`
#### [NEW] `src/app/api/user/orders/[id]/route.ts`

---

### Fase 3 — Dashboard Admin

> [!TIP]
> Dashboard admin akan dibuat dengan style yang konsisten dengan project Giestar — dark sidebar, light content area, rounded cards, brand colors (`--brand`, `--brand-deep`), typography Montserrat. Desain akan diimprove menjadi modern dan detail.

---

#### [NEW] `src/app/admin/layout.tsx`
- Layout admin: sidebar navigasi + header + main content area
- Sidebar: Logo Giestar, navigasi (Overview, Products, Categories, Orders, Customers, Settings)
- Responsive: sidebar collapse di mobile
- Dark theme sidebar (`--brand-deep` background)
- Role check: redirect ke home jika bukan admin

#### [NEW] `src/app/admin/page.tsx` — **Overview / Analytics**
- Grafik penjualan (harian/mingguan/bulanan) — menggunakan chart library ringan (Recharts)
- Kartu statistik: total omzet, jumlah order, total customer, total produk
- Order pending pembayaran + order perlu diproses
- Top 5 produk terlaris
- Order terbaru (real-time list)
- Filter rentang tanggal
- **Desain**: Card-based layout dengan gradient headers, smooth animations

#### [NEW] `src/app/admin/products/page.tsx` — **Manajemen Produk**
- Tabel produk: nama, gambar, harga, berat, stok, kategori, status
- Search + filter (kategori, status)
- Bulk action: aktif/nonaktifkan, hapus massal
- Tombol tambah produk baru

#### [NEW] `src/app/admin/products/new/page.tsx`
#### [NEW] `src/app/admin/products/[id]/edit/page.tsx`
- Form produk: nama, slug, deskripsi, harga, berat (gram), stok, kategori, status
- Multi-image upload ke Supabase Storage
- Varian (opsional): ukuran/warna

#### [NEW] `src/app/admin/categories/page.tsx` — **Manajemen Kategori**
- CRUD kategori: nama, slug, gambar, urutan tampil

#### [NEW] `src/app/admin/orders/page.tsx` — **Manajemen Pesanan**
- Tabel order: nomor, customer, tanggal, status, total
- Filter: status, tanggal, customer
- Export CSV

#### [NEW] `src/app/admin/orders/[id]/page.tsx`
- Detail order: items, alamat kirim, kurir/ongkir, status pembayaran, status pengiriman
- Update status: Diproses → Dikirim (input resi) → Selesai
- Riwayat status changes (order_status_history)

#### [NEW] `src/app/admin/customers/page.tsx` — **Manajemen Customer**
- List customer: nama, email, jumlah order, tanggal join
- Detail customer: profil, alamat, histori order
- Blokir/aktifkan akun

#### [NEW] `src/app/admin/settings/page.tsx` — **Settings**
- Tab-based settings:
  - **Profil Toko**: nama, logo, alamat, kontak
  - **Midtrans**: Client Key, Server Key, toggle Sandbox/Production
  - **RajaOngkir**: API Key, kota asal pengiriman
  - **AI Chatbot**: provider, API Key, model, system prompt
- API keys ditampilkan masked (sk-••••1234)
- Disimpan terenkripsi di tabel `settings`

---

#### API Routes Admin:

#### [NEW] `src/app/api/admin/products/route.ts`
#### [NEW] `src/app/api/admin/products/[id]/route.ts`
#### [NEW] `src/app/api/admin/categories/route.ts`
#### [NEW] `src/app/api/admin/categories/[id]/route.ts`
#### [NEW] `src/app/api/admin/orders/route.ts`
#### [NEW] `src/app/api/admin/orders/[id]/route.ts`
#### [NEW] `src/app/api/admin/customers/route.ts`
#### [NEW] `src/app/api/admin/analytics/route.ts`
#### [NEW] `src/app/api/admin/settings/route.ts`

#### [NEW] `src/lib/encryption.ts`
- Enkripsi/dekripsi API keys menggunakan AES (crypto-js)

#### [NEW] `src/lib/admin-guard.ts`
- Middleware helper: validasi bahwa request dari user dengan role admin

---

### Fase 4 — AI Chatbot

---

#### [NEW] `src/components/ChatWidget.tsx`
- Widget chat mengambang di pojok kanan bawah
- Desain konsisten: rounded card, brand colors, glassmorphism
- Riwayat chat per sesi
- Tampilkan pesan error jika AI key belum diisi

#### [NEW] `src/app/api/chatbot/route.ts`
- POST: Kirim pesan ke AI provider (OpenAI/Anthropic)
- Ambil API key dari tabel `settings` (dekripsi)
- Context: katalog produk, kebijakan toko, order user (jika login)
- Rate limiting per user

#### [MODIFY] `src/app/layout.tsx`
- Tambah `ChatWidget` component (muncul di semua halaman storefront)

---

### Fase 5 — Polish & Edge Cases

---

#### [NEW] `src/middleware.ts`
- Auth session refresh
- Protected route middleware (user dashboard, admin dashboard)
- Rate limiting

#### [MODIFY] `src/app/orders/page.tsx`
- Ubah dari dummy data ke data real dari Supabase
- Perlu login untuk melihat histori order

#### Edge Cases yang akan ditangani:
- Validasi stok ulang saat checkout (DB transaction + row lock)
- Idempotency: 1 cart aktif hanya generate 1 pending order
- Webhook Midtrans signature verification
- Expired order auto-cleanup (Vercel Cron)
- Snapshot produk di order (nama, harga, berat saat dibeli)
- API key belum diisi → fitur terkait nonaktif dengan pesan jelas

---

## Ringkasan Dependencies Baru

```json
{
  "@supabase/supabase-js": "^2",
  "@supabase/ssr": "^0.5",
  "zod": "^3",
  "crypto-js": "^4",
  "recharts": "^2",
  "lucide-react": "^0.400"
}
```

> `recharts` untuk grafik admin dashboard, `lucide-react` untuk icon set yang konsisten, `zod` untuk validasi, `crypto-js` untuk enkripsi API keys.

---

## Verification Plan

### Automated Tests
```bash
npm run build   # Pastikan build berhasil tanpa error
npm run lint    # Pastikan tidak ada lint error
```

### Manual Verification
1. **Storefront**: Browse → Detail → Add Cart → Checkout → Bayar (sandbox Midtrans) → Order berhasil
2. **Auth**: Register → Email verifikasi → Login → Profil terisi
3. **Cart**: Guest cart (localStorage) → Login → Cart ter-merge
4. **Checkout**: Pilih alamat → Hitung ongkir → Pilih kurir → Bayar → Webhook update status
5. **User Dashboard**: Profil, alamat (CRUD), histori order
6. **Admin Dashboard**: Login admin → Overview analytics → CRUD produk/kategori → Kelola order → Input resi → Settings
7. **AI Chatbot**: Buka widget → Kirim pesan → Dapat respons → Rate limit bekerja
8. **Responsive**: Test di 375px, 768px, 1440px
9. **Security**: Inspect Network tab → Pastikan tidak ada API key/secret terexpose
