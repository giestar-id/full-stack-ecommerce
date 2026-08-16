# PRD — Single E-Commerce Website (Next.js + Supabase + Midtrans + RajaOngkir + AI Chatbot)

**Versi:** 1.0
**Tanggal:** 11 Agustus 2026
**Status:** Draft untuk pengembangan

---

## 1. Ringkasan Produk

Website e-commerce single-seller (satu toko, banyak produk — bukan marketplace multi-vendor) berbasis **Next.js** (frontend sudah ada), dengan backend baru yang dibangun agar:

- Simple dari sisi UX, tapi lengkap dari sisi fungsi (tidak ada fitur setengah jadi)
- Ongkos kirim dihitung otomatis berdasarkan **berat barang** via **RajaOngkir**
- Pembayaran otomatis via **Midtrans** (Snap/redirect)
- Ada **dashboard user** (profil, alamat, histori pesanan)
- Ada **dashboard admin** modern & responsif, lengkap dengan **CRUD produk/kategori/pesanan/user**, **analisis penjualan**, dan **pengaturan API key chatbot AI**
- Ada **AI chatbot** untuk membantu customer (tanya produk, status pesanan, dll), API key AI-nya bisa diinput admin lewat menu Settings (bukan hardcode)

### 1.1 Tujuan
1. Konversi transaksi lancar: browse → cart → checkout → bayar → lacak pesanan, tanpa gesekan.
2. Admin bisa mengelola toko sepenuhnya dari dashboard tanpa sentuh database manual.
3. Ongkir akurat otomatis sesuai berat & tujuan.
4. Pembayaran aman, real-time, dan reconciled otomatis via webhook.
5. Chatbot AI membantu mengurangi beban CS untuk pertanyaan umum.

### 1.2 Di Luar Cakupan (v1)
- Multi-vendor / marketplace
- Multi-currency / multi-language
- Aplikasi mobile native
- Program afiliasi/reseller

---

## 2. Tech Stack

| Layer | Teknologi |
|---|---|
| Frontend | Next.js (App Router), React, Tailwind CSS (menyesuaikan desain yang sudah ada) |
| Backend/API | Next.js Route Handlers (API Routes) — 1 codebase (fullstack Next.js) |
| Database & Auth | Supabase (Postgres + Supabase Auth + Storage) |
| Ongkir | RajaOngkir API (Komerce/Starter — cek endpoint & kuota sesuai paket akun) |
| Payment Gateway | Midtrans (Snap.js) |
| AI Chatbot | Pluggable — OpenAI/Anthropic/lainnya, key diinput admin lewat Settings (disimpan terenkripsi) |
| Hosting | Vercel (disarankan, native untuk Next.js) |
| State Management | React Query / TanStack Query untuk data fetching + caching |
| Validasi | Zod (schema validation di API routes & form) |
| Notifikasi | Email (Resend/Supabase SMTP) untuk konfirmasi order, opsional WhatsApp API |

---

## 3. Role & Aktor

| Role | Deskripsi |
|---|---|
| **Guest** | Belum login, bisa browse produk, lihat detail, tambah ke cart (cart tersimpan sementara/local, merge saat login) |
| **Customer** | User terdaftar — checkout, kelola profil, alamat, histori pesanan, chat AI |
| **Admin** | Kelola seluruh isi toko: produk, kategori, pesanan, user, laporan, settings (termasuk API key ongkir/payment/AI) |
| **Super Admin (opsional v1.1)** | Bisa tambah admin lain — untuk v1 cukup 1 role admin saja agar simple |

---

## 4. Fitur — Sisi Customer (Storefront)

### 4.1 Autentikasi
- Register/Login via email+password (Supabase Auth)
- Login via Google OAuth (opsional, nice-to-have)
- Reset password via email
- Verifikasi email saat register

### 4.2 Katalog Produk
- List produk dengan pagination/infinite scroll
- Filter: kategori, harga (range), status stok
- Search produk (nama/deskripsi)
- Sort: terbaru, terlaris, harga termurah/termahal
- Detail produk: galeri gambar, deskripsi, harga, berat (untuk ongkir), stok, varian (jika ada — ukuran/warna)

### 4.3 Keranjang (Cart)
- Tambah/kurang/hapus item
- Cart persist untuk guest (localStorage) → auto-merge ke akun saat login
- Kalkulasi subtotal real-time
- Validasi stok saat checkout

