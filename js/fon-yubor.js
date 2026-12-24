/* Fonda yuborish: panel yopiq yoki orqada turganda uning yozuvlarini bazaga yuboradi. Faqat sw.js ichida ishlaydi.
   Firebase kutubxonasi bu yerga og‘irlik qiladi, shuning uchun baza bilan oddiy so‘rovlar orqali gaplashiladi.
   Birlashtirish qoidasi paneldagi bilan bir xil: birlash.js. */
const FONDA = (function () {
  const KIRISH = "https://securetoken.googleapis.com/v1/token", FIRESTORE = "https://firestore.googleapis.com/v1/";
  const { apiKey, projectId } = FIREBASE_SOZLAMA || {};
  const HUJJATLAR = `projects/${projectId}/databases/(default)/documents`;
  const OCHIR = Symbol("ochir");
  const sorov = (u, x) => fetch(u, { ...x, signal: AbortSignal.timeout(20000), cache: "no-store" });

  /* ---------- Google hisobi: panelda kirilgani, Firebase uni shu brauzerda o‘zi saqlaydi ---------- */
  function hisob(uid) {
    return new Promise((ok, xato) => {
      const t = indexedDB.open("firebaseLocalStorageDb");
      t.onupgradeneeded = () => t.transaction.abort();   // bunday baza yo‘q: hech qachon kirilmagan, bo‘shi ham ochilmasin
      t.onerror = () => (t.error?.name === "AbortError" ? ok(null) : xato(t.error));
      t.onsuccess = () => {
        const b = t.result, tugat = v => { b.close(); ok(v); };
        if (!b.objectStoreNames.contains("firebaseLocalStorage")) { tugat(null); return; }
        const s = b.transaction("firebaseLocalStorage").objectStore("firebaseLocalStorage").getAll();
        s.onsuccess = () => tugat(s.result.find(y => y.fbase_key?.startsWith(`firebase:authUser:${apiKey}:`) && y.value?.uid === uid)?.value || null);
        s.onerror = () => { b.close(); xato(s.error); };
      };
    });
  }
  async function ruxsat(h) {
    const k = h.stsTokenManager;
    if (k?.accessToken && k.expirationTime > Date.now() + 120000) return k.accessToken;
    const j = await sorov(`${KIRISH}?key=${apiKey}`, { method: "POST", body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: k?.refreshToken || "" }) });
    if (j.ok) return (await j.json()).id_token;
    if (j.status >= 500 || j.status === 429) throw new Error("kirish " + j.status);
    return null;   // hisobdan chiqarilgan: panel ochilganda o‘zi aytadi
  }

  /* ---------- Qiymat ↔ Firestore yozuvi ---------- */
  const qiymatga = v => v === null ? { nullValue: null }
    : typeof v === "boolean" ? { booleanValue: v }
    : typeof v === "number" ? (Number.isSafeInteger(v) ? { integerValue: String(v) } : { doubleValue: v })
    : typeof v === "string" ? { stringValue: v }
    : Array.isArray(v) ? { arrayValue: { values: v.map(qiymatga) } }
    : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, qiymatga(x)])) } };
  const maydonlardan = f => Object.fromEntries(Object.entries(f || {}).map(([k, x]) => [k, qiymatdan(x)]));
  const qiymatdan = x => "mapValue" in x ? maydonlardan(x.mapValue.fields)
    : "arrayValue" in x ? (x.arrayValue.values || []).map(qiymatdan)
    : "integerValue" in x ? Number(x.integerValue)
    : "nullValue" in x ? null : Object.values(x)[0];
  const yol = q => q.map(s => (/^[A-Za-z_]\w*$/.test(s) ? s : "`" + s.replace(/[\\`]/g, "\\$&") + "`")).join(".");
  /* Faqat aytilgan maydonlar o‘zgaradi: qiymati borlari yoziladi, OCHIR dagilari o‘chadi, qolganiga tegilmaydi */
  function yozish(h) {
    const yollar = [];
    const yur = (o, q) => {
      const n = {};
      for (const [k, v] of Object.entries(o)) {
        if (v && typeof v === "object" && !Array.isArray(v)) { const ichi = yur(v, [...q, k]); if (Object.keys(ichi).length) n[k] = ichi; continue; }
        yollar.push(yol([...q, k]));
        if (v !== OCHIR) n[k] = v;
      }
      return n;
    };
    const fields = qiymatga(yur(h, [])).mapValue.fields;
    return { fields, yollar };
  }

  /* ---------- Baza ---------- */
  const xatoMi = j => { if (j.status === 401 || j.status === 403) return true; throw new Error("baza " + j.status); };
  async function oqi(uid, bosh) {
    const h = {}, vaqt = {};
    let keyingi = "";
    do {
      const j = await sorov(`${FIRESTORE}${HUJJATLAR}/users/${encodeURIComponent(uid)}/panel?pageSize=300${keyingi && `&pageToken=${encodeURIComponent(keyingi)}`}`, { headers: bosh });
      if (!j.ok) { xatoMi(j); return null; }
      const x = await j.json();
      for (const d of x.documents || []) { const nom = d.name.split("/").pop(); h[nom] = maydonlardan(d.fields); vaqt[nom] = d.updateTime; }
      keyingi = x.nextPageToken || "";
    } while (keyingi);
    return { h, vaqt };
  }
  /* Hammasi birga yoziladi, faqat o‘qilgandan beri hech kim tegmagan bo‘lsa. "ok" | "qayta" | "rad" */
  async function yoz(uid, ozgarish, vaqt, bosh) {
    const writes = Object.entries(ozgarish).map(([nom, h]) => {
      const { fields, yollar } = yozish(h);
      return { update: { name: `${HUJJATLAR}/users/${uid}/panel/${nom}`, fields }, updateMask: { fieldPaths: yollar }, currentDocument: vaqt[nom] ? { updateTime: vaqt[nom] } : { exists: false } };
    });
    const j = await sorov(`${FIRESTORE}${HUJJATLAR}:commit`, { method: "POST", headers: { ...bosh, "Content-Type": "application/json" }, body: JSON.stringify({ writes }) });
    if (j.ok) return "ok";
    const x = await j.json().catch(() => null);
    if (["FAILED_PRECONDITION", "ABORTED", "ALREADY_EXISTS", "NOT_FOUND"].includes(x?.error?.status)) return "qayta";
    xatoMi(j);
    return "rad";
  }

  /* Tarmoq bo‘lmasa xato beradi: brauzer keyinroq o‘zi qayta chaqiradi. korinib(): panel hozir ekrandami, unda u o‘zi yuboradi */
  const yubor = korinib => FON.qulf(async () => {
    for (let i = 0; i < 5; i++) {
      const y = await FON.ol();
      if (!y || y.natija || await korinib()) return;
      const h = await hisob(y.uid);
      if (!h) { await FON.ochir(y.id); return; }       // hisobdan chiqilgan
      const kalit = await ruxsat(h);
      if (!kalit) return;
      const bosh = { Authorization: `Bearer ${kalit}` }, baza = await oqi(y.uid, bosh);
      if (!baza || await korinib()) return;
      const s = Object.keys(baza.h).length ? BIRLASH.hujjatdan(baza.h) : null;   // bo‘sh baza qurilmadagini o‘chirmaydi
      const gumon = FON.gumoni(y), asos = s && gumon ? BIRLASH.tasdiq(y.asos, gumon, s) : y.asos;
      const n = s ? BIRLASH.qolla(BIRLASH.farq(asos, y.m), s) : y.m;
      const ozgarish = BIRLASH.hujjatga(s, n, OCHIR);
      if (Object.keys(ozgarish).length) {
        await FON.belgila(y.id, { urindi: true });
        const j = await yoz(y.uid, ozgarish, baza.vaqt, bosh);
        if (j === "qayta") continue;
        if (j === "rad") return;
      }
      await FON.belgila(y.id, { natija: n });
      return;
    }
    throw new Error("baza band");
  });
  return { yubor, yozish, maydonlardan, OCHIR };
})();
