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
      fb = { ...b, ...c, auth: b.getAuth(ilova), db: c.getFirestore(ilova) };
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
    xato = null; tarmoq = true; ish = "ulanmoqda";
    const uid = kim.uid, joy = fb.collection(fb.db, "users", uid, "panel");
    const d = dvigatel = BIRLASH.sinxron({
      ...panel,
      asosOl: () => OMBOR.asosOl(uid),
      asosYoz(m) { OMBOR.asosQoy(uid, m); panel.yoz(); },
      yubor(eski, yangi) {   // hamma hujjat birga yoziladi: yo hammasi, yo hech biri
        const b = fb.writeBatch(fb.db);
        for (const [nom, h] of Object.entries(BIRLASH.hujjatga(eski, yangi, fb.deleteField()))) b.set(fb.doc(joy, nom), h, { merge: true });
        return b.commit();
      },
      holat(h, x) {
        if (d !== dvigatel) return;
        if (h === "xato") { xatoBoldi(x); return; }
        ish = h;
        if (h === "tayyor") vaqt = new Date();
        bildir();
      }
    });
    tinglovchi = fb.onSnapshot(joy, { includeMetadataChanges: true }, s => {
      if (d !== dvigatel) return;
      if (tarmoq === s.metadata.fromCache) { tarmoq = !s.metadata.fromCache; bildir(); }
      // Faqat server tasdiqlagan holat olinadi: xotiradagi chala holat yozuvlarni o‘chirib yuborishi mumkin
      if (s.metadata.fromCache || s.metadata.hasPendingWrites) return;
      d.keldi(Object.fromEntries(s.docs.map(h => [h.id, h.data()])));
    }, x => { if (d === dvigatel) xatoBoldi(x); });
    bildir();
  }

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
    boshla(p) { panel = p; if (kirilgan) qayta(); },
    ozgardi() { dvigatel?.yur(); },
    toxta() { toxtagan = true; uz(); },   // panel boshqa oynada ochildi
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
      if (fb) await fb.signOut(fb.auth);
      bildir();
    }
  };
})();
