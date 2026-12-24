/* Kitob javoni: tepada hozir o‘qilayotgani, ostida o‘qib bo‘linganlari, oxirgi tugatilgani birinchi. Ro‘yxat PROFIL dan olinadi */
const KITOB = (function () {
  const KORINADI = 6;   // o‘qilganlardan avval shunchasi chiqadi, qolgani tugma bilan ochiladi
  const joy = document.getElementById("javon"), yana = document.getElementById("kt-yana"), yoq = document.getElementById("kt-yoq");
  let hammasi = false;

  const kech = nima => (a, b) => (b[nima] || "").localeCompare(a[nima] || "");
  const tartibla = r => ({
    hozir: r.filter(k => k.holat === "hozir").sort(kech("boshladi")),
    oqilgan: r.filter(k => k.holat !== "hozir").sort(kech("tugadi"))   // sanasi yozilmaganlari oxirida
  });
  const sana = s => { const [y, o, k] = s.split("-").map(Number); return t("sana", y, o - 1, k); };
  const kun = k => Math.round((Date.parse(k.tugadi) - Date.parse(k.boshladi)) / 864e5) + 1;

  function yasa(nom, sinf, ...ichi) {
    const e = document.createElement(nom);
    if (sinf) e.className = sinf;
    e.append(...ichi.filter(Boolean));
    return e;
  }
  /* Tarjimasi bo‘lmasa, o‘zbekchasi chiqadi va o‘zbekcha ekani belgilab qo‘yiladi */
  function tarjimali(nom, sinf, m) {
    const l = m[til] ? til : Object.keys(m)[0];
    if (!l) return null;
    const e = yasa(nom, sinf, m[l]);
    if (l !== til) e.lang = l;
    return e;
  }
  const qator = (kalit, qiymat) => yasa("div", "", yasa("dt", "", t(kalit)), yasa("dd", "", qiymat));

  function kitob(k, rang) {
    const muqova = yasa("div", "muqova", yasa("b", "", k.nom), k.muallif && yasa("span", "", k.muallif));
    muqova.lang = "uz";
    const tarjima = til !== "uz" && k.tarjima[til], muddat = k.boshladi && k.tugadi && kun(k);
    const belgi = k.holat === "hozir" ? "kt_hozir" : k.sevimli ? "kt_sevimli" : "";
    const izoh = yasa("div", "tom-izoh",
      belgi && yasa("p", "tom-belgi", t(belgi)),
      (k.boshladi || k.tugadi) && yasa("dl", "tom-sana",
        k.boshladi && qator("kt_boshladi", sana(k.boshladi)),
        k.tugadi && qator("kt_tugadi", muddat > 0 ? `${sana(k.tugadi)}, ${t("kt_kunda", muddat)}` : sana(k.tugadi))),
      tarjima && yasa("p", "tom-tarjima", t("jk_qosh", tarjima)),
      k.holat !== "hozir" && tarjimali("p", "tom-fikr", k.fikr));
    return yasa("li", rang, yasa("div", "tom", muqova), izoh);
  }
  function chiz() {
    const { hozir, oqilgan } = tartibla(PROFIL.hozir.kitoblar);
    const n = hammasi || oqilgan.length <= KORINADI + 1 ? oqilgan.length : KORINADI;
    // Rang pastdan sanaladi: tepaga yangi kitob qo‘shilsa ham, turganlarining rangi o‘zgarmaydi
    joy.replaceChildren(...hozir.map(k => kitob(k, "hozirgi")), ...oqilgan.slice(0, n).map((k, i) => kitob(k, `rang-${(oqilgan.length - 1 - i) % 3}`)));
    yana.hidden = n === oqilgan.length;
    yana.textContent = t("kt_yana", oqilgan.length - n);
    yoq.hidden = joy.childElementCount > 0;
  }
  yana.addEventListener("click", () => {
    const n = joy.childElementCount;
    hammasi = true;
    chiz();
    joy.children[n].tabIndex = -1;
    joy.children[n].focus({ preventScroll: true });
  });
  document.addEventListener("til", chiz);
  document.addEventListener("profil", chiz);

  /* "Mendan so‘rang" dagi kitob haqidagi javob ham shu ro‘yxatdan yig‘iladi */
  function javob() {
    const { hozir, oqilgan } = tartibla(PROFIL.hozir.kitoblar);
    const sevimli = oqilgan.filter(k => k.sevimli).slice(0, 5), oxirgi = oqilgan.find(k => k.tugadi);
    const royxat = r => {
      const n = r.map(k => t("jk_qosh", k.nom) + (til !== "uz" && k.tarjima[til] && r.length === 1 ? ` (${t("jk_qosh", k.tarjima[til])})` : ""));
      return n.length > 1 ? n.slice(0, -1).join(", ") + t("jk_va") + n.at(-1) : n[0];
    };
    return [hozir.length && t("jk_hozir", royxat(hozir)), oxirgi && t("jk_oxirgi", royxat([oxirgi])), sevimli.length && t("jk_sevimli", royxat(sevimli))]
      .filter(Boolean).join(" ") || t("kt_yoq");
  }
  return { tartibla, sana, javob };
})();
