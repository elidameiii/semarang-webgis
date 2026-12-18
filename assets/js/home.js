// script halaman beranda: peta mini

// ---------- peta mini (svg) ----------
var svg = document.getElementById("miniMap");
var NS = "http://www.w3.org/2000/svg";
var tahunMini = "2025";
var indikatorMini = cariIndikator("taman");
var daftarPath = [];

// cari batas koordinat dulu supaya peta pas di kotak svg
var minX = 999, maxX = -999, minY = 999, maxY = -999;
for (var a = 0; a < dataKec.length; a++) {
    var poligon = dataKec[a].geometry.coordinates;
    for (var b = 0; b < poligon.length; b++) {
        var cincin = poligon[b][0];
        for (var c = 0; c < cincin.length; c++) {
            if (cincin[c][0] < minX) minX = cincin[c][0];
            if (cincin[c][0] > maxX) maxX = cincin[c][0];
            if (cincin[c][1] < minY) minY = cincin[c][1];
            if (cincin[c][1] > maxY) maxY = cincin[c][1];
        }
    }
}
// bujur dikali cos(lintang) supaya bentuk peta tidak melebar
var koreksi = Math.cos((minY + maxY) / 2 * Math.PI / 180);
var skala = 1000 / ((maxX - minX) * koreksi);
var margin = 14;
var lebar = (maxX - minX) * koreksi * skala + margin * 2;
var tinggi = (maxY - minY) * skala + margin * 2;
svg.setAttribute("viewBox", "0 0 " + lebar.toFixed(1) + " " + tinggi.toFixed(1));

function keSvg(koordinat) {
    var x = (koordinat[0] - minX) * koreksi * skala + margin;
    var y = (maxY - koordinat[1]) * skala + margin;
    return x.toFixed(1) + " " + y.toFixed(1);
}

// bikin satu path per kecamatan
for (var d = 0; d < dataKec.length; d++) {
    var rute = "";
    var semuaPoligon = dataKec[d].geometry.coordinates;
    for (var e = 0; e < semuaPoligon.length; e++) {
        for (var f = 0; f < semuaPoligon[e].length; f++) {
            var titik = semuaPoligon[e][f].map(keSvg);
            rute += "M" + titik.join("L") + "Z";
        }
    }
    var path = document.createElementNS(NS, "path");
    path.setAttribute("d", rute);
    path.setAttribute("tabindex", "0");
    svg.appendChild(path);
    pasangEvent(path, dataKec[d].properties);
    daftarPath.push({ el: path, p: dataKec[d].properties });
}

// nama kecamatan di atas peta mini. [geser x, geser y] supaya label di tengah kota tidak bertumpuk
var geserLabel = {
    "Semarang Utara": [-12, -4],
    "Semarang Tengah": [-8, -6],
    "Semarang Timur": [10, -34],
    "Gayamsari": [30, 4],
    "Semarang Selatan": [-6, 4],
    "Candisari": [8, 14],
    "Gajahmungkur": [-22, 8]
};
function pasangLabel(p) {
    // titik Tugu di data keliru, jadi dipakai titik di dalam wilayahnya
    var titik = p.nama === "Tugu" ? [110.33, -6.975] : [p.lng, p.lat];
    var xy = keSvg(titik).split(" ");
    var g = geserLabel[p.nama] || [0, 0];
    var x = Number(xy[0]) + g[0];
    var y = Number(xy[1]) + g[1];
    var teks = document.createElementNS(NS, "text");
    teks.setAttribute("class", "mini__nama");
    teks.setAttribute("y", y);
    var baris = p.nama.split(" ");
    for (var i = 0; i < baris.length; i++) {
        var t = document.createElementNS(NS, "tspan");
        t.setAttribute("x", x);
        t.setAttribute("dy", i === 0 ? (baris.length > 1 ? "-0.2em" : "0.35em") : "1.05em");
        t.textContent = baris[i];
        teks.appendChild(t);
    }
    svg.appendChild(teks);
}
// dipasang setelah semua poligon, supaya tidak tertutup
for (var n = 0; n < dataKec.length; n++) pasangLabel(dataKec[n].properties);

function pasangEvent(path, p) {
    var tampil = function () {
        document.getElementById("miniReadout").innerHTML =
            "<strong>" + p.nama + "</strong> · " + ambilNilai(p, "taman", tahunMini) + " taman · " +
            angka(ambilNilai(p, "penduduk", tahunMini)) + " jiwa";
    };
    var reset = function () {
        document.getElementById("miniReadout").textContent = "Arahkan kursor ke kecamatan";
    };
    path.onmouseenter = tampil;
    path.onfocus = tampil;
    path.onmouseleave = reset;
    path.onclick = function () {
        location.href = "peta.html#k=" + encodeURIComponent(p.nama) + "&ind=taman&y=" + tahunMini;
    };
}

// 4 kelas selang sama, sama dengan halaman peta
var warnaTaman = ["#e4f3cf", "#a5da7e", "#4cb263", "#14713f"];
function warnaMini(nilai) {
    var batas = [9.25, 17.5, 25.75];
    for (var i = 0; i < batas.length; i++) {
        if (nilai <= batas[i]) return warnaTaman[i];
    }
    return warnaTaman[3];
}

function warnaiMini() {
    for (var i = 0; i < daftarPath.length; i++) {
        var nilai = ambilNilai(daftarPath[i].p, "taman", tahunMini);
        daftarPath[i].el.setAttribute("fill", warnaMini(nilai));
    }
    document.getElementById("miniTitle").textContent = "Jumlah taman · " + tahunMini;

    var legenda = "sedikit ";
    for (var j = 0; j < warnaTaman.length; j++) {
        legenda += '<i style="background:' + warnaTaman[j] + '"></i>';
    }
    document.getElementById("miniLegend").innerHTML = legenda + " banyak";
}

// tombol 2024 / 2025
var tombolTahun = document.querySelectorAll(".mini .seg button");
for (var g = 0; g < tombolTahun.length; g++) {
    tombolTahun[g].onclick = function () {
        tahunMini = this.getAttribute("data-year");
        for (var h = 0; h < tombolTahun.length; h++) {
            tombolTahun[h].setAttribute("aria-pressed", tombolTahun[h] === this ? "true" : "false");
        }
        warnaiMini();
    };
}
warnaiMini();
