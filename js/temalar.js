/* =====================================================================
   DÖNEM SIRASI VE TEMALAR
   ---------------------------------------------------------------------
   DONEM_SIRASI: Dönemlerin sitede görüneceği sıra. Sırayı değiştirmek
   için isimlerin yerini değiştirmen yeterli. İçinde hiç anı olmayan
   dönem otomatik olarak gizlenir.
   ===================================================================== */
window.DONEM_SIRASI = [
  "Bebeklik",
  "Çocukluk",
  "Okul Yılları",
  "Gençlik",
  "Sevgililik",
  "Bugün"
];

/* ZAMAN TÜNELİ: Bu dönemlerin fotoğrafları ayrı sayfalar yerine, kaydırdıkça
   derinlikten gelip geçen tek bir "zaman tüneli" bölümünde gösterilir
   (bebeklikten gençliğe). Diğer dönemler (örn. Sevgililik) fotoğraf + hikaye
   sayfaları olarak kalır. */
window.TUNEL_DONEMLERI = ["Bebeklik", "Çocukluk", "Okul Yılları", "Gençlik"];

/* Her temanın:
   renkler     → ust/alt: arka plan gradyanı, vurgu: süs rengi, yazi: metin rengi, kart: yazı kartı
   parcaciklar → canvas'ta uçuşan şeyler ve oranları
   ikon        → ilerleme çubuğunun ucundaki ikon
   acilis      → bölüm başlığındaki açılış animasyonu
   susler      → sayfalarda parallax ile kayan küçük süsler                     */
