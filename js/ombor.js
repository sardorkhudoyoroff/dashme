/* Ombor: panel ma’lumotlarini saqlaydi va tekshiradi.
   Panel doim shu brauzerdagi (localStorage) holat bilan ishlaydi. Google bilan kirilsa, bulut.js uni baza bilan birlashtirib turadi. */
const OMBOR = (function () {
  const KALIT = "panel-1", BUZILGAN = "panel-1-buzilgan", OYNA = "panel-oyna";
  const joy = () => (globalThis.NAMUNA ? sessionStorage : localStorage);   // namuna.js: mehmon sinab ko‘radigan panel haqiqiy yozuvlarga tegmaydi
  const KUN = /^\d{4}-\d{2}-\d{2}$/;
  const VAQT = /^([01]\d|2[0-3]):[0-5]\d$/;
  const ISM_CHEGARA = 40;
  const RASM = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+\/]+=*$/, RASM_CHEGARA = 200000;   // faqat rasmning o‘zi: manzil ham, SVG ham olinmaydi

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
      rasm: null,                          // tepadagi doiradagi surat, data: ko‘rinishida; null bo‘lsa profildagi surat turadi
      ism: null, familiya: null,           // tepadagi surat yonida; null bo‘lsa panel-matnlar.js dagisi turadi, familiya "" bo‘lsa yozilmaydi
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
    n.rasm = typeof x.rasm === "string" && x.rasm.length <= RASM_CHEGARA && RASM.test(x.rasm) ? x.rasm : null;
    n.ism = matn(x.ism, ISM_CHEGARA) || null;
    n.familiya = typeof x.familiya === "string" ? matn(x.familiya, ISM_CHEGARA) : null;
    n.zaxira = kun(x.zaxira);
    return n;
  }

  /* Asos: baza bilan oxirgi umumiy holat, { uid, m }. O‘chirilgan yozuv shu bilan solishtirib topiladi. Shuning uchun asos
     holat bilan bitta matnda, doim birga yoziladi: biri eskirib qolsa, bor yozuv o‘chirilgandek ko‘rinadi. */
  let asos = null;
  const oqi = xom => {
    const x = JSON.parse(xom), m = tozala(x), a = tozala(x?.baza?.m);
    return { m, asos: a && typeof x.baza.uid === "string" ? { uid: x.baza.uid, m: a } : null };
  };

  /* Panel bir vaqtda bitta oynada yozadi, oxirgi ochilgani faol bo‘ladi: ikkitasi yozsa, biri ikkinchisining ustidan yozib yuboradi */
  const shuOyna = id();
  let belgili = false;   // belgi yozilmagan bo‘lsa (xotira yopiq yoki to‘la), shu oyna faol hisoblanadi
  try { joy().setItem(OYNA, shuOyna); belgili = true; } catch { /* yuqorida aytilgan */ }
  const faol = () => { try { return !belgili || [shuOyna, null].includes(joy().getItem(OYNA)); } catch { return true; } };

  return {
    id, kunK, yangi, tozala, faol,
    /* Panel boshqa oynada ochilganda aytadi */
    almashsa(f) {
      const qara = () => { if (!faol()) f(); };
      addEventListener("storage", e => { if (e.key === OYNA) qara(); });
      document.addEventListener("visibilitychange", qara);
    },
    /* { malumot, holat: "bor" | "yangi" | "buzilgan" | "yopiq" } */
    ol() {
      let xom;
      try { xom = joy().getItem(KALIT); } catch { return { malumot: yangi(), holat: "yopiq" }; }
      if (!xom) return { malumot: yangi(), holat: "yangi" };
      let x = null;
      try { x = oqi(xom); } catch { /* pastda hal qilinadi */ }
      if (x?.m) { asos = x.asos; return { malumot: x.m, holat: "bor" }; }
      try { joy().setItem(BUZILGAN, xom); } catch { /* joy yo‘q */ }
      return { malumot: yangi(), holat: "buzilgan" };
    },
    /* Holatni asosi bilan yozadi. Yozib bo‘lmasa, oldingisi butun qoladi */
    yoz(m) {
      if (!faol()) return true;   // endi boshqa oyna yozadi, bu oyna shu zahoti yopiladi
      try { joy().setItem(KALIT, JSON.stringify(asos ? { ...m, baza: asos } : m)); return true; } catch { return false; }
    },
    asosKim: () => asos?.uid || null,
    asosOl: uid => (asos?.uid === uid ? asos.m : null),
    asosQoy(uid, m) { asos = { uid, m: structuredClone(m) }; },
    /* Shu brauzerdagi hamma yozuvni o‘chiradi */
    ochir() { asos = null; for (const k of [KALIT, BUZILGAN]) try { joy().removeItem(k); } catch { /* xotira yopiq */ } }
  };
})();
