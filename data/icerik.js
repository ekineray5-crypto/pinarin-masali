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
  mektup: "İyi ki doğdun güzelimm iyi ki yollarımız kesişti,beraber nice mutlu yıllara seni çook seviyorum 🥰🥰🥰😘😘😘😘😘😘😘😘😘😘😘😘😘😘😘😍😍😍😍",
  imza: "Ekin",   // mektubun altındaki imza (boş bırakılabilir)
  gizliNot: "",                  // boşsa gizli yıldız hiç görünmez
  kediVideo: "images/kedi/kedi.mp4",     // en sondaki dans eden kedi (sesli)
  kediPoster: "images/kedi/kedi-poster.jpg"
};

/* ---------------------------------------------------------------------
   ANILAR
   donem: "Bebeklik", "Çocukluk", "Okul Yılları", "Gençlik", "Sevgililik", "Bugün"
   tarih: "YYYY-AA" (örn. "2004-09") ya da sadece "YYYY"
   fotograflar: bir ya da birden fazla fotoğraf (birden fazlaysa kaydırmalı galeri olur)
   anlatan: boş bırakılabilir ("")
   --------------------------------------------------------------------- */
window.ANILAR = [
  /* Sıra: yaşa göre (tahmini).  */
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

  { donem: "Çocukluk", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/cocukluk-kanepe.webp"], anlatan: "" },

  { donem: "Çocukluk", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/cocukluk-kasik.webp"], anlatan: "" },

  { donem: "Çocukluk", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/cocukluk-salon.webp"], anlatan: "" },

  { donem: "Çocukluk", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/cocukluk-pasta.webp"], anlatan: "" },

  { donem: "Gençlik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/genclik-kirmizi-duvar.webp"], anlatan: "" },

  { donem: "Gençlik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/genclik-pembe-kazak.webp"], anlatan: "" },

  { donem: "Gençlik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/genclik-beyaz-sapka.webp"], anlatan: "" },

  { donem: "Gençlik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/genclik-gece.webp"], anlatan: "" },

  { donem: "Gençlik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/pinar/genclik-kapadokya.webp"], anlatan: "" },

  { donem: "Sevgililik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/birlikte/ani-1.webp"], anlatan: "" },

  { donem: "Sevgililik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/birlikte/ani-2.webp"], anlatan: "" },

  { donem: "Sevgililik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/birlikte/ani-3.webp"], anlatan: "" },

  { donem: "Sevgililik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/birlikte/ani-4.webp"], anlatan: "" },

  { donem: "Sevgililik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/birlikte/ani-5.webp"], anlatan: "" },

  { donem: "Sevgililik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/birlikte/ani-6.webp"], anlatan: "" },

  { donem: "Sevgililik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/birlikte/ani-7.webp"], anlatan: "" },

  { donem: "Sevgililik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/birlikte/ani-8.webp"], anlatan: "" },

  { donem: "Sevgililik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/birlikte/ani-9.webp"], anlatan: "" },

  { donem: "Sevgililik", tarih: "", yer: "", baslik: "", hikaye: "",
    fotograflar: ["images/birlikte/ani-10.webp"], anlatan: "" }
];

/* ---------------------------------------------------------------------
   SENİ SEVENLERDEN — arkadaşlardan gerçek mesajlar
   Konuşma balonu olarak gösterilir. foto: küçük yuvarlak profil fotoğrafı olur. — arkadaş notları (bu sırayla gösterilir)
   foto: "images/notlar/ayse.webp" ya da boş ""
   ses:  "audio/notlar/ayse.m4a"   ya da boş ""
   --------------------------------------------------------------------- */
window.NOTLAR = [
  { kimden: "Hana", kim: "",
    not: "İyi ki doğdun pinar İyi ki yollarımız kesişmiş\nBirlikte öyle güzel anlar yaşadık ki evimden ne kadar uzakta olduğumu unuttum\nSeni çok seviyorum❤️^.^",
    foto: "", ses: "" },

  { kimden: "Yağmur", kim: "",
    not: "Mammis Pinarim doğum günün kutlu olsun iyi ki seni tanıdım seni çok seviyorum sen ben ve Ekin baba kocaman bir aileyiz önümüzdeki tüm doğum günlerini de ailecek kutlamak dileğiyle 👰🏻🤵🏻🧕🏽",
    foto: "", ses: "" },

  { kimden: "Miray", kim: "",
    not: "Birlikte klinikte krizden krize gireceğimiz nice yıllarımız olsun iyiki doğdun canım iyiki varsın seni çok seviyoruz umarım her yaşın seni daha da mutlu ederr",
    foto: "", ses: "" },

  { kimden: "Esma", kim: "",
    not: "beraber kedi sevdiğimiz preklinikte yan yana beraber sinirlendiğimiz nice senelere olsun iyi ki tanıştık seni çok seviyorum yeni yaşın senin kadar güzel olsun pınarım iyi ki doğdun 🤍",
    foto: "", ses: "" },

  { kimden: "Suğra", kim: "",
    not: "dogum gunun kutlu olsun pinar cakar cakiskan yeni yasin sana once saglik cunku en onemlisi bu sonra da gonlunden gecenleri getirsin nice 20 li yaslara iyi ki dogdun seni seviyorumm 🥳🕊️😽\n\nBu anlari gorunce agliyicaksin o da gozumun onune geldi haberin olsun",
    foto: "", ses: "" },

  { kimden: "Zeynep", kim: "",
    not: "İyi ki doğdun Pınar,  yeni yaşında gönlünden geçen her şey bir bir gerçek olsun. Hep mutlu ol, yüzün hep gülsün, iyi ki varsın canımm Mühehehehe",
    foto: "", ses: "" },

  { kimden: "Alim", kim: "",
    not: "İyi ki dogdun yenge ekinle beraber nice yaşlara",
    foto: "", ses: "" },

  { kimden: "Tolga", kim: "",
    not: "Sevgili yengem bu hayata yaptığın en guzel sey ekinle çıkmaktı bende bu sayede sana yenge diyebiliyorum iyiki doğdun umarım bu yıl istediğin gibi geçer",
    foto: "", ses: "" },

  { kimden: "Diren", kim: "",
    not: "Pınarço arkadaşım olduğun için çok teşekkür ederimm iyi ki doğdun iyi ki varsınnn, seviliyosunn ( ekinimi bana bırak )",
    foto: "", ses: "" }
];
