/* =====================================================================
   GEÇİCİ DÜZENLEME MODU
   ---------------------------------------------------------------------
   data/icerik.js içinde  duzenlemeModu: true  iken sayfanın köşesinde
   "Düzenle" butonu çıkar. Buradan yazıları değiştirebilir, fotoğraf
   ekleyip çıkarabilir, anı ve mesaj ekleyip silebilirsin.

   - Claude önizlemesinde: değişiklikler önizlemenin kendi kaydına yazılır
     (her cihazdan aynı hali görürsün, Claude da okuyup siteye işleyebilir).
   - Kendi sitende / bilgisayarda: değişiklikler bu tarayıcıda saklanır,
     "icerik.js olarak indir" ile dosyayı alıp data/ klasörüne koyarsın.

   Site son haline gelince  duzenlemeModu: false  yap (ya da bu dosyayı
   ve index.html'deki satırını sil); buton tamamen kaybolur.
   ===================================================================== */
(function () {
  "use strict";
  var SITE = window.SITE || {};
  if (SITE.duzenlemeModu !== true) return;

  var YEREL_ANAHTAR = "masal.duzenleme.v1";
  var DB_YOLU = "duzen/icerik";
  var depo = null;          // { tur, yukle, kaydet, foto }
  var ilkHal = kopya({ site: SITE, anilar: window.ANILAR || [], notlar: window.NOTLAR || [] });

  function kopya(o) { return JSON.parse(JSON.stringify(o)); }
  function zamanAsimi(p, ms) {
    return new Promise(function (coz) {
      var t = setTimeout(function () { coz(null); }, ms);
      Promise.resolve(p).then(function (v) { clearTimeout(t); coz(v); }, function () { clearTimeout(t); coz(null); });
    });
  }

  /* ---------------- Depolama ---------------- */
  function yerelDepo() {
    return {
      tur: "yerel",
      yukle: function () {
        try { var s = localStorage.getItem(YEREL_ANAHTAR); return Promise.resolve(s ? JSON.parse(s) : null); }
        catch (e) { return Promise.resolve(null); }
      },
      kaydet: function (veri) {
        try { localStorage.setItem(YEREL_ANAHTAR, JSON.stringify(veri)); return Promise.resolve(); }
        catch (e) { return Promise.reject(new Error("Tarayıcının hafızası doldu. Daha az ya da daha küçük fotoğraf dene.")); }
      },
      sil: function () { try { localStorage.removeItem(YEREL_ANAHTAR); } catch (e) {} return Promise.resolve(); },
      foto: function (blob) {
        return new Promise(function (coz, red) {
          var r = new FileReader();
          r.onload = function () { coz(r.result); };
          r.onerror = function () { red(new Error("Fotoğraf okunamadı.")); };
          r.readAsDataURL(blob);
        });
      }
    };
  }

  function claudeDepo(db, assets) {
    return {
      tur: "claude",
      duzenleyebilir: !!assets,   // sadece sahibi/editörler; arkadaşlar butonu görmez
      yukle: function () {
        return db.doc(DB_YOLU).get().then(function (snap) {
          if (!snap || !snap.exists) return null;
          var d = snap.data();
          return d && d.json ? JSON.parse(d.json) : null;
        });
      },
      kaydet: function (veri) {
        return db.doc(DB_YOLU).set({ json: JSON.stringify(veri), guncelleme: new Date().toISOString() });
      },
      sil: function () { return db.doc(DB_YOLU).delete(); },
      foto: function (blob) {
        if (!assets) return yerelDepo().foto(blob);
        return assets.upload(blob).then(function (a) { return a.url || ("/_blob/" + a.id); });
      }
    };
  }

  function depoBul() {
    var c = window.claude;
    if (!c || typeof c.use !== "function") { var y = yerelDepo(); y.duzenleyebilir = true; return Promise.resolve(y); }
    return zamanAsimi(c.use("db"), 5000).then(function (db) {
      if (!db) { var y2 = yerelDepo(); y2.duzenleyebilir = false; y2.yukle = function () { return Promise.resolve(null); }; return y2; }
      return zamanAsimi(c.use("assets"), 3000).then(function (assets) { return claudeDepo(db, assets); });
    });
  }

  function uygula(veri) {
    if (!veri) return;
    if (veri.site) Object.keys(veri.site).forEach(function (k) { window.SITE[k] = veri.site[k]; });
    if (Array.isArray(veri.anilar)) window.ANILAR = veri.anilar;
    if (Array.isArray(veri.notlar)) window.NOTLAR = veri.notlar;
    window.SITE.duzenlemeModu = true;
  }

  // Uygulama (js/app.js) bu söz yerine gelince başlar
  var yukleniyor = null;
  window.DUZEN_BEKLE = depoBul().then(function (d) {
    depo = d;
    return zamanAsimi(d.yukle(), 5000);
  }).then(function (veri) {
    uygula(veri);
  }).catch(function () {}).then(function () {
    if (yukleniyor) yukleniyor.remove();
    if (!depo || !depo.duzenleyebilir) return;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", butonKur); else butonKur();
  });

  function belirt(metin) {
    if (!document.body) return null;
    var d = document.createElement("div");
    d.className = "dz-yukleniyor"; d.textContent = metin;
    document.body.appendChild(d);
    return d;
  }

  /* ---------------- Yardımcılar ---------------- */
  function e(etiket, oz, cocuklar) {
    var x = document.createElement(etiket);
    if (oz) Object.keys(oz).forEach(function (k) {
      var v = oz[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") x.className = v;
      else if (k === "text") x.textContent = v;
      else if (k === "value") x.value = v;
      else if (k.indexOf("on") === 0) x.addEventListener(k.slice(2), v);
      else x.setAttribute(k, v === true ? "" : v);
    });
    (cocuklar || []).forEach(function (c) { if (c) x.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return x;
  }

  function fotoKucult(dosya) {
    return new Promise(function (coz, red) {
      var url = URL.createObjectURL(dosya);
      var img = new Image();
      img.onload = function () {
        var MAX = depo && depo.tur === "claude" ? 1600 : 1200;
        var o = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * o); c.height = Math.round(img.naturalHeight * o);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? coz(b) : red(new Error("Fotoğraf hazırlanamadı.")); }, "image/jpeg", depo && depo.tur === "claude" ? 0.86 : 0.8);
      };
      img.onerror = function () { URL.revokeObjectURL(url); red(new Error("Bu fotoğraf açılamadı. JPG ya da PNG dene.")); };
      img.src = url;
    });
  }

  function fotoSec(coklu) {
    return new Promise(function (coz) {
      var g = e("input", { type: "file", accept: "image/*" });
      if (coklu) g.multiple = true;
      g.style.display = "none";
      g.addEventListener("change", function () { coz(Array.prototype.slice.call(g.files || [])); g.remove(); });
      document.body.appendChild(g);
      g.click();
    });
  }

  function fotolariYukle(dosyalar, durum) {
    var sonuc = [];
    var zincir = Promise.resolve();
    dosyalar.forEach(function (f, i) {
      zincir = zincir.then(function () {
        durum("Fotoğraf yükleniyor " + (i + 1) + "/" + dosyalar.length + "…");
        return fotoKucult(f).then(depo.foto).then(function (u) { sonuc.push(u); });
      });
    });
    return zincir.then(function () { durum(""); return sonuc; });
  }

  /* ---------------- Arayüz ---------------- */
  function butonKur() {
    if (document.querySelector(".dz-ac")) return;
    var b = e("button", { class: "dz-ac", type: "button", "aria-label": "Düzenle", onclick: panelAc }, [
      e("span", { "aria-hidden": "true", text: "✎" }), e("span", { text: "Düzenle" })
    ]);
    document.body.appendChild(b);
  }

  var taslak, panel, durumYazi, aktifSekme = "anilar";

  function panelAc() {
    taslak = kopya({ site: window.SITE, anilar: window.ANILAR || [], notlar: window.NOTLAR || [] });
    delete taslak.site.duzenlemeModu;
    panel = e("div", { class: "dz-panel", role: "dialog", "aria-modal": "true", "aria-label": "Düzenleme" });
    document.documentElement.classList.add("dz-acik");
    document.body.appendChild(panel);
    ciz();
  }

  function panelKapat() {
    if (panel) panel.remove();
    panel = null;
    document.documentElement.classList.remove("dz-acik");
  }

  function durum(m) { if (durumYazi) { durumYazi.textContent = m; durumYazi.hidden = !m; } }

  function ciz() {
    var kaydirma = panel.querySelector(".dz-icerik") ? panel.querySelector(".dz-icerik").scrollTop : 0;
    panel.textContent = "";
    var sekmeler = [["genel", "Genel"], ["anilar", "Anılar & Fotoğraflar"], ["notlar", "Mesajlar"]];
    var ust = e("header", { class: "dz-ust" }, [
      e("div", { class: "dz-baslik" }, [
        e("strong", { text: "Düzenleme" }),
        e("small", { text: depo && depo.tur === "claude" ? "Kaydedince önizlemede herkes için güncellenir" : "Değişiklikler bu tarayıcıda saklanır" })
      ]),
      e("button", { class: "dz-kapat", type: "button", "aria-label": "Kapat", text: "✕", onclick: function () { panelKapat(); } })
    ]);
    var sekmeSatiri = e("nav", { class: "dz-sekmeler" }, sekmeler.map(function (s) {
      return e("button", { type: "button", class: s[0] === aktifSekme ? "aktif" : "", text: s[1],
        onclick: function () { aktifSekme = s[0]; ciz(); panel.querySelector(".dz-icerik").scrollTop = 0; } });
    }));
    var icerik = e("div", { class: "dz-icerik" });
    if (aktifSekme === "genel") genelCiz(icerik);
    else if (aktifSekme === "anilar") anilarCiz(icerik);
    else notlarCiz(icerik);

    durumYazi = e("div", { class: "dz-durum", hidden: true });
    var alt = e("footer", { class: "dz-alt" }, [
      durumYazi,
      e("div", { class: "dz-alt-butonlar" }, [
        e("button", { type: "button", class: "dz-btn ikincil", text: "Vazgeç", onclick: panelKapat }),
        e("button", { type: "button", class: "dz-btn birincil", text: "Kaydet ve göster", onclick: kaydet })
      ]),
      e("div", { class: "dz-alt-linkler" }, [
        depo && depo.tur === "yerel" ? e("button", { type: "button", class: "dz-link", text: "icerik.js olarak indir", onclick: indir }) : null,
        e("button", { type: "button", class: "dz-link tehlike", text: "Tüm düzenlemeleri geri al", onclick: sifirla })
      ])
    ]);
    panel.appendChild(ust); panel.appendChild(sekmeSatiri); panel.appendChild(icerik); panel.appendChild(alt);
    icerik.scrollTop = kaydirma;
  }

  function alan(etiket, deger, degisti, secenek) {
    secenek = secenek || {};
    var girdi;
    if (secenek.cok) {
      girdi = e("textarea", { rows: secenek.satir || 4, value: deger || "" });
    } else if (secenek.liste) {
      girdi = e("select", {}, secenek.liste.map(function (d) { var o = e("option", { value: d, text: d }); if (d === deger) o.selected = true; return o; }));
    } else {
      girdi = e("input", { type: secenek.tip || "text", value: deger || "", placeholder: secenek.ipucu || "" });
    }
    girdi.addEventListener(secenek.liste ? "change" : "input", function () { degisti(girdi.value); });
    return e("label", { class: "dz-alan" + (secenek.genis ? " genis" : "") }, [e("span", { text: etiket }), girdi, secenek.not ? e("small", { text: secenek.not }) : null]);
  }

  function fotoKutusu(src, sil, etiket) {
    var k = e("div", { class: "dz-foto" });
    var img = e("img", { alt: etiket || "", loading: "lazy" }); img.src = src;
    k.appendChild(img);
    if (sil) k.appendChild(e("button", { type: "button", class: "dz-foto-sil", "aria-label": "Fotoğrafı kaldır", text: "✕", onclick: sil }));
    return k;
  }

  function genelCiz(k) {
    var s = taslak.site;
    function set(a) { return function (v) { s[a] = v; }; }
    k.appendChild(e("section", { class: "dz-kart" }, [
      e("h3", { text: "Açılış" }),
      alan("İsim", s.isim, set("isim")),
      alan("Doğum tarihi", s.dogumTarihi, set("dogumTarihi"), { tip: "date" }),
      alan("Açılış cümlesi", s.girisCumlesi, set("girisCumlesi"), { genis: true }),
      alan("Sevgili olduğunuz gün", s.sevgiliTarihi, set("sevgiliTarihi"), { tip: "date", not: "Zaman tünelinin sonunda küçük bir kalple görünür." }),
      alan("O günün cümlesi", s.sevgiliCumlesi, set("sevgiliCumlesi"), { genis: true })
    ]));
    var birlikte = e("section", { class: "dz-kart" }, [e("h3", { text: "\"Yollarımız kesişti\" durağından sonraki fotoğraflar" })]);
    var bSatir = e("div", { class: "dz-fotolar" });
    if (!Array.isArray(s.sevgiliFotolar)) s.sevgiliFotolar = [];
    s.sevgiliFotolar.forEach(function (f, j) { bSatir.appendChild(fotoKutusu(f, function () { s.sevgiliFotolar.splice(j, 1); ciz(); })); });
    bSatir.appendChild(e("button", { type: "button", class: "dz-foto-ekle", text: "+ Foto", onclick: function () {
      fotoSec(true).then(function (f) { if (!f.length) return; return fotolariYukle(f, durum).then(function (u) { s.sevgiliFotolar = s.sevgiliFotolar.concat(u); ciz(); }); }).catch(hata);
    } }));
    birlikte.appendChild(bSatir);
    k.appendChild(birlikte);
    var tunel = e("section", { class: "dz-kart" }, [e("h3", { text: "Zaman tünelinin arkasındaki silik fotoğraf" })]);
    var satir = e("div", { class: "dz-fotolar" });
    if (s.tunelArkaFoto) satir.appendChild(fotoKutusu(s.tunelArkaFoto, function () { s.tunelArkaFoto = ""; ciz(); }));
    satir.appendChild(e("button", { type: "button", class: "dz-foto-ekle", text: s.tunelArkaFoto ? "Değiştir" : "+ Fotoğraf", onclick: function () {
      fotoSec(false).then(function (f) { if (!f.length) return; return fotolariYukle(f, durum).then(function (u) { s.tunelArkaFoto = u[0]; ciz(); }); }).catch(hata);
    } }));
    tunel.appendChild(satir);
    k.appendChild(tunel);
    k.appendChild(e("section", { class: "dz-kart" }, [
      e("h3", { text: "Final" }),
      alan("Mektup", s.mektup, set("mektup"), { cok: true, satir: 9, genis: true, not: "Boş satır bırakarak paragraf yapabilirsin." }),
      alan("İmza", s.imza, set("imza"), { genis: true }),
      alan("Gizli yıldızın notu", s.gizliNot, set("gizliNot"), { cok: true, satir: 3, genis: true })
    ]));
  }

  function tasi(dizi, i, yon) {
    var j = i + yon;
    if (j < 0 || j >= dizi.length) return;
    var t = dizi[i]; dizi[i] = dizi[j]; dizi[j] = t;
    ciz();
  }

  function anilarCiz(k) {
    var donemler = (window.DONEM_SIRASI || []).slice();
    taslak.anilar.forEach(function (a) { if (a.donem && donemler.indexOf(a.donem) < 0) donemler.push(a.donem); });
    k.appendChild(e("p", { class: "dz-aciklama", text: "Bebeklik, Çocukluk, Okul Yılları ve Gençlik fotoğrafları zaman tünelinde; Sevgililik fotoğrafları \"Birlikte\" bölümünde hikayesiyle görünür." }));
    var ekle = e("div", { class: "dz-yeni" }, [
      e("button", { type: "button", class: "dz-btn birincil", text: "+ Fotoğraflardan yeni anı ekle", onclick: function () {
        var don = ekle.querySelector("select").value;
        fotoSec(true).then(function (f) {
          if (!f.length) return;
          return fotolariYukle(f, durum).then(function (u) {
            u.forEach(function (url) { taslak.anilar.push({ donem: don, tarih: "", yer: "", baslik: "", hikaye: "", fotograflar: [url], anlatan: "" }); });
            ciz();
            var son = panel.querySelectorAll(".dz-ani"); if (son.length) son[son.length - 1].scrollIntoView({ behavior: "smooth", block: "center" });
          });
        }).catch(hata);
      } }),
      e("label", { class: "dz-donem-sec" }, [e("span", { text: "Dönem:" }), e("select", {}, donemler.map(function (d) { var o = e("option", { value: d, text: d }); if (d === "Gençlik") o.selected = true; return o; }))])
    ]);
    k.appendChild(ekle);

    var sonDonem = null;
    taslak.anilar.forEach(function (a, i) {
      if (a.donem !== sonDonem) { k.appendChild(e("h4", { class: "dz-ara", text: a.donem })); sonDonem = a.donem; }
      var foto = e("div", { class: "dz-fotolar" });
      (a.fotograflar || []).forEach(function (f, j) {
        foto.appendChild(fotoKutusu(f, function () { a.fotograflar.splice(j, 1); ciz(); }));
      });
      foto.appendChild(e("button", { type: "button", class: "dz-foto-ekle", text: "+ Foto", onclick: function () {
        fotoSec(true).then(function (f) { if (!f.length) return; return fotolariYukle(f, durum).then(function (u) { a.fotograflar = (a.fotograflar || []).concat(u); ciz(); }); }).catch(hata);
      } }));
      k.appendChild(e("section", { class: "dz-kart dz-ani" }, [
        e("div", { class: "dz-kart-ust" }, [
          e("strong", { text: a.baslik || "Başlıksız anı" }),
          e("div", { class: "dz-sira" }, [
            e("button", { type: "button", "aria-label": "Yukarı taşı", text: "↑", onclick: function () { tasi(taslak.anilar, i, -1); } }),
            e("button", { type: "button", "aria-label": "Aşağı taşı", text: "↓", onclick: function () { tasi(taslak.anilar, i, 1); } }),
            e("button", { type: "button", class: "tehlike", "aria-label": "Anıyı sil", text: "Sil", onclick: function () {
              if (window.confirm("Bu anı silinsin mi?")) { taslak.anilar.splice(i, 1); ciz(); }
            } })
          ])
        ]),
        foto,
        e("div", { class: "dz-izgara" }, [
          alan("Dönem", a.donem, function (v) { a.donem = v; ciz(); }, { liste: donemler }),
          alan("Tarih", a.tarih, function (v) { a.tarih = v; }, { ipucu: "2019-08 ya da 2019", not: "YIL-AY ya da sadece YIL" }),
          alan("Başlık", a.baslik, function (v) { a.baslik = v; }, { genis: true }),
          alan("Hikaye", a.hikaye, function (v) { a.hikaye = v; }, { cok: true, satir: 4, genis: true }),
          alan("Yer", a.yer, function (v) { a.yer = v; }, { ipucu: "İsteğe bağlı" }),
          alan("Anlatan", a.anlatan, function (v) { a.anlatan = v; }, { ipucu: "İsteğe bağlı" })
        ])
      ]));
    });
  }

  function notlarCiz(k) {
    k.appendChild(e("p", { class: "dz-aciklama", text: "Arkadaşlarının ve ailesinin mesajları \"Seni Sevenlerden\" bölümünde konuşma balonu olarak görünür." }));
    k.appendChild(e("div", { class: "dz-yeni" }, [e("button", { type: "button", class: "dz-btn birincil", text: "+ Yeni mesaj ekle", onclick: function () {
      taslak.notlar.push({ kimden: "", kim: "", not: "", foto: "", ses: "" }); ciz();
      var son = panel.querySelectorAll(".dz-not"); if (son.length) son[son.length - 1].scrollIntoView({ behavior: "smooth", block: "center" });
    } })]));
    taslak.notlar.forEach(function (n, i) {
      var foto = e("div", { class: "dz-fotolar" });
      if (n.foto) foto.appendChild(fotoKutusu(n.foto, function () { n.foto = ""; ciz(); }));
      foto.appendChild(e("button", { type: "button", class: "dz-foto-ekle", text: n.foto ? "Değiştir" : "+ Profil fotoğrafı", onclick: function () {
        fotoSec(false).then(function (f) { if (!f.length) return; return fotolariYukle(f, durum).then(function (u) { n.foto = u[0]; ciz(); }); }).catch(hata);
      } }));
      k.appendChild(e("section", { class: "dz-kart dz-not" }, [
        e("div", { class: "dz-kart-ust" }, [
          e("strong", { text: n.kimden || "Yeni mesaj" }),
          e("div", { class: "dz-sira" }, [
            e("button", { type: "button", "aria-label": "Yukarı taşı", text: "↑", onclick: function () { tasi(taslak.notlar, i, -1); } }),
            e("button", { type: "button", "aria-label": "Aşağı taşı", text: "↓", onclick: function () { tasi(taslak.notlar, i, 1); } }),
            e("button", { type: "button", class: "tehlike", text: "Sil", onclick: function () {
              if (window.confirm("Bu mesaj silinsin mi?")) { taslak.notlar.splice(i, 1); ciz(); }
            } })
          ])
        ]),
        foto,
        e("div", { class: "dz-izgara" }, [
          alan("Kimden", n.kimden, function (v) { n.kimden = v; }),
          alan("Kim? (ör. Kuzeni)", n.kim, function (v) { n.kim = v; }),
          alan("Mesaj", n.not, function (v) { n.not = v; }, { cok: true, satir: 5, genis: true }),
          n.ses ? e("p", { class: "dz-aciklama genis", text: "Bu mesajın sesli notu var (" + n.ses.split("/").pop() + "). Ses dosyalarını Claude'a gönderebilirsin." }) : null
        ])
      ]));
    });
  }

  function hata(err) { durum(""); window.alert((err && err.message) || "Bir şeyler ters gitti, tekrar dener misin?"); }

  function kaydet() {
    var btn = panel.querySelector(".dz-btn.birincil:last-child");
    taslak.anilar = taslak.anilar.filter(function (a) { return (a.fotograflar && a.fotograflar.length) || a.baslik || a.hikaye; });
    taslak.notlar = taslak.notlar.filter(function (n) { return n.kimden || n.not; });
    durum("Kaydediliyor…");
    if (btn) btn.disabled = true;
    depo.kaydet(taslak).then(function () {
      durum("Kaydedildi! Sayfa yenileniyor…");
      setTimeout(function () { location.reload(); }, 500);
    }, function (err) { if (btn) btn.disabled = false; hata(err); });
  }

  function sifirla() {
    if (!window.confirm("Yaptığın tüm düzenlemeler silinsin ve site ilk haline dönsün mü?")) return;
    depo.sil().then(function () { location.reload(); }, hata);
  }

  function indir() {
    var t = taslak;
    var metin = "/* Düzenleme modundan indirildi: " + new Date().toLocaleString("tr-TR") + " */\n" +
      "window.SITE = " + JSON.stringify(Object.assign({}, ilkHal.site, t.site, { duzenlemeModu: true }), null, 2) + ";\n\n" +
      "window.ANILAR = " + JSON.stringify(t.anilar, null, 2) + ";\n\n" +
      "window.NOTLAR = " + JSON.stringify(t.notlar, null, 2) + ";\n";
    var a = e("a", { download: "icerik.js" });
    a.href = URL.createObjectURL(new Blob([metin], { type: "text/javascript" }));
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* ---------------- Görünüm ---------------- */
  var stil = document.createElement("style");
  stil.textContent = [
    ".dz-yukleniyor{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:10001;background:rgba(30,20,50,.86);color:#fff;font:500 14px/1.2 system-ui,sans-serif;padding:10px 16px;border-radius:99px}",
    ".dz-ac{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9000;display:flex;align-items:center;gap:7px;border:0;border-radius:99px;padding:11px 16px 11px 14px;",
    "background:linear-gradient(135deg,#ff7aa8,#c25ad8);color:#fff;font:600 14px/1 system-ui,-apple-system,sans-serif;box-shadow:0 8px 24px rgba(194,90,216,.45),0 0 0 2px rgba(255,255,255,.5) inset;cursor:pointer}",
    ".dz-ac span:first-child{font-size:16px}",
    "html.dz-acik,html.dz-acik body{overflow:hidden!important}",
    "html.dz-acik .dz-ac{display:none}",
    ".dz-panel{position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;background:#fbf6fa;color:#2b2140;font:15px/1.45 system-ui,-apple-system,'Segoe UI',sans-serif;animation:dzGir .28s ease}",
    "@keyframes dzGir{from{opacity:0;transform:translateY(16px)}}",
    ".dz-ust{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:calc(12px + env(safe-area-inset-top)) 16px 10px;background:#fff;border-bottom:1px solid #f0e2ec}",
    ".dz-baslik strong{display:block;font-size:18px}.dz-baslik small{color:#8a7a96;font-size:12.5px}",
    ".dz-kapat{width:38px;height:38px;border-radius:50%;border:0;background:#f5e8f1;color:#6b4d7a;font-size:16px;cursor:pointer}",
    ".dz-sekmeler{display:flex;gap:6px;padding:10px 12px;background:#fff;overflow-x:auto;border-bottom:1px solid #f0e2ec;scrollbar-width:none}",
    ".dz-sekmeler button{flex:0 0 auto;border:1px solid #ecd9e7;background:#fff;color:#6b4d7a;border-radius:99px;padding:8px 14px;font:600 13.5px system-ui,sans-serif;cursor:pointer}",
    ".dz-sekmeler button.aktif{background:#2b2140;border-color:#2b2140;color:#fff}",
    ".dz-icerik{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 12px 30px;max-width:720px;width:100%;margin:0 auto}",
    ".dz-aciklama{color:#7c6d88;font-size:13.5px;margin:2px 4px 12px}",
    ".dz-kart{background:#fff;border-radius:18px;padding:14px;margin:0 0 12px;box-shadow:0 1px 0 #f0e2ec,0 6px 18px rgba(80,40,90,.06)}",
    ".dz-kart h3{margin:0 0 10px;font-size:15px;color:#7a3f8f}",
    ".dz-kart-ust{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}",
    ".dz-kart-ust strong{font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".dz-sira{display:flex;gap:5px;flex:0 0 auto}",
    ".dz-sira button{min-width:34px;height:32px;border-radius:10px;border:1px solid #ecd9e7;background:#fff;color:#6b4d7a;font:600 13px system-ui;cursor:pointer;padding:0 9px}",
    ".dz-sira button.tehlike{color:#c0365f;border-color:#f3cfda}",
    ".dz-ara{margin:18px 6px 8px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#a07bb0}",
    ".dz-izgara{display:grid;grid-template-columns:1fr 1fr;gap:10px}",
    ".dz-alan{display:flex;flex-direction:column;gap:4px;margin:0 0 10px}.dz-izgara .dz-alan{margin:0}",
    ".dz-alan.genis,.dz-izgara .genis{grid-column:1/-1}",
    ".dz-alan span{font-size:12.5px;font-weight:600;color:#7c6d88}",
    ".dz-alan small{font-size:12px;color:#a093aa}",
    ".dz-alan input,.dz-alan textarea,.dz-alan select{width:100%;box-sizing:border-box;border:1px solid #e6d6e2;border-radius:12px;padding:10px 12px;font:16px/1.4 system-ui,-apple-system,sans-serif;color:#2b2140;background:#fffdfe}",
    ".dz-alan textarea{resize:vertical}",
    ".dz-alan input:focus,.dz-alan textarea:focus,.dz-alan select:focus{outline:2px solid #e48ac0;border-color:transparent}",
    ".dz-fotolar{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}",
    ".dz-foto{position:relative;width:84px;height:84px;border-radius:12px;overflow:hidden;background:#f3e9f0}",
    ".dz-foto img{width:100%;height:100%;object-fit:cover;display:block}",
    ".dz-foto-sil{position:absolute;top:4px;right:4px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(30,20,40,.7);color:#fff;font-size:12px;line-height:24px;padding:0;cursor:pointer}",
    ".dz-foto-ekle{width:84px;height:84px;border-radius:12px;border:2px dashed #e2bfd6;background:#fff8fc;color:#b0569a;font:600 12.5px system-ui;cursor:pointer;padding:4px}",
    ".dz-yeni{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 6px}",
    ".dz-donem-sec{display:flex;align-items:center;gap:6px;font-size:13.5px;color:#7c6d88}",
    ".dz-donem-sec select{border:1px solid #e6d6e2;border-radius:10px;padding:8px;font:15px system-ui;background:#fff}",
    ".dz-btn{border:0;border-radius:14px;padding:12px 18px;font:600 15px system-ui,-apple-system,sans-serif;cursor:pointer}",
    ".dz-btn.birincil{background:linear-gradient(135deg,#ff6f9f,#b955d4);color:#fff;box-shadow:0 6px 16px rgba(185,85,212,.3)}",
    ".dz-btn.ikincil{background:#f3e9f0;color:#6b4d7a}",
    ".dz-btn:disabled{opacity:.6}",
    ".dz-alt{background:#fff;border-top:1px solid #f0e2ec;padding:10px 14px calc(10px + env(safe-area-inset-bottom))}",
    ".dz-alt-butonlar{display:grid;grid-template-columns:1fr 2fr;gap:10px;max-width:720px;margin:0 auto}",
    ".dz-alt-linkler{display:flex;justify-content:center;gap:16px;margin-top:6px}",
    ".dz-link{border:0;background:none;color:#8a6aa0;font:500 13px system-ui;text-decoration:underline;cursor:pointer;padding:4px}",
    ".dz-link.tehlike{color:#b8466e}",
    ".dz-durum{text-align:center;font-size:13.5px;color:#7a3f8f;margin:0 0 8px}",
    "@media (max-width:420px){.dz-izgara{grid-template-columns:1fr}}"
  ].join("\n");
  document.head.appendChild(stil);
})();