window.TEMALAR = {
  "Kapak": {
    anahtar: "kapak",
    renkler: { ust: "#0c1222", orta: "#141a33", alt: "#2b2450", vurgu: "#f3cf8a", yazi: "#fff4f8", kart: "rgba(20,24,50,.6)" },
    parcaciklar: [{ tur: "yildiz", oran: 0.8 }, { tur: "kayanYildiz", oran: 0.06 }, { tur: "isilti", oran: 0.14 }],
    parcacikRenkleri: ["#ffffff", "#fff4d6", "#f2d28a", "#ffd6e6"],
    ikon: "yildiz", susler: ["isilti", "yildiz", "isilti"], gece: true
  },
  "Zaman Tüneli": {
    anahtar: "tunel",
    renkler: { ust: "#fde2ec", orta: "#efe1fb", alt: "#dde9fb", vurgu: "#c97aa6", yazi: "#45294f", kart: "rgba(255,252,250,.88)" },
    parcaciklar: [{ tur: "isilti", oran: 0.45 }, { tur: "kopuk", oran: 0.35 }, { tur: "kalp", oran: 0.2 }],
    parcacikRenkleri: ["#ffffff", "#ffe9a8", "#f7b6cc", "#d9c4f3"],
    ikon: "yildiz"
  },
  "Bebeklik": {
    anahtar: "bebeklik",
    renkler: { ust: "#ffdbe8", orta: "#f4e4f6", alt: "#d4e8fb", vurgu: "#d98bb0", yazi: "#44304f", kart: "rgba(255,252,250,.88)" },
    parcaciklar: [{ tur: "yildiz", oran: 0.45 }, { tur: "kopuk", oran: 0.55 }],
    parcacikRenkleri: ["#ffffff", "#ffe9a8", "#bfe0ff", "#ffc9de"],
    ikon: "yildiz", acilis: "ayDogar", susler: ["bulut", "yildiz", "bulut"]
  },
  "Çocukluk": {
    anahtar: "cocukluk",
    renkler: { ust: "#ffd1e6", orta: "#fff0d9", alt: "#d9f2ee", vurgu: "#ee7fae", yazi: "#4b2a45", kart: "rgba(255,252,250,.88)" },
    parcaciklar: [{ tur: "balon", oran: 0.5 }, { tur: "kelebek", oran: 0.5 }],
    parcacikRenkleri: ["#ff9ec7", "#ffd27a", "#9fdcf5", "#b9e7a8", "#cdb4f5"],
    ikon: "balon", acilis: "gokkusagi", susler: ["balon", "kalp", "yildiz"]
  },
  "Okul Yılları": {
    anahtar: "okul",
    renkler: { ust: "#fff7f0", orta: "#fdeff4", alt: "#f6ecfb", vurgu: "#d06c9b", yazi: "#3f2b4a", kart: "rgba(255,255,255,.9)" },
    parcaciklar: [{ tur: "ucak", oran: 0.18 }, { tur: "yildiz", oran: 0.42 }, { tur: "kalp", oran: 0.4 }],
    parcacikRenkleri: ["#f2a5c4", "#f5cd5a", "#a9c7f2", "#c6a4ec"],
    ikon: "kalem", acilis: "kalemKaralama", susler: ["cikartma", "karalama", "cikartma"],
    defter: true
  },
  "Gençlik": {
    anahtar: "genclik",
    renkler: { ust: "#ffc9d9", orta: "#f4b2cf", alt: "#b9a3e3", vurgu: "#b9578b", yazi: "#3c1f3f", kart: "rgba(255,248,250,.88)" },
    parcaciklar: [{ tur: "kalpBokeh", oran: 0.55 }, { tur: "nota", oran: 0.45 }],
    parcacikRenkleri: ["#ffffff", "#ffd0e3", "#f9a8c9", "#e6c6ff"],
    ikon: "nota", acilis: "gunBatimi", susler: ["nota", "kalp", "nota"]
  },
  "Tanışma": {
    anahtar: "tanisma",
    renkler: { ust: "#2c1d3d", orta: "#3c2246", alt: "#4b2445", vurgu: "#ffb8d0", yazi: "#fff1f6", kart: "rgba(60,30,60,.6)" },
    parcaciklar: [{ tur: "yildiz", oran: 1 }],
    parcacikRenkleri: ["#ffffff", "#ffd6e6", "#f2d28a"],
    ikon: "kalp"
  },
  "Sevgililik": {
    anahtar: "sevgililik",
    renkler: { ust: "#f8c8d4", orta: "#eeb1c0", alt: "#d98aa3", vurgu: "#b33a5e", yazi: "#3d1426", kart: "rgba(255,247,247,.9)" },
    parcaciklar: [{ tur: "yaprak", oran: 0.6 }, { tur: "kalp", oran: 0.4 }],
    parcacikRenkleri: ["#c9375f", "#e0607e", "#f08aa2", "#b8294f"],
    ikon: "kalp", acilis: "kalpler", susler: ["yaprak", "kalp", "yaprak"],
    baslik: "Birlikte", altBaslik: "Beraber geçen güzel anlar"
  },
  "Bugün": {
    anahtar: "bugun",
    renkler: { ust: "#fbe6d6", orta: "#f6dbe4", alt: "#ecd3c0", vurgu: "#c39a4c", yazi: "#45301f", kart: "rgba(255,251,244,.9)" },
    parcaciklar: [{ tur: "isilti", oran: 0.55 }, { tur: "yildiz", oran: 0.25 }, { tur: "havaiFisek", oran: 0.2 }],
    parcacikRenkleri: ["#f2d28a", "#e7b75a", "#fff4d6", "#f4b6cc"],
    ikon: "tac", acilis: "havaiFisek", susler: ["isilti", "yildiz", "tac"]
  },
  "Seni Sevenlerden": {
    anahtar: "notlar",
    renkler: { ust: "#fde7ef", orta: "#f1e3fa", alt: "#e4ecfb", vurgu: "#b07ac9", yazi: "#3f2a4e", kart: "rgba(255,252,250,.9)" },
    parcaciklar: [{ tur: "zarf", oran: 0.5 }, { tur: "kagitKus", oran: 0.5 }],
    parcacikRenkleri: ["#f7c6d9", "#d8c4f3", "#c7dcf7", "#fde2c8"],
    ikon: "zarf", acilis: "postaKutusu", susler: ["zarf", "kalp", "zarf"]
  },
  "Final": {
    anahtar: "final",
    renkler: { ust: "#1f1b44", orta: "#3a2457", alt: "#7a3c6e", vurgu: "#ffc2d8", yazi: "#fff3f8", kart: "rgba(40,24,64,.55)" },
    parcaciklar: [{ tur: "yildiz", oran: 0.7 }, { tur: "kayanYildiz", oran: 0.08 }, { tur: "kalp", oran: 0.22 }],
    parcacikRenkleri: ["#ffffff", "#ffd6e6", "#f2d28a", "#ff9ec2"],
    ikon: "ay", susler: ["yildiz", "kalp", "isilti"], gece: true
  }
};

/* DONEM_SIRASI'nda olmayan bir dönem adı yazılırsa bu tema kullanılır. */
window.VARSAYILAN_TEMA = "Kapak";
