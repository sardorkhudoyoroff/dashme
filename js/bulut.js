/* Bulut: Google bilan kirish va Firestore bazasi. Yozuvlarni birlashtirish mantig‘i birlash.js da.
   Kirilmagan bo‘lsa, Firebase umuman yuklanmaydi va panel faqat shu brauzerda ishlaydi. */
const BULUT = (function () {
  const MANBA = "https://www.gstatic.com/firebasejs/13.5.1/firebase-", BELGI = "panel-bulut";
  const bor = !!FIREBASE_SOZLAMA;
  let panel = null, fb = null, yuklash = null;
  let kim = null, dvigatel = null, tinglovchi = null;
  let ish = "ulanmoqda", xato = null, tarmoq = true, vaqt = null, toxtagan = false;

  // Shu brauzerda kirilganmi: Firebase yuklanmasdan ham ma’lum bo‘lishi kerak
  let kirilgan = false;
  try { kirilgan = bor && localStorage.getItem(BELGI) === "1"; } catch { /* xotira yopiq */ }
  function belgila(ha) {
    kirilgan = ha;
    try { if (ha) localStorage.setItem(BELGI, "1"); else localStorage.removeItem(BELGI); } catch { /* xotira yopiq */ }
  }

  /* "chiqqan" | "ulanmoqda" | "yuborilmoqda" | "tayyor" | "tarmoqsiz" | "xato" */
  const holat = () => (!kirilgan ? "chiqqan" : xato ? "xato" : !navigator.onLine || !tarmoq ? "tarmoqsiz" : ish);
  const bildir = () => dispatchEvent(new Event("bulut"));

  function yukla() {
    return yuklash ||= (async () => {
      const manzil = ["app", "auth", "firestore"].map(n => `${MANBA}${n}.js`);
      // import() xatosi brauzer xotirasida qolib ketishi mumkin, shuning uchun avval fayllar to‘liq olinadi
      await Promise.all(manzil.map(async u => { const j = await fetch(u); if (!j.ok) throw new Error(u); await j.arrayBuffer(); }));
      const [a, b, c] = await Promise.all(manzil.map(u => import(u)));
      const ilova = a.initializeApp(FIREBASE_SOZLAMA);
      fb = { ...b, ...c, ilova, auth: b.getAuth(ilova), db: c.getFirestore(ilova) };
      fb.auth.languageCode = "uz";
      fb.onAuthStateChanged(fb.auth, u => {
        if (toxtagan) return;
        uz();
        kim = u;
        belgila(!!u);
        if (u) ulan(); else bildir();
      });
    })().catch(x => { yuklash = null; throw x; });
  }

  function uz() {
    tinglovchi?.();
    dvigatel?.toxta();
    tinglovchi = dvigatel = null;
  }
  function xatoBoldi(x) {
    uz();
    xato = x;
    bildir();
  }
  function ulan() {
    uz();
    tartibla(async () => { await fonQabul(); if (kim && !toxtagan) ulanish(); });
  }
  function ulanish() {
    uz();
    gumon ||= yolda;
    yolda = null;
    xato = null; tarmoq = true; ish = "ulanmoqda";
    const uid = kim.uid, joy = fb.collection(fb.db, "users", uid, "panel");
    const d = dvigatel = BIRLASH.sinxron({
      ...panel,
      asosOl: () => OMBOR.asosOl(uid),
      asosYoz(m) { OMBOR.asosQoy(uid, m); panel.yoz(); },
      yubor(eski, yangi) {   // hamma hujjat birga yoziladi: yo hammasi, yo hech biri
        const b = fb.writeBatch(fb.db);
        for (const [nom, h] of Object.entries(BIRLASH.hujjatga(eski, yangi, fb.deleteField()))) b.set(fb.doc(joy, nom), h, { merge: true });
        yolda = yangi;
        return b.commit().then(() => { if (yolda === yangi) yolda = null; });
      },
      holat(h, x) {
        if (d !== dvigatel) return;
        if (h === "xato") { xatoBoldi(x); return; }
        ish = h;
        if (h === "tayyor") { vaqt = new Date(); if (fonda) { fonda = false; tartibla(() => FON.ochir()); } }
        bildir();
      }
    });
    tinglovchi = fb.onSnapshot(joy, { includeMetadataChanges: true }, s => {
      if (d !== dvigatel) return;
      if (tarmoq === s.metadata.fromCache) { tarmoq = !s.metadata.fromCache; bildir(); }
      // Faqat server tasdiqlagan holat olinadi: xotiradagi chala holat yozuvlarni o‘chirib yuborishi mumkin
      if (s.metadata.fromCache || s.metadata.hasPendingWrites) return;
      const h = Object.fromEntries(s.docs.map(h => [h.id, h.data()])), asos = OMBOR.asosOl(uid);
      if (gumon && asos && s.docs.length) OMBOR.asosQoy(uid, BIRLASH.tasdiq(asos, gumon, BIRLASH.hujjatdan(h)));
      gumon = null;
      d.keldi(h);
    }, x => { if (d === dvigatel) xatoBoldi(x); });
    bildir();
  }

  /* ---------- Panel yopiqligida yuborish ----------
     Panel ko‘rinib turganda yozuvlarni o‘zi yuboradi. Yuborib ulgurmay orqaga o‘tsa yoki yopilsa, ishni sw.js ga topshiradi:
     u internet chiqqanda yuboradi. Qaytganda avval uning natijasi olinadi, aks holda yuborilgan narsa yana yangi o‘zgarishdek
     ko‘rinib, boshqa qurilmadagi keyingi o‘zgarishni bosib ketardi. */
  const FON_BOR = bor && location.protocol === "https:" && "SyncManager" in window && "serviceWorker" in navigator;
  let navbat = Promise.resolve(), fonda = false, topshirilgan = false;   // fonda: sw.js uchun yozuv qoldirilgan
  let yolda = null, gumon = null;   // yuborilayotgan va yetgani noma’lum holat
  const tartibla = f => (navbat = navbat.then(f).catch(() => {}));
  function hozirgi() {
    const uid = OMBOR.asosKim();
    if (!kirilgan || toxtagan || !OMBOR.faol() || !uid || (kim && kim.uid !== uid)) return null;
    const asos = OMBOR.asosOl(uid), m = panel.ol();
    return { id: OMBOR.id(), uid, asos, m, farqli: BIRLASH.farq(asos, m).length > 0 };
  }
  const topshir = () => FON.qulf(async () => {
    const x = await navigator.serviceWorker.getRegistration(), eski = await FON.ol(), h = hozirgi();
    if (!x || !h) return;
    const { farqli, ...y } = h;
    if (!farqli && !yolda && !FON.gumoni(eski)) { await FON.ochir(); return; }   // yozilgani yuborilmasdan o‘chirilgan ham bo‘lishi mumkin
    fonda = true;
    await FON.qoy({ ...y, gumon: yolda });
    yolda = null;   // endi navbatdagi yozuv bilan birga hal bo‘ladi
    await x.sync.register(FON.TEG);
  });
  const fonQabul = () => FON.qulf(async () => {
    for (;;) {
      const y = await FON.ol();
      gumon = null;
      if (!y || toxtagan || !kirilgan) return;
      fonda = true;
      if (!y.natija) { gumon = FON.gumoni(y); return; }
      const asos = OMBOR.asosOl(y.uid);
      // Panel o‘zi undan keyin birlashib ulgurgan bo‘lsa, natija eskirgan
      if (asos && !BIRLASH.farq(asos, y.asos).length) {
        const m = panel.ol(), n = BIRLASH.qolla(BIRLASH.farq(y.m, m), y.natija);
        if (BIRLASH.farq(m, n).length && !panel.qabul(n)) { await new Promise(h => setTimeout(h, 1000)); continue; }
        OMBOR.asosQoy(y.uid, y.natija);
        panel.yoz();
      }
      await FON.ochir(y.id);
      return;
    }
  }).catch(() => {});   // xotira yopiq bo‘lsa ham panel ulanaveradi
  async function orqaga() {
    if (!FON_BOR || !panel || !await navigator.serviceWorker.getRegistration() || !document.hidden) return;
    const h = hozirgi();
    if (!h || (!h.farqli && !yolda && !fonda)) return;
    if ((h.farqli || yolda) && dvigatel) {   // yo‘ldagi yozish to‘xtatiladi: keyin eskirgan holda yetib bormasin
      uz();
      topshirilgan = true;
      fb.terminate(fb.db).catch(() => {});
      fb.db = fb.getFirestore(fb.ilova);
    }
    try { await topshir(); } catch { qaytar(); }   // brauzer fonda ishlashga ruxsat bermagan: panel o‘zi yuboradi
  }
  function qaytar() {
    if (!topshirilgan) return;
    topshirilgan = false;
    if (kim && !toxtagan) ulan();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { tartibla(orqaga); return; }
    if (panel && kirilgan) tartibla(fonQabul);
    tartibla(() => { if (!document.hidden) qaytar(); });
  });

  /* Uzilib qolgan bo‘lsa, qayta ulanadi */
  function qayta() {
    if (!kirilgan || toxtagan) return;
    if (fb) { if (kim && xato) ulan(); return; }
    yukla().catch(() => { tarmoq = false; bildir(); });
  }
  for (const h of ["online", "offline"]) addEventListener(h, () => { bildir(); qayta(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) qayta(); });

  return {
    bor, holat, qayta,
    get kim() { return kim?.email || ""; },
    get vaqt() { return vaqt; },
    get xato() { return xato?.code || ""; },
    /* { ol, qabul, yoz, boshlangich }: birlash.js dagi sinxron shularni ishlatadi */
    boshla(p) { panel = p; if (kirilgan) tartibla(fonQabul).then(qayta); },
    ozgardi() {
      dvigatel?.yur();
      if (FON_BOR && holat() === "tarmoqsiz") tartibla(topshir);   // ilova birdan yopilsa ham yozuv qolsin
    },
    fonBor: FON_BOR,
    toxta() {   // panel boshqa oynada ochildi: bu oynada navbatda qolgan yozish ham bekor bo‘ladi
      toxtagan = true;
      uz();
      fb?.terminate(fb.db).catch(() => {});
    },
    // Oldindan yuklab qo‘yiladi: Google oynasi faqat tugma bosilgan zahoti ochilsa, brauzer uni to‘smaydi
    tayyorla() { if (bor && !kirilgan) yukla().catch(() => {}); },
    async kir() {
      if (!fb) await yukla();
      const g = new fb.GoogleAuthProvider();
      g.setCustomParameters({ prompt: "select_account" });
      await fb.signInWithPopup(fb.auth, g);
    },
    async chiq() {
      uz();
      xato = null;
      belgila(false);
      await tartibla(() => FON.ochir());
      if (fb) await fb.signOut(fb.auth);
      bildir();
    }
  };
})();
