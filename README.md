# Giestar E-Commerce

Toko fashion simple dan modern  berbasis **Next.js 16**, **Tailwind CSS v4**, dan **TypeScript**.

Fitur: katalog produk, filter merek, manajemen keranjang, checkout dengan transfer bank, pelacakan pesanan, dan desain responsif.

## Teknologi

| | |
|---|---|
| **Framework** | Next.js 16 |
| **Bahasa** | TypeScript |
| **Styling** | Tailwind CSS v4 |
| **State Management** | React Context |
| **Routing** | App Router (Next.js) |
| **Deploy** | Vercel |

## Deploy ke Vercel (Tanpa Backend)

1. Buat akun di [github.com](https://github.com) jika belum punya
2. Buat repository baru di GitHub (public)
3. Jalankan perintah berikut di terminal project:

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/username/nama-repo.git
git push -u origin main
```

4. Buka [vercel.com](https://vercel.com), login dengan GitHub
5. Klik **Add New → Project**, pilih repo yang tadi dibuat
6. Framework preset **Next.js** akan terdeteksi otomatis
7. Biarkan semua pengaturan default, klik **Deploy**
8. Selesai.

> Data produk dan order sudah dummy di dalam kode. Tidak perlu database atau API.

## Dengan Supabase (Backend)

1. Buat tabel di Supabase: `products`, `orders`, dan `order_items` sesuai kebutuhan
2. Install package: `npm install @supabase/supabase-js`
3. Buat file `src/lib/supabase.ts` untuk inisialisasi client Supabase
4. Ganti data dummy dengan query dari Supabase di halaman yang diperlukan
5. Tambahkan environment variable `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` di Vercel
6. Deploy ulang
