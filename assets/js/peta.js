
var daftarLapisan = [
    {
        id: "taman24", judul: "Taman Kota 2024", kolom: "t24",
        warna: ["rgba(237,248,251,0.95)", "rgba(166,187,218,0.95)", "rgba(137,107,178,0.95)", "rgba(129,15,124,0.95)"],
        batas: [1, 9.25, 17.5, 25.75, 34],
        nama: ["Sedikit", "Sedang", "Banyak", "Sangat banyak"],
        teks: ["1 - 9", "10 - 17", "18 - 25", "26 - 34"],
        satuan: "taman per kecamatan"
    },
    {
        id: "taman25", judul: "Taman Kota 2025", kolom: "t25",
        warna: ["rgba(237,248,251,0.95)", "rgba(166,187,218,0.95)", "rgba(137,107,178,0.95)", "rgba(129,15,124,0.95)"],
        batas: [1, 9.25, 17.5, 25.75, 34],
        nama: ["Sedikit", "Sedang", "Banyak", "Sangat banyak"],
        teks: ["1 - 9", "10 - 17", "18 - 25", "26 - 34"],
        satuan: "taman per kecamatan"
    },
    {
        id: "pend24", judul: "Jumlah Penduduk 2024", kolom: "p24",
        warna: ["rgba(247,251,255,0.95)", "rgba(176,210,232,0.95)", "rgba(62,142,196,0.95)", "rgba(8,48,107,0.95)"],
        batas: [34398, 77014.75, 119631.5, 162248.25, 204865],
        nama: ["Rendah", "Sedang", "Tinggi", "Sangat tinggi"],
        teks: ["sampai 77.014", "77.015 - 119.631", "119.632 - 162.248", "162.249 - 204.865"],
        satuan: "jiwa per kecamatan"
    },
    {
        id: "pend25", judul: "Jumlah Penduduk 2025", kolom: "p25",
        warna: ["rgba(247,251,255,0.95)", "rgba(176,210,232,0.95)", "rgba(62,142,196,0.95)", "rgba(8,48,107,0.95)"],
        batas: [34398, 77014.75, 119631.5, 162248.25, 204865],
        nama: ["Rendah", "Sedang", "Tinggi", "Sangat tinggi"],
        teks: ["sampai 77.014", "77.015 - 119.631", "119.632 - 162.248", "162.249 - 204.865"],
        satuan: "jiwa per kecamatan"
    }
];
var lapisanAwal = "pend25";

var batasKota = [[-7.11649701138, 110.21659832], [-6.91393435342, 110.616813026]];

var map, lapisanAktif, kecTerpilih = null;
var kotakLegenda;

function nomorKelas(nilai, lap) {
    for (var i = 0; i < 3; i++) {
        if (nilai <= lap.batas[i + 1]) return i;
    }
    return 3;
}

function warnaKelas(nilai, lap) {
    for (var i = 0; i < 3; i++) {
        if (nilai <= lap.batas[i + 1]) return lap.warna[i];
    }
    return lap.warna[3];
}

function isiPopup(p) {
    var baris = [
        ["Taman 2024", angka(p.t24)],
        ["Taman 2025", angka(p.t25)],
        ["Luas wilayah", angka(p.luas, 2) + " km²"],
        ["Penduduk 2024", angka(p.p24) + " jiwa"],
        ["Penduduk 2025", angka(p.p25) + " jiwa"]
    ];
    var html = '<div class="pop"><h3>' + amanHtml(p.nama) + "</h3>" +
        '<div class="pop__sub">Kota Semarang, Jawa Tengah</div><table>';
    for (var i = 0; i < baris.length; i++) {
        html += "<tr><th>" + baris[i][0] + '</th><td class="num">' + baris[i][1] + "</td></tr>";
    }
    return html + "</table></div>";
}

function sorot(layer) {
    layer.setStyle({ fillColor: "#ffff00", fillOpacity: 1 });
    layer.openPopup();
}

function lepasSorot(layer) {
    lapisanAktif.grup.resetStyle(layer);
    layer.closePopup();
}

function bersihkanPilihan() {
    if (kecTerpilih) {
        lepasSorot(kecTerpilih);
        kecTerpilih = null;
    }
}

