/* Rejim: kunduzgi yoki tungi ko‘rinish. Sahifa chizilishidan oldin ishlashi uchun <head> da ulanadi.
   Avtomatik rejim quyoshga qaraydi: chiqishi va botishi shu yerda hisoblanadi, internet kerak emas.
   Tanlov shu qurilmada, panel yozuvlaridan alohida saqlanadi. */
const REJIM = (function () {
  const KALIT = "panel-rejim";
  const joy = () => (globalThis.NAMUNA ? sessionStorage : localStorage);   // namuna.js
  const JOY = { kenglik: 40.1158, uzunlik: 67.8422 };   // Jizzax, nomi panel-matnlar.js dagi r_izoh_avto da
  const KUN = 864e5, UZB = 5 * 36e5;                       // O‘zbekiston vaqti: UTC+5, yozgi vaqt yo‘q
  const RANG = { kunduz: "#e3cda9", tun: "#0e0607" };      // brauzer ramkasi, css dagi --zamin bilan bir xil
  const sin = g => Math.sin(g * Math.PI / 180), cos = g => Math.cos(g * Math.PI / 180);

  /* t tushgan kunda (O‘zbekiston sanasi bo‘yicha) quyosh chiqadigan va botadigan payt, ms.
     Quyosh chiqishi tenglamasi, xatosi 1–2 daqiqadan oshmaydi. */
  function quyosh(t) {
    const kun = Math.floor((t + UZB) / KUN) - 10957 - JOY.uzunlik / 360;       // 2000-yil 1-yanvardan beri, o‘rtacha tush payti
    const M = 357.5291 + 0.98560028 * kun;                                     // o‘rtacha anomaliya
    const L = M + 1.9148 * sin(M) + 0.02 * sin(2 * M) + 0.0003 * sin(3 * M) + 282.9372;   // ekliptika bo‘ylab uzunlik
    const sinD = sin(L) * sin(23.4397), cosD = Math.sqrt(1 - sinD * sinD);     // og‘ish
    const H = Math.acos((sin(-0.833) - sin(JOY.kenglik) * sinD) / (cos(JOY.kenglik) * cosD)) / (2 * Math.PI);
    const tush = Date.UTC(2000, 0, 1, 12) + (kun + 0.0053 * sin(M) - 0.0069 * sin(2 * L)) * KUN;
    return { chiqish: tush - H * KUN, botish: tush + H * KUN };
  }
  const soat = t => new Date(Math.round(t / 6e4) * 6e4 + UZB).toISOString().slice(11, 16);
  // Hozirdan keyingi birinchi chiqish va birinchi botish
  function keyingi(t = Date.now()) {
    const b = quyosh(t), e = quyosh(t + KUN);
    return { chiqish: t < b.chiqish ? b.chiqish : e.chiqish, botish: t < b.botish ? b.botish : e.botish };
  }

  /* { tur: "avto" | "kunduz" | "tun", qol: avtomatik paytida qo‘lda almashtirilgani { rejim, gacha } | null } */
  function ol() {
    let x = null;
    try { x = JSON.parse(joy().getItem(KALIT)); } catch { /* yopiq yoki buzilgan: avtomatik */ }
    return {
      tur: x?.tur === "kunduz" || x?.tur === "tun" ? x.tur : "avto",
      qol: (x?.qol?.rejim === "kunduz" || x?.qol?.rejim === "tun") && Number.isFinite(x.qol.gacha) ? { rejim: x.qol.rejim, gacha: x.qol.gacha } : null
    };
  }
  let holat = ol();

  function quyoshdan(t) { const q = quyosh(t); return t >= q.chiqish && t < q.botish ? "kunduz" : "tun"; }
  function hisob(t = Date.now()) {
    if (holat.tur !== "avto") return holat.tur;
    const q = holat.qol;
    return q && t < q.gacha && q.gacha - t < KUN ? q.rejim : quyoshdan(t);
  }
  function qoy() {
    const r = hisob(), h = document.documentElement;
    if (h.dataset.rejim === r) return;
    h.dataset.rejim = r;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", RANG[r]);
    document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", r === "tun" ? "dark" : "light");
    dispatchEvent(new Event("rejim"));
  }
  function saqla(yangi) {
    holat = yangi;
    try { joy().setItem(KALIT, JSON.stringify(holat)); } catch { /* sahifa yopilguncha amal qiladi */ }
    qoy();
  }

  qoy();
  setInterval(qoy, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) qoy(); });
  addEventListener("storage", e => { if (e.key === KALIT || e.key === null) { holat = ol(); qoy(); dispatchEvent(new Event("rejim")); } });

  return {
    quyosh, keyingi, soat, hisob,
    get tur() { return holat.tur; },
    tanla(tur) { saqla({ tur, qol: null }); },
    /* Boshqa rejimga o‘tadi. Avtomatikda bu keyingi chiqish yoki botishgacha amal qiladi, keyin yana quyoshga qaraladi */
    almashtir() {
      const t = Date.now(), boshqa = hisob(t) === "tun" ? "kunduz" : "tun", k = keyingi(t);
      if (holat.tur !== "avto") saqla({ tur: boshqa, qol: null });
      else saqla({ tur: "avto", qol: boshqa === quyoshdan(t) ? null : { rejim: boshqa, gacha: Math.min(k.chiqish, k.botish) } });
      return boshqa;
    }
  };
})();
