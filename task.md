# Task Tracker — Implementasi PRD Giestar E-Commerce

## Fase 1 — Fondasi
- [x] Install dependencies baru
- [x] Setup `.env.local`
- [x] Setup Supabase client (browser + server)
- [x] Buat database schema SQL
- [x] Buat Auth context + provider
- [x] Buat halaman Login/Register/Forgot Password
- [x] Update Navbar (user icon, login/logout)
- [x] Buat API routes produk + kategori
- [x] Update halaman produk untuk fetch dari API (fallback ke hardcoded)

## Fase 2 — Transaksi
- [x] Cart persistence (localStorage + DB sync)
- [x] API routes cart
- [x] API route RajaOngkir (shipping cost + regions)
- [x] Update checkout page (alamat + ongkir + Midtrans)
- [x] API route checkout (create order + Snap token)
- [x] Webhook Midtrans
- [x] Dashboard User (profil, alamat, histori order)
- [x] API routes user

## Fase 3 — Dashboard Admin
- [x] Admin layout (sidebar + header)
- [x] Admin Overview / Analytics
- [x] Admin Manajemen Produk (CRUD)
- [x] Admin Manajemen Kategori (CRUD)
- [x] Admin Manajemen Pesanan
- [x] Admin Manajemen Customer
- [x] Admin Settings (API keys, profil toko)
- [x] API routes admin

## Fase 4 — AI Chatbot
- [x] Chat widget component
- [x] API route chatbot
- [x] Integrasi ke layout

## Fase 5 — Polish
- [x] Middleware (auth, rate limiting)
- [x] Update orders page (data real)
- [x] Edge cases handling
- [x] Build verification
