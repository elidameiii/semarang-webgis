var bisaAnimasi = typeof gsap !== "undefined" &&
    typeof ScrollTrigger !== "undefined" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function pecahKata(induk, daftar) {
    var anak = Array.prototype.slice.call(induk.childNodes);
    for (var i = 0; i < anak.length; i++) {
        var node = anak[i];

        if (node.nodeType === 1) {
            pecahKata(node, daftar);
        } else if (node.nodeType === 3) {
            var bagian = node.textContent.split(/(\s+)/);
            var kumpulan = document.createDocumentFragment();
            for (var j = 0; j < bagian.length; j++) {
                if (bagian[j] === "") continue;
                if (/^\s+$/.test(bagian[j])) {
                    kumpulan.appendChild(document.createTextNode(" "));
                } else {
                    var span = document.createElement("span");
                    span.className = "kata";
                    span.setAttribute("aria-hidden", "true");
                    span.textContent = bagian[j];
                    kumpulan.appendChild(span);
                    daftar.push(span);
                }
            }
            induk.replaceChild(kumpulan, node);
        }
    }
}

if (bisaAnimasi) {
    gsap.registerPlugin(ScrollTrigger);

    var judul = document.querySelectorAll("main h1, main h2");
    for (var i = 0; i < judul.length; i++) {
        if (judul[i].closest(".map-error")) continue;

        var kata = [];
        judul[i].setAttribute("aria-label", judul[i].textContent.replace(/\s+/g, " ").trim());
        pecahKata(judul[i], kata);

        gsap.from(kata, {
            opacity: 0,
            yPercent: 70,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.07,
            scrollTrigger: {
                trigger: judul[i],
                start: "top 88%",
                toggleActions: "play none none none"
            }
        });
    }

    var kotak = gsap.utils.toArray(".stats .stat, .temuan__item, #cards .stat");
    if (kotak.length > 0) {
        gsap.set(kotak, { opacity: 0, y: 26 });
        ScrollTrigger.batch(kotak, {
            start: "top 92%",
            once: true,
            onEnter: function (elemen) {
                gsap.to(elemen, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.1 });
            }
        });
    }

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
            ScrollTrigger.refresh();
        });
    }
}
