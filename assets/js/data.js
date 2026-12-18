var NS = "http://www.w3.org/2000/svg";

var tip = document.getElementById("tip");

function tampilTip(html, e) {
    tip.innerHTML = html;
    tip.classList.add("on");
    var x = e.clientX + 14;
    var y = e.clientY + 14;
    if (x + tip.offsetWidth > window.innerWidth - 8) x = e.clientX - tip.offsetWidth - 14;
    if (y + tip.offsetHeight > window.innerHeight - 8) y = e.clientY - tip.offsetHeight - 14;
    tip.style.left = x + "px";
    tip.style.top = y + "px";
}

function pasangTip(el, html) {
    el.onmousemove = function (e) { tampilTip(html, e); };
    el.onmouseleave = function () { tip.classList.remove("on"); };
}

function buatEl(nama, atribut, induk) {
    var el = document.createElementNS(NS, nama);
    for (var k in atribut) {
        el.setAttribute(k, atribut[k]);
    }
    if (induk) induk.appendChild(el);
    return el;
}

function buatTeks(induk, isi, atribut) {
    var t = buatEl("text", atribut, induk);
    t.textContent = isi;
    return t;
}

function skalaSumbu(maks, jumlahGaris) {
    var kasar = maks / jumlahGaris;
    var pangkat = Math.pow(10, Math.floor(Math.log10(kasar)));
    var f = kasar / pangkat;
    var langkah;
    if (f <= 1) langkah = 1;
    else if (f <= 2) langkah = 2;
    else if (f <= 5) langkah = 5;
    else langkah = 10;
    langkah = langkah * pangkat;

    var banyak = Math.ceil(maks / langkah - 0.000001);
    return { langkah: langkah, banyak: banyak, maks: langkah * banyak };
}

function gambarGrafik(idWadah, kunci24, kunci25, warna24, warna25, satuan, lebarKanan) {
    var data = [];
    for (var i = 0; i < dataKec.length; i++) data.push(dataKec[i].properties);
    data.sort(function (a, b) { return b[kunci25] - a[kunci25] || b[kunci24] - a[kunci24]; });

    var hp = window.innerWidth < 600;
    var lebar = hp ? 340 : 640;
    var lebarLabel = hp ? 118 : 132;
    var tinggiBaris = 31;
    var tinggi = 6 + data.length * tinggiBaris + 26;

    var maks = 0;
    for (i = 0; i < data.length; i++) {
        maks = Math.max(maks, data[i][kunci24], data[i][kunci25]);
    }
    var sumbu = skalaSumbu(maks, 4);

    function posisiX(nilai) {
        return lebarLabel + nilai / sumbu.maks * (lebar - lebarLabel - lebarKanan);
    }

    var svg = buatEl("svg", { viewBox: "0 0 " + lebar + " " + tinggi });

    for (i = 0; i <= sumbu.banyak; i++) {
        var nilaiGaris = i * sumbu.langkah;
        buatEl("line", { x1: posisiX(nilaiGaris), x2: posisiX(nilaiGaris), y1: 6, y2: tinggi - 22, "class": "grid" }, svg);
        buatTeks(svg, angka(nilaiGaris), { x: posisiX(nilaiGaris), y: tinggi - 6, "text-anchor": "middle" });
    }

    for (i = 0; i < data.length; i++) {
        var p = data[i];
        var y = 6 + i * tinggiBaris;
        var grup = buatEl("g", { "class": "hot" }, svg);

        buatEl("rect", { x: 0, y: y, width: lebar, height: tinggiBaris, fill: "transparent" }, grup);
        buatTeks(grup, p.nama, { x: lebarLabel - 10, y: y + 20, "text-anchor": "end", "class": "lbl" });
        buatEl("rect", { x: lebarLabel, y: y + 4, width: Math.max(2, posisiX(p[kunci24]) - lebarLabel), height: 10, rx: 3, fill: warna24 }, grup);
        buatEl("rect", { x: lebarLabel, y: y + 16, width: Math.max(2, posisiX(p[kunci25]) - lebarLabel), height: 10, rx: 3, fill: warna25 }, grup);
        buatTeks(grup, angka(p[kunci25]), { x: posisiX(p[kunci25]) + 6, y: y + 25, "class": "lbl" });

        pasangTip(grup, "<b>" + p.nama + "</b>2024: " + angka(p[kunci24]) + " " + satuan + "<br>2025: " + angka(p[kunci25]) + " " + satuan);
    }

    document.getElementById(idWadah).appendChild(svg);
}