function pilihKecamatan(layer) {
    bersihkanPilihan();
    map.fitBounds(layer.getBounds(), { maxZoom: 13, padding: [40, 40] });
    kecTerpilih = layer;
    sorot(layer);
}

function cariLayer(nama) {
    var hasil = null;
    lapisanAktif.grup.eachLayer(function (l) {
        if (l.feature.properties.nama === nama) hasil = l;
    });
    return hasil;
}

function aturLabel() {
    if (!lapisanAktif || !map.hasLayer(lapisanAktif.grup)) return;
    var terpakai = [];
    var daftar = lapisanAktif.labels;
    for (var i = 0; i < daftar.length; i++) {
        var layer = daftar[i];
        var el = layer.getTooltip() && layer.getTooltip().getElement();
        if (!el) continue;

        var titik = map.latLngToContainerPoint(layer.getCenter());
        var lebar = layer.feature.properties.nama.length * 7.5 + 8;
        var kotak = { x1: titik.x - lebar / 2, x2: titik.x + lebar / 2, y1: titik.y - 9, y2: titik.y + 9 };

        var bentrok = false;
        for (var j = 0; j < terpakai.length; j++) {
            var k = terpakai[j];
            if (kotak.x1 < k.x2 && kotak.x2 > k.x1 && kotak.y1 < k.y2 && kotak.y2 > k.y1) bentrok = true;
        }
        el.style.visibility = bentrok ? "hidden" : "visible";
        if (!bentrok) terpakai.push(kotak);
    }
}

function isiLegenda() {
    var lap = lapisanAktif;
    var jumlah = [0, 0, 0, 0];
    var fitur = window.WEBGIS_DATA.features;
    for (var k = 0; k < fitur.length; k++) {
        jumlah[nomorKelas(fitur[k].properties[lap.kolom], lap)]++;
    }
    var html = '<div class="legenda__kepala"><b>' + lap.judul + '</b><span class="legenda__u">' + lap.satuan + "</span></div>" +
        '<ul class="legenda__list">';
    for (var i = 3; i >= 0; i--) {
        html += '<li><i style="background:' + lap.warna[i] + '"></i>' +
            '<span class="legenda__isi"><b>' + lap.nama[i] + "</b><small>" + lap.teks[i] + "</small></span>" +
            '<span class="legenda__n">' + jumlah[i] + " kec.</span></li>";
    }
    html += "</ul>";
    kotakLegenda.innerHTML = html;
}

function buatKotakCari() {
    var kontrol = L.control({ position: "topleft" });

    kontrol.onAdd = function () {
        var div = L.DomUtil.create("div", "cari");
        div.innerHTML = '<input type="search" id="cari" placeholder="Cari kecamatan…" autocomplete="off" aria-label="Cari kecamatan">' +
            '<ul id="hasilCari" hidden></ul>';
        L.DomEvent.disableClickPropagation(div);
        L.DomEvent.disableScrollPropagation(div);
        return div;
    };

    kontrol.addTo(map);

    var input = document.getElementById("cari");
    var daftar = document.getElementById("hasilCari");

    function cocok(kata) {
        var hasil = [];
        if (kata === "") return hasil;
        for (var i = 0; i < dataKec.length; i++) {
            var p = dataKec[i].properties;
            var namaCocok = p.nama.toLowerCase().indexOf(kata) > -1;
            if (namaCocok) hasil.push(p);
        }
        return hasil;
    }

    function tutup() {
        daftar.hidden = true;
        daftar.innerHTML = "";
    }

    function buka(nama) {
        var layer = cariLayer(nama);
        if (layer) pilihKecamatan(layer);
        input.value = nama;
        tutup();
    }

    input.oninput = function () {
        var hasil = cocok(this.value.trim().toLowerCase());
        if (hasil.length === 0) {
            tutup();
            return;
        }
        var isi = "";
        for (var i = 0; i < hasil.length && i < 8; i++) {
            isi += '<li><button type="button" data-nama="' + amanHtml(hasil[i].nama) + '">' + amanHtml(hasil[i].nama) +
                "<span>" + angka(hasil[i].p25) + " jiwa</span></button></li>";
        }
        daftar.innerHTML = isi;
        daftar.hidden = false;
    };

    input.onkeydown = function (e) {
        if (e.key === "Enter") {
            var hasil = cocok(this.value.trim().toLowerCase());
            if (hasil.length > 0) buka(hasil[0].nama);
        }
        if (e.key === "Escape") tutup();
    };

    daftar.onclick = function (e) {
        var tombol = e.target.closest("button");
        if (tombol) buka(tombol.getAttribute("data-nama"));
    };
}