### 4.4 Checkout
1. Pilih/tambah alamat pengiriman (dari dashboard alamat user)
2. Sistem hitung **total berat** barang di cart
3. Panggil **RajaOngkir API** → tampilkan pilihan kurir & estimasi ongkir (JNE, J&T, SiCepat, dll — sesuai kurir yang didukung akun RajaOngkir)
4. User pilih kurir & layanan (reguler/express)
5. Ringkasan order: subtotal produk + ongkir + (opsional biaya admin) = total
6. Klik "Bayar" → generate transaksi **Midtrans Snap**
7. Redirect/popup Snap → user bayar (VA, e-wallet, kartu, QRIS, dll — sesuai channel aktif di akun Midtrans)
8. Setelah bayar, Midtrans kirim **webhook/notification** ke backend → update status order otomatis

### 4.5 Dashboard User
- **Profil**: nama, email, no. HP, foto (opsional), ganti password
- **Alamat**: CRUD alamat (bisa lebih dari satu, tandai alamat utama), termasuk provinsi/kota/kecamatan (sinkron dengan data wilayah RajaOngkir agar ongkir akurat)
- **Histori Pesanan**: list semua order dengan status (Menunggu Pembayaran, Diproses, Dikirim, Selesai, Dibatalkan), detail per order (item, ongkir, no. resi jika ada, invoice)
- **Lacak Pesanan**: status tracking sederhana (update manual oleh admin atau dari resi kurir)

### 4.6 AI Chatbot (Customer-Facing)
- Widget chat mengambang di pojok layar
- Bisa menjawab pertanyaan umum: rekomendasi produk, cara checkout, kebijakan retur, status pesanan (dengan akses terbatas ke data order user yang login)
- Riwayat chat per sesi/user (opsional disimpan di DB)

---

## 5. Fitur — Dashboard Admin

### 5.1 Overview / Analitik Penjualan
- Grafik penjualan (harian/mingguan/bulanan) — total omzet, jumlah order
- Produk terlaris (top 5/10)
- Order terbaru (real-time list)
- Statistik: total customer, total produk, order pending pembayaran, order perlu diproses
- Filter rentang tanggal

### 5.2 Manajemen Produk (CRUD)
- Tambah/edit/hapus produk: nama, deskripsi, harga, **berat (gram)**, stok, kategori, gambar (upload multi-image ke Supabase Storage), status (aktif/nonaktif)
- Manajemen varian (opsional): ukuran/warna dengan stok & harga berbeda
- Bulk action: aktif/nonaktifkan produk, hapus massal

### 5.3 Manajemen Kategori (CRUD)
- Tambah/edit/hapus kategori, urutan tampil, gambar kategori (opsional)

### 5.4 Manajemen Pesanan
- List semua order dengan filter status, tanggal, customer
- Detail order: item, alamat kirim, kurir & ongkir, status pembayaran (auto dari Midtrans), status pengiriman (manual diupdate admin)
- Update status order manual: Diproses → Dikirim (input no. resi) → Selesai
- Export order (CSV) untuk keperluan laporan

### 5.5 Manajemen User/Customer
- List customer, detail (profil, alamat, histori order)
- Blokir/aktifkan akun customer (jika perlu)

### 5.6 Settings
- **Payment Gateway (Midtrans)**: input Client Key & Server Key, toggle mode Sandbox/Production
- **Ongkir (RajaOngkir)**: input API Key, pilih kota asal pengiriman (default warehouse)
- **AI Chatbot**: pilih provider (OpenAI/Anthropic/lainnya), input API Key, pilih model, atur system prompt/persona chatbot
- **Profil Toko**: nama toko, logo, alamat toko, kontak (untuk keperluan invoice & data pengirim di RajaOngkir)
- Semua API key disimpan **terenkripsi** di database, tidak pernah ditampilkan penuh di UI (masked, misal: `sk-••••••1234`)

### 5.7 Notifikasi Admin
- Notifikasi order baru masuk (in-app, opsional email)
- Notifikasi stok produk menipis

---

## 6. Integrasi Pihak Ketiga

### 6.1 RajaOngkir (Cek Ongkir)
**Alur:**
1. Frontend kirim: kota/kecamatan asal (dari Settings toko), kota/kecamatan tujuan (dari alamat user), total berat (gram)
2. Backend (API Route) panggil RajaOngkir API dengan API key yang tersimpan di Settings
3. Response: daftar kurir + layanan + estimasi ongkir + estimasi hari
4. Ditampilkan sebagai pilihan di halaman checkout

