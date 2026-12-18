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

## Catatan
Data taman berupa jumlah per kecamatan (bukan koordinat tiap taman), sehingga simbol taman diletakkan di titik pusat kecamatan.
