/* DashMe kodining oxirgi 14 kundagi yangilanishlari (haqiqiy ma’lumot, kalitsiz API): har kun bitta katak.
   Foydalanuvchining umumiy harakatlar ro‘yxati emas, loyihaning o‘zi o‘qiladi: GitHub u ro‘yxatni bo‘sh qaytarishi mumkin. */
(function () {
  const LOYIHA = "sardorkhudoyoroff/dashme", KUN = 14;
  const izoh = document.getElementById("faollik-izoh");
  const grafik = document.getElementById("grafik");
  let holat = "yuk", sanalar = [];

  const kunKaliti = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const bugun = new Date(), kunlar = Array.from({ length: KUN }, (_, i) => new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate() - (KUN - 1 - i)));

  function chiz() {
    const hisob = {};
    for (const s of sanalar) { const k = kunKaliti(new Date(s)); hisob[k] = (hisob[k] || 0) + 1; }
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
    izoh.textContent = holat === "yuk" ? t("g_yuk") : holat === "xato" ? t("g_xato") : jami ? t("g_izoh").replace("{n}", jami) : t("g_yoq");
  }

  jonli("yangilanish-kesh", `https://api.github.com/repos/${LOYIHA}/commits?per_page=100&since=${kunlar[0].toISOString()}`, j => j.map(c => c.commit.author.date))
    .then(s => { sanalar = s; holat = "tayyor"; }, () => { holat = "xato"; }).then(chiz);
  document.addEventListener("til", chiz);
})();