> **Catatan keamanan:** API key RajaOngkir **tidak boleh** dipanggil langsung dari client/browser. Semua request harus lewat backend (Next.js API Route) agar key tidak bocor.

### 6.2 Midtrans (Payment Gateway)
**Alur:**
1. Saat checkout, backend generate **Snap Token** via Midtrans Server Key
2. Frontend tampilkan Snap popup pakai Client Key
3. User bayar
4. Midtrans kirim **notifikasi webhook** (`/api/webhooks/midtrans`) ke backend → verifikasi signature → update status order & payment di DB
5. Redirect user ke halaman "Terima kasih" / status order

> **Catatan keamanan:** Server Key hanya dipakai di backend. Signature webhook **wajib** diverifikasi agar tidak ada pemalsuan status bayar.

### 6.3 AI Chatbot
- Backend punya endpoint `/api/chatbot` yang meneruskan pesan user ke provider AI (pakai API key dari Settings, disimpan terenkripsi di DB, bukan `.env` statis — karena admin ingin input dari UI)
- Bisa dikasih *context* dasar: katalog produk, kebijakan toko, dan (jika user login) ringkasan order miliknya
- Rate limiting per user untuk cegah abuse/biaya membengkak

---

## 7. Skema Database (Supabase/Postgres) — Ringkasan Tabel

| Tabel | Kolom Utama |
|---|---|
| `users` (extend Supabase auth) | id, name, phone, avatar_url, role (customer/admin), created_at |
| `addresses` | id, user_id, label, recipient_name, phone, province, city, district, postal_code, detail_address, rajaongkir_area_id, is_primary |
| `categories` | id, name, slug, image_url, sort_order |
| `products` | id, name, slug, description, price, weight_gram, stock, category_id, status, images[] |
| `product_variants` (opsional) | id, product_id, name (size/color), price_override, stock |
| `carts` / `cart_items` | id, user_id/session_id, product_id, variant_id, qty |
| `orders` | id, user_id, order_number, status, subtotal, shipping_cost, total, courier, courier_service, tracking_number, address_snapshot(json) |
| `order_items` | id, order_id, product_id, name_snapshot, price_snapshot, qty, weight_snapshot |
| `payments` | id, order_id, midtrans_transaction_id, payment_type, status, raw_response(json) |
| `settings` | key, value (encrypted where needed) — untuk RajaOngkir key, Midtrans key, AI key, dll |
| `chat_sessions` / `chat_messages` (opsional) | id, user_id, role (user/assistant), message, created_at |

RLS (Row Level Security) Supabase wajib diaktifkan: customer hanya bisa akses data miliknya sendiri; admin akses penuh via role check.

---

## 7.1 State Machine Status Order

Status order harus mengikuti alur tetap (tidak boleh loncat sembarangan) agar data konsisten:

```
PENDING_PAYMENT ──(webhook: settlement/capture)──► PAID
PENDING_PAYMENT ──(webhook: expire, atau timeout 24 jam)──► EXPIRED
PENDING_PAYMENT ──(webhook: deny/cancel)──► CANCELLED
PAID ──(admin input resi)──► PROCESSING
PROCESSING ──(admin update)──► SHIPPED
SHIPPED ──(admin/customer konfirmasi terima, atau auto 7 hari)──► COMPLETED
PAID/PROCESSING ──(admin, sebelum SHIPPED)──► CANCELLED (dengan alasan, trigger refund manual jika perlu)
```

**Aturan penting:**
- Stok produk dikurangi **saat status jadi `PAID`**, bukan saat order dibuat (mencegah stok "tersandera" oleh order yang belum bayar/ditinggal).
- Order dengan status `PENDING_PAYMENT` yang tidak dibayar dalam **X jam** (default 24 jam, bisa diatur di Settings) otomatis jadi `EXPIRED` via scheduled job (Vercel Cron / Supabase Edge Function cron).
- Setiap perpindahan status wajib dicatat di tabel `order_status_history` (order_id, from_status, to_status, changed_by, note, created_at) — penting untuk audit & dukungan customer service.

---

## 7.2 Daftar API Endpoint (Ringkasan)