function buatLapisan(lap) {
    lap.grup = L.geoJSON(window.WEBGIS_DATA, {
        style: function (feature) {
            return {
                color: "rgba(0,0,0,0.95)",
                weight: 1,
                opacity: 1,
                fill: true,
                fillOpacity: 1,
                fillColor: warnaKelas(feature.properties[lap.kolom], lap)
            };
        },
        onEachFeature: function (feature, layer) {
            layer.bindPopup(isiPopup(feature.properties), { maxHeight: 400, autoPan: false, closeButton: false });
            layer.on({
                mouseover: function (e) {
                    if (e.target !== kecTerpilih) sorot(e.target);
                },
                mouseout: function (e) {
                    if (e.target !== kecTerpilih) lepasSorot(e.target);
                }
            });
        }
    });

    lap.labels = [];
    lap.grup.eachLayer(function (layer) {
        layer.bindTooltip(amanHtml(layer.feature.properties.nama), {
            permanent: true,
            direction: "center",
            className: "label-kec"
        });
        lap.labels.push(layer);
    });
    lap.labels.sort(function (a, b) { return b.feature.properties.luas - a.feature.properties.luas; });
}

function mulaiPeta() {
    map = L.map("map", { zoomControl: true, maxZoom: 18, minZoom: 9, zoomSnap: 0.25 });
    map.fitBounds(batasKota);

    var urlDe = "https://tile.openstreetmap.de/{z}/{x}/{y}.png";
    var urlBiasa = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
    var sudahPindah = false;
    var dasar = L.tileLayer(urlDe, {
        attribution: '&copy; <a href="https://openstreetmap.org" target="_blank" rel="noopener">OpenStreetMap</a> contributors, CC-BY-SA',
        maxZoom: 18
    }).addTo(map);
    dasar.on("tileerror", function () {
        if (sudahPindah) return;
        sudahPindah = true;
        dasar.setUrl(urlBiasa);
    });

    var pilihan = {};
    for (var i = 0; i < daftarLapisan.length; i++) {
        buatLapisan(daftarLapisan[i]);
        pilihan[daftarLapisan[i].judul] = daftarLapisan[i].grup;
        if (daftarLapisan[i].id === lapisanAwal) lapisanAktif = daftarLapisan[i];
    }
    lapisanAktif.grup.addTo(map);
    map.fitBounds(lapisanAktif.grup.getBounds(), { padding: [24, 24] });
    L.control.layers(pilihan, null, { collapsed: window.innerWidth < 700 }).addTo(map);

    var kontrolLegenda = L.control({ position: "bottomright" });
    kontrolLegenda.onAdd = function () {
        kotakLegenda = L.DomUtil.create("div", "legenda");
        return kotakLegenda;
    };
    kontrolLegenda.addTo(map);
    isiLegenda();

    buatKotakCari();

    map.on("baselayerchange", function (e) {
        bersihkanPilihan();
        for (var j = 0; j < daftarLapisan.length; j++) {
            if (daftarLapisan[j].grup === e.layer) lapisanAktif = daftarLapisan[j];
        }
        isiLegenda();
        aturLabel();
    });
    map.on("zoomend", aturLabel);
    map.on("click", bersihkanPilihan);
    aturLabel();

    var cocokHash = location.hash.match(/k=([^&]+)/);
    if (cocokHash) {
        var layer = cariLayer(decodeURIComponent(cocokHash[1]));
        if (layer) pilihKecamatan(layer);
    }
}

if (typeof L === "undefined") {
    document.getElementById("mapError").classList.add("on");
} else {
    mulaiPeta();
}
