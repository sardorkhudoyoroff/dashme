/* Loyihalar: mehmon shaxmat dvigatelini shu yerda tekshirib ko‘radi. Boshlang‘ich holatdan ikkala tomon ikkitadan yurganda
   roppa-rosa 197 281 xil davom bor. Shaxmat dasturlari shu son bilan tekshiriladi (perft, 4): bitta qoida xato bo‘lsa ham boshqa son chiqadi. */
(function () {
  const TOGRI = 197281;
  const tugma = document.getElementById("lo-sana"), javob = document.getElementById("lo-javob");
  let holat = null;   // null | { jami, vaqt }, vaqt sanoq tugagach yoziladi

  // Alohida oqimda ishlashi uchun tashqaridagi hech narsaga tayanmaydi
  function sanoq(D, ayt) {
    const s = D.boshlangich(), boshi = performance.now();
    let jami = 0;
    for (const m of D.yurishlar(s)) { const e = D.yur(s, m); jami += D.perft(s, 3); D.qaytar(s, m, e); ayt({ jami }); }
    ayt({ jami, vaqt: performance.now() - boshi });
  }

  function chiz() {
    const sanayapti = holat && holat.vaqt === undefined;
    tugma.setAttribute("aria-disabled", String(!!sanayapti));
    tugma.textContent = sanayapti ? t("lo_sanoq", holat.jami) : t("lo_sana");
    javob.textContent = !holat || sanayapti ? "" : holat.jami === TOGRI ? t("lo_togri", holat.jami, holat.vaqt / 1000) : t("lo_xato", holat.jami);
  }
  const qabul = x => { holat = x; chiz(); };

  tugma.addEventListener("click", () => {
    if (holat && holat.vaqt === undefined) return;
    qabul({ jami: 0 });
    const ozi = () => setTimeout(() => sanoq(shaxmatDvigateli(), qabul), 60);
    try {
      const manzil = URL.createObjectURL(new Blob([`(${sanoq})((${shaxmatDvigateli})(),x=>postMessage(x))`], { type: "text/javascript" }));
      const ishchi = new Worker(manzil), yop = () => { ishchi.terminate(); URL.revokeObjectURL(manzil); };
      ishchi.onmessage = e => { qabul(e.data); if (e.data.vaqt !== undefined) yop(); };
      ishchi.onerror = () => { yop(); ozi(); };
    } catch { ozi(); }
  });
  document.addEventListener("til", chiz);
})();