### Publik / Storefront
| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/products` | List produk (filter, search, sort, pagination) |
| GET | `/api/products/[slug]` | Detail produk |
| GET | `/api/categories` | List kategori |
| POST | `/api/shipping/cost` | Hitung ongkir (proxy ke RajaOngkir, input: origin, destination, weight) |
| GET | `/api/regions` | List provinsi/kota/kecamatan (proxy RajaOngkir, untuk dropdown alamat) |

### Auth & User (butuh login)
| Method | Endpoint | Fungsi |
|---|---|---|
| GET/PUT | `/api/user/profile` | Lihat/update profil |
| GET/POST | `/api/user/addresses` | List/tambah alamat |
| PUT/DELETE | `/api/user/addresses/[id]` | Update/hapus alamat |
| GET | `/api/user/orders` | Histori pesanan user |
| GET | `/api/user/orders/[id]` | Detail 1 pesanan |

### Cart & Checkout
| Method | Endpoint | Fungsi |
|---|---|---|
| GET/POST/PUT/DELETE | `/api/cart` | Kelola isi cart |
| POST | `/api/checkout` | Buat order + validasi stok + generate Snap token Midtrans |
| POST | `/api/webhooks/midtrans` | Terima notifikasi status pembayaran dari Midtrans |

### Chatbot
| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/chatbot` | Kirim pesan ke AI, dapat balasan (rate-limited) |

### Admin (role check wajib di setiap request)
| Method | Endpoint | Fungsi |
|---|---|---|
| CRUD | `/api/admin/products` | Kelola produk |
| CRUD | `/api/admin/categories` | Kelola kategori |
| GET/PUT | `/api/admin/orders`, `/api/admin/orders/[id]` | Lihat & update status order |
| GET | `/api/admin/customers` | List & detail customer |
| GET | `/api/admin/analytics` | Data untuk dashboard (omzet, grafik, top produk) |
| GET/PUT | `/api/admin/settings` | Baca/simpan API key (RajaOngkir, Midtrans, AI) — nilai di-mask saat GET |

---

## 7.3 Edge Case & Penanganan Error yang Wajib Ditangani

| Skenario | Penanganan |
|---|---|
| Stok habis saat user checkout (race condition 2 orang beli barang terakhir bersamaan) | Validasi stok ulang di server saat create order (bukan cuma di cart), pakai DB transaction/row lock |
| User bayar tapi webhook Midtrans telat/gagal terkirim | Sediakan endpoint/manual re-check status ke Midtrans API (polling fallback) dari sisi admin atau cron |
| User double-klik tombol bayar → dobel order | Idempotency: 1 cart aktif hanya boleh generate 1 order `PENDING_PAYMENT` yang belum expired |
| Ongkir gagal dihitung (RajaOngkir down/quota habis) | Tampilkan pesan error yang jelas + tombol retry, jangan biarkan checkout stuck tanpa feedback |
| Alamat user di luar jangkauan kurir yang dipilih | Tampilkan hanya kurir yang punya rate valid dari response RajaOngkir |
| Admin lupa isi API key di Settings | Fitur terkait (ongkir/bayar/chatbot) nonaktif dengan pesan jelas di UI admin, bukan error 500 yang membingungkan |
| Webhook Midtrans dipalsukan (fake request) | Wajib verifikasi signature key (SHA512 dari order_id+status_code+gross_amount+ServerKey) sebelum update status |
| Produk dihapus admin padahal ada di order lama | Order menyimpan **snapshot** data produk (nama, harga, berat) saat dibeli — hapus produk tidak mengubah data order lama |

---

## 8. Non-Functional Requirements

- **Responsif** penuh di mobile & desktop (breakpoint mengikuti desain yang sudah ada)
- **Performa**: image optimization (Next.js `<Image>`), lazy loading, caching data produk
- **Keamanan**:
  - Semua secret key (Supabase service role, Midtrans server key, RajaOngkir key) hanya di server-side/env, tidak pernah ke client
  - Validasi input di setiap API route (Zod)
  - Webhook Midtrans wajib verifikasi signature
  - Rate limiting endpoint publik (checkout, chatbot)
- **Skalabilitas**: struktur DB & API siap untuk pertumbuhan produk/order
- **Aksesibilitas dasar**: kontras warna cukup, alt text gambar produk

---

## 9. Environment Variables (nama variabel — isi disimpan di `.env.local`, JANGAN commit ke git)

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

