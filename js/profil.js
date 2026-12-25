/* Saytning o‘zgaradigan qismi: menyudagi surat, kitoblar va ba’zi matnlar. Ular bazadagi bitta ochiq hujjatda (ommaviy/profil) turadi:
   hamma o‘qiydi, yozishga esa baza faqat sayt egasiga ruxsat beradi. Bazada yo‘q narsa o‘rnida matnlar.js dagisi ko‘rinadi.
   Tahrirlash oynasi sozlama.js da. Mehmonda uning tugmalari ham, kodi ham yuklanmaydi. */
const PROFIL = (function () {
  const KESH = "profil", BELGI = "sayt-egasi";
  const HUJJAT = FIREBASE_SOZLAMA && `https://firestore.googleapis.com/v1/projects/${FIREBASE_SOZLAMA.projectId}/databases/(default)/documents/ommaviy/profil?key=${FIREBASE_SOZLAMA.apiKey}`;
  const surat = document.getElementById("rasm-ich"), ASL_RASM = surat.getAttribute("src");

  /* Egasi o‘zgartira oladigan matnlar, sozlamalardagi tartibda. UMUMIY: uch tilda bir xil turadi */
  const GURUHLAR = {
    bosh: ["kasb", "kirish", "hozir"],
    haqimda: ["shior_html", "haq_1", "haq_2", "yosh", "k_til_izoh", "f_hozir_i", "f_maqsad_i"],
    ish: ["ish_joy", "i_vaqt", "i_1", "i_2"],
    suhbat: ["j_kim", "j_maqsad", "j_til", "j_ish"],
    loyiha: ["l_qisqa", "l_m_html", "l_y_html", "l_n1_html", "l_n2_html", "l_n3_html", "p_qisqa", "p_m_html", "p_y_html", "p_n1_html", "p_n2_html", "p_n3_html"]
  };
  const UMUMIY = new Set(["yosh", "ish_joy"]);
  const TILLAR = Object.keys(MATNLAR), KALITLAR = Object.values(GURUHLAR).flat();
  const ASL = Object.fromEntries(TILLAR.map(l => [l, Object.fromEntries(KALITLAR.map(k => [k, MATNLAR[l][k]]))]));

  /* ---------- Bazadan kelgan narsani tekshirish: buzuq yoki begona narsa saytga chiqmasin ---------- */
  const matn = (x, n) => (typeof x === "string" ? x.trim().slice(0, n) : "");
  const sana = x => (/^\d{4}-\d\d-\d\d$/.test(x) && !isNaN(Date.parse(x)) ? x : "");
  const uchTil = (x, n) => Object.fromEntries(TILLAR.map(l => [l, matn(x?.[l], n)]).filter(([, m]) => m));
  function kitob(k) {
    const nom = matn(k?.nom, 120), id = matn(k?.id, 60);
    if (!nom || !id) return null;
    const hozir = k.holat === "hozir";
    return {
      id, holat: hozir ? "hozir" : "oqilgan", nom, muallif: matn(k.muallif, 120),
      boshladi: sana(k.boshladi), tugadi: hozir ? "" : sana(k.tugadi), sevimli: k.sevimli === true,
      fikr: uchTil(k.fikr, 400), tarjima: uchTil(k.tarjima, 120)
    };
  }
  function tozala(h) {
    const m = {};
    for (const k of KALITLAR) { const x = uchTil(h?.matn?.[k], 700); if (Object.keys(x).length) m[k] = x; }
    return {
      rasm: typeof h?.rasm === "string" && h.rasm.startsWith("data:image/jpeg;base64,") ? h.rasm : null,
      kitoblar: (Array.isArray(h?.kitoblar) ? h.kitoblar : KITOBLAR).map(kitob).filter(Boolean),
      matn: m
    };
  }
  /* Firestore hujjati → { rasm, kitoblar, matn }. Rasm alohida maydonda, qolgani "sayt" maydonida JSON bo‘lib turadi */
  function ochib(j) {
    let s = {};
    try { s = JSON.parse(j.fields?.sayt?.stringValue || "{}"); } catch { /* buzilgan bo‘lsa, matnlar.js dagisi ko‘rinadi */ }
    return tozala({ ...s, rasm: j.fields?.rasm?.stringValue });
  }

  /* ---------- Sahifaga qo‘yish ---------- */
  let hozirgi = null, boshlandi = false;
  document.addEventListener("til", () => { boshlandi = true; }, { once: true });

  // *Yulduzcha* orasidagi so‘z <em> bo‘ladi: saytda ajralib turadi
  const bezak = m => m.replace(/[&<>"]/g, x => `&#${x.charCodeAt(0)};`).replace(/\*([^*]+)\*/g, "<em>$1</em>");
  function matnQolla(m) {
    let ozgardi = false;
    for (const l of TILLAR) for (const k of KALITLAR) {
      const x = m[k]?.[l], y = !x ? ASL[l][k] : k.endsWith("_html") ? bezak(x) : x;
      if (MATNLAR[l][k] !== y) { MATNLAR[l][k] = y; ozgardi = true; }
    }
    return ozgardi;
  }
  function qoy(h) {
    hozirgi = h;
    const r = h.rasm || ASL_RASM;
    if (surat.getAttribute("src") !== r) surat.src = r;
    if (matnQolla(h.matn) && boshlandi) tilniQoy(til);
    document.dispatchEvent(new Event("profil"));
  }

  // Avval xotiradagisi, keyin bazadagisi
  let kesh = null;
  try { kesh = JSON.parse(xotira.ol(KESH))?.qiymat; } catch { /* buzilgan bo‘lsa, bazadan olinadi */ }
  qoy(tozala(kesh));
  let saqlandi = false;   // javob kelguncha egasi yangisini saqlab ulgurgan
  if (HUJJAT) {
    const ochil = () => surat.classList.remove("kutadi");
    if (!kesh) { surat.classList.add("kutadi"); setTimeout(ochil, 1500); }   // birinchi kelganda eski surat bir lahza ko‘rinib almashmasin
    jonli(KESH, HUJJAT, ochib, 0).then(h => { if (!saqlandi) qoy(tozala(h)); }, () => { /* baza javob bermadi: turgani qoladi */ }).then(ochil);
  }

  /* ---------- Sayt egasi ---------- */
  // BELGI: "sayt" — shu sahifada kirilgan, "panel" — panelda kirilgani tekshirilgan, "chiqdi" — egasi chiqib ketgan
  const panelda = () => xotira.ol("panel-bulut") === "1";
  const egasimi = () => { const b = xotira.ol(BELGI); return b === "sayt" || (b === "panel" && panelda()); };
  const tugmalar = document.querySelectorAll("[data-egasi]");
  function egasi(belgi) {
    if (belgi) xotira.yoz(BELGI, belgi);
    const ha = egasimi();
    document.documentElement.classList.toggle("egasi", ha);
    for (const b of tugmalar) b.hidden = !ha;
    document.dispatchEvent(new Event("egasi"));
  }

  const qosh = (nom, xos) => new Promise((ha, yoq) => {
    const e = Object.assign(document.createElement(nom), xos, { onload: ha, onerror() { e.remove(); yoq(new Error(xos.src || xos.href)); } });
    document.head.append(e);
  });
  let yuklash = null;
  const yukla = () => yuklash ||= (async () => {
    await Promise.all(["css/rasm.css", "css/sozlama.css"].map(href => qosh("link", { rel: "stylesheet", href })));
    if (typeof RASM === "undefined") await qosh("script", { src: "js/rasm.js" });
    await qosh("script", { src: "js/sozlama.js" });
    return SOZLAMA;
  })().catch(x => { yuklash = null; throw x; });

  /* shakl: { tur, id } bo‘lsa, sozlamalar o‘sha kitobning shakli bilan ochiladi */
  async function och(bolim, shakl) {
    try { (await yukla()).och(bolim, shakl); } catch { xabar(t("so_xato")); }
  }
  let xabarVaqti = 0;
  function xabar(m) {
    const p = document.getElementById("egasi-xabar");
    (document.querySelector("dialog[open]") || document.body).append(p);   // ochiq oyna orqasida qolib ketmasin
    p.textContent = m;
    clearTimeout(xabarVaqti);
    xabarVaqti = setTimeout(() => { p.textContent = ""; }, 7000);
  }
  /* index.html#sozlama va #rasm: egasi shu manzildan kiradi. Paneldagi havolalar ham shu yerga olib keladi */
  function manzil() {
    const b = { "#sozlama": "kitob", "#rasm": "rasm" }[location.hash];
    if (!b) return;
    history.replaceState(null, "", location.pathname + location.search);
    och(b);
  }

  if (HUJJAT) {
    for (const b of tugmalar) b.addEventListener("click", () => och(b.dataset.egasi, b.dataset.shakl && { tur: b.dataset.shakl }));
    egasi();
    addEventListener("hashchange", manzil);
    addEventListener("load", () => {
      manzil();
      if (egasimi()) yukla().catch(() => { /* tugma bosilganda yana uriniladi */ });
      else if (panelda() && !xotira.ol(BELGI)) yukla().then(s => s.panelni()).catch(() => { /* keyingi safar */ });
    });
  }

  return {
    HUJJAT, GURUHLAR, UMUMIY, TILLAR, ochib, egasi, egasimi, panelda, och,
    get hozir() { return hozirgi; },
    /* Matnning asli, tahrirlash uchun: <em> o‘rnida *yulduzcha* */
    asl(l, k) { const m = ASL[l][k]; return (typeof m === "function" ? m() : m).replace(/<\/?em>/g, "*"); },
    /* Baza qaytargan yangi hujjat */
    qabul(j) {
      saqlandi = true;
      const h = ochib(j);
      xotira.yoz(KESH, JSON.stringify({ vaqt: Date.now(), qiymat: h }));
      qoy(h);
    }
  };
})();
