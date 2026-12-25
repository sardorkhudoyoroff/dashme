/* Namuna: panel.html?namuna. Mehmon panelni o‘ylab topilgan yozuvlar bilan sinab ko‘radi, saytdagi “Loyihalar” bo‘limidan ochiladi.
   Bunda hamma narsa sessionStorage da turadi (ombor.js, rejim.js, til.js) va bazaga ulanilmaydi (bulut.js). Shuning uchun shu
   brauzerdagi haqiqiy yozuvlarga tegib bo‘lmaydi, oyna yopilganda esa namuna o‘chadi. Bu fayl <head> da hammasidan oldin ulanadi. */
globalThis.NAMUNA = new URLSearchParams(location.search).has("namuna") && (function () {
  document.documentElement.dataset.namuna = "";   // ortiqcha qismlarni panel.css yashiradi
  // Panel saytda tanlangan tilda ochiladi
  try { const l = localStorage.getItem("til"); if (l && !sessionStorage.getItem("panel-til")) sessionStorage.setItem("panel-til", l); } catch { /* xotira yopiq: o‘zbekcha ochiladi */ }

  return {
    /* Til almashsa, mehmon o‘zgartirmagan namuna vazifalar ham shu tilga o‘tadi */
    tarjima(m) {
      const hammasi = Object.values(MATNLAR).map(x => x.n_ishlar);
      for (const v of m.vazifalar) {
        const i = v.id.startsWith("n-v") ? +v.id.slice(3) : -1;
        if (i >= 0 && hammasi.some(r => r[i] === v.matn)) v.matn = t("n_ishlar")[i];
      }
    },
    yozuvlar() {
      const { kunK, yangi } = OMBOR, d = new Date(), kun = n => kunK(new Date(d.getFullYear(), d.getMonth(), d.getDate() - n));
      const oyBoshi = n => kunK(new Date(d.getFullYear(), d.getMonth() - n, 1));
      const soat = (n, daqiqa) => { const s = d.getHours() + n; return s >= 6 && s <= 23 ? `${String(s).padStart(2, "0")}:${daqiqa}` : null; };
      const m = yangi(), ish = t("n_ishlar");
      const vazifa = (i, vaqt, soati) => ({ id: `n-v${i}`, matn: ish[i], vaqt, joy: i < 4 ? "bugun" : "navbat", kun: kun(0), bajarildi: soati ? kun(0) : null, soat: soati || null });
      m.vazifalar = [vazifa(0, soat(-4, "00"), soat(-4, "25") || "00:10"), vazifa(1, soat(-2, "30"), soat(-2, "50") || "00:20"), vazifa(2, soat(1, "30")), vazifa(3, soat(3, "00")), vazifa(4, null), vazifa(5, null)];

      const [til, kitob, fitnes, shaxmat] = m.odatlar.map((o, i) => { o.id = `n-o${i}`; o.boshi = kun(56); return o.id; });
      for (let i = 0; i < 56; i++) {
        const b = [(i < 15 || (i * 7) % 5) && til, (i < 8 || (i * 3) % 4) && kitob, (i < 4 || i % 2) && fitnes, i && (i < 3 || (i * 5) % 7 > 2) && shaxmat].filter(Boolean);
        if (b.length) m.belgilar[kun(i)] = b;
      }

      const [ovqat, yol, oqish, sport] = m.turkumlar.chiqim;
      const chiqim = [[0, 45, ovqat], [0, 12, yol], [2, 60, oqish], [3, 30, ovqat], [6, 80, sport], [8, 25, ovqat], [10, 15, yol], [13, 40, ovqat], [17, 55, oqish], [21, 35, ovqat], [26, 20, yol], [31, 50, ovqat], [36, 80, sport], [43, 30, ovqat]];
      m.pul = [
        ...[0, 1].map(n => ({ id: `n-k${n}`, tur: "kirim", summa: 1000000, turkum: m.turkumlar.kirim[0], kun: oyBoshi(n) })),
        ...chiqim.map(([n, ming, turkum], i) => ({ id: `n-p${i}`, tur: "chiqim", summa: ming * 1000, turkum, kun: kun(n) }))
      ];
      return OMBOR.tozala(m);
    }
  };
})();
