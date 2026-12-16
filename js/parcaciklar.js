/* =====================================================================
   Parçacıklar — tek bir canvas, kütüphanesiz.
   Temaya göre yıldız, köpük, kalp, nota, gül yaprağı, balon, kelebek,
   zarf, kağıt kuş, havai fişek, kayan yıldız çizer.
   ===================================================================== */
(function () {
  "use strict";

  var canvas, ctx, W = 0, H = 0, dpr = 1;
  var parcalar = [];
  var turler = [{ tur: "isilti", oran: 1 }];
  var renkler = ["#ffffff"];
  var calisiyor = false, rafNo = 0, sonZaman = 0;
  var yagmur = false;
  var gorunur = true;

  var hc = navigator.hardwareConcurrency || 4;
  var dm = navigator.deviceMemory || 4;
  var zayif = hc <= 4 || dm <= 2;
  var cokZayif = hc <= 2 || dm <= 1;
  var TABAN = cokZayif ? 10 : (zayif ? 16 : 26);

  var azalt = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function sec(dizi) { return dizi[(Math.random() * dizi.length) | 0]; }

  function turSec() {
    var toplam = 0, i;
    for (i = 0; i < turler.length; i++) toplam += turler[i].oran;
    var r = Math.random() * toplam;
    for (i = 0; i < turler.length; i++) { r -= turler[i].oran; if (r <= 0) return turler[i].tur; }
    return turler[0].tur;
  }

  function aktifMi(tur) {
    if (yagmur && (tur === "yagmurKalp" || tur === "yagmurIsilti")) return true;
    for (var i = 0; i < turler.length; i++) if (turler[i].tur === tur) return true;
    return tur === "kivilcim";
  }

  /* -------- Parçacık oluşturma -------- */
  function yeni(tur, baslangic) {
    var p = { tur: tur, a: 0, hedefA: rnd(.45, .95), rot: rnd(0, 6.28), vr: rnd(-.6, .6), faz: rnd(0, 6.28), renk: sec(renkler), omur: 0, olu: false };
    var ust = baslangic ? rnd(0, H) : null;
    switch (tur) {
      case "yildiz":
        p.x = rnd(0, W); p.y = rnd(0, H); p.r = rnd(1.5, 4.2); p.vx = rnd(-4, 4); p.vy = rnd(-4, 4); p.hiz = rnd(1.2, 3); break;
      case "isilti":
        p.x = rnd(0, W); p.y = ust === null ? -10 : ust; p.r = rnd(2, 5); p.vx = rnd(-6, 6); p.vy = rnd(10, 26); p.hiz = rnd(2, 4); break;
      case "kopuk":
        p.x = rnd(0, W); p.y = ust === null ? H + 20 : ust; p.r = rnd(6, 16); p.vx = 0; p.vy = -rnd(14, 30); p.hedefA = rnd(.4, .75); break;
      case "kalp":
        p.x = rnd(0, W); p.y = ust === null ? H + 20 : ust; p.r = rnd(5, 10); p.vx = rnd(-5, 5); p.vy = -rnd(12, 26); break;
      case "kalpBokeh":
        p.x = rnd(0, W); p.y = ust === null ? H + 40 : ust; p.r = rnd(14, 30); p.vx = rnd(-4, 4); p.vy = -rnd(6, 14); p.hedefA = rnd(.16, .32); break;
      case "nota":
        p.x = rnd(0, W); p.y = ust === null ? H + 20 : ust; p.r = rnd(13, 22); p.vx = rnd(-4, 4); p.vy = -rnd(14, 24); p.karakter = sec(["♪", "♫", "♩"]); break;
      case "yaprak":
        p.x = rnd(0, W); p.y = ust === null ? -20 : ust; p.r = rnd(6, 11); p.vx = rnd(-8, 8); p.vy = rnd(16, 32); p.vr = rnd(-1.4, 1.4); break;
      case "balon":
        p.x = rnd(0, W); p.y = ust === null ? H + 40 : ust; p.r = rnd(10, 17); p.vx = rnd(-3, 3); p.vy = -rnd(16, 28); p.hedefA = rnd(.55, .85); break;
      case "kelebek":
        p.x = rnd(0, W); p.y = ust === null ? rnd(H * .3, H) : ust; p.r = rnd(7, 11); p.vx = rnd(-16, 16) || 8; p.vy = -rnd(4, 14); p.hiz = rnd(9, 14); break;
      case "ucak":
        p.x = -30; p.y = rnd(H * .1, H * .8); p.r = rnd(10, 15); p.vx = rnd(40, 70); p.vy = rnd(-10, 6); p.hedefA = .8; if (baslangic) p.x = rnd(0, W); break;
      case "zarf":
        p.x = rnd(0, W); p.y = ust === null ? H + 20 : ust; p.r = rnd(8, 13); p.vx = rnd(-8, 8); p.vy = -rnd(10, 22); p.vr = rnd(-.5, .5); break;
      case "kagitKus":
        p.x = Math.random() < .5 ? -20 : W + 20; p.y = rnd(H * .1, H * .7); p.r = rnd(7, 12); p.vx = (p.x < 0 ? 1 : -1) * rnd(26, 46); p.vy = rnd(-6, 4); p.hiz = rnd(6, 10);
        if (baslangic) p.x = rnd(0, W); break;
      case "kayanYildiz":
        p.x = rnd(W * .2, W * 1.1); p.y = rnd(-20, H * .35); p.r = rnd(60, 110); p.vx = -rnd(260, 380); p.vy = rnd(120, 180); p.hedefA = .9; p.omurMax = 1.4; break;
      case "havaiFisek":
        p.x = rnd(W * .15, W * .85); p.y = H + 10; p.r = 2; p.vx = rnd(-10, 10); p.vy = -rnd(H * .55, H * .8); p.patla = rnd(H * .15, H * .45); p.hedefA = 1; break;
      case "kivilcim":
        p.r = rnd(3, 5); p.hedefA = 1; p.omurMax = rnd(1.1, 1.6); break;
      case "yagmurKalp":
        p.x = rnd(0, W); p.y = ust === null ? -20 : ust; p.r = rnd(6, 13); p.vx = rnd(-10, 10); p.vy = rnd(40, 90); p.hedefA = rnd(.6, 1); break;
      case "yagmurIsilti":
        p.x = rnd(0, W); p.y = ust === null ? -20 : ust; p.r = rnd(2, 5); p.vx = rnd(-6, 6); p.vy = rnd(50, 110); p.hiz = rnd(3, 6); p.hedefA = 1;
        p.renk = sec(["#fff4d6", "#f2d28a", "#ffffff"]); break;
      default:
        p.x = rnd(0, W); p.y = rnd(0, H); p.r = 3; p.vx = 0; p.vy = 0;
    }
    return p;
  }

  /* -------- Çizimler -------- */
  function kalpYolu(r) {
    ctx.beginPath();
    ctx.moveTo(0, r * .35);
    ctx.bezierCurveTo(-r * 1.1, -r * .3, -r * .55, -r * 1.05, 0, -r * .45);
    ctx.bezierCurveTo(r * .55, -r * 1.05, r * 1.1, -r * .3, 0, r * .35);
    ctx.closePath();
  }
  function isiltiYolu(r) {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * .18, -r * .18, r, 0);
    ctx.quadraticCurveTo(r * .18, r * .18, 0, r);
    ctx.quadraticCurveTo(-r * .18, r * .18, -r, 0);
    ctx.quadraticCurveTo(-r * .18, -r * .18, 0, -r);
    ctx.closePath();
  }

  function ciz(p, t) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.a));
    ctx.translate(p.x, p.y);
    switch (p.tur) {
      case "yildiz": case "isilti": case "yagmurIsilti": {
        var s = .65 + .35 * Math.sin(t * p.hiz + p.faz);
        ctx.globalAlpha *= .5 + .5 * s;
        ctx.rotate(p.rot);
        ctx.fillStyle = p.renk;
        isiltiYolu(p.r * (0.8 + .4 * s));
        ctx.fill();
        break;
      }
      case "kopuk": {
        ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1.2;
        ctx.fillStyle = "rgba(200,225,255,.18)";
        ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 6.283); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.85)";
        ctx.beginPath(); ctx.ellipse(-p.r * .4, -p.r * .4, p.r * .22, p.r * .13, -.8, 0, 6.283); ctx.fill();
        break;
      }
      case "kalp": case "yagmurKalp": case "kivilcim": {
        ctx.rotate(Math.sin(t + p.faz) * .25);
        ctx.fillStyle = p.renk; kalpYolu(p.r); ctx.fill();
        break;
      }
      case "kalpBokeh": {
        ctx.fillStyle = p.renk;
        ctx.globalAlpha *= .5; kalpYolu(p.r * 1.35); ctx.fill();
        ctx.globalAlpha *= 1.6; kalpYolu(p.r); ctx.fill();
        break;
      }
      case "nota": {
        ctx.rotate(Math.sin(t * 1.3 + p.faz) * .3);
        ctx.fillStyle = p.renk; ctx.font = p.r + "px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(p.karakter, 0, 0);
        break;
      }
      case "yaprak": {
        ctx.rotate(p.rot);
        ctx.scale(1, .55 + .45 * Math.sin(t * 2 + p.faz));
        ctx.fillStyle = p.renk;
        ctx.beginPath();
        ctx.moveTo(0, -p.r);
        ctx.bezierCurveTo(p.r * .9, -p.r * .6, p.r * .8, p.r * .7, 0, p.r);
        ctx.bezierCurveTo(-p.r * .8, p.r * .7, -p.r * .9, -p.r * .6, 0, -p.r);
        ctx.fill();
        break;
      }
      case "balon": {
        ctx.rotate(Math.sin(t * .9 + p.faz) * .12);
        ctx.strokeStyle = "rgba(120,90,120,.5)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, p.r * 1.2); ctx.quadraticCurveTo(p.r * .4, p.r * 2, 0, p.r * 2.8); ctx.stroke();
        ctx.fillStyle = p.renk;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r * .85, p.r * 1.1, 0, 0, 6.283); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-3, p.r * 1.08); ctx.lineTo(3, p.r * 1.08); ctx.lineTo(0, p.r * 1.3); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.5)";
        ctx.beginPath(); ctx.ellipse(-p.r * .3, -p.r * .45, p.r * .18, p.r * .3, -.4, 0, 6.283); ctx.fill();
        break;
      }
      case "kelebek": {
        var k = Math.abs(Math.sin(t * p.hiz + p.faz));
        ctx.rotate(Math.atan2(p.vy, p.vx) + 1.57);
        ctx.fillStyle = p.renk;
        ctx.save(); ctx.scale(.25 + .75 * k, 1);
        ctx.beginPath(); ctx.ellipse(-p.r * .7, -p.r * .3, p.r * .7, p.r * .55, -.4, 0, 6.283); ctx.fill();
        ctx.beginPath(); ctx.ellipse(p.r * .7, -p.r * .3, p.r * .7, p.r * .55, .4, 0, 6.283); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-p.r * .5, p.r * .45, p.r * .45, p.r * .38, .3, 0, 6.283); ctx.fill();
        ctx.beginPath(); ctx.ellipse(p.r * .5, p.r * .45, p.r * .45, p.r * .38, -.3, 0, 6.283); ctx.fill();
        ctx.restore();
        ctx.fillStyle = "rgba(90,50,80,.7)";
        ctx.beginPath(); ctx.ellipse(0, 0, p.r * .12, p.r * .7, 0, 0, 6.283); ctx.fill();
        break;
      }
      case "ucak": {
        ctx.rotate(Math.atan2(p.vy, p.vx) + Math.sin(t * 2 + p.faz) * .08);
        ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.strokeStyle = "rgba(150,120,170,.6)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(p.r, 0); ctx.lineTo(-p.r, -p.r * .6); ctx.lineTo(-p.r * .5, 0); ctx.lineTo(-p.r, p.r * .6); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p.r, 0); ctx.lineTo(-p.r * .5, 0); ctx.stroke();
        break;
      }
      case "zarf": {
        ctx.rotate(p.rot);
        var w = p.r * 2, h = p.r * 1.35;
        ctx.fillStyle = p.renk; ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(0, h * .1); ctx.lineTo(w / 2, -h / 2); ctx.stroke();
        ctx.fillStyle = "#d6517f"; ctx.beginPath(); ctx.arc(0, h * .1, p.r * .2, 0, 6.283); ctx.fill();
        break;
      }
      case "kagitKus": {
        var c = Math.sin(t * p.hiz + p.faz);
        if (p.vx < 0) ctx.scale(-1, 1);
        ctx.fillStyle = p.renk; ctx.strokeStyle = "rgba(120,90,140,.45)"; ctx.lineWidth = .8;
        ctx.beginPath(); ctx.moveTo(p.r, 0); ctx.lineTo(-p.r, -p.r * .15); ctx.lineTo(-p.r * .2, p.r * .2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p.r * .2, 0); ctx.lineTo(-p.r * .4, -p.r * (1.1 * c)); ctx.lineTo(-p.r * .5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      }
      case "kayanYildiz": {
        var ang = Math.atan2(p.vy, p.vx);
        ctx.rotate(ang);
        var g = ctx.createLinearGradient(-p.r, 0, 0, 0);
        g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,240,250,.95)");
        ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.lineTo(0, 0); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, 6.283); ctx.fill();
        break;
      }
      case "havaiFisek": {
        ctx.fillStyle = "#fff4d6"; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, 6.283); ctx.fill();
        ctx.strokeStyle = "rgba(255,230,180,.5)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-p.vx * .04, -p.vy * .04); ctx.stroke();
        break;
      }
    }
    ctx.restore();
  }

  /* -------- Güncelleme -------- */
  function guncelle(p, dt, t) {
    p.omur += dt;
    var aktif = aktifMi(p.tur);
    var hedef = aktif ? p.hedefA : 0;
    if (p.omurMax) {
      var oran = p.omur / p.omurMax;
      hedef = p.hedefA * (oran < .15 ? oran / .15 : 1 - Math.max(0, (oran - .5) / .5));
      if (oran >= 1) p.olu = true;
    }
    p.a += (hedef - p.a) * Math.min(1, dt * (aktif ? 1.5 : 2.5));
    if (!aktif && p.a < .02) p.olu = true;

    switch (p.tur) {
      case "kopuk": case "kalp": case "nota": case "balon": case "zarf": case "kalpBokeh":
        p.x += (p.vx + Math.sin(t * .8 + p.faz) * 10) * dt; break;
      case "yaprak": case "yagmurKalp":
        p.x += (p.vx + Math.sin(t * 1.1 + p.faz) * 18) * dt; break;
      case "kelebek":
        p.x += (p.vx + Math.sin(t * 1.7 + p.faz) * 22) * dt; p.y += Math.cos(t * 2.3 + p.faz) * 18 * dt; break;
      case "kivilcim":
        p.vy += 30 * dt; p.vx *= 1 - dt * .8; p.vy *= 1 - dt * .8; p.x += p.vx * dt; break;
      default:
        p.x += p.vx * dt;
    }
    p.y += p.vy * dt;
    p.rot += p.vr * dt;

    if (p.tur === "havaiFisek") {
      p.vy += 140 * dt;
      if (p.y <= p.patla || p.vy > -20) {
        p.olu = true;
        var n = cokZayif ? 8 : 14, renk = sec(renkler);
        for (var i = 0; i < n; i++) {
          var a = (i / n) * 6.283, hz = rnd(60, 110);
          var k = yeni("kivilcim");
          k.x = p.x; k.y = p.y; k.vx = Math.cos(a) * hz; k.vy = Math.sin(a) * hz; k.renk = renk; k.a = 1;
          parcalar.push(k);
        }
      }
    }

    var pay = 60;
    if (p.y < -pay - p.r || p.y > H + pay + p.r || p.x < -pay - p.r * 2 || p.x > W + pay + p.r * 2) {
      if (p.tur === "yildiz") { p.x = (p.x + W) % W; p.y = (p.y + H) % H; }
      else p.olu = true;
    }
  }

  function hedefSayi() {
    var alanCarpani = Math.min(1.6, Math.max(.7, (W * H) / (400 * 800)));
    return Math.round(TABAN * alanCarpani);
  }

  function dongu(zaman) {
    if (!calisiyor) return;
    rafNo = requestAnimationFrame(dongu);
    var dt = Math.min(.05, (zaman - (sonZaman || zaman)) / 1000);
    sonZaman = zaman;
    var t = zaman / 1000;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // eksikleri tamamla
    var canli = 0;
    for (var i = 0; i < parcalar.length; i++) if (aktifMi(parcalar[i].tur) && parcalar[i].tur !== "kivilcim") canli++;
    var hedef = hedefSayi();
    if (canli < hedef && Math.random() < .35) {
      var tur = turSec();
      if (!((tur === "kayanYildiz" || tur === "havaiFisek" || tur === "ucak") && Math.random() < .85)) parcalar.push(yeni(tur));
    }
    if (yagmur) {
      for (var y = 0; y < (cokZayif ? 1 : 2); y++) if (Math.random() < .6) parcalar.push(yeni(Math.random() < .6 ? "yagmurKalp" : "yagmurIsilti"));
    }

    for (var j = parcalar.length - 1; j >= 0; j--) {
      var p = parcalar[j];
      guncelle(p, dt, t);
      if (p.olu) { parcalar.splice(j, 1); continue; }
      ciz(p, t);
    }
    if (parcalar.length > 260) parcalar.splice(0, parcalar.length - 260);
  }

  function boyutlandir() {
    if (!canvas) return;
    W = window.innerWidth; H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, zayif ? 1.5 : 2);
    if (cokZayif) dpr = 1;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  }

  function baslat() {
    if (calisiyor || azalt || !gorunur || !ctx) return;
    calisiyor = true; sonZaman = 0;
    rafNo = requestAnimationFrame(dongu);
  }
  function durdur() {
    calisiyor = false;
    cancelAnimationFrame(rafNo);
  }

  window.Parcaciklar = {
    kur: function (el) {
      if (azalt) { if (el) el.style.display = "none"; return; }
      canvas = el; ctx = canvas.getContext("2d");
      if (!ctx) return;
      boyutlandir();
      var zamanlayici;
      window.addEventListener("resize", function () { clearTimeout(zamanlayici); zamanlayici = setTimeout(boyutlandir, 150); });
      document.addEventListener("visibilitychange", function () {
        gorunur = !document.hidden;
        if (gorunur) baslat(); else durdur();
      });
      for (var i = 0; i < hedefSayi(); i++) parcalar.push(yeni(turSec(), true));
      baslat();
    },
    temaAyarla: function (yeniTurler, yeniRenkler) {
      if (!yeniTurler || !yeniTurler.length) return;
      turler = yeniTurler;
      renkler = yeniRenkler && yeniRenkler.length ? yeniRenkler : renkler;
      // yeni türlerden birkaçını hemen ekle ki geçiş canlı olsun
      if (ctx && !azalt) for (var i = 0; i < 4; i++) parcalar.push(yeni(turSec(), true));
    },
    yagmur: function (acik) { yagmur = !!acik; },
    calisiyorMu: function () { return calisiyor; }
  };
})();