RAJAONGKIR_API_KEY=

MIDTRANS_MERCHANT_ID=
MIDTRANS_CLIENT_KEY=
MIDTRANS_SERVER_KEY=
MIDTRANS_IS_PRODUCTION=false

# AI Chatbot key TIDAK di sini — disimpan di tabel `settings` (input via dashboard admin)
ENCRYPTION_SECRET_KEY=   # untuk enkripsi API key yang disimpan di DB (AI key, dll)
```

> ⚠️ **Aksi wajib sebelum development dimulai:** rotate/regenerate ulang key Supabase (service role), Midtrans (server key), dan RajaOngkir yang sudah pernah dibagikan di luar `.env`, karena key tersebut sudah pernah terekspos di percakapan.

---

## 10. Alur Utama (User Flow Ringkas)

1. **Belanja**: Home → Katalog → Detail Produk → Add to Cart → Cart
2. **Checkout**: Cart → Pilih/Tambah Alamat → Sistem hitung ongkir (RajaOngkir) → Pilih kurir → Ringkasan → Bayar (Midtrans) → Konfirmasi
3. **Pasca-order**: Webhook update status → Email konfirmasi → User cek di Dashboard > Histori Pesanan
4. **Admin**: Login admin → Lihat order baru → Proses → Input resi → Update status Dikirim → Selesai otomatis/manual setelah barang diterima

---

## 11. Fase Pengembangan (Rekomendasi)

| Fase | Cakupan |
|---|---|
| **Fase 1 — Fondasi** | Setup Supabase (schema + Auth + RLS), integrasi frontend existing dengan data produk dari DB, CRUD produk & kategori di admin |
| **Fase 2 — Transaksi** | Cart, checkout, integrasi RajaOngkir, integrasi Midtrans + webhook, dashboard user (profil, alamat, histori) |
| **Fase 3 — Admin Lengkap** | Dashboard analitik penjualan, manajemen order & user, Settings (RajaOngkir/Midtrans/AI key) |
| **Fase 4 — AI Chatbot** | Endpoint chatbot, widget frontend, integrasi context produk/order, rate limiting |
| **Fase 5 — Polish** | Responsif final, optimasi performa, testing end-to-end (termasuk simulasi pembayaran sandbox Midtrans), QA |

---

## 12. Kriteria Sukses (Definition of Done)

- [ ] Customer bisa checkout end-to-end dengan ongkir otomatis sesuai berat & alamat
- [ ] Pembayaran Midtrans berhasil dan status order terupdate otomatis via webhook (bukan manual), dengan signature terverifikasi
- [ ] Order yang tidak dibayar dalam batas waktu otomatis berubah jadi `EXPIRED` tanpa campur tangan manual
- [ ] Stok tidak pernah minus meski ada 2 transaksi bersamaan untuk stok terakhir (teruji dengan test concurrent request)
- [ ] Dashboard user menampilkan alamat, histori order, profil dengan data real dari DB
- [ ] Dashboard admin: seluruh CRUD (produk, kategori, order, user) berfungsi penuh dan setiap perubahan status order tercatat di history
- [ ] Analitik penjualan menampilkan data akurat & real-time dari order yang masuk (angka omzet cocok dengan total order `PAID`+ ke atas)
- [ ] Chatbot AI aktif dan API key-nya bisa diganti admin dari menu Settings tanpa redeploy, dan langsung nonaktif dengan pesan jelas jika key belum diisi
- [ ] Seluruh halaman responsif di mobile & desktop sesuai desain asli, diuji minimal di 3 lebar layar (375px, 768px, 1440px)
- [ ] Tidak ada API key/secret yang ter-expose di client-side code (diverifikasi lewat inspect Network tab & view-source)
- [ ] Refresh halaman di tengah checkout tidak menghilangkan progress (cart & data alamat tetap ada)

---

## 13. Catatan Keamanan Penting

- Ganti (rotate) semua key yang sempat dibagikan secara terbuka sebelum go-live.
- API key AI chatbot yang diinput lewat dashboard admin harus **dienkripsi** sebelum disimpan ke database (bukan plaintext), dan hanya didekripsi di server saat dipakai memanggil provider AI.
- Aktifkan **RLS (Row Level Security)** di semua tabel Supabase agar customer tidak bisa akses data customer lain lewat client langsung.
