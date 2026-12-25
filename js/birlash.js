/* Birlashtirish: bir nechta qurilmadagi yozuvlarni bitta holatga keltiradi. Brauzerga ham, Firebase’ga ham bog‘liq emas.
   Holat maydonlarga yoyiladi va uch tomonlama solishtiriladi: oxirgi umumiy holat (asos), shu qurilma, baza.
   Shuning uchun telefonda vazifa matni, kompyuterda bajarilgani o‘zgarsa, ikkalasi ham saqlanadi. */
const BIRLASH = (function () {
  const MAYDON = {
    vazifalar: ["matn", "vaqt", "joy", "kun", "bajarildi", "soat"],
    odatlar: ["nom", "boshi"],
    pul: ["tur", "summa", "turkum", "kun"]
  };
  const YAKKA = ["rasm", "ism", "familiya", "zaxira"];   // bittadan turadigan maydonlar
  const BOSH = { vazifalar: [], odatlar: [], pul: [], belgilar: {}, turkumlar: { chiqim: [], kirim: [] } };
  const A = "\u0001", TURKUM_CHEGARA = 12;
  const kalit = (...q) => q.join(A);
  const teng = (a, b) => a === b || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]));

  /* ---------- Holat ↔ maydonlar ---------- */
  function yoy(m) {
    const x = new Map();
    for (const t in MAYDON) for (const y of m[t]) for (const f of MAYDON[t]) x.set(kalit(t, y.id, f), y[f] ?? null);
    for (const k in m.belgilar) for (const o of m.belgilar[k]) x.set(kalit("belgilar", k, o), true);
    for (const t of ["chiqim", "kirim"]) x.set(kalit("turkumlar", t), m.turkumlar[t]);
    x.set("odatTartib", m.odatlar.map(o => o.id));
    for (const t of YAKKA) x.set(t, m[t] ?? null);
    return x;
  }
  function yig(x) {
    const q = {}, yangi = () => Object.create(null);
    for (const t of ["vazifalar", "odatlar", "pul", "belgilar", "turkumlar"]) q[t] = yangi();
    for (const [k, v] of x) {
      const [t, a, f] = k.split(A);
      if (t === "turkumlar") q[t][a] = v;
      else if (f !== undefined && q[t]) (q[t][a] ||= yangi())[f] = v;
    }
    // Yozuv doim to‘liq yoziladi. Chalasi boshqa qurilmada shu paytda o‘chirilganidan qolgan iz, u olinmaydi.
    // id vaqtdan boshlanadi, shuning uchun id tartibi yozilgan tartibning o‘zi
    const royxat = t => Object.keys(q[t]).filter(id => MAYDON[t].every(f => f in q[t][id])).sort().map(id => ({ id, ...q[t][id] }));
    const joy = new Map((x.get("odatTartib") || []).map((id, i) => [id, i]));
    return OMBOR.tozala({
      ilova: "dashme-panel", v: 1,
      vazifalar: royxat("vazifalar"), pul: royxat("pul"),
      odatlar: royxat("odatlar").sort((a, b) => (joy.get(a.id) ?? 1e9) - (joy.get(b.id) ?? 1e9)),
      belgilar: Object.fromEntries(Object.keys(q.belgilar).map(k => [k, Object.keys(q.belgilar[k])])),
      turkumlar: { ...q.turkumlar }, ...Object.fromEntries(YAKKA.map(t => [t, x.get(t)]))
    });
  }

  /* ---------- Farq va uni qo‘llash ---------- */
  const yozuvK = k => { const i = k.indexOf(A), t = k.slice(0, i); return MAYDON[t] ? k.slice(0, k.indexOf(A, i + 1)) : null; };
  const yozuvlar = x => { const s = new Set(); for (const k of x.keys()) s.add(yozuvK(k)); return s; };
  /* a dan b ga o‘tish uchun nima o‘zgargani: { k, v (yo‘q bo‘lsa o‘chirilgan), eski, yangi: yozuv a da bo‘lmaganmi } */
  function farq(a, b) {
    const x = yoy(a), y = yoy(b), bor = yozuvlar(x), n = [];
    for (const [k, v] of y) if (!x.has(k) || !teng(x.get(k), v)) n.push({ k, v, eski: x.get(k), yangi: !bor.has(yozuvK(k)) });
    for (const k of x.keys()) if (!y.has(k)) n.push({ k });
    return n;
  }
  // Ro‘yxatlar: ikkala tomonda qo‘shilgani qoladi, birida o‘chirilgani ketadi
  const royxatQosh = (eski, v, joriy) => [...v.filter(i => joriy.includes(i) || !eski.includes(i)), ...joriy.filter(i => !eski.includes(i) && !v.includes(i))];
  function qolla(ozgarish, s) {
    const x = yoy(s), bor = yozuvlar(x);
    for (const { k, v, eski, yangi } of ozgarish) {
      if (v === undefined) x.delete(k);
      else if (yozuvK(k) && !yangi && !bor.has(yozuvK(k))) continue;   // boshqa qurilmada o‘chirilgan yozuv qayta tirilmaydi
      else x.set(k, Array.isArray(v) ? royxatQosh(eski || [], v, x.get(k) || []) : v);
    }
    return yig(x);
  }

  /* gumon: bazaga yetgan-yetmagani noma’lum yuborish. Bazada turgani gumondagi bilan bir xil maydonlar yetgan hisoblanadi va asosga o‘tadi */
  function tasdiq(asos, gumon, s) {
    const x = yoy(asos), g = yoy(gumon), z = yoy(s);
    for (const [k, v] of g) if (z.has(k) && teng(z.get(k), v)) x.set(k, v);
    for (const k of [...x.keys()]) if (!g.has(k) && !z.has(k)) x.delete(k);
    return yig(x);
  }

  /* Qurilma bazaga birinchi marta ulanganda umumiy holat hali yo‘q: ikkalasidagi hamma yozuv olinadi.
     Bir xil nomli odatlar bitta bo‘ladi, tegilmagan boshlang‘ich odatlar qo‘shilmaydi. */
  function birinchi(m, s, boshlangich) {
    const n = structuredClone(s), almash = {}, belgili = new Set(Object.values(m.belgilar).flat());
    const nom = o => o.nom.trim().toLowerCase();
    for (const o of m.odatlar) {
      const u = n.odatlar.find(z => z.id === o.id) || n.odatlar.find(z => nom(z) === nom(o));
      if (u) { almash[o.id] = u.id; if (o.boshi < u.boshi) u.boshi = o.boshi; }
      else if (belgili.has(o.id) || !boshlangich.includes(o.nom)) n.odatlar.push({ ...o });
    }
    for (const t of ["vazifalar", "pul"]) { const bor = new Set(n[t].map(y => y.id)); n[t].push(...m[t].filter(y => !bor.has(y.id))); }
    for (const k in m.belgilar) n.belgilar[k] = [...new Set([...(n.belgilar[k] || []), ...m.belgilar[k].map(o => almash[o] || o)])];
    for (const t of ["chiqim", "kirim"]) n.turkumlar[t] = [...new Set([...n.turkumlar[t], ...m.turkumlar[t]])].slice(0, TURKUM_CHEGARA);
    for (const t of ["rasm", "ism", "familiya"]) n[t] ??= m[t];
    if ((m.zaxira || "") > (n.zaxira || "")) n.zaxira = m.zaxira;
    return yig(yoy(n));
  }

  /* ---------- Holat ↔ baza hujjatlari ----------
     Yozuvlar oylarga bo‘linadi: "2026-12" hujjatida o‘sha oyda yaratilgan vazifa va pul yozuvlari hamda odat belgilari,
     "asos" hujjatida odatlar, turkumlar, panel rasmi, ism va familiya turadi. Oy id dan olinadi, shuning uchun yozuv hech qachon boshqa hujjatga ko‘chmaydi. */
  function oyi(id) {
    const t = /^[0-9a-z]{12,14}$/.test(id) ? parseInt(id.slice(0, 8), 36) : 0;
    return t > 1.7e12 && t < 2.8e12 ? new Date(t).toISOString().slice(0, 7) : "boshqa";
  }
  const bolim = (t, a) => (t === "belgilar" ? a.slice(0, 7) : t === "vazifalar" || t === "pul" ? oyi(a) : "asos");
  /* eski holatdan (null: baza bo‘sh) yangisiga o‘tkazadigan yozish: { bolim: ichma-ich obyekt }. ochir: maydonni o‘chirish belgisi */
  function hujjatga(eski, yangi, ochir) {
    eski ||= BOSH;
    const n = {}, qolgan = yozuvlar(yoy(yangi));
    for (const { k, v } of farq(eski, yangi)) {
      const [t, a, f] = k.split(A), h = (n[bolim(t, a)] ||= {});
      if (a === undefined) h[t] = v;
      else if (f === undefined) (h[t] ||= {})[a] = v;
      else if (v === undefined && yozuvK(k) && !qolgan.has(yozuvK(k))) (h[t] ||= {})[a] = ochir;
      else ((h[t] ||= {})[a] ||= {})[f] = v === undefined ? ochir : v;
    }
    return n;
  }
  function hujjatdan(hujjatlar) {
    const x = new Map(), obyekt = o => (o && typeof o === "object" && !Array.isArray(o) ? Object.entries(o) : []);
    for (const h of Object.values(hujjatlar)) {
      for (const t of ["vazifalar", "odatlar", "pul", "belgilar"]) for (const [a, y] of obyekt(h[t])) for (const [f, v] of obyekt(y)) x.set(kalit(t, a, f), v);
      for (const [t, v] of obyekt(h.turkumlar)) x.set(kalit("turkumlar", t), v);
      if (Array.isArray(h.odatTartib)) x.set("odatTartib", h.odatTartib);
      for (const t of YAKKA) if (t in h) x.set(t, h[t]);
    }
    return yig(x);
  }

  /* ---------- Aylanish ----------
     Baza bo‘sh bo‘lsa, unga shu qurilmadagi hamma narsa yoziladi: bo‘sh baza hech qachon qurilmadagini o‘chirmaydi.
     ol(): shu qurilmadagi holat; qabul(m): yangi holatni ko‘rsatadi, foydalanuvchi yozayotgan bo‘lsa false;
     asosOl(), asosYoz(m): oxirgi umumiy holat; yubor(eski, yangi): bazaga yozadi, baza tasdiqlaganda tugaydi. */
  function sinxron({ ol, qabul, asosOl, asosYoz, yubor, boshlangich, holat, keyin = f => setTimeout(f, 1000) }) {
    let s = null, yolda = false, toxtadi = false;
    async function yur() {
      if (!s || yolda || toxtadi) return;
      const m = ol(), asos = asosOl(), bu = s;
      const n = s.bosh ? m : asos ? qolla(farq(asos, m), s.m) : birinchi(m, s.m, boshlangich);
      // Panelga alohida nusxa beriladi: n yuborilguncha foydalanuvchi yozgan narsa unga qo‘shilib, yuborilgandek ko‘rinmasin
      if (farq(m, n).length && !qabul(structuredClone(n))) { keyin(yur); return; }
      asosYoz(s.m);
      if (!s.bosh && !farq(s.m, n).length) { holat("tayyor"); return; }
      yolda = true;
      holat("yuborilmoqda");
      try {
        await yubor(s.bosh ? null : s.m, n);
      } catch (x) {
        yolda = false; toxtadi = true;   // asos o‘zgarmadi: qayta ulanganda shu o‘zgarishlar yana yuboriladi
        holat("xato", x);
        return;
      }
      yolda = false;
      if (toxtadi) return;
      if (s === bu) s = { m: n, bosh: false };   // bazadan yangisi kelib ulgurmagan bo‘lsa
      asosYoz(n);
      yur();
    }
    return {
      yur,
      /* Bazadagi to‘liq holat keldi. Faqat serverdan tasdiqlangani beriladi */
      keldi(hujjatlar) { s = { m: hujjatdan(hujjatlar), bosh: !Object.keys(hujjatlar).length }; yur(); },
      toxta() { toxtadi = true; }
    };
  }

  return { farq, qolla, tasdiq, birinchi, hujjatga, hujjatdan, oyi, sinxron };
})();
