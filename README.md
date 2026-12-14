# ujb-tes — Kalkulator PWA

Kalkulator sederhana berbasis web yang bisa dipasang seperti aplikasi (PWA) dan tetap berjalan offline.

## Fitur
- Operasi dasar: tambah, kurang, kali, bagi
- Persen, ubah tanda (±), hapus satu digit, reset (AC)
- Format angka Indonesia (titik ribuan, koma desimal)
- Dukungan keyboard: angka, `+ - * /`, `Enter`/`=`, `Backspace`, `Esc`
- Bisa dipasang (tombol **Pasang**) dan dipakai offline lewat service worker

## Struktur
| File | Isi |
|---|---|
| `index.html` | Halaman utama |
| `styles.css` | Tampilan |
| `app.js` | Logika kalkulator dan pendaftaran service worker |
| `sw.js` | Service worker untuk cache offline |
| `manifest.webmanifest` | Metadata PWA (nama, ikon, warna) |
| `icons/` | Ikon aplikasi |
| `vercel.json` | Header untuk service worker dan manifest di Vercel |

## Menjalankan di lokal
```bash
npx serve .
```
Lalu buka `http://localhost:3000`.

## Deploy ke Vercel
Impor repo ini di Vercel. Pilih **Framework Preset: Other**, biarkan Build Command dan Output Directory kosong, lalu klik **Deploy**.

Setelah mengubah file aplikasi, naikkan versi `CACHE` di `sw.js` (misalnya `kalkulator-v2`) agar pengguna mendapat versi terbaru.