function buatTabel(opsi) {
    var urutKolom = opsi.urut;
    var urutNaik = true;
    var kataCari = "";
    var tabel = document.getElementById(opsi.idTabel);
    var kepalaEl = tabel.querySelector("thead tr");
    var badanEl = tabel.querySelector("tbody");

    function gambar() {
        var kepala = "";
        var i;
        for (i = 0; i < opsi.kolom.length; i++) {
            var status = "none";
            if (opsi.kolom[i].kode === urutKolom) status = urutNaik ? "ascending" : "descending";
            kepala += '<th scope="col" aria-sort="' + status + '"><button type="button" data-kode="' + opsi.kolom[i].kode + '">' + opsi.kolom[i].judul + "</button></th>";
        }
        kepalaEl.innerHTML = kepala;

        var tombol = kepalaEl.querySelectorAll("button");
        for (i = 0; i < tombol.length; i++) {
            tombol[i].onclick = function () {
                var kode = this.getAttribute("data-kode");
                if (kode === urutKolom) {
                    urutNaik = !urutNaik;
                } else {
                    urutKolom = kode;
                    urutNaik = kode === "nama";
                }
                gambar();
            };
        }

        var semua = opsi.baris();
        var data = [];
        for (i = 0; i < semua.length; i++) {
            if (kataCari === "" || semua[i].nama.toLowerCase().indexOf(kataCari) > -1) data.push(semua[i]);
        }

        data.sort(function (a, b) {
            var x = a[urutKolom];
            var y = b[urutKolom];
            var hasil = typeof x === "string" ? x.localeCompare(y, "id") : x - y;
            return urutNaik ? hasil : -hasil;
        });

        var isi = "";
        for (i = 0; i < data.length; i++) {
            isi += "<tr>";
            for (var j = 0; j < opsi.kolom.length; j++) {
                var k = opsi.kolom[j];
                if (k.kode === "nama") {
                    isi += '<td><a href="peta.html#k=' + encodeURIComponent(data[i].nama) + "&ind=" + opsi.ind + '&y=2025">' + data[i].nama + "</a></td>";
                } else {
                    isi += '<td class="num">' + k.isi(data[i]) + "</td>";
                }
            }
            isi += "</tr>";
        }
        if (data.length === 0) {
            isi = '<tr><td colspan="' + opsi.kolom.length + '" style="text-align:center">Tidak ada kecamatan yang cocok</td></tr>';
        }
        badanEl.innerHTML = isi;
    }

    document.getElementById(opsi.idCari).oninput = function () {
        kataCari = this.value.trim().toLowerCase();
        gambar();
    };

    gambar();
    return { gambar: gambar };
}

function teksSaja(kunci, desimal) {
    return function (p) { return angka(p[kunci], desimal); };
}

function buatKategori(ambil) {
    var nilai = [];
    for (var i = 0; i < dataKec.length; i++) nilai.push(ambil(dataKec[i].properties));
    var urut = nilai.slice().sort(function (x, y) { return x - y; });
    var b1 = urut[Math.floor(urut.length / 3)];
    var b2 = urut[Math.floor(urut.length * 2 / 3)];

    function kelas(v) {
        if (v >= b2) return 2;
        if (v >= b1) return 1;
        return 0;
    }

    var min = [null, null, null];
    var maks = [null, null, null];
    for (i = 0; i < nilai.length; i++) {
        var k = kelas(nilai[i]);
        if (min[k] === null || nilai[i] < min[k]) min[k] = nilai[i];
        if (maks[k] === null || nilai[i] > maks[k]) maks[k] = nilai[i];
    }
    var rentang = [];
    for (i = 0; i < 3; i++) {
        if (min[i] === null) rentang.push("-");
        else if (min[i] === maks[i]) rentang.push(angka(min[i]));
        else rentang.push(angka(min[i]) + " - " + angka(maks[i]));
    }
    return { kelas: kelas, rentang: rentang };
}

var namaKelas = ["Rendah", "Sedang", "Tinggi"];

function lencana(jenis, k) {
    return '<span class="kat kat--' + jenis + k + '">' + namaKelas[k] + "</span>";
}

var tahunBanding = "2025";

function barisBanding() {
    var t = tahunBanding.slice(2);
    var kp = buatKategori(function (p) { return p["p" + t]; });
    var kt = buatKategori(function (p) { return p["t" + t]; });
    var hasil = [];
    for (var i = 0; i < dataKec.length; i++) {
        var p = dataKec[i].properties;
        hasil.push({
            nama: p.nama,
            pen: p["p" + t],
            tam: p["t" + t],
            kp: kp.kelas(p["p" + t]),
            kt: kt.kelas(p["t" + t])
        });
    }
    return hasil;
}

