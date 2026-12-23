/* Ombor: panel ma’lumotlarini saqlaydi va tekshiradi.
   Hozir hammasi shu brauzerda (localStorage). Keyin login va baza qo‘shilganda faqat shu fayl o‘zgaradi. */
const OMBOR = (function () {
  const KALIT = "panel-1", BUZILGAN = "panel-1-buzilgan";
  const KUN = /^\d{4}-\d{2}-\d{2}$/;
  const VAQT = /^([01]\d|2[0-3]):[0-5]\d$/;

  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const kunK = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  function yangi() {
    return {
      ilova: "dashme-panel", v: 1,
      vazifalar: [],                       // { id, matn, vaqt: "09:30" | null, joy: "bugun" | "navbat", kun: bugunga tushgan kun, bajarildi: kun | null, soat: bajarilgan soati "14:35" | null }
      odatlar: ["Til", "Kitob", "Fitnes", "Shaxmat"].map(nom => ({ id: id(), nom, boshi: kunK() })),
      belgilar: {},                        // { "2026-12-23": [odat id, …] }
      turkumlar: { chiqim: ["Ovqat", "Yo‘l", "O‘qish", "Sport", "Boshqa"], kirim: ["Maosh", "Boshqa"] },
      pul: [],                             // { id, tur: "chiqim" | "kirim", summa, turkum, kun }
      zaxira: null                         // oxirgi nusxa olingan kun
    };
  }

  /* Fayldan yoki xotiradan kelgan narsani tozalaydi. Panelniki bo‘lmasa, null qaytaradi. */
  function tozala(x) {
    if (!x || typeof x !== "object" || x.ilova !== "dashme-panel" || x.v !== 1) return null;
    const matn = (s, n) => (typeof s === "string" ? s.trim().slice(0, n) : "");
    const royxat = a => (Array.isArray(a) ? a : []);
    const kun = k => (KUN.test(k) ? k : null);
    const nomlar = a => [...new Set(royxat(a).map(s => matn(s, 24)).filter(Boolean))];
    const asos = yangi(), n = yangi();
    n.vazifalar = royxat(x.vazifalar).map(v => ({ id: matn(v?.id, 40) || id(), matn: matn(v?.matn, 140), vaqt: VAQT.test(v?.vaqt) ? v.vaqt : null, joy: v?.joy === "bugun" ? "bugun" : "navbat", kun: kun(v?.kun) || kunK(), bajarildi: kun(v?.bajarildi), soat: kun(v?.bajarildi) && VAQT.test(v?.soat) ? v.soat : null })).filter(v => v.matn);
    n.odatlar = royxat(x.odatlar).map(o => ({ id: matn(o?.id, 40) || id(), nom: matn(o?.nom, 24), boshi: kun(o?.boshi) || kunK() })).filter(o => o.nom);
    n.belgilar = {};
    for (const [k, v] of Object.entries(x.belgilar && typeof x.belgilar === "object" ? x.belgilar : {})) {
      const b = royxat(v).filter(s => typeof s === "string");
      if (KUN.test(k) && b.length) n.belgilar[k] = [...new Set(b)];
    }
    n.turkumlar = { chiqim: nomlar(x.turkumlar?.chiqim), kirim: nomlar(x.turkumlar?.kirim) };
    for (const t of ["chiqim", "kirim"]) if (!n.turkumlar[t].length) n.turkumlar[t] = asos.turkumlar[t];
    n.pul = royxat(x.pul).map(p => ({ id: matn(p?.id, 40) || id(), tur: p?.tur === "kirim" ? "kirim" : "chiqim", summa: Math.round(Number(p?.summa)), turkum: matn(p?.turkum, 24) || "Boshqa", kun: kun(p?.kun) })).filter(p => p.summa > 0 && Number.isSafeInteger(p.summa) && p.kun);
    n.zaxira = kun(x.zaxira);
    return n;
  }

  return {
    id, kunK, yangi, tozala, KALIT,
    /* { malumot, holat: "bor" | "yangi" | "buzilgan" | "yopiq" } */
    ol() {
      let xom;
      try { xom = localStorage.getItem(KALIT); } catch { return { malumot: yangi(), holat: "yopiq" }; }
      if (!xom) return { malumot: yangi(), holat: "yangi" };
      let m = null;
      try { m = tozala(JSON.parse(xom)); } catch { /* pastda hal qilinadi */ }
      if (m) return { malumot: m, holat: "bor" };
      try { localStorage.setItem(BUZILGAN, xom); } catch { /* joy yo‘q */ }
      return { malumot: yangi(), holat: "buzilgan" };
    },
    yoz(m) {
      try { localStorage.setItem(KALIT, JSON.stringify(m)); return true; } catch { return false; }
    }
  };
})();
