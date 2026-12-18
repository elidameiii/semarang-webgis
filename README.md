# WebGIS Pemetaan Persebaran Taman Kota terhadap Jumlah Penduduk — Kota Semarang 2024–2025

Situs statis (HTML + CSS + JavaScript), tanpa backend dan tanpa proses build.

## Struktur
```
index.html        Beranda (hero, peta mini, ringkasan, sorotan)
peta.html         Peta interaktif (Leaflet), 4 lapisan: taman 2024/2025, penduduk 2024/2025
data.html         Rekap data: tab penduduk, tab taman kota, tab perbandingan + unduh CSV/GeoJSON
tentang.html      Tujuan, sumber data, metode
assets/css/style.css
assets/js/common.js   tema, format angka, hitungan data
assets/js/home.js | peta.js | data.js
assets/img/hero.jpg   (opsional) foto latar beranda
data/kecamatan.js     data utama yang dibaca semua halaman
data/kecamatan.geojson | kecamatan.csv   salinan untuk diunduh
build_data.py         skrip menggabungkan GeoJSON QGIS + file Excel
```

## Menjalankan lokal
Cukup buka `index.html`, atau jalankan server sederhana: `python -m http.server 8000` lalu buka http://localhost:8000.
Peta, font, dan peta dasar membutuhkan internet (Leaflet & tile dimuat dari CDN).

## Hosting
Unggah seluruh folder ke hosting statis apa pun: GitHub Pages, Netlify, Vercel, Cloudflare Pages, atau hosting kampus.
GitHub Pages: buat repositori, unggah isi folder ini ke branch `main`, lalu aktifkan Settings > Pages > Deploy from branch.

## Mengganti foto latar beranda
Simpan foto sebagai `assets/img/hero.jpg`. Lapisan gradasi hijau otomatis berada di atasnya agar teks tetap terbaca.

## Memperbarui data
1. Ekspor ulang layer QGIS ke GeoJSON dan perbarui file Excel.
2. Ubah path file di bagian atas `build_data.py`, lalu jalankan `python build_data.py` (butuh pandas & openpyxl).
3. Skrip menulis ulang folder `data/`.

## Catatan
Data taman berupa jumlah per kecamatan (bukan koordinat tiap taman), sehingga simbol taman diletakkan di titik pusat kecamatan.
