var temaSimpan = null;
try {
    temaSimpan = localStorage.getItem("tema-webgis");
} catch (e) {}

if (!temaSimpan) {
    temaSimpan = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
document.documentElement.setAttribute("data-theme", temaSimpan);

function temaSekarang() {
    return document.documentElement.getAttribute("data-theme");
}

function gantiTema() {
    var baru = temaSekarang() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", baru);
    try {
        localStorage.setItem("tema-webgis", baru);
    } catch (e) {}
    document.dispatchEvent(new Event("gantiTema"));
}

document.addEventListener("DOMContentLoaded", function () {
    var tombolTema = document.querySelector("[data-theme-toggle]");
    if (tombolTema) tombolTema.onclick = gantiTema;

    var tombolMenu = document.querySelector("[data-nav-toggle]");
    var nav = document.querySelector(".nav");
    if (tombolMenu) {
        tombolMenu.onclick = function () {
            nav.classList.toggle("is-open");
        };
    }

    var namaFile = location.pathname.split("/").pop() || "index.html";
    var link = document.querySelectorAll(".nav__links a");
    for (var i = 0; i < link.length; i++) {
        if (link[i].getAttribute("href") === namaFile) {
            link[i].setAttribute("aria-current", "page");
        }
    }
});

function angka(n, desimal) {
    if (n === null || n === undefined || isNaN(n)) return "-";
    return Number(n).toLocaleString("id-ID", {
        minimumFractionDigits: desimal || 0,
        maximumFractionDigits: desimal || 0
    });
}

function angkaTanda(n, desimal) {
    if (Math.abs(n) < Math.pow(10, -(desimal || 0)) / 2) return angka(0, desimal);
    if (n > 0) return "+" + angka(n, desimal);
    return "-" + angka(Math.abs(n), desimal);
}

var dataKec = window.WEBGIS_DATA.features;

var daftarIndikator = [
    { kode: "taman", nama: "Jumlah taman kota", satuan: "taman", desimal: 0, warna: "hijau",
      info: "Jumlah taman yang dikelola Disperkim di tiap kecamatan." },
    { kode: "penduduk", nama: "Jumlah penduduk", satuan: "jiwa", desimal: 0, warna: "oranye",
      info: "Jumlah penduduk tiap kecamatan." },
    { kode: "kepadatan", nama: "Kepadatan penduduk", satuan: "jiwa / km²", desimal: 0, warna: "oranye",
      info: "Jumlah penduduk per kilometer persegi." }
];

function cariIndikator(kode) {
    for (var i = 0; i < daftarIndikator.length; i++) {
        if (daftarIndikator[i].kode === kode) return daftarIndikator[i];
    }
    return daftarIndikator[0];
}

function ambilNilai(p, kode, tahun) {
    var t = tahun.slice(2); // "2024" -> "24"
    if (kode === "taman") return p["t" + t];
    if (kode === "penduduk") return p["p" + t];
    if (kode === "kepadatan") return p["k" + t];
    return null;
}

var warnaHijau = ["#e4f3cf", "#b3de84", "#66c06a", "#2a9453", "#0c6038"];
var warnaOranye = ["#fdf0cc", "#fad08a", "#f2a05a", "#d96a2c", "#a22f19"];
var warnaSelisih = ["#b4560b", "#f0b878", "#e6e8df", "#7ccbbd", "#0b766c"];
var namaKelasSelisih = ["Turun besar", "Turun", "Hampir tetap", "Naik", "Naik besar"];

function buatSkema(indikator, tahun) {
    var nilai = [];
    var batas = [];
    var warna;
    var i;

    if (tahun === "delta") {
        for (i = 0; i < dataKec.length; i++) {
            var a = ambilNilai(dataKec[i].properties, indikator.kode, "2024");
            var b = ambilNilai(dataKec[i].properties, indikator.kode, "2025");
            nilai.push((a === null || b === null) ? 0 : b - a);
        }
        var maks = 0;
        for (i = 0; i < nilai.length; i++) {
            if (Math.abs(nilai[i]) > maks) maks = Math.abs(nilai[i]);
        }
        if (maks === 0) maks = 1;
        batas = [-0.5 * maks, -0.08 * maks, 0.08 * maks, 0.5 * maks];
        warna = warnaSelisih;
    } else {
        for (i = 0; i < dataKec.length; i++) {
            var v = ambilNilai(dataKec[i].properties, indikator.kode, tahun);
            if (v !== null) nilai.push(v);
        }
        var urut = nilai.slice().sort(function (x, y) { return x - y; });
        for (i = 1; i < 5; i++) {
            batas.push(urut[Math.floor(urut.length * i / 5)]);
        }
        warna = indikator.warna === "hijau" ? warnaHijau : warnaOranye;
    }

    function kelasDari(v) {
        var k = 0;
        for (var j = 0; j < batas.length; j++) {
            if (v >= batas[j]) k = j + 1;
        }
        return k;
    }

    var legenda = [];
    for (i = 0; i < 5; i++) {
        legenda.push({ warna: warna[i], teks: "", jumlah: 0, min: null, maks: null });
    }
    for (i = 0; i < nilai.length; i++) {
        var l = legenda[kelasDari(nilai[i])];
        l.jumlah++;
        if (l.min === null || nilai[i] < l.min) l.min = nilai[i];
        if (l.maks === null || nilai[i] > l.maks) l.maks = nilai[i];
    }
    for (i = 0; i < 5; i++) {
        if (tahun === "delta") {
            legenda[i].teks = namaKelasSelisih[i];
        } else if (legenda[i].jumlah > 0) {
            legenda[i].teks = angka(legenda[i].min, indikator.desimal);
            if (legenda[i].min !== legenda[i].maks) {
                legenda[i].teks += " - " + angka(legenda[i].maks, indikator.desimal);
            }
        }
    }

    return {
        legenda: legenda,
        warnaDari: function (v) {
            if (v === null || v === undefined || isNaN(v)) return "#9aa8a0";
            return warna[kelasDari(v)];
        }
    };
}

function amanHtml(teks) {
    return String(teks).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
