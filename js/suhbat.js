/* "Mendan so‘rang" oynasi: savol va javoblar matnlar.js da */
(function () {
  const oyna = document.getElementById("suhbat-oyna");
  const tezkor = document.getElementById("tezkor");
  const kirit = document.getElementById("suhbat-kirit");
  let yozuvlar = [];   // { savol, id } — til almashsa, qayta chiziladi
  let taymer = 0;

  const sodda = s => " " + s.toLowerCase().replace(/[‘’ʻʼ'`]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim() + " ";

  // Eng uzun mos kelgan kalit yutadi. Kalit so‘z boshidan mos kelishi kerak.
  function top(savol) {
    const s = sodda(savol);
    let eng = null, uzunlik = 0;
    for (const m of SUHBAT) for (const k of m.kalit) {
      const mos = k.length <= 3 ? s.includes(" " + k + " ") : s.includes(" " + k);
      if (mos && k.length > uzunlik) { eng = m; uzunlik = k.length; }
    }
    return eng;
  }
  function javob(id) {
    if (!id) return t("j_boshqa");
    if (id === "kitob") return KITOB.javob();
    if (id === "shior") return Object.assign(document.createElement("p"), { innerHTML: t("shior_html") }).textContent.replace(/[^.!?…]$/, "$&.");
    return SUHBAT.find(m => m.id === id).javob?.[til] ?? t(`j_${id}`);
  }

  function qator(sinf, matn) {
    const p = document.createElement("p");
    p.className = sinf;
    const s = document.createElement("span");
    s.textContent = matn;
    p.append(s);
    oyna.append(p);
    return s;
  }
  function chiz() {
    clearInterval(taymer);
    oyna.replaceChildren();
    for (const y of yozuvlar) {
      const m = SUHBAT.find(x => x.id === y.id);
      qator("savol", y.tayyor ? m.savol[til] : y.savol);
      qator("javob", javob(y.id));
    }
    oyna.scrollTop = oyna.scrollHeight;
  }
  function sora(savol, id, tayyor) {
    chiz();   // yozilayotgan javob bo‘lsa, to‘liq ko‘rsatiladi
    yozuvlar.push({ savol, id, tayyor });
    yozuvlar = yozuvlar.slice(-12);
    qator("savol", savol);
    const matn = javob(id);
    const joy = qator("javob", kamHarakat.matches ? matn : "");
    oyna.scrollTop = oyna.scrollHeight;
    if (kamHarakat.matches) return;
    let n = 0;
    taymer = setInterval(() => {
      n += 2;
      joy.textContent = matn.slice(0, n);
      oyna.scrollTop = oyna.scrollHeight;
      if (n >= matn.length) clearInterval(taymer);
    }, 22);
  }
  function tugmalar() {
    tezkor.replaceChildren(...SUHBAT.filter(m => !m.yashir).map(m => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = m.savol[til];
      b.addEventListener("click", () => sora(m.savol[til], m.id, true));
      return b;
    }));
  }

  document.getElementById("suhbat-forma").addEventListener("submit", e => {
    e.preventDefault();
    const s = kirit.value.trim();
    if (!s) { kirit.focus(); return; }
    kirit.value = "";
    sora(s, top(s)?.id ?? null, false);
  });
  document.addEventListener("til", () => { tugmalar(); chiz(); });
  yozuvlar = [{ savol: "", id: "kim", tayyor: true }];
})();
