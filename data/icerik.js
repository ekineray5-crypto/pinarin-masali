/* =====================================================================
   SİTENİN TÜM İÇERİĞİ BU DOSYADA
   ---------------------------------------------------------------------
   - Sadece tırnak ("...") içindeki yazıları değiştir.
   - Her anı ve her not { ... } süslü parantez içindedir ve aralarında
     virgül (,) olmalıdır.
   - Yeni anı eklemek için bir anıyı kopyala, altına yapıştır, düzenle.
   - Yazının içinde çift tırnak kullanman gerekirse \" yaz.
   - Yeni paragraf için yazının içine \n\n koy.
   ===================================================================== */

window.SITE = {
  duzenlemeModu: false,          // GEÇİCİ: köşedeki "Düzenle" butonu. Site bitince false yap.
  isim: "Pınar",
  dogumTarihi: "2005-12-17",     // YIL-AY-GÜN  → yaş, açılıştaki tarih ve "kaç gündür bu dünyadasın" sayacı
  tanismaTarihi: "2023-06-12",   // ÖRNEK. Sadece tanismaSayfasi: true ise kullanılır
  sevgiliTarihi: "2026-01-11",   // sevgili olduğunuz gün → zaman tünelinin sonunda minik bir kalple görünür
  sevgiliCumlesi: "Ve bir gün yollarımız kesişti.",  // o tarihin altındaki kısa cümle
  sevgiliFotolar: [               // o durağın hemen ardından tünelde görünen fotoğraflarımız
    "images/birlikte/duman-konseri.webp",
    "images/birlikte/gol-kenari.webp",
    "images/birlikte/kirmizi-elbise.webp"
  ],
  tanismaSayfasi: false,         // "Tanıştığımız gün" sayfası (doğum günü sitesi olduğu için kapalı)
  sifre: "",                     // boş bırakırsan şifre ekranı çıkmaz (örn. "1712")
  muzik: "",                     // örn. "audio/sarki.mp3" — boşsa müzik butonu gizlenir
  kapakFoto: "images/pinar/dogum-gunu-pastasi.webp",   // WhatsApp önizlemesi ve ikonlar için
  acilisGokyuzu: "images/gece-gokyuzu.webp",           // açılış sahnesinin arka planındaki gece gökyüzü (boşsa sadece yıldızlar)
  girisCumlesi: "Bir gün dünya biraz daha güzelleşti.",  // açılışta tarihin altındaki cümle
  giristeIsim: true,             // açılışta adı büyük yazılsın mı (true / false)
  tunelArkaFoto: "images/pinar/bebek-battaniye.webp",  // zaman tünelinin arkasında silik duran fotoğraf
  mektup:
    "Sevgilim,\n\n" +
    "Bu sayfaları hazırlarken senin hayatının ne kadar güzel bir masal olduğunu bir kez daha gördüm. " +
    "Minicik bir bebekken gülüşün, kocaman meraklı gözlerin, büyüdükçe kurduğun o güzel hayaller... " +
    "Hepsi seni bugünkü sen yaptı.\n\n" +
    "Ben bu masala sonradan katıldım ama her sayfasında olmak istiyorum.\n\n" +
    "İyi ki doğdun, iyi ki varsın.\n\nSeni çok seviyorum.",
  imza: "",   // mektubun altındaki imza (boş bırakılabilir)
  gizliNot: ""
};

/* ---------------------------------------------------------------------
   ANILAR
   donem: "Bebeklik", "Çocukluk", "Okul Yılları", "Gençlik", "Sevgililik", "Bugün"
   tarih: "YYYY-AA" (örn. "2004-09") ya da sadece "YYYY"
   fotograflar: bir ya da birden fazla fotoğraf (birden fazlaysa kaydırmalı galeri olur)
   anlatan: boş bırakılabilir ("")
   --------------------------------------------------------------------- */
window.ANILAR = [
  /* Ekin'in düzenlemesiyle: fotoğraflar yazısız. Gençlik ve Sevgililik görselleri hâlâ ÖRNEK. */
  { donem: "Bebeklik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/bebek-battaniye.webp"], anlatan: "" },

  { donem: "Bebeklik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/studyo-kumsal.webp"], anlatan: "" },

  { donem: "Bebeklik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/sari-atlet.webp"], anlatan: "" },

  { donem: "Bebeklik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/dogum-gunu-pastasi.webp"], anlatan: "" },

  { donem: "Bebeklik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/kocaman-gozler.webp"], anlatan: "" },

  { donem: "Gençlik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/ornek/genclik-1.svg", "images/ornek/genclik-2.svg"], anlatan: "" },

  { donem: "Gençlik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/ornek/genclik-3.svg"], anlatan: "" },

  { donem: "Sevgililik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/ornek/sevgililik-1.svg"], anlatan: "" },

  { donem: "Sevgililik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/ornek/sevgililik-2.svg", "images/ornek/sevgililik-3.svg"], anlatan: "" }
];

/* ---------------------------------------------------------------------
   SENİ SEVENLERDEN — arkadaşlardan mesajlar (şimdilik ÖRNEK)
   Konuşma balonu olarak gösterilir. foto: küçük yuvarlak profil fotoğrafı olur. — arkadaş notları (bu sırayla gösterilir)
   foto: "images/notlar/ayse.webp" ya da boş ""
   ses:  "audio/notlar/ayse.m4a"   ya da boş ""
   --------------------------------------------------------------------- */
window.NOTLAR = [
  /* Yazılar ÖRNEK: her kişinin gerçek mesajıyla değiştir (Düzenle > Mesajlar). */
  { kimden: "Hana", kim: "",
    not: "Canım Pınar'ım,\n\nİyi ki doğdun, iyi ki hayatımdasın! Seninle geçen her an kahkaha, her an güzel bir anı. Yeni yaşın sana kocaman mutluluklar getirsin.\n\nSeni çok seviyorum!",
    foto: "", ses: "" },

  { kimden: "Yağmur", kim: "",
    not: "Pınar,\n\nSenin gibi bir arkadaşım olduğu için çok şanslıyım. Gülüşün hiç eksik olmasın, tüm dileklerin bir bir gerçek olsun.\n\nNice mutlu yaşlara!",
    foto: "", ses: "" },

  { kimden: "Miray", kim: "",
    not: "İyi ki doğdun güzel insan! 21 yaşın en az senin kadar tatlı, en az senin kadar renkli olsun.",
    foto: "", ses: "" },

  { kimden: "Suğra", kim: "",
    not: "Pınar'ım,\n\nYanında olmak hep iyi geliyor. Bu yeni yaşta da gözlerindeki o ışık hiç sönmesin. İyi ki varsın!",
    foto: "", ses: "" },

  { kimden: "Esma", kim: "",
    not: "Doğum günün kutlu olsun canım! Kalbin hep huzurlu, yüzün hep gülsün. Nice birlikte kutlayacağımız yaşlara.",
    foto: "", ses: "" },

  { kimden: "Zeynep", kim: "",
    not: "Canım arkadaşım,\n\nSeninle paylaştığımız her anı için teşekkür ederim. Yeni yaşın sana tüm güzellikleri getirsin. İyi ki doğdun!",
    foto: "", ses: "" },

  { kimden: "Marya", kim: "",
    not: "Pınar,\n\nHayatıma kattığın neşe için iyi ki doğdun! Bu yıl tüm hayallerinin yılı olsun.",
    foto: "", ses: "" },

  { kimden: "Diren", kim: "",
    not: "İyi ki doğdun Pınar! Nice güzel, kahkahalı ve bol şanslı yaşlara. Hep böyle kal!",
    foto: "", ses: "" }
];
