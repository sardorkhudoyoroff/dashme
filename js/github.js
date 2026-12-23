/* GitHub’dagi oxirgi 14 kunlik ochiq faollik (haqiqiy ma’lumot, kalitsiz API): har kun bitta katak */
(function () {
  const FOYDALANUVCHI = "sardorkhudoyoroff", KUN = 14, KESH = "github-kesh", KESH_DAQIQA = 30;
  const izoh = document.getElementById("faollik-izoh");
  const grafik = document.getElementById("grafik");
  let holat = "yuk", sanalar = [];

  const kunKaliti = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

  async function olib() {
    let k = null;
    try {
      k = JSON.parse(xotira.ol(KESH));
      if (k && Date.now() - k.vaqt < KESH_DAQIQA * 60000) return k.sanalar;
    } catch { /* kesh yo‘q yoki buzilgan */ }
    try {
      const j = await fetch(`https://api.github.com/users/${FOYDALANUVCHI}/events/public?per_page=100`, { signal: AbortSignal.timeout(9000) });
      if (!j.ok) throw new Error(`GitHub ${j.status}`);
      const s = (await j.json()).map(h => h.created_at);
      xotira.yoz(KESH, JSON.stringify({ vaqt: Date.now(), sanalar: s }));
      return s;
    } catch (x) {
      // GitHub soatiga 60 ta kalitsiz murojaat beradi: rad etsa, oxirgi saqlangan natija yaraydi
      if (k?.sanalar) return k.sanalar;
      throw x;
    }
  }

  function chiz() {
    const bugun = new Date(), hisob = {};
    for (const s of sanalar) { const k = kunKaliti(new Date(s)); hisob[k] = (hisob[k] || 0) + 1; }
    const kunlar = Array.from({ length: KUN }, (_, i) => new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate() - (KUN - 1 - i)));
    const y = kunlar.map(d => hisob[kunKaliti(d)] || 0), eng = Math.max(1, ...y), jami = y.reduce((a, b) => a + b, 0);
    grafik.hidden = holat === "xato";
    grafik.setAttribute("role", "img");
    grafik.setAttribute("aria-label", t("g_rasm"));
    grafik.replaceChildren(...y.map((v, i) => {
      const el = document.createElement("i"), d = kunlar[i];
      if (v) { el.className = "bor"; el.style.setProperty("--k", v / eng); }
      el.title = `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}: ${v}`;
      return el;
    }));
    izoh.textContent = holat === "yuk" ? t("g_yuk") : holat === "xato" ? t("g_xato") : jami ? `${jami} ${t("g_izoh")}` : t("g_yoq");
  }

  olib().then(s => { sanalar = s; holat = "tayyor"; }, () => { holat = "xato"; }).then(chiz);
  document.addEventListener("til", chiz);
})();