function gambarMatriks() {
    var t = tahunBanding.slice(2);
    var kp = buatKategori(function (p) { return p["p" + t]; });
    var kt = buatKategori(function (p) { return p["t" + t]; });
    var h = '<div class="mx-sudut"></div>';
    var r, c, i;

    for (c = 0; c < 3; c++) {
        h += '<div class="mx-kop"><b>Taman ' + namaKelas[c].toLowerCase() + "</b><small>" + kt.rentang[c] + " taman</small></div>";
    }

    for (r = 2; r >= 0; r--) {
        h += '<div class="mx-kop mx-kop--baris"><b>Penduduk ' + namaKelas[r].toLowerCase() + "</b><small>" + kp.rentang[r] + " jiwa</small></div>";
        for (c = 0; c < 3; c++) {
            var nama = [];
            for (i = 0; i < dataKec.length; i++) {
                var p = dataKec[i].properties;
                if (kp.kelas(p["p" + t]) === r && kt.kelas(p["t" + t]) === c) nama.push(p.nama);
            }
            nama.sort(function (a, b) { return a.localeCompare(b, "id"); });

            var nada = c < r ? "kurang" : (c > r ? "lebih" : "sama");
            var isi = "";
            for (i = 0; i < nama.length; i++) {
                isi += '<a class="chip" href="peta.html#k=' + encodeURIComponent(nama[i]) + '&ind=taman&y=' + tahunBanding + '">' + nama[i] + "</a>";
            }
            if (isi === "") isi = '<span class="kosong">-</span>';
            h += '<div class="mx-sel mx-sel--' + nada + '">' + isi + "</div>";
        }
    }
    document.getElementById("matriks").innerHTML = h;
}

var daftarTab = ["penduduk", "taman", "banding"];

function bukaTab(nama) {
    if (daftarTab.indexOf(nama) === -1) nama = "penduduk";
    for (var i = 0; i < daftarTab.length; i++) {
        var aktif = daftarTab[i] === nama;
        document.getElementById("t-" + daftarTab[i]).setAttribute("aria-selected", aktif ? "true" : "false");
        document.getElementById("p-" + daftarTab[i]).hidden = !aktif;
    }
}

var tombolTab = document.querySelectorAll("[data-tab]");
for (var n = 0; n < tombolTab.length; n++) {
    tombolTab[n].onclick = function () {
        var nama = this.getAttribute("data-tab");
        bukaTab(nama);
        try {
            history.replaceState(null, "", "#" + nama);
        } catch (e) {}
    };
}
window.onhashchange = function () { bukaTab(location.hash.replace("#", "")); };

var tombolTahun = document.querySelectorAll("[data-tahun]");
for (n = 0; n < tombolTahun.length; n++) {
    tombolTahun[n].onclick = function () {
        tahunBanding = this.getAttribute("data-tahun");
        for (var j = 0; j < tombolTahun.length; j++) {
            tombolTahun[j].setAttribute("aria-pressed", tombolTahun[j] === this ? "true" : "false");
        }
        gambarMatriks();
        tabelBanding.gambar();
    };
}

gambarGrafik("chartP", "p24", "p25", "#91bcd0", "#2091c5", "jiwa", 58);
gambarGrafik("chartT", "t24", "t25", "#9fd3ad", "#15803d", "taman", 34);

buatTabel({
    idTabel: "tblP", idCari: "qP", ind: "penduduk", urut: "nama",
    baris: function () { return dataKec.map(function (f) { return f.properties; }); },
    kolom: [
        { kode: "nama", judul: "Kecamatan" },
        { kode: "luas", judul: "Luas (km²)", isi: teksSaja("luas", 2) },
        { kode: "p24", judul: "Penduduk 2024", isi: teksSaja("p24") },
        { kode: "p25", judul: "Penduduk 2025", isi: teksSaja("p25") }
    ]
});

buatTabel({
    idTabel: "tblT", idCari: "qT", ind: "taman", urut: "nama",
    baris: function () { return dataKec.map(function (f) { return f.properties; }); },
    kolom: [
        { kode: "nama", judul: "Kecamatan" },
        { kode: "t24", judul: "Taman 2024", isi: teksSaja("t24") },
        { kode: "t25", judul: "Taman 2025", isi: teksSaja("t25") }
    ]
});

var tabelBanding = buatTabel({
    idTabel: "tblB", idCari: "qB", ind: "taman", urut: "nama",
    baris: barisBanding,
    kolom: [
        { kode: "nama", judul: "Kecamatan" },
        { kode: "pen", judul: "Penduduk", isi: teksSaja("pen") },
        { kode: "kp", judul: "Kelompok penduduk", isi: function (p) { return lencana("o", p.kp); } },
        { kode: "tam", judul: "Taman", isi: teksSaja("tam") },
        { kode: "kt", judul: "Kelompok taman", isi: function (p) { return lencana("h", p.kt); } }
    ]
});

gambarMatriks();
bukaTab(location.hash.replace("#", ""));
