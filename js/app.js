/* =====================================================================
   Doğum Günü Zaman Tüneli — ana uygulama (vanilla JS, kütüphanesiz)
   İçerik: data/icerik.js   Temalar: js/temalar.js
   ===================================================================== */
function UYGULAMA() {
  "use strict";

  var SITE = window.SITE || {};
  var ANILAR = Array.isArray(window.ANILAR) ? window.ANILAR : [];
  var NOTLAR = Array.isArray(window.NOTLAR) ? window.NOTLAR : [];
  var SIRA = Array.isArray(window.DONEM_SIRASI) ? window.DONEM_SIRASI : [];
  var TEMALAR = window.TEMALAR || {};
  var VARSAYILAN = window.VARSAYILAN_TEMA || "Kapak";

  var NS = "http://www.w3.org/2000/svg";
  var azalt = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var ZARF_RENK = ["#f9d5e5", "#e3d5f7", "#d3e8f8", "#fde2c8", "#d8f0dc", "#fff0b8", "#f7d6d0", "#dfe4ff"];
  var MUHUR_RENK = ["#b8325e", "#7d4fb0", "#3f73a8", "#c0672e", "#3d8a5b", "#b8902a", "#a8403a", "#5560b8"];
  var ACILAN_ANAHTAR = "zamanTuneli.acilanZarflar";
  var SIFRE_ANAHTAR = "zamanTuneli.kilitAcik";
  var ISIM = String(SITE.isim || "Sevgilim").trim();

  /* ------------------------------------------------------------------
     Yardımcılar
     ------------------------------------------------------------------ */
  function $(s, k) { return (k || document).querySelector(s); }
  function $$(s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); }

  function el(etiket, oz, cocuklar) {
    var e = document.createElement(etiket);
    if (oz) Object.keys(oz).forEach(function (k) {
      var v = oz[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k === "html") e.innerHTML = v; // sadece kendi yazdığımız sabit SVG'ler için
      else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    });
    ekle(e, cocuklar);
    return e;
  }
  function ekle(e, cocuklar) {
    if (cocuklar === null || cocuklar === undefined) return e;
    [].concat(cocuklar).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      e.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
    });
    return e;
  }
  function ikon(id, sinif) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("focusable", "false");
    if (sinif) s.setAttribute("class", sinif);
    var u = document.createElementNS(NS, "use");
    u.setAttribute("href", "#" + id);
    s.appendChild(u);
    return s;
  }
  function paragraflar(metin) {
    return String(metin || "").split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
  }
  function titret(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* sessizce geç */ } }
  function kucukHarf(s) { return String(s || "").trim().toLocaleLowerCase("tr"); }

  /* Türkçe ekler: Elif'e / Ayşe'ye, Zeynep'ten / Mert'ten / Ayşe'den, Elif'in / Duru'nun */
  var UNLU = "aeıioöuü";
  function sonUnlu(s) { s = kucukHarf(s); for (var i = s.length - 1; i >= 0; i--) if (UNLU.indexOf(s[i]) > -1) return s[i]; return "e"; }
  function unluyleBiter(s) { s = kucukHarf(s); return UNLU.indexOf(s[s.length - 1]) > -1; }
  function kalinMi(s) { return "aıou".indexOf(sonUnlu(s)) > -1; }
  function yonelme(s) { return s + "'" + (unluyleBiter(s) ? "y" : "") + (kalinMi(s) ? "a" : "e"); }
  function ayrilma(s) { var sert = /[fstkçşhp]$/.test(kucukHarf(s)); return s + "'" + (sert ? "t" : "d") + (kalinMi(s) ? "a" : "e") + "n"; }
  function ilgi(s) {
    var u = sonUnlu(s), v = { a: "ı", "ı": "ı", o: "u", u: "u", e: "i", i: "i", "ö": "ü", "ü": "ü" }[u] || "i";
    return s + "'" + (unluyleBiter(s) ? "n" : "") + v + "n";
  }

  /* Tarih */
  function tarihParcala(s) {
    var m = String(s || "").trim().match(/^(\d{4})(?:[-./](\d{1,2}))?(?:[-./](\d{1,2}))?/);
    if (!m) return null;
    return { y: +m[1], m: m[2] ? Math.min(12, Math.max(1, +m[2])) : null, d: m[3] ? +m[3] : null };
  }
  function tarihMetni(t) {
    if (!t) return "";
    return (t.d && t.m ? t.d + " " : "") + (t.m ? AYLAR[t.m - 1] + " " : "") + t.y;
  }
  function tarihAnahtar(t) { return t ? t.y * 10000 + (t.m || 0) * 100 + (t.d || 0) : 99999999; }
  var DOGUM = tarihParcala(SITE.dogumTarihi);
  var TANISMA = tarihParcala(SITE.tanismaTarihi);

  function yasHesapla(t) {
    if (!t || !DOGUM) return null;
    var ay = (t.y - DOGUM.y) * 12 + ((t.m || DOGUM.m || 1) - (DOGUM.m || 1));
    if (t.d && DOGUM.d && t.m && t.d < DOGUM.d) ay -= 1;
    if (ay < 0) return null;
    var yil = Math.floor(ay / 12);
    if (yil >= 1) return { sayi: yil, ek: " yaşında", kisa: " yaş" };
    if (ay === 0) return { sayi: 0, ek: "", kisa: "", metin: "yeni doğdu" };
    return { sayi: ay, ek: " aylık", kisa: " aylık" };
  }
  function gunFarki(t) {
    if (!t) return 0;
    var bas = new Date(t.y, (t.m || 1) - 1, t.d || 1);
    var bugun = new Date(); bugun.setHours(0, 0, 0, 0);
    return Math.max(0, Math.round((bugun - bas) / 86400000));
  }
  function binlik(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function roma(n) {
    var r = "", t = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
    t.forEach(function (x) { while (n >= x[0]) { r += x[1]; n -= x[0]; } });
    return r;
  }

  /* Sayarak artan sayı */
  function say(elm, bas, son, sure, bicim) {
    bicim = bicim || String;
    if (elm) elm._sayNo = (elm._sayNo || 0) + 1;
    if (azalt || bas === son || !elm) { if (elm) elm.textContent = bicim(son); return; }
    var t0 = null, no = elm._sayNo;
    function adim(t) {
      if (elm._sayNo !== no) return;
      if (t0 === null) t0 = t;
      var o = Math.min(1, (t - t0) / sure), e = 1 - Math.pow(1 - o, 3);
      elm.textContent = bicim(Math.round(bas + (son - bas) * e));
      if (o < 1) requestAnimationFrame(adim);
    }
    requestAnimationFrame(adim);
  }

  /* Yer tutucu görsel (dosya bulunamazsa) */
  var YER_TUTUCU = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#fbe0ec"/><stop offset="1" stop-color="#e6dcf6"/></linearGradient></defs>' +
    '<rect width="400" height="500" fill="url(#g)"/><path d="M200 300c-50-36-66-66-50-86 14-18 38-12 50 6 12-18 36-24 50-6 16 20 0 50-50 86z" fill="#f2a9c6" opacity=".8"/>' +
    '<text x="200" y="370" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#a66a8a">Fotoğraf yakında</text></svg>');

  /* ------------------------------------------------------------------
     Temalar ve dönemler
     ------------------------------------------------------------------ */
  function temaBul(ad) {
    if (TEMALAR[ad]) return { ad: ad, t: TEMALAR[ad] };
    var n = kucukHarf(ad);
    for (var k in TEMALAR) if (kucukHarf(k) === n) return { ad: k, t: TEMALAR[k] };
    return { ad: VARSAYILAN, t: TEMALAR[VARSAYILAN] || { anahtar: "kapak", renkler: {}, parcaciklar: [], ikon: "kitap" } };
  }

  function donemleriHazirla() {
    var gruplar = {}, sira = [];
    SIRA.forEach(function (d) { gruplar[kucukHarf(d)] = { ad: d, anilar: [] }; });
    var bilinmeyen = [];
    ANILAR.forEach(function (a, i) {
      if (!a || typeof a !== "object") return;
      var k = kucukHarf(a.donem);
      if (!gruplar[k]) {
        gruplar[k] = { ad: String(a.donem || "Diğer").trim() || "Diğer", anilar: [] };
        bilinmeyen.push(k);
        if (window.console) console.warn("[Zaman Tüneli] '" + a.donem + "' dönemi DONEM_SIRASI listesinde yok; sona eklendi.");
      }
      gruplar[k].anilar.push({ ani: a, sira: i, t: tarihParcala(a.tarih) });
    });
    SIRA.map(kucukHarf).concat(bilinmeyen).forEach(function (k) {
      var g = gruplar[k];
      if (!g || !g.anilar.length) return; // boş dönem gizlenir
      g.anilar.sort(function (x, y) { return (tarihAnahtar(x.t) - tarihAnahtar(y.t)) || (x.sira - y.sira); });
      sira.push(g);
    });
    return sira;
  }

  /* ------------------------------------------------------------------
     Sayfa üretimi
     ------------------------------------------------------------------ */
  var kitap = $("#kitap");
  var sayfalar = []; // {el, tema, temaAd, tur, gosterge, toc}
  var tumFotolar = [];

  function temaStili(t) {
    var r = (t && t.renkler) || {};
    return ["--ust:" + (r.ust || "#fbe3ec"), "--orta:" + (r.orta || r.ust || "#f3d9f0"), "--alt:" + (r.alt || "#e8dcf7"),
      "--vurgu:" + (r.vurgu || "#c98aa8"), "--yazi:" + (r.yazi || "#4a2740"), "--kart:" + (r.kart || "rgba(255,250,246,.86)")].join(";");
  }

  var SUS_IKON = { yildiz: "i-yildiz", kalp: "i-kalp", isilti: "i-isilti", bulut: "bulut", nota: "i-nota", yaprak: "yaprak", balon: "i-balon", zarf: "i-zarf", tac: "i-tac", cikartma: "i-yildiz" };
  var tohum = 7;
  function sahteRnd() { tohum = (tohum * 9301 + 49297) % 233280; return tohum / 233280; }

  function sayfaOlustur(tur, temaAd, sinif, koseSayisi) {
    var tb = temaBul(temaAd);
    var s = el("section", { class: "sayfa " + tur + "-sayfasi tema-" + tb.t.anahtar + (sinif ? " " + sinif : ""), style: temaStili(tb.t) });
    var koseler = koseSayisi === 4 ? ["sol-ust", "sag-ust", "sol-alt", "sag-alt"] : ["sol-ust", "sag-alt"];
    koseler.forEach(function (k) { s.appendChild(ikon("kose", "kose " + k)); });
    if (tb.t.susler && !azalt) {
      var sk = el("div", { class: "suslar", "aria-hidden": "true" });
      tb.t.susler.forEach(function (ad, i) {
        var d = el("div", { class: "sus s-" + ad });
        d.style.left = (6 + sahteRnd() * 78) + "%";
        d.style.top = (12 + (i / tb.t.susler.length) * 70 + sahteRnd() * 10) + "%";
        d.setAttribute("data-hiz", ((sahteRnd() - .35) * .5).toFixed(2));
        if (ad === "karalama") {
          d.innerHTML = '<svg viewBox="0 0 60 40"><path d="M4 30 q10 -24 20 -4 t20 -6 t14 -10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
        } else d.appendChild(ikon(SUS_IKON[ad] || "i-isilti"));
        sk.appendChild(d);
      });
      s.appendChild(sk);
    }
    return { el: s, tema: tb.t, temaAd: tb.ad };
  }
  function sayfaEkle(sy, tur, gosterge, toc) {
    sy.tur = tur; sy.gosterge = gosterge; sy.toc = toc;
    sy.index = sayfalar.length;
    sy.el.id = sy.el.id || "sayfa-" + sy.index;
    sayfalar.push(sy);
    kitap.appendChild(sy.el);
    return sy;
  }

  function fotoOlustur(src, alt, sinif, egim, tembel, liste, idx) {
    var img = el("img", { src: src, alt: alt, width: "800", height: "1000", decoding: "async", loading: tembel ? "lazy" : null, draggable: "false" });
    img.addEventListener("error", function hata() { img.removeEventListener("error", hata); img.src = YER_TUTUCU; });
    var b = el("button", { class: "polaroid " + (sinif || ""), type: "button", style: "--egim:" + egim + "deg", "aria-label": alt + " — büyütmek için dokun" },
      [el("span", { class: "foto-kutu ken" }, img)]);
    b.addEventListener("click", function () { Goruntuleyici.ac(liste, idx); });
    return b;
  }

  var SAHNELER = {
    ayDogar:
      '<svg class="acilis-sahnesi" viewBox="0 0 260 150" aria-hidden="true">' +
      '<g class="ay-grubu"><circle cx="130" cy="66" r="46" fill="url(#isik)" opacity=".8"/><use href="#i-ay" x="96" y="32" width="68" height="68" color="#fff1c4"/></g>' +
      '<use class="sahne-yildiz" href="#i-isilti" x="34" y="18" width="14" height="14" color="#fff"/>' +
      '<use class="sahne-yildiz" href="#i-isilti" x="206" y="30" width="12" height="12" color="#fff6d8"/>' +
      '<use class="sahne-yildiz" href="#i-isilti" x="70" y="52" width="9" height="9" color="#fff"/>' +
      '<g class="sahne-bulut" color="#ffffff"><use href="#bulut" x="18" y="86" width="130" height="64"/></g>' +
      '<g class="sahne-bulut sb2" color="#fdf3fb"><use href="#bulut" x="118" y="92" width="130" height="62"/></g></svg>',
    kalemKaralama:
      '<svg class="acilis-sahnesi" viewBox="0 0 260 150" aria-hidden="true" style="color:var(--vurgu)"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path class="ciz" pathLength="1" d="M40 74 l9 -24 l9 24 l-23 -14 h28 z"/>' +
      '<path class="ciz" style="animation-delay:.6s" pathLength="1" d="M208 78 c-16 -11 -18 -27 -7 -29 c6 -1 7 4 7 7 c0 -3 1 -8 7 -7 c11 2 9 18 -7 29z"/>' +
      '<path class="ciz" style="animation-delay:1.1s" pathLength="1" d="M118 50 c7 0 9 9 2 11 c-9 2 -13 -9 -6 -15 c9 -9 24 -2 22 11 c-2 12 -20 16 -28 6"/>' +
      '<path class="ciz" style="animation-delay:1.5s" pathLength="1" d="M50 118 q20 -12 40 0 t40 0 t40 0 t40 0"/></g>' +
      '<use class="kalem-hareket" href="#i-kalem" x="30" y="94" width="28" height="28" color="#e3a23b"/>' +
      '<g class="kagit-ucak"><path d="M20 30 l34 -10 l-12 22 l-6 -8z" fill="#fff" stroke="#b49ac8" stroke-width="1.2" stroke-linejoin="round"/><path d="M36 34 l18 -14" stroke="#b49ac8" stroke-width="1"/></g></svg>',
    gunBatimi:
      '<svg class="acilis-sahnesi" viewBox="0 0 260 150" aria-hidden="true"><defs><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c8"/><stop offset="1" stop-color="#ff9ab8"/></linearGradient>' +
      '<clipPath id="ufuk"><rect x="0" y="0" width="260" height="108"/></clipPath></defs>' +
      '<g clip-path="url(#ufuk)"><circle class="sahne-gunes" cx="130" cy="100" r="46" fill="url(#gb)"/></g>' +
      '<g stroke="#fff" stroke-linecap="round" opacity=".7"><path d="M40 112 h180" stroke-width="2"/><path d="M70 122 h120" stroke-width="2"/><path d="M100 132 h60" stroke-width="2"/></g>' +
      '<g fill="#fff"><text class="sahne-nota" x="40" y="80" font-size="26">♪</text><text class="sahne-nota n2" x="200" y="70" font-size="30">♫</text><text class="sahne-nota n3" x="170" y="96" font-size="22">♪</text></g></svg>',
    gokkusagi:
      '<svg class="acilis-sahnesi" viewBox="0 0 260 150" aria-hidden="true"><g fill="none" stroke-width="9" stroke-linecap="round">' +
      '<path class="ciz" pathLength="1" stroke="#ff9ec7" d="M30 136 A100 100 0 0 1 230 136"/>' +
      '<path class="ciz" style="animation-delay:.2s" pathLength="1" stroke="#ffd27a" d="M41 136 A89 89 0 0 1 219 136"/>' +
      '<path class="ciz" style="animation-delay:.4s" pathLength="1" stroke="#b9e7a8" d="M52 136 A78 78 0 0 1 208 136"/>' +
      '<path class="ciz" style="animation-delay:.6s" pathLength="1" stroke="#9fdcf5" d="M63 136 A67 67 0 0 1 197 136"/>' +
      '<path class="ciz" style="animation-delay:.8s" pathLength="1" stroke="#cdb4f5" d="M74 136 A56 56 0 0 1 186 136"/></g>' +
      '<g color="#fff"><use href="#bulut" x="4" y="110" width="80" height="40"/><use href="#bulut" x="176" y="110" width="80" height="40"/></g></svg>',
    kalpler:
      '<svg class="acilis-sahnesi" viewBox="0 0 260 150" aria-hidden="true">' +
      '<use class="sahne-kalp" href="#i-kalp" x="78" y="28" width="80" height="80" color="#d9486f"/>' +
      '<use class="sahne-kalp k2" href="#i-kalp" x="116" y="44" width="66" height="66" color="#f28aa5"/>' +
      '<use href="#yaprak" x="40" y="40" width="18" height="18" color="#c9375f" transform="rotate(-20 49 49)"/>' +
      '<use href="#yaprak" x="206" y="96" width="16" height="16" color="#e0607e" transform="rotate(30 214 104)"/>' +
      '<use class="sahne-yildiz" href="#i-isilti" x="196" y="30" width="14" height="14" color="#fff"/></svg>',
    havaiFisek: (function () {
      function patlama(cx, cy, r, renk, sinif) {
        var s = '<g class="fisek ' + sinif + '" style="transform-origin:' + cx + 'px ' + cy + 'px">';
        for (var i = 0; i < 10; i++) {
          var a = i / 10 * Math.PI * 2, x = cx + Math.cos(a) * r - 5, y = cy + Math.sin(a) * r - 5;
          s += '<use href="#i-kalp" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="10" height="10" color="' + renk + '"/>';
        }
        return s + "</g>";
      }
      return '<svg class="acilis-sahnesi" viewBox="0 0 260 150" aria-hidden="true">' + patlama(80, 60, 44, "#e7b75a", "") + patlama(180, 54, 40, "#f4a3c2", "f2") + patlama(130, 92, 34, "#fff1c8", "f3") +
        '<use href="#i-tac" x="112" y="108" width="36" height="36" color="#d9a956"/></svg>';
    })(),
    konusmaBalonlari:
      '<svg class="posta-kutusu balon-sahnesi" viewBox="0 0 240 170" aria-hidden="true">' +
      '<g class="balon-g b1"><path d="M30 30 h110 a18 18 0 0 1 18 18 v34 a18 18 0 0 1 -18 18 h-84 l-20 16 l4 -16 h-10 a18 18 0 0 1 -18 -18 v-34 a18 18 0 0 1 18 -18z" fill="#fde3ee" stroke="#e2709b" stroke-width="1.6"/>' +
      '<circle class="yaziyor" cx="62" cy="66" r="5" fill="#e2709b"/><circle class="yaziyor y2" cx="84" cy="66" r="5" fill="#e2709b"/><circle class="yaziyor y3" cx="106" cy="66" r="5" fill="#e2709b"/></g>' +
      '<g class="balon-g b2"><path d="M110 92 h96 a16 16 0 0 1 16 16 v26 a16 16 0 0 1 -16 16 h-6 l4 14 l-18 -14 h-76 a16 16 0 0 1 -16 -16 v-26 a16 16 0 0 1 16 -16z" fill="#ece3fb" stroke="#9a6bd0" stroke-width="1.6"/>' +
      '<use href="#i-kalp" x="148" y="108" width="26" height="26" color="#e2709b"/></g>' +
      '<use class="sahne-yildiz" href="#i-isilti" x="200" y="40" width="14" height="14" color="#d9a956"/>' +
      '<use class="sahne-yildiz" href="#i-isilti" x="20" y="130" width="10" height="10" color="#d9a956"/></svg>',
    postaKutusu:
      '<svg class="posta-kutusu" viewBox="0 0 240 190" aria-hidden="true">' +
      '<rect x="112" y="110" width="16" height="78" rx="3" fill="#b98aa6"/>' +
      '<path d="M64 70 a36 36 0 0 1 72 0 v46 h-72z" fill="#e88fb3"/><path d="M136 70 a36 36 0 0 0 -36 -36 h44 a36 36 0 0 1 36 36 v46 h-44z" fill="#d06f98"/>' +
      '<rect x="64" y="70" width="72" height="46" fill="#f2a5c4"/><ellipse cx="100" cy="72" rx="22" ry="6" fill="#7a3e60" opacity=".5"/>' +
      '<rect x="176" y="46" width="5" height="40" fill="#8a5a78"/><path d="M181 46 h26 l-6 8 l6 8 h-26z" fill="#e5484d"/>' +
      '<use href="#kose" x="66" y="76" width="30" height="30" color="#fff2d9" opacity=".8"/>' +
      '<g class="uc-zarf" style="--dx:-70px;--dr:-24deg"><use href="#i-zarf" x="88" y="54" width="26" height="26" color="#f7c6d9"/></g>' +
      '<g class="uc-zarf z2" style="--dx:40px;--dr:18deg"><use href="#i-zarf" x="88" y="54" width="24" height="24" color="#d8c4f3"/></g>' +
      '<g class="uc-zarf z3" style="--dx:-20px;--dr:-8deg"><use href="#i-zarf" x="88" y="54" width="22" height="22" color="#c7dcf7"/></g>' +
      '<g class="uc-zarf z4" style="--dx:80px;--dr:30deg"><use href="#i-zarf" x="88" y="54" width="24" height="24" color="#fde2c8"/></g></svg>'
  };

  /* ---- Kapak: leylek bohçayı eve bırakır ---- */
  var LEYLEK_SAHNESI =
    '<svg class="leylek-sahnesi" viewBox="0 0 360 400" aria-hidden="true">' +
    '<defs><pattern id="bohcaDesen" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#f7b9cf"/><circle cx="3.5" cy="3.5" r="1.1" fill="#fff" opacity=".8"/></pattern>' +
    '<radialGradient id="pencereIsik" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="evDuvar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#463b78"/><stop offset="1" stop-color="#2e2756"/></linearGradient>' +
    '<linearGradient id="leylekGovde" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d9dcea"/></linearGradient>' +
    '<linearGradient id="leylekGaga" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff6a3d"/><stop offset="1" stop-color="#e0452a"/></linearGradient>' +
    '<filter id="leylekIsik" x="-20%" y="-40%" width="140%" height="180%"><feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#fff" flood-opacity=".35"/></filter></defs>' +
    // ay ve yıldızlar
    '<g class="ls-ay"><circle cx="300" cy="64" r="40" fill="url(#isik)" opacity=".28"/><use href="#i-ay" x="282" y="46" width="36" height="36" color="#fff1c4"/></g>' +
    '<use class="sahne-yildiz" href="#i-isilti" x="46" y="40" width="12" height="12" color="#fff"/>' +
    '<use class="sahne-yildiz" href="#i-isilti" x="236" y="24" width="9" height="9" color="#fff6d8"/>' +
    '<use class="sahne-yildiz" href="#i-isilti" x="118" y="92" width="7" height="7" color="#fff"/>' +
    // tepeler, ağaçlar
    '<path d="M0 326 C60 298 120 310 180 320 C240 330 300 294 360 310 V400 H0Z" fill="#1c2045"/>' +
    '<g fill="#121535"><rect x="70" y="316" width="4" height="30"/><circle cx="72" cy="306" r="17"/><circle cx="88" cy="318" r="11"/><rect x="292" y="312" width="4" height="30"/><circle cx="294" cy="302" r="15"/><circle cx="279" cy="314" r="10"/></g>' +
    '<path d="M0 354 C80 334 140 344 200 350 C260 356 320 338 360 346 V400 H0Z" fill="#12152f"/>' +
    // ev
    '<g class="ls-ev">' +
    '<circle class="ls-ev-hale" cx="180" cy="312" r="70" fill="url(#pencereIsik)"/>' +
    '<rect x="200" y="260" width="12" height="26" fill="#3a2f63"/>' +
    '<rect x="146" y="290" width="68" height="62" rx="2" fill="url(#evDuvar)"/>' +
    '<path d="M136 294 L180 254 L224 294 Z" fill="#5d4182"/><path d="M136 294 L180 254 L224 294" fill="none" stroke="#f3cf8a" stroke-opacity=".45" stroke-width="1.2"/>' +
    '<g class="ls-pencere"><rect x="154" y="304" width="15" height="15" rx="2" fill="#ffd98a"/><rect x="191" y="304" width="15" height="15" rx="2" fill="#ffd98a"/>' +
    '<path d="M161.5 304 v15 M154 311.5 h15 M198.5 304 v15 M191 311.5 h15" stroke="#3a2f63" stroke-width="1.4"/></g>' +
    '<path d="M171 352 V334 a9 9 0 0 1 18 0 V352 Z" fill="#251f45"/><circle cx="185" cy="343" r="1.2" fill="#f3cf8a"/>' +
    '<use href="#i-kalp" x="174" y="266" width="12" height="12" color="#f7a8c4" opacity=".9"/>' +
    '</g>' +
    '<circle class="ls-kapi-parlama" cx="180" cy="340" r="40" fill="url(#isik)"/>' +
    // bohça (gaga ucuna bağlı; uçarken sallanır, sonra kapının önüne iner)
    '<g class="ls-bohca"><g transform="scale(1.15)">' +
    '<path d="M0 0 L-4 15 M0 0 L5 15" stroke="#f6ead6" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
    '<path d="M-7 17 Q0 7 8 17 Z" fill="#f29bbb"/>' +
    '<path d="M-14 17 C-17 33 -11 46 0 46 C11 46 17 33 14 17 Z" fill="url(#bohcaDesen)"/>' +
    '<path d="M-14 17 C-17 33 -11 46 0 46 C11 46 17 33 14 17" fill="none" stroke="#e07aa2" stroke-width="1"/>' +
    '<circle cx="0" cy="25" r="6.5" fill="#ffdcc6"/><path d="M-3 25 q1.3 1.2 2.4 0 M1.6 25 q1.3 1.2 2.4 0" stroke="#8a5a50" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<circle cx="-3.6" cy="27.6" r="1.3" fill="#ffb3b3" opacity=".7"/><circle cx="3.6" cy="27.6" r="1.3" fill="#ffb3b3" opacity=".7"/>' +
    '</g></g>' +
    // leylek: gaga ucu (0,0) noktasında; kanatlar omuzdan çırpar
    '<g class="ls-leylek"><g transform="scale(.6) translate(262 1)" filter="url(#leylekIsik)">' +
    '<g transform="translate(-122 -2)"><g class="ls-kanat uzak">' +
    '<path d="M0 0 C8 -30 30 -62 62 -88 L72 -80 C46 -56 30 -28 26 2 Z" fill="#c9cde0"/>' +
    '<path d="M26 2 C30 -28 46 -56 72 -80 L78 -96 L86 -84 L96 -98 L100 -84 L112 -94 L112 -78 L124 -84 L118 -66 C96 -40 70 -12 52 8 Z" fill="#3a3a58" stroke="#8d90b8" stroke-width="1"/>' +
    '</g></g>' +
    '<path d="M-82 8 L-20 16 M-84 12 L-22 22" stroke="#ef5a35" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M-92 -6 C-80 -8 -66 -6 -58 -2 C-66 4 -80 6 -92 4 Z" fill="#f2f3f8"/>' +
    '<path d="M-170 -8 C-150 -20 -110 -18 -92 -8 C-84 -3 -84 3 -92 6 C-112 14 -150 14 -170 2 Z" fill="url(#leylekGovde)"/>' +
    '<path d="M-168 -4 C-184 -6 -198 -8 -212 -8" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none"/>' +
    '<ellipse cx="-218" cy="-9" rx="10" ry="8" fill="#fff"/>' +
    '<path d="M-226 -12 a4 3 0 0 1 7 -1" stroke="#1b1b2e" stroke-width="2" fill="none"/><circle cx="-222" cy="-11" r="1.8" fill="#1b1b2e"/>' +
    '<path d="M-226 -11 L-262 -1 L-226 -4 Z" fill="url(#leylekGaga)"/>' +
    '<g transform="translate(-130 -6)"><g class="ls-kanat yakin">' +
    '<path d="M0 0 C8 -30 30 -62 62 -88 L72 -80 C46 -56 30 -28 26 2 Z" fill="#fff"/>' +
    '<path d="M8 -10 C18 -34 36 -58 60 -78 M16 -4 C26 -30 42 -54 66 -74" stroke="#e3e6f1" stroke-width="1.2" fill="none"/>' +
    '<path d="M26 2 C30 -28 46 -56 72 -80 L78 -96 L86 -84 L96 -98 L100 -84 L112 -94 L112 -78 L124 -84 L118 -66 C96 -40 70 -12 52 8 Z" fill="#26263c" stroke="#b9bce0" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<path d="M44 -20 L60 -14 M58 -40 L76 -34 M70 -58 L90 -54" stroke="#55577a" stroke-width="1"/>' +
    '</g></g>' +
    '</g></g>' +
    // eve inince yükselen kalpler
    '<g class="ls-kalpler"><use class="ls-kalp k1" href="#i-kalp" x="166" y="318" width="10" height="10" color="#ff9ec2"/>' +
    '<use class="ls-kalp k2" href="#i-kalp" x="184" y="322" width="8" height="8" color="#ffd0e2"/>' +
    '<use class="ls-kalp k3" href="#i-kalp" x="176" y="326" width="12" height="12" color="#ff8fb8"/></g>' +
    '</svg>';

  function iki(n) { return (n < 10 ? "0" : "") + n; }

  function kapakSayfasi() {
    var sy = sayfaOlustur("kapak", "Kapak", "", 4);
    if (SITE.kapakFoto) tumFotolar.push(SITE.kapakFoto);
    var tarih = DOGUM ? (DOGUM.d ? iki(DOGUM.d) + "." : "") + (DOGUM.m ? iki(DOGUM.m) + "." : "") + DOGUM.y : "";
    var yildiz = String(SITE.gizliNot || "").trim() ? el("button", { class: "gizli-yildiz", type: "button", "aria-label": "Küçük yıldız" }, ikon("i-isilti")) : null;
    ekle(sy.el, [
      el("p", { class: "bir-varmis", "aria-label": "Bir varmış bir yokmuş..." }),
      el("div", { class: "leylek-kutu", html: LEYLEK_SAHNESI }),
      tarih ? el("p", { class: "dogum-tarihi", text: tarih }) : null,
      el("p", { class: "kapak-alt giris-cumlesi", text: SITE.girisCumlesi || "Bir gün dünya biraz daha güzelleşti." }),
      SITE.giristeIsim === false ? el("div", { class: "kapak-isim-sarmal" }, yildiz) : el("div", { class: "kapak-isim-sarmal" }, [el("h1", { class: "kapak-isim", text: ISIM }), yildiz]),
      el("p", { class: "kaydir-ipucu" }, [el("span", { text: "Kaydır, masal başlasın ↓" })])
    ]);
    if (yildiz) GizliYildiz.bagla(yildiz);
    return sayfaEkle(sy, "kapak", { metin: tarih || "Bir varmış bir yokmuş" }, { baslik: "Bir varmış bir yokmuş", ikon: "i-ay" });
  }

  /* ---- Bölüm başlığı ---- */
  function bolumSayfasi(grup, no, tb) {
    var sy = sayfaOlustur("bolum", grup.ad, "", 4);
    var yillar = grup.anilar.map(function (x) { return x.t && x.t.y; }).filter(Boolean);
    var aralik = yillar.length ? (Math.min.apply(null, yillar) === Math.max.apply(null, yillar) ? String(yillar[0]) : Math.min.apply(null, yillar) + " – " + Math.max.apply(null, yillar)) : "";
    var sahne = tb.t.acilis && SAHNELER[tb.t.acilis] ? el("div", { html: SAHNELER[tb.t.acilis] }).firstChild : null;
    ekle(sy.el, [
      sahne,
      el("p", { class: "bolum-no", text: roma(no) + ". Bölüm" }),
      el("h2", { class: "bolum-adi", "aria-label": tb.t.baslik || grup.ad }, el("span", { class: "yazim" }, el("span", { text: tb.t.baslik || grup.ad }))),
      aralik ? el("p", { class: "bolum-yillar", text: aralik }) : null,
      ikon("ayrac", "bolum-ayrac"),
      tb.t.altBaslik ? el("p", { class: "bolum-ozet", text: tb.t.altBaslik }) : null
    ]);
    return sayfaEkle(sy, "bolum", { metin: roma(no) + ". Bölüm · " + (tb.t.baslik || grup.ad) }, { baslik: roma(no) + ". Bölüm · " + (tb.t.baslik || grup.ad), ikon: "i-" + (tb.t.ikon || "kalp"), aralik: aralik, donem: true });
  }

  /* ---- Tanıştığımız Gün ---- */
  function tanismaSayfasi() {
    var sy = sayfaOlustur("tanisma", "Tanışma", "", 2);
    var gun = gunFarki(TANISMA);
    ekle(sy.el, [
      el("div", { class: "karartma", "aria-hidden": "true" }),
      el("div", { class: "tanisma-sahne", "aria-hidden": "true" }, [
        el("span", { class: "isik-nokta sol" }), el("span", { class: "isik-nokta sag" }), ikon("i-kalp", "birlesen-kalp")
      ]),
      el("h2", { class: "ve-bir-gun", text: "Ve bir gün..." }),
      el("p", { class: "tanisma-tarih", text: tarihMetni(TANISMA) }),
      gun ? el("p", { class: "tanisma-sayac", text: "Yollarımız kesişti. O günden beri " + binlik(gun) + " gün geçti." }) : null
    ]);
    return sayfaEkle(sy, "tanisma", { metin: "Tanıştığımız gün", yil: TANISMA.y }, { baslik: "Tanıştığımız Gün", ikon: "i-kalp", aralik: tarihMetni(TANISMA) });
  }

  /* ---- Anı ---- */
  var EGIMLER = [-3, 2.5, -1.5, 3, -2.2, 1.8];
  function aniSayfasi(kayit, tb, sayac) {
    var ani = kayit.ani, t = kayit.t, yas = yasHesapla(t);
    var sy = sayfaOlustur("ani", tb.ad, "", 2);
    var anahtar = tb.t.anahtar;
    var fotolar = (Array.isArray(ani.fotograflar) ? ani.fotograflar : [ani.fotograflar]).filter(Boolean);
    if (!fotolar.length) fotolar = [YER_TUTUCU];
    var baslik = String(ani.baslik || "");
    var liste = fotolar.map(function (f, i) { tumFotolar.push(f); return { src: f, alt: baslik + (fotolar.length > 1 ? " (" + (i + 1) + "/" + fotolar.length + ")" : "") }; });
    var egim = EGIMLER[sayac % EGIMLER.length];

    var fotoAlani = el("div", { class: "ani-foto-alani giris" });
    if (anahtar === "genclik") ekle(fotoAlani, [el("span", { class: "dagnik d1", "aria-hidden": "true" }), el("span", { class: "dagnik d2", "aria-hidden": "true" })]);
    if (fotolar.length > 1) {
      var galeri = el("div", { class: "galeri", role: "group", "aria-label": baslik + " — fotoğraf galerisi" });
      var noktalar = el("div", { class: "galeri-noktalar", "aria-hidden": "true" });
      fotolar.forEach(function (f, i) {
        var p = fotoOlustur(f, liste[i].alt, "", EGIMLER[(sayac + i) % EGIMLER.length], true, liste, i);
        if (anahtar === "sevgililik") p.appendChild(el("span", { class: "ip-igne", "aria-hidden": "true" }));
        galeri.appendChild(p);
        noktalar.appendChild(el("span", { class: i === 0 ? "aktif" : "" }));
      });
      var gz;
      galeri.addEventListener("scroll", function () {
        cancelAnimationFrame(gz);
        gz = requestAnimationFrame(function () {
          var ogeler = galeri.querySelectorAll(".polaroid"), orta = galeri.scrollLeft + galeri.clientWidth / 2, en = 0, enUzak = 1e9;
          for (var i = 0; i < ogeler.length; i++) {
            var u = Math.abs(ogeler[i].offsetLeft + ogeler[i].offsetWidth / 2 - orta);
            if (u < enUzak) { enUzak = u; en = i; }
          }
          $$("span", noktalar).forEach(function (n, i) { n.classList.toggle("aktif", i === en); });
        });
      }, { passive: true });
      ekle(fotoAlani, [galeri, noktalar, el("p", { class: "galeri-ipucu", text: "← kaydır, " + fotolar.length + " fotoğraf →" })]);
    } else {
      var tek = fotoOlustur(fotolar[0], liste[0].alt, "", egim, true, liste, 0);
      if (anahtar === "sevgililik") tek.appendChild(el("span", { class: "ip-igne", "aria-hidden": "true" }));
      fotoAlani.appendChild(tek);
    }
    if (anahtar === "okul") {
      fotoAlani.insertAdjacentHTML("beforeend",
        '<svg class="karalama-svg k1" viewBox="0 0 64 46" aria-hidden="true"><path pathLength="1" d="M32 6 l6 14 l15 1 l-12 9 l4 14 l-13 -8 l-13 8 l4 -14 l-12 -9 l15 -1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>' +
        '<svg class="karalama-svg k2" viewBox="0 0 64 46" aria-hidden="true"><path pathLength="1" d="M4 30 q8 -16 16 0 t16 0 t16 0 t8 -6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>');
    }

    // Meta
    var meta = el("p", { class: "ani-meta" });
    var yilSpan = el("span", { class: "say-yil", text: t ? String(t.y) : "" });
    if (t) meta.appendChild(el("span", {}, [t.m ? (t.d ? t.d + " " : "") + AYLAR[t.m - 1] + " " : "", yilSpan]));
    var yasSpan = null;
    if (yas) {
      if (yas.metin) meta.appendChild(el("span", { text: yas.metin }));
      else { yasSpan = el("span", { class: "say-yas", text: String(yas.sayi) }); meta.appendChild(el("span", {}, [yasSpan, yas.ek])); }
    }
    if (ani.yer) meta.appendChild(el("span", { class: "yer" }, [ikon("i-konum"), String(ani.yer)]));

    var hikaye = el("div", { class: "ani-hikaye" }), i = 0;
    paragraflar(ani.hikaye).forEach(function (pg) {
      var p = el("p", { style: "margin:0 0 .5em" });
      (pg.match(/[^.!?…]+[.!?…]+["'”»)]*\s*|[^.!?…]+$/g) || [pg]).forEach(function (cumle) {
        p.appendChild(el("span", { class: "satir", style: "--i:" + (i++), text: cumle }));
      });
      hikaye.appendChild(p);
    });

    var kart = el("div", { class: "ani-kart" }, [
      el("div", { class: "satir-blok", style: "--i:0" }, meta),
      el("h3", { class: "ani-baslik satir-blok", style: "--i:1", text: baslik }),
      hikaye,
      ani.anlatan ? el("p", { class: "anlatan satir-blok", style: "--i:" + (i + 1), text: "Anlatan: " + ani.anlatan }) : null
    ]);
    if (anahtar === "sevgililik") {
      sy.el.insertAdjacentHTML("beforeend", '<svg class="kirmizi-ip" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" vector-effect="non-scaling-stroke" d="M50 0 C40 8 62 14 50 24 M50 72 C62 80 38 90 50 100"/></svg>');
    }
    var yaziVar = String(ani.baslik || "").trim() || String(ani.hikaye || "").trim() || ani.anlatan || meta.childNodes.length;
    ekle(sy.el, el("div", { class: "ani-icerik" + (yaziVar ? "" : " sadece-foto") }, [fotoAlani, yaziVar ? kart : null]));

    sy.ilkGorunur = function () {
      if (t && DOGUM) say(yilSpan, Math.max(DOGUM.y, t.y - 6), t.y, 1400);
      if (yasSpan) say(yasSpan, 0, yas.sayi, 1400);
    };
    var g = { yil: t ? t.y : null };
    if (yas) { g.yas = yas.sayi; g.yasEk = yas.metin ? "" : yas.kisa; g.yasMetin = yas.metin; }
    return sayfaEkle(sy, "ani", g, { baslik: baslik || "Anı", tarih: tarihMetni(t) });
  }

  /* ---- Zarf (notlar ve final mektubu ortak) ---- */
  function zarfOlustur(o) {
    // o: {renk, muhur, harf, kime, kim, etiket, kagitIcerik(el), id, acildiMi, kagitAltEk(el)}
    var sahne = el("div", { class: "zarf-sahne" + (o.acildiMi ? " daha-once" : ""), style: "--zarf:" + o.renk + ";--muhur:" + o.muhur });
    var muhur = el("span", { class: "mum-muhur", "aria-hidden": "true" });
    if (o.harf) muhur.textContent = o.harf; else { var k = ikon("i-kalp"); k.style.width = "24px"; k.style.height = "24px"; muhur.appendChild(k); }
    var zarf = el("button", { class: "zarf", type: "button", "aria-label": o.etiket }, [
      el("span", { class: "zarf-ic" }), el("span", { class: "zarf-mektup-onizleme" }), el("span", { class: "zarf-on" }),
      el("span", { class: "zarf-kapak" }, muhur),
      el("span", { class: "zarf-yazi" }, [el("span", { class: "zarf-kime", text: o.kime }), o.kim ? el("span", { class: "zarf-kim", text: o.kim }) : null]),
      o.acildiMi ? null : el("span", { class: "zarf-acilmadi", title: "Henüz açılmadı" }, ikon("i-kalp"))
    ]);
    sahne.appendChild(zarf);
    var kapatBtn = el("button", { class: "buton ikincil", type: "button", text: "Zarfa geri koy" });
    var kagit = el("div", { class: "kagit", role: "region", "aria-label": o.etiket.replace(" aç", ""), tabindex: "-1", "aria-hidden": "true" }, [
      el("div", { class: "kagit-kaydir" }, o.kagitIcerik),
      el("div", { class: "kagit-alt" }, [o.kagitAltEk || el("span"), kapatBtn])
    ]);
    function ac() {
      var ilk = !sahne.classList.contains("aciliyor") && !sahne.classList.contains("daha-once");
      sahne.classList.add("aciliyor");
      titret(15);
      setTimeout(function () {
        kagit.classList.add("acik"); kagit.setAttribute("aria-hidden", "false");
        try { kagit.focus({ preventScroll: true }); } catch (e) { /* eski tarayıcı */ }
      }, ilk && !azalt ? 1150 : 150);
      var u = zarf.querySelector(".zarf-acilmadi"); if (u) u.remove();
      if (o.id) Zarflar.isaretle(o.id);
    }
    function kapat() {
      kagit.classList.remove("acik"); kagit.setAttribute("aria-hidden", "true");
      if (o.sesDurdur) o.sesDurdur();
      zarf.focus({ preventScroll: true });
    }
    zarf.addEventListener("click", ac);
    kapatBtn.addEventListener("click", kapat);
    return { sahne: sahne, kagit: kagit };
  }

  /* ---- Arkadaş mesajları: konuşma balonları ---- */
  var BALON_RENK = ["#fde3ee", "#ece3fb", "#e1eefb", "#fdeedd", "#e3f4e6", "#fff4cf", "#fbe2df", "#e6e8ff"];
  var AVATAR_RENK = ["#e2709b", "#9a6bd0", "#4f86c0", "#d98a4b", "#4f9a6c", "#c9a33a", "#c35c55", "#6670c9"];

  function notlarGiris(no) {
    var sy = sayfaOlustur("notlar-giris", "Seni Sevenlerden", "", 4);
    var n = NOTLAR.length;
    ekle(sy.el, [
      el("div", { html: SAHNELER.konusmaBalonlari }).firstChild,
      el("p", { class: "bolum-no", text: roma(no) + ". Bölüm" }),
      el("h2", { class: "bolum-adi" }, el("span", { class: "yazim" }, el("span", { text: "Seni Sevenlerden" }))),
      ikon("ayrac", "bolum-ayrac"),
      el("p", { class: "notlar-alt bolum-yillar", text: n + " kişi sana bir mesaj bıraktı" })
    ]);
    return sayfaEkle(sy, "bolum", { metin: roma(no) + ". Bölüm · Seni Sevenlerden" }, { baslik: roma(no) + ". Bölüm · Seni Sevenlerden", ikon: "i-zarf", aralik: n + " mesaj", donem: true });
  }

  function mesajlarSayfasi() {
    var sy = sayfaOlustur("mesajlar", "Seni Sevenlerden", "", 2);
    var liste = el("div", { class: "mesaj-listesi" }), hedefler = [];
    NOTLAR.forEach(function (not, i) {
      if (!not || typeof not !== "object") return;
      var kimden = String(not.kimden || "Bir dost").trim();
      var harf = ((Array.from ? Array.from(kimden)[0] : kimden.charAt(0)) || "♥").toLocaleUpperCase("tr");
      var avatar;
      if (not.foto) {
        tumFotolar.push(not.foto);
        var img = el("img", { src: not.foto, alt: "", width: "120", height: "120", loading: "lazy", decoding: "async" });
        img.addEventListener("error", function h() { img.removeEventListener("error", h); img.replaceWith(document.createTextNode(harf)); });
        avatar = el("button", { class: "mesaj-avatar", type: "button", "aria-label": kimden + " fotoğrafını büyüt", style: "--avatar:" + AVATAR_RENK[i % AVATAR_RENK.length] }, img);
        avatar.addEventListener("click", function () { Goruntuleyici.ac([{ src: not.foto, alt: kimden }], 0); });
      } else avatar = el("span", { class: "mesaj-avatar", "aria-hidden": "true", style: "--avatar:" + AVATAR_RENK[i % AVATAR_RENK.length], text: harf });

      var balon = el("div", { class: "balon" });
      paragraflar(not.not).forEach(function (p) { balon.appendChild(el("p", { text: p })); });
      if (not.ses) {
        var sesBtn = el("button", { class: "buton ses-buton", type: "button", "aria-pressed": "false" }, [ikon("i-oynat"), el("span", { text: "Sesli notu dinle" })]);
        sesBtn.addEventListener("click", function () { Ses.degistir(not.ses, sesBtn); });
        balon.appendChild(sesBtn);
      }
      var m = el("article", { class: "mesaj " + (i % 2 ? "sag" : "sol"), style: "--balon:" + BALON_RENK[i % BALON_RENK.length], "aria-label": ayrilma(kimden) + " mesaj" }, [
        avatar,
        el("div", { class: "mesaj-govde" }, [
          el("p", { class: "mesaj-kimden" }, [kimden, not.kim ? el("span", { text: " · " + not.kim }) : null]),
          balon
        ])
      ]);
      liste.appendChild(m);
      hedefler.push({ toc: { baslik: kimden, alt: not.kim || "" }, hedef: m });
    });
    ekle(sy.el, [el("p", { class: "mesaj-ust", text: "Sevgili " + yonelme(ISIM) + "..." }), liste]);
    sy.ilkGorunur = function () {
      var ms = $$(".mesaj", liste);
      if (azalt || !("IntersectionObserver" in window)) { ms.forEach(function (x) { x.classList.add("goster"); }); return; }
      var io = new IntersectionObserver(function (g) {
        g.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("goster"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -12% 0px" });
      ms.forEach(function (x) { io.observe(x); });
    };
    var sayfa = sayfaEkle(sy, "mesajlar", { metin: "Seni Sevenlerden" }, { baslik: "Mesajlar" });
    hedefler.forEach(function (h) { h.index = sayfa.index; });
    return { sayfa: sayfa, hedefler: hedefler };
  }

  /* ---- Zaman tüneli: bebeklikten gençliğe, derinlikten gelen fotoğraflar ---- */
  var TUNEL_DUZEN = [
    { x: -0.17, y: -0.13, b: 0.9, r: -6 }, { x: 0.18, y: -0.06, b: 1, r: 4 },
    { x: -0.12, y: 0.07, b: 0.95, r: -3 }, { x: 0.15, y: 0.1, b: 0.88, r: 6 }
  ];
  function tunelSayfasi(gruplar, no) {
    var tb = temaBul("Zaman Tüneli");
    var sy = sayfaOlustur("tunel", "Zaman Tüneli", azalt ? "duz" : "", 2);
    var ogeler = [], liste = [], toc = [];
    var arkaFoto = SITE.tunelArkaFoto || null;
    gruplar.forEach(function (g) {
      g.anilar.forEach(function (k) {
        var a = k.ani, yas = yasHesapla(k.t);
        var fotolar = (Array.isArray(a.fotograflar) ? a.fotograflar : [a.fotograflar]).filter(Boolean);
        if (!fotolar.length) fotolar = [YER_TUTUCU];
        if (!arkaFoto && fotolar[0] !== YER_TUTUCU) arkaFoto = fotolar[0];
        var ust = [tarihMetni(k.t), yas ? (yas.metin || yas.sayi + yas.ek) : ""].filter(Boolean).join(" · ");
        fotolar.forEach(function (f, j) {
          tumFotolar.push(f);
          liste.push({ src: f, alt: a.baslik || "" });
          ogeler.push({ src: f, idx: liste.length - 1, donem: g.ad, ust: ust, baslik: String(a.baslik || ""), yil: k.t ? k.t.y : null, yas: yas, ilk: j === 0 });
        });
      });
    });
    // Sevgili olduğumuz gün: tünelin sonunda, göze batmayan minik bir kalp + tarih
    var SEVGILI = tarihParcala(SITE.sevgiliTarihi);
    if (SEVGILI) {
      var sYas = yasHesapla(SEVGILI);
      var sCumle = String(SITE.sevgiliCumlesi === undefined ? "Ve bir gün yollarımız kesişti." : SITE.sevgiliCumlesi);
      ogeler.push({ isaret: true, donem: "", ust: tarihMetni(SEVGILI), baslik: sCumle, yil: SEVGILI.y, yas: sYas, ilk: true, gun: gunFarki(SEVGILI) });
      // o günden sonraki fotoğraflarımız, durağın hemen ardından tünelde
      (Array.isArray(SITE.sevgiliFotolar) ? SITE.sevgiliFotolar : []).filter(Boolean).forEach(function (f) {
        tumFotolar.push(f);
        liste.push({ src: f, alt: "" });
        ogeler.push({ src: f, idx: liste.length - 1, donem: "Birlikte", ust: "", baslik: "", yil: null, yas: null, ilk: false });
      });
    }
    var n = ogeler.length;
    var sahne = el("div", { class: "tunel-sahne" });
    var arka = el("div", { class: "tunel-arka", "aria-hidden": "true" });
    if (arkaFoto) arka.style.backgroundImage = 'url("' + String(arkaFoto).replace(/["\\]/g, "") + '")';
    var halkalar = el("div", { class: "tunel-halkalar", "aria-hidden": "true" });
    for (var h = 0; h < 6; h++) halkalar.appendChild(el("span", { class: "tunel-halka" }));
    var giris = el("div", { class: "tunel-giris" }, [
      el("p", { class: "bolum-no", text: roma(no) + ". Bölüm" }),
      el("h2", { class: "bolum-adi" }, el("span", { class: "yazim" }, el("span", { text: "Zaman Tüneli" }))),
      el("p", { class: "tunel-ipucu", text: "Kaydırdıkça yıllar içinden geç ↓" })
    ]);
    var donemYazi = el("p", { class: "tunel-donem", "aria-hidden": "true" });
    var yazi = el("div", { class: "tunel-yazi", "aria-live": "polite" }, [el("p", { class: "tunel-ust" }), el("p", { class: "tunel-baslik" })]);
    var kutu = el("div", { class: "tunel-ogeler" });
    var els = ogeler.map(function (o, i) {
      var d = TUNEL_DUZEN[i % TUNEL_DUZEN.length];
      if (o.isaret) {
        var isaret = el("div", { class: "tunel-oge tunel-isaret", style: "--egim:0deg;--boy:1", "aria-label": o.ust + (o.baslik ? " — " + o.baslik : "") }, [
          el("span", { class: "isaret-yol", "aria-hidden": "true" }), ikon("i-kalp"),
          el("span", { class: "isaret-tarih", text: iki(SEVGILI.d || 1) + "." + iki(SEVGILI.m || 1) + "." + SEVGILI.y }),
          o.baslik ? el("span", { class: "isaret-cumle", text: o.baslik }) : null,
          o.gun > 0 ? el("span", { class: "isaret-gun", text: "O günden beri " + binlik(o.gun) + " gün geçti." }) : null
        ]);
        kutu.appendChild(isaret);
        return isaret;
      }
      var img = el("img", { src: o.src, alt: o.baslik, width: "800", height: "1000", decoding: "async", loading: i < 3 ? null : "lazy", draggable: "false" });
      img.addEventListener("error", function hata() { img.removeEventListener("error", hata); img.src = YER_TUTUCU; });
      var b = el("button", { class: "polaroid tunel-oge", type: "button", style: "--egim:" + d.r + "deg;--boy:" + d.b, "aria-label": o.baslik + " — büyütmek için dokun" }, [
        el("span", { class: "foto-kutu" }, img),
        el("span", { class: "tunel-oge-yazi" }, [el("small", { text: o.ust }), o.baslik])
      ]);
      b.addEventListener("click", function () { Goruntuleyici.ac(liste, o.idx); });
      kutu.appendChild(b);
      return b;
    });
    ekle(sahne, [arka, halkalar, kutu, giris, donemYazi, yazi]);
    sy.el.appendChild(sahne);
    if (!azalt) sy.el.style.height = "calc(" + (n * 95 + 150) + " * var(--vh1, 1vh))";

    var W = 0, H = 0, odak = -1, sonDonem = "";
    function olc() { W = sahne.clientWidth; H = sahne.clientHeight; }
    window.addEventListener("resize", olc);
    function odakYaz(i) {
      var o = ogeler[i]; if (!o) return;
      yazi.classList.remove("degis"); void yazi.offsetWidth; yazi.classList.add("degis");
      yazi.firstChild.textContent = o.isaret ? "" : o.ust; yazi.lastChild.textContent = o.isaret ? "" : o.baslik;
      if (o.isaret) { sonDonem = ""; donemYazi.textContent = ""; }
      else if (o.donem !== sonDonem) { sonDonem = o.donem; donemYazi.textContent = o.donem; donemYazi.classList.remove("degis"); void donemYazi.offsetWidth; donemYazi.classList.add("degis"); }
      if (Kaydirma.aktifMi(sy.index)) Kaydirma.gostergeYaz(o.yas && o.yil ? { yil: o.yil, yas: o.yas.sayi, yasEk: o.yas.metin ? "" : o.yas.kisa, yasMetin: o.yas.metin } : { metin: o.donem });
    }
    var BAS = -1.25, ARALIK = n - 1 + 1.25;
    sy.kaydir = function (y, vh, ust, boy) {
      if (azalt) return;
      if (!W) olc();
      var p = Math.max(0, Math.min(1, (y - ust) / Math.max(1, boy - vh)));
      var kamera = BAS + p * ARALIK;
      giris.style.opacity = Math.max(0, 1 - p * n * 1.3).toFixed(3);
      giris.style.transform = "translate3d(0," + (-p * n * 60).toFixed(1) + "px,0) scale(" + (1 + p * n * .4).toFixed(3) + ")";
      arka.style.transform = "scale(" + (1.15 + p * .35).toFixed(3) + ")";
      $$(".tunel-halka", halkalar).forEach(function (r, k) {
        var v = ((p * n * .6 + k / 6) % 1 + 1) % 1;
        r.style.transform = "scale(" + (.15 + v * 2.8).toFixed(3) + ")";
        r.style.opacity = ((v < .2 ? v / .2 : 1 - (v - .2) / .8) * .55).toFixed(3);
      });
      var enYakin = -1, enYakinD = 9;
      els.forEach(function (e, i) {
        var d = i - kamera, duz = ogeler[i].isaret ? { x: 0, y: -.04, r: 0 } : TUNEL_DUZEN[i % TUNEL_DUZEN.length], s, f, op;
        if (d >= 0) { s = 1 / (1 + d * 1.05); f = s; op = d > 2.6 ? 0 : d > 1.8 ? (2.6 - d) / .8 : 1; }
        else { s = 1 - d * 1.9; f = 1 - d * 1.7; op = Math.max(0, 1 + d * 3); }
        if (op <= 0.001) { if (e.style.opacity !== "0") { e.style.opacity = "0"; e.style.visibility = "hidden"; } return; }
        e.style.visibility = "visible";
        e.style.opacity = op.toFixed(3);
        e.style.transform = "translate3d(" + (duz.x * W * f).toFixed(1) + "px," + (duz.y * H * f).toFixed(1) + "px,0) scale(" + s.toFixed(4) + ") rotate(" + duz.r + "deg)";
        e.style.zIndex = String(1000 - Math.round(d * 100));
        e.style.pointerEvents = op > .6 && d > -0.2 ? "auto" : "none";
        if (d > -0.3 && Math.abs(d) < enYakinD) { enYakinD = Math.abs(d); enYakin = i; }
      });
      yazi.style.opacity = p < 0.02 ? "0" : "1";
      donemYazi.style.opacity = p < 0.02 ? "0" : ".9";
      if (enYakin !== odak && enYakin > -1 && p > 0.02) { odak = enYakin; odakYaz(odak); }
    };
    sy.gostergeOzel = function () {
      var o = ogeler[Math.max(0, odak)];
      if (odak < 0 || !o) return { metin: roma(no) + ". Bölüm · Zaman Tüneli" };
      return o.yas && o.yil ? { yil: o.yil, yas: o.yas.sayi, yasEk: o.yas.metin ? "" : o.yas.kisa, yasMetin: o.yas.metin } : { metin: o.donem };
    };
    var yillar = ogeler.map(function (o) { return o.yil; }).filter(Boolean);
    var aralik = yillar.length ? Math.min.apply(null, yillar) + " – " + Math.max.apply(null, yillar) : "";
    var sayfa = sayfaEkle(sy, "tunel", { metin: roma(no) + ". Bölüm · Zaman Tüneli" }, { baslik: roma(no) + ". Bölüm · Zaman Tüneli", ikon: "i-yildiz", aralik: aralik, donem: true });
    var ilkler = [];
    ogeler.forEach(function (o, i) {
      if (!o.ilk) return;
      ilkler.push({ index: sayfa.index, toc: { baslik: o.baslik || "Birlikte", tarih: o.ust.split(" · ")[0] }, git: function () {
        var ust = sayfa.el.offsetTop, boy = sayfa.el.offsetHeight, vh = window.innerHeight;
        var p = (i - BAS) / ARALIK;
        window.scrollTo({ top: ust + p * (boy - vh), behavior: "auto" });
      } });
    });
    return { sayfa: sayfa, alt: ilkler };
  }

  /* ---- Final ---- */
  function finalMektup() {
    var sy = sayfaOlustur("final-mektup", "Final", "final-sayfa", 2);
    var icerik = [el("div", { class: "not-metin" }, paragraflar(SITE.mektup).map(function (p) { return el("p", { text: p }); }))];
    icerik.push(el("p", { class: "imza" }, [SITE.imza ? "— " + SITE.imza : "♥"]));
    var z = zarfOlustur({ renk: "#f7cfe0", muhur: "#a8264f", harf: "", kime: "Sevgili " + yonelme(ISIM), kim: "Kalbimden, sana", etiket: "Mektubumu aç", kagitIcerik: icerik, id: "", acildiMi: false });
    ekle(sy.el, [
      el("h2", { class: "sayac-baslik", text: "Son sayfadan önce..." }),
      el("p", { class: "zarf-ust-yazi", text: "Sana yazdığım bir mektup var" }),
      z.sahne,
      el("p", { class: "zarf-ipucu" }, el("span", { text: "Mührü kırmak için dokun" })),
      z.kagit
    ]);
    return sayfaEkle(sy, "final", { metin: "Sana bir mektup" }, { baslik: "Mektubum", ikon: "i-ay" });
  }

  function finalSayaclar() {
    var sy = sayfaOlustur("final-sayac", "Final", "final-sayfa", 2);
    var dunya = gunFarki(DOGUM);
    var s1 = el("span", { class: "sayac-sayi", text: "0" });
    ekle(sy.el, [
      el("h2", { class: "sayac-baslik", text: "Tam" }),
      el("div", { class: "sayaclar tek" }, [
        DOGUM ? el("div", { class: "sayac-kart satir-blok", style: "--i:1" }, [s1, el("span", { class: "sayac-etiket", text: "gündür bu dünyayı güzelleştiriyorsun." })]) : null
      ]),
      el("p", { class: "sayac-alt satir-blok", style: "--i:3", text: "Ve her yeni günle biraz daha." })
    ]);
    sy.ilkGorunur = function () {
      setTimeout(function () { say(s1, 0, dunya, 2600, binlik); }, azalt ? 0 : 400);
    };
    return sayfaEkle(sy, "final", { metin: "Bugüne kadar" }, { baslik: "Gün sayacı", ikon: "i-ay" });
  }

  function kediKutusu(sy) {
    if (!SITE.kediVideo) return null;
    var v = el("video", { class: "kedi-video", src: SITE.kediVideo, poster: SITE.kediPoster || "", loop: "", muted: "", playsinline: "", "webkit-playsinline": "", preload: "metadata", "aria-label": "Dans eden kedi" });
    v.muted = true;
    var yazi = el("span", { text: "Sesi aç" });
    var btn = el("button", { class: "kedi-ses", type: "button", "aria-pressed": "false" }, [el("span", { class: "kedi-ses-ikon", "aria-hidden": "true", text: "🔇" }), yazi]);
    function sesAyarla(acik) {
      v.muted = !acik;
      btn.setAttribute("aria-pressed", acik ? "true" : "false");
      btn.firstChild.textContent = acik ? "🔊" : "🔇";
      yazi.textContent = acik ? "Sesi kapat" : "Sesi aç";
      if (acik) { try { v.currentTime = 0; } catch (e) {} var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    }
    function sesDegistir() {
      var acilacak = v.muted;
      sesAyarla(acilacak);
    }
    btn.addEventListener("click", sesDegistir);
    v.addEventListener("click", sesDegistir);
    var oncekiGorunur = sy.ilkGorunur;
    sy.ilkGorunur = function () {
      if (oncekiGorunur) oncekiGorunur();
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    };
    sy.ekrandanCikti = function () { v.pause(); if (!v.muted) sesAyarla(false); v.pause(); };
    sy.ekranaGeldi = function () { if (sy.gorundu) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } };
    return el("div", { class: "kedi-kutu satir-blok", style: "--i:11" }, [el("div", { class: "kedi-cerceve" }, [v]), btn]);
  }

  function finalSon() {
    var sy = sayfaOlustur("final-son", "Final", "final-sayfa", 4);
    var basaDon = el("button", { class: "buton ikincil", type: "button", text: "Masalı baştan oku" });
    var paylas = el("button", { class: "buton", type: "button", text: "Paylaş" });
    basaDon.addEventListener("click", function () { git(0); });
    paylas.addEventListener("click", Paylas);
    ekle(sy.el, [
      ikon("i-kalp", "son-kalp"),
      el("p", { class: "son-soru satir-blok", style: "--i:1", text: "...ve sonsuza dek mutlu yaşadılar mı?" }),
      el("p", { class: "son-cevap satir-blok", style: "--i:8", text: "Hayır, hikaye daha yeni başlıyor." }),
      kediKutusu(sy),
      el("div", { class: "son-butonlar satir-blok", style: "--i:14" }, [basaDon, paylas])
    ]);
    sy.yagmur = true;
    return sayfaEkle(sy, "final", { metin: "Hikaye daha yeni başlıyor" }, { baslik: "Son söz", ikon: "i-ay" });
  }

  /* ------------------------------------------------------------------
     Kitabı kur
     ------------------------------------------------------------------ */
  var TOC = [];
  function kur() {
    kapakSayfasi();
    TOC.push({ sayfa: sayfalar[0] });

    var donemler = donemleriHazirla();
    var tunelListesi = (window.TUNEL_DONEMLERI || []).map(kucukHarf);
    var tunel = donemler.filter(function (g) { return tunelListesi.indexOf(kucukHarf(g.ad)) > -1; });
    var digerleri = donemler.filter(function (g) { return tunelListesi.indexOf(kucukHarf(g.ad)) === -1; });
    var no = 0, sayac = 0;
    if (tunel.length) {
      no++;
      var t = tunelSayfasi(tunel, no);
      TOC.push({ sayfa: t.sayfa, alt: t.alt });
    }
    digerleri.forEach(function (g) {
      var tb = temaBul(g.ad);
      no++;
      var grupToc = { alt: [] };
      // "Tanıştığımız gün" sayfası isteğe bağlı (doğum günü sitesi olduğu için varsayılan kapalı)
      if (tb.t.anahtar === "sevgililik" && TANISMA && SITE.tanismaSayfasi === true) {
        grupToc.sayfa = tanismaSayfasi();
        grupToc.alt.push(grupToc.sayfa);
      }
      var b = bolumSayfasi(g, no, tb);
      if (!grupToc.sayfa) grupToc.sayfa = b; else grupToc.baslikSayfa = b;
      g.anilar.forEach(function (k) { grupToc.alt.push(aniSayfasi(k, tb, sayac++)); });
      TOC.push(grupToc);
    });

    if (NOTLAR.length) {
      no++;
      var giris = notlarGiris(no);
      var m = mesajlarSayfasi();
      TOC.push({ sayfa: giris, alt: m.hedefler });
    }
    var finalAlt = [];
    if (SITE.mektup) finalAlt.push(finalMektup());
    if (DOGUM || TANISMA) finalAlt.push(finalSayaclar());
    finalAlt.push(finalSon());
    TOC.push({ sayfa: finalAlt[0], baslik: "Final", ikon: "i-ay", alt: finalAlt, donem: true });

    Katmanlar.kur();
    Icindekiler.kur();
  }

  /* ------------------------------------------------------------------
     Arka plan katmanları (tema geçişi sadece opacity ile)
     ------------------------------------------------------------------ */
  var Katmanlar = (function () {
    var kutu = $("#katmanlar"), harita = {}, sonAgirlik = {};
    var EKLER = {
      bebeklik: '<div class="k-ay"><svg><use href="#i-ay"/></svg></div><div class="k-bulut b1"><svg viewBox="0 0 120 60"><use href="#bulut"/></svg></div><div class="k-bulut b2"><svg viewBox="0 0 120 60"><use href="#bulut"/></svg></div><div class="k-bulut b3"><svg viewBox="0 0 120 60"><use href="#bulut"/></svg></div>',
      cocukluk: '<div class="k-bulut b1"><svg viewBox="0 0 120 60"><use href="#bulut"/></svg></div><div class="k-bulut b2"><svg viewBox="0 0 120 60"><use href="#bulut"/></svg></div>',
      genclik: '<div class="k-gunes"></div>',
      sevgililik: '<div class="k-isik"></div>', bugun: '<div class="k-isik"></div>', notlar: '<div class="k-isik"></div>',
      kapak: '<div class="k-yildizlar"></div><div class="k-gok-harita"></div>',
      final: '<div class="k-yildizlar"></div><div class="k-ay"><svg><use href="#i-ay"/></svg></div>',
      tanisma: '<div class="k-yildizlar"></div>'
    };
    return {
      kur: function () {
        sayfalar.forEach(function (s) {
          if (harita[s.temaAd]) return;
          var r = s.tema.renkler || {};
          var k = el("div", { class: "katman katman-" + s.tema.anahtar, html: EKLER[s.tema.anahtar] || "" });
          k.style.setProperty("--k-ust", r.ust || "#fbe3ec");
          k.style.setProperty("--k-orta", r.orta || r.ust || "#f3d9f0");
          k.style.setProperty("--k-alt", r.alt || "#e8dcf7");
          var gok = k.querySelector(".k-gok-harita");
          if (gok) { if (SITE.acilisGokyuzu) gok.style.backgroundImage = 'url("' + String(SITE.acilisGokyuzu).replace(/["\\]/g, "") + '")'; else gok.remove(); }
          kutu.appendChild(k);
          harita[s.temaAd] = k;
        });
      },
      uygula: function (agirlik) {
        Object.keys(harita).forEach(function (ad) {
          var w = agirlik[ad] || 0;
          if (Math.abs((sonAgirlik[ad] || 0) - w) < .004 && !(w === 0 && sonAgirlik[ad])) return;
          harita[ad].style.opacity = w.toFixed(3);
          harita[ad].classList.toggle("aktif", w > 0.01);
          sonAgirlik[ad] = w;
        });
      }
    };
  })();

  /* ------------------------------------------------------------------
     Kaydırma: ilerleme çubuğu, gösterge, tema karışımı, parallax
     ------------------------------------------------------------------ */
  var Kaydirma = (function () {
    var ustler = [], boylar = [], aktif = -1, bekliyor = false, aktifTema = null;
    var dolgu = $(".ilerleme-dolgu"), ikonKutu = $(".ilerleme-ikon"), cubuk = $(".ilerleme");
    var gYil = $(".g-yil"), gAyir = $(".g-ayir"), gYas = $(".g-yas");
    var sonYil = null, sonYas = null, sonIkon = "i-kitap";
    var susListe = [];

    function olc() {
      ustler = sayfalar.map(function (s) { return s.el.offsetTop; });
      boylar = sayfalar.map(function (s) { return s.el.offsetHeight; });
      susListe = sayfalar.map(function (s) { return $$(".sus", s.el).map(function (d) { return { el: d, hiz: parseFloat(d.getAttribute("data-hiz")) || 0 }; }); });
    }

    function gostergeYaz(g) {
      if (!g) return;
      if (g.yil && (g.yas !== undefined || g.yasMetin)) {
        var yilEl = gYil;
        say(yilEl, typeof sonYil === "number" ? sonYil : g.yil, g.yil, 900);
        sonYil = g.yil;
        gAyir.textContent = "·";
        if (g.yasMetin) { gYas.textContent = g.yasMetin; sonYas = null; }
        else {
          var bas = typeof sonYas === "number" ? sonYas : g.yas;
          say(gYas, bas, g.yas, 900, function (n) { return n + g.yasEk; });
          sonYas = g.yas;
        }
      } else {
        gYil._sayNo = (gYil._sayNo || 0) + 1; gYas._sayNo = (gYas._sayNo || 0) + 1;
        gYil.textContent = g.metin || ""; gAyir.textContent = ""; gYas.textContent = "";
        if (g.yil) sonYil = g.yil;
      }
    }

    function ikonAyarla(id) {
      if (id === sonIkon) return;
      sonIkon = id;
      ikonKutu.classList.add("degis");
      setTimeout(function () {
        var u = ikonKutu.querySelector("use"); if (u) u.setAttribute("href", "#" + id);
        ikonKutu.classList.remove("degis");
      }, azalt ? 0 : 220);
    }

    function guncelle() {
      bekliyor = false;
      if (!ustler.length) return;
      var y = window.scrollY || window.pageYOffset, vh = window.innerHeight;
      var orta = y + vh / 2;
      var i = 0;
      for (var k = 0; k < ustler.length; k++) { if (ustler[k] <= orta) i = k; else break; }
      var kesir = Math.max(0, Math.min(1, (orta - ustler[i]) / (boylar[i] || vh)));

      // İlerleme
      var maks = Math.max(1, document.documentElement.scrollHeight - vh);
      var p = Math.max(0, Math.min(1, y / maks));
      dolgu.style.transform = "scaleX(" + p.toFixed(4) + ")";
      ikonKutu.style.transform = "translateX(" + (p * cubuk.clientWidth).toFixed(1) + "px)";

      // Tema karışımı: sayfa sınırının ±yarım ekran çevresinde yumuşak geçiş (uzun sayfalarda da)
      var dd = orta - ustler[i], a = i, b = i, t = 0, hb = boylar[i] || vh;
      if (dd < vh / 2 && i > 0) { a = i - 1; b = i; t = .5 + dd / vh; }
      else if (dd > hb - vh / 2 && i < sayfalar.length - 1) { a = i; b = i + 1; t = (dd - (hb - vh / 2)) / vh; }
      t = Math.max(0, Math.min(1, t));
      t = t * t * (3 - 2 * t);
      var agirlik = {};
      agirlik[sayfalar[a].temaAd] = (agirlik[sayfalar[a].temaAd] || 0) + (1 - t);
      agirlik[sayfalar[b].temaAd] = (agirlik[sayfalar[b].temaAd] || 0) + t;
      Katmanlar.uygula(agirlik);
      var baskin = t > .5 ? sayfalar[b] : sayfalar[a];
      if (baskin.temaAd !== aktifTema) {
        aktifTema = baskin.temaAd;
        if (window.Parcaciklar) Parcaciklar.temaAyarla(baskin.tema.parcaciklar, baskin.tema.parcacikRenkleri);
        document.body.classList.toggle("gece", !!(baskin.tema.gece || baskin.tema.anahtar === "tanisma"));
        var mt = document.querySelector('meta[name="theme-color"]');
        if (mt && baskin.tema.renkler) mt.setAttribute("content", baskin.tema.renkler.ust);
      }

      // Parallax (sadece yakındaki sayfalar)
      if (!azalt) for (var s = Math.max(0, i - 1); s <= Math.min(sayfalar.length - 1, i + 1); s++) {
        var fark = ustler[s] - y;
        susListe[s].forEach(function (d) { d.el.style.transform = "translate3d(0," + (fark * d.hiz).toFixed(1) + "px,0)"; });
      }

      if (i !== aktif) {
        var onceki = aktif;
        aktif = i;
        var sy = sayfalar[i];
        gostergeYaz(sy.gostergeOzel ? sy.gostergeOzel() : sy.gosterge);
        ikonAyarla("i-" + (sy.tema.ikon || "kalp"));
        if (onceki !== -1 && (sy.tur === "bolum" || sy.tur === "tanisma")) titret(18);
        if (window.Parcaciklar) Parcaciklar.yagmur(!!sy.yagmur);
      }
      // Kaydırmaya bağlı sahneler (zaman tüneli)
      for (var q = Math.max(0, i - 1); q <= Math.min(sayfalar.length - 1, i + 1); q++) {
        if (sayfalar[q].kaydir) sayfalar[q].kaydir(y, vh, ustler[q], boylar[q]);
      }
    }
    function iste() { if (!bekliyor) { bekliyor = true; requestAnimationFrame(guncelle); } }

    return {
      kur: function () {
        olc();
        window.addEventListener("scroll", iste, { passive: true });
        var z;
        window.addEventListener("resize", function () { clearTimeout(z); z = setTimeout(function () { olc(); iste(); }, 120); });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { olc(); iste(); });
        window.addEventListener("load", function () { olc(); iste(); });
        guncelle();
      },
      olc: olc, iste: iste, gostergeYaz: gostergeYaz,
      aktifMi: function (k) { return aktif === k; }
    };
  })();

  /* Görünürlük: animasyonları başlat, ekran dışındakileri durdur */
  function gozlemciKur() {
    if (!("IntersectionObserver" in window)) {
      sayfalar.forEach(function (s) { s.el.classList.add("gorunur", "ekranda"); if (s.ilkGorunur) s.ilkGorunur(); });
      return;
    }
    var io = new IntersectionObserver(function (girdiler) {
      girdiler.forEach(function (g) {
        var s = sayfalar[+g.target.getAttribute("data-i")];
        g.target.classList.toggle("ekranda", g.isIntersecting);
        if (!g.isIntersecting && s.ekrandanCikti) s.ekrandanCikti();
        else if (g.isIntersecting && s.ekranaGeldi) s.ekranaGeldi();
        var yeterli = g.isIntersecting && (g.intersectionRatio >= .5 || g.intersectionRect.height >= window.innerHeight * .5);
        if (yeterli && !s.gorundu) {
          s.gorundu = true;
          g.target.classList.add("gorunur");
          if (s.ilkGorunur) s.ilkGorunur();
        }
      });
    }, { threshold: [0, .25, .5, .75] });
    sayfalar.forEach(function (s, i) { s.el.setAttribute("data-i", i); io.observe(s.el); });
  }

  function git(i) {
    var s = sayfalar[i]; if (!s) return;
    window.scrollTo({ top: s.el.offsetTop, behavior: azalt ? "auto" : "smooth" });
  }

  /* ------------------------------------------------------------------
     Zarflar (localStorage ile hatırlama)
     ------------------------------------------------------------------ */
  var Zarflar = (function () {
    var acilan = [];
    try { acilan = JSON.parse(localStorage.getItem(ACILAN_ANAHTAR) || "[]") || []; } catch (e) { acilan = []; }
    if (!Array.isArray(acilan)) acilan = [];
    return {
      acildiMi: function (id) { return acilan.indexOf(id) > -1; },
      isaretle: function (id) {
        if (acilan.indexOf(id) > -1) return;
        acilan.push(id);
        try { localStorage.setItem(ACILAN_ANAHTAR, JSON.stringify(acilan)); } catch (e) { /* sessizce geç */ }
        Icindekiler.yenile();
      }
    };
  })();

  /* ------------------------------------------------------------------
     İçindekiler çekmecesi
     ------------------------------------------------------------------ */
  var Icindekiler = (function () {
    var nav = $("#icindekiler"), ortu = $("#cekmece-ortu"), liste = $(".icindekiler-liste", nav), menu = $("#menu-buton"), acik = false;
    function link(s, metin, ikonId, sag, kalp) {
      var b = el("button", { class: "ic-link", type: "button" }, [
        ikonId ? el("span", { class: "ic-ikon" }, ikon(ikonId)) : null,
        el("span", { text: metin }),
        sag ? el("span", { class: "ic-tarih", text: sag }) : null,
        kalp ? el("span", { class: "ic-kalp", title: "Henüz açılmadı" }, [ikon("i-kalp"), el("span", { class: "gorunmez", text: "açılmamış zarf" })]) : null
      ]);
      b.addEventListener("click", function () {
        kapat();
        setTimeout(function () {
          if (s.git) s.git();
          else if (s.hedef) window.scrollTo({ top: s.hedef.getBoundingClientRect().top + (window.scrollY || 0) - 90, behavior: azalt ? "auto" : "smooth" });
          else git(s.index);
        }, azalt ? 0 : 280);
      });
      return b;
    }
    function ciz() {
      liste.innerHTML = "";
      TOC.forEach(function (g) {
        var s = g.sayfa, tc = s.toc || {};
        var li = el("li", { class: g.alt ? "ic-donem" : "" });
        li.appendChild(link(s, g.baslik || (g.baslikSayfa ? g.baslikSayfa.toc.baslik : tc.baslik), g.ikon || (g.baslikSayfa ? g.baslikSayfa.toc.ikon : tc.ikon), g.baslikSayfa ? g.baslikSayfa.toc.aralik : tc.aralik));
        if (g.alt && g.alt.length) {
          var ol = el("ol", { class: "ic-alt" });
          g.alt.forEach(function (a) {
            if (a === s) return;
            var t = a.toc || {};
            ol.appendChild(el("li", {}, link(a, t.baslik, null, t.tarih || t.alt || "", t.notId && !Zarflar.acildiMi(t.notId))));
          });
          li.appendChild(ol);
        }
        liste.appendChild(li);
      });
    }
    function ac() {
      if (acik) return; acik = true;
      ortu.hidden = false; nav.hidden = false;
      void nav.offsetWidth;
      ortu.classList.add("acik"); nav.classList.add("acik");
      menu.setAttribute("aria-expanded", "true");
      setTimeout(function () { $("#cekmece-kapat").focus(); }, 50);
    }
    function kapat() {
      if (!acik) return; acik = false;
      ortu.classList.remove("acik"); nav.classList.remove("acik");
      menu.setAttribute("aria-expanded", "false");
      setTimeout(function () { if (!acik) { ortu.hidden = true; nav.hidden = true; } }, 450);
      menu.focus({ preventScroll: true });
    }
    return {
      kur: function () {
        ciz();
        menu.addEventListener("click", ac);
        ortu.addEventListener("click", kapat);
        $("#cekmece-kapat").addEventListener("click", kapat);
        document.addEventListener("keydown", function (e) { if (e.key === "Escape") kapat(); });
      },
      yenile: function () { if (liste) ciz(); }
    };
  })();

  /* ------------------------------------------------------------------
     Gizli yıldız (5 dokunuş) ve modal
     ------------------------------------------------------------------ */
  var GizliYildiz = {
    bagla: function (btn) {
      var sayi = 0, son = 0;
      btn.addEventListener("click", function () {
        var simdi = Date.now();
        if (simdi - son > 4000) sayi = 0;
        son = simdi; sayi++;
        btn.classList.remove("tik"); void btn.offsetWidth; btn.classList.add("tik");
        titret(8);
        if (sayi >= 5) { sayi = 0; Modal.ac(); }
      });
    }
  };
  var Modal = (function () {
    var m = $("#gizli-modal"), oncekiOdak = null;
    function kapat() {
      m.classList.remove("acik");
      setTimeout(function () { m.hidden = true; }, 400);
      if (oncekiOdak) oncekiOdak.focus({ preventScroll: true });
    }
    m.addEventListener("click", function (e) { if (e.target === m) kapat(); });
    $(".modal-kapat", m).addEventListener("click", kapat);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !m.hidden) kapat(); });
    return {
      ac: function () {
        oncekiOdak = document.activeElement;
        var kutu = $(".gizli-metin", m); kutu.innerHTML = "";
        paragraflar(SITE.gizliNot || "Sen bu masalın en güzel yıldızısın.").forEach(function (p) { kutu.appendChild(el("p", { text: p })); });
        m.hidden = false; void m.offsetWidth; m.classList.add("acik");
        titret([20, 60, 20]);
        setTimeout(function () { $(".modal-kapat", m).focus(); }, 60);
      }
    };
  })();

  /* ------------------------------------------------------------------
     Tam ekran fotoğraf görüntüleyici (pinch-zoom, çift dokunma, kaydırma)
     ------------------------------------------------------------------ */
  var Goruntuleyici = (function () {
    var kok = $("#goruntuleyici"), sahne = $(".gor-sahne", kok), img = $("img", kok);
    var onceki = $(".gor-onceki", kok), sonraki = $(".gor-sonraki", kok);
    var liste = [], idx = 0, s = 1, x = 0, y = 0, isaret = {}, bas = null, sonDokunus = 0, oncekiOdak = null, acik = false;

    function uygula() { img.style.transform = "translate3d(" + x + "px," + y + "px,0) scale(" + s + ")"; }
    function sinirla() {
      s = Math.max(1, Math.min(5, s));
      var mx = Math.max(0, (img.clientWidth * s - sahne.clientWidth) / 2), my = Math.max(0, (img.clientHeight * s - sahne.clientHeight) / 2);
      if (s === 1) { x = 0; y = 0; }
      x = Math.max(-mx - 40, Math.min(mx + 40, x)); y = Math.max(-my - 40, Math.min(my + 40, y));
    }
    function goster(i) {
      idx = (i + liste.length) % liste.length;
      s = 1; x = 0; y = 0; uygula();
      img.src = liste[idx].src; img.alt = liste[idx].alt || "";
      onceki.hidden = sonraki.hidden = liste.length < 2;
    }
    function merkez() { var r = sahne.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    function noktalar() { return Object.keys(isaret).map(function (k) { return isaret[k]; }); }

    sahne.addEventListener("pointerdown", function (e) {
      try { sahne.setPointerCapture(e.pointerId); } catch (er) { /* yok say */ }
      isaret[e.pointerId] = { x: e.clientX, y: e.clientY };
      var n = noktalar();
      if (n.length === 2) {
        var c = merkez();
        bas = { d: Math.hypot(n[0].x - n[1].x, n[0].y - n[1].y) || 1, s: s, x: x, y: y, ox: (n[0].x + n[1].x) / 2 - c.x, oy: (n[0].y + n[1].y) / 2 - c.y };
      } else if (n.length === 1) {
        bas = { tek: true, px: e.clientX, py: e.clientY, x: x, y: y, t: Date.now() };
        var simdi = Date.now();
        if (simdi - sonDokunus < 300) {
          var c2 = merkez();
          if (s > 1) { s = 1; x = 0; y = 0; }
          else { var hedef = 2.5, ox = e.clientX - c2.x, oy = e.clientY - c2.y; x = ox - ox * hedef; y = oy - oy * hedef; s = hedef; sinirla(); }
          img.style.transition = "transform .3s"; uygula(); setTimeout(function () { img.style.transition = ""; }, 320);
          sonDokunus = 0; bas = null;
        } else sonDokunus = simdi;
      }
    });
    sahne.addEventListener("pointermove", function (e) {
      if (!isaret[e.pointerId]) return;
      isaret[e.pointerId] = { x: e.clientX, y: e.clientY };
      var n = noktalar();
      if (n.length === 2 && bas && !bas.tek) {
        var c = merkez(), d = Math.hypot(n[0].x - n[1].x, n[0].y - n[1].y);
        var yeniS = Math.max(1, Math.min(5, bas.s * d / bas.d)), oran = yeniS / bas.s;
        var mx = (n[0].x + n[1].x) / 2 - c.x, my = (n[0].y + n[1].y) / 2 - c.y;
        x = mx - (bas.ox - bas.x) * oran; y = my - (bas.oy - bas.y) * oran; s = yeniS;
        uygula();
      } else if (n.length === 1 && bas && bas.tek) {
        if (s > 1) { x = bas.x + (e.clientX - bas.px); y = bas.y + (e.clientY - bas.py); }
        else { x = (e.clientX - bas.px) * .6; y = 0; }
        uygula();
      }
    });
    function birak(e) {
      var b = bas;
      delete isaret[e.pointerId];
      var n = noktalar();
      if (n.length === 1) { bas = { tek: true, px: n[0].x, py: n[0].y, x: x, y: y, t: Date.now() }; return; }
      if (n.length === 0) {
        if (b && b.tek && s === 1) {
          var dx = e.clientX - b.px;
          if (Math.abs(dx) > 60 && liste.length > 1) { goster(idx + (dx < 0 ? 1 : -1)); bas = null; return; }
        }
        sinirla(); img.style.transition = "transform .25s"; uygula(); setTimeout(function () { img.style.transition = ""; }, 260);
        bas = null;
      }
    }
    sahne.addEventListener("pointerup", birak);
    sahne.addEventListener("pointercancel", birak);
    sahne.addEventListener("wheel", function (e) { e.preventDefault(); s *= e.deltaY < 0 ? 1.15 : 1 / 1.15; sinirla(); uygula(); }, { passive: false });

    function kapat() {
      if (!acik) return; acik = false;
      kok.classList.remove("acik");
      setTimeout(function () { kok.hidden = true; img.removeAttribute("src"); }, 300);
      document.documentElement.classList.remove("kilit");
      if (oncekiOdak) oncekiOdak.focus({ preventScroll: true });
    }
    $(".gor-kapat", kok).addEventListener("click", kapat);
    onceki.addEventListener("click", function () { goster(idx - 1); });
    sonraki.addEventListener("click", function () { goster(idx + 1); });
    document.addEventListener("keydown", function (e) {
      if (!acik) return;
      if (e.key === "Escape") kapat();
      if (e.key === "ArrowLeft") goster(idx - 1);
      if (e.key === "ArrowRight") goster(idx + 1);
    });
    return {
      ac: function (l, i) {
        if (!l || !l.length) return;
        liste = l; oncekiOdak = document.activeElement; acik = true;
        goster(i || 0);
        kok.hidden = false; void kok.offsetWidth; kok.classList.add("acik");
        document.documentElement.classList.add("kilit");
        setTimeout(function () { $(".gor-kapat", kok).focus(); }, 50);
      }
    };
  })();

  /* ------------------------------------------------------------------
     Müzik ve sesli notlar
     ------------------------------------------------------------------ */
  var muzik = $("#arka-muzik"), muzikBtn = $("#muzik-buton"), muzikCaliyor = false, muzikBeklet = false;
  function muzikKur() {
    if (!SITE.muzik) return;
    muzikBtn.hidden = false;
    muzikBtn.addEventListener("click", function () {
      if (!muzik.getAttribute("src")) muzik.src = SITE.muzik;
      if (muzikCaliyor) { muzik.pause(); muzikCaliyor = false; }
      else {
        var p = muzik.play();
        muzikCaliyor = true;
        if (p && p.catch) p.catch(function () { muzikCaliyor = false; muzikDurum(); bildir("Müzik çalınamadı"); });
      }
      muzikDurum();
    });
  }
  function muzikDurum() {
    muzikBtn.setAttribute("aria-pressed", muzikCaliyor ? "true" : "false");
    muzikBtn.setAttribute("aria-label", muzikCaliyor ? "Müziği durdur" : "Müziği başlat");
  }
  function muzikKis(kis) {
    if (!muzikCaliyor) return;
    if (kis) {
      muzik.volume = .15;
      // iOS ses seviyesini değiştirmeye izin vermez: o zaman duraklat
      if (muzik.volume > .9) { muzik.pause(); muzikBeklet = true; }
    } else {
      muzik.volume = 1;
      if (muzikBeklet) { muzikBeklet = false; var p = muzik.play(); if (p && p.catch) p.catch(function () {}); }
    }
  }

  var Ses = (function () {
    var a = null, aktifBtn = null;
    function btnDurum(b, caliyor) {
      if (!b) return;
      b.classList.toggle("caliyor", caliyor);
      b.setAttribute("aria-pressed", caliyor ? "true" : "false");
      var u = b.querySelector("use"); if (u) u.setAttribute("href", caliyor ? "#i-durdur" : "#i-oynat");
      var s = b.querySelector("span"); if (s) s.textContent = caliyor ? "Durdur" : "Sesli notu dinle";
    }
    function durdur(b) {
      if (!a || (b && b !== aktifBtn)) return;
      a.pause(); btnDurum(aktifBtn, false); aktifBtn = null; muzikKis(false);
    }
    return {
      degistir: function (src, b) {
        if (aktifBtn === b && a && !a.paused) { durdur(b); return; }
        if (a) { a.pause(); btnDurum(aktifBtn, false); }
        a = new Audio(src);
        a.preload = "auto";
        aktifBtn = b;
        a.addEventListener("ended", function () { btnDurum(b, false); aktifBtn = null; muzikKis(false); });
        a.addEventListener("error", function () { btnDurum(b, false); muzikKis(false); bildir("Sesli not açılamadı"); });
        muzikKis(true);
        var p = a.play();
        btnDurum(b, true);
        if (p && p.catch) p.catch(function () { btnDurum(b, false); muzikKis(false); });
      },
      durdur: durdur
    };
  })();

  /* ------------------------------------------------------------------
     Paylaş & bildirim
     ------------------------------------------------------------------ */
  var bildirimZaman;
  function bildir(metin) {
    var b = $("#bildirim");
    b.textContent = metin; b.classList.add("goster");
    clearTimeout(bildirimZaman); bildirimZaman = setTimeout(function () { b.classList.remove("goster"); }, 2400);
  }
  function Paylas() {
    var url = location.href.split("#")[0];
    var veri = { title: document.title, text: ilgi(ISIM) + " masalı ✨", url: url };
    if (navigator.share) { navigator.share(veri).catch(function () { /* vazgeçildi */ }); return; }
    function eski() {
      var t = el("textarea", { readonly: true, style: "position:fixed;top:0;left:0;opacity:0" }); t.value = url;
      document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      t.remove();
      bildir(ok ? "Link kopyalandı ♥" : url);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { bildir("Link kopyalandı ♥"); }, eski);
    else eski();
  }

  /* ------------------------------------------------------------------
     Açılış: şifre → kapalı kitap → "Bir varmış bir yokmuş..."
     ------------------------------------------------------------------ */
  function daktilo(hedef, metin, bitti) {
    if (azalt) { hedef.textContent = metin; bitti(); return; }
    var i = 0, chars = Array.from ? Array.from(metin) : metin.split("");
    hedef.classList.add("daktilo-imlec");
    (function yaz() {
      hedef.textContent = chars.slice(0, i).join("");
      if (i++ < chars.length) setTimeout(yaz, chars[i - 2] === "." ? 260 : 75);
      else { setTimeout(function () { hedef.classList.remove("daktilo-imlec"); }, 900); bitti(); }
    })();
  }

  function kilidiAc() {
    document.documentElement.classList.remove("kilit");
    document.body.classList.remove("kilit");
  }

  function kitabiAc() {
    var ekran = $("#acilis-ekrani"), btn = $("#kitabi-ac");
    btn.classList.add("aciliyor");
    titret(25);
    if (SITE.muzik && muzikBtn && !muzikCaliyor) muzikBtn.click(); // müzik ilk dokunuşta başlar
    if (window.Parcaciklar) Parcaciklar.kur($("#parcacik-tuvali"));
    setTimeout(function () {
      ekran.classList.add("kayboluyor");
      kilidiAc();
      $("#ust-cubuk").hidden = false;
      Kaydirma.olc(); Kaydirma.iste();
      var kapak = sayfalar[0];
      // leylek, "Bir varmış bir yokmuş..." yazılırken hemen yola çıkar
      setTimeout(function () { kapak.el.classList.add("belir", "oynat"); }, azalt ? 0 : 300);
      daktilo($(".bir-varmis", kapak.el), "Bir varmış bir yokmuş...", function () {});
      setTimeout(function () { ekran.hidden = true; }, 950);
    }, azalt ? 100 : 1500);
  }

  function acilisGoster() {
    var ekran = $("#acilis-ekrani");
    $("#kapak-kitap-baslik").textContent = ilgi(ISIM) + " Masalı";
    ekran.hidden = false;
    $("#kitabi-ac").addEventListener("click", kitabiAc, { once: true });
    setTimeout(function () { $("#kitabi-ac").focus({ preventScroll: true }); }, 100);
  }

  function sifreKontrol(sonra) {
    var sifre = String(SITE.sifre || "").trim();
    var acik = false;
    try { acik = sessionStorage.getItem(SIFRE_ANAHTAR) === "1"; } catch (e) { acik = false; }
    if (!sifre || acik) { sonra(); return; }
    var ekran = $("#sifre-ekrani"), form = $("#sifre-formu"), kutu = $("#sifre-kutusu"), hata = $(".sifre-hata"), kitapEl = $(".kilitli-kitap");
    ekran.hidden = false;
    setTimeout(function () { kutu.focus(); }, 300);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (kucukHarf(kutu.value) === kucukHarf(sifre)) {
        try { sessionStorage.setItem(SIFRE_ANAHTAR, "1"); } catch (er) { /* yok say */ }
        kutu.blur();
        ekran.classList.add("kayboluyor");
        setTimeout(function () { ekran.hidden = true; }, 900);
        sonra();
      } else {
        hata.hidden = false; kitapEl.classList.remove("salla"); void kitapEl.offsetWidth; kitapEl.classList.add("salla");
        titret([30, 40, 30]); kutu.select();
      }
    });
  }

  /* ------------------------------------------------------------------
     PWA: service worker ve fotoğrafları önbelleğe alma
     ------------------------------------------------------------------ */
  function swKur() {
    if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
        var adresler = tumFotolar.concat(NOTLAR.map(function (n) { return n && n.ses; })).filter(function (f) { return f && f.indexOf("data:") !== 0; });
        if (reg.active) reg.active.postMessage({ tur: "onbellege-al", adresler: adresler });
      }).catch(function () { /* sessizce geç */ });
    });
  }

  /* ------------------------------------------------------------------
     Başlat
     ------------------------------------------------------------------ */
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) { /* yok say */ }
  document.documentElement.classList.add("kilit");
  window.scrollTo(0, 0);
  if (ISIM) document.title = ilgi(ISIM) + " Masalı ✨";
  kur();
  gozlemciKur();
  Kaydirma.kur();
  muzikKur();
  $("#paylas-buton").addEventListener("click", Paylas);
  swKur();
  sifreKontrol(acilisGoster);
}
/* Düzenleme modu açıksa önce kayıtlı düzenlemeler yüklenir (js/duzenle.js) */
if (window.DUZEN_BEKLE && window.DUZEN_BEKLE.then) window.DUZEN_BEKLE.then(UYGULAMA, UYGULAMA); else UYGULAMA();
