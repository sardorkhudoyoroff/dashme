/* Kitob javoni va kitoblar tarixi: tepada hozir o‘qilayotgani, ostida o‘qib bo‘linganlari, oxirgi tugatilgani birinchi. Ro‘yxat PROFIL dan olinadi.
   Tarixni hamma o‘qiydi, undagi tugmalar esa faqat sayt egasida chiqadi va sozlamalardagi kitob shaklini ochadi (sozlama.js) */
const KITOB = (function () {
  const KORINADI = 6;   // javonda o‘qilganlardan shunchasi turadi, hammasi tarixda
  const joy = document.getElementById("javon"), yana = document.getElementById("kt-yana"), yoq = document.getElementById("kt-yoq");
  const oyna = document.getElementById("kt-tarix"), royxat = document.getElementById("kt-tarix-royxat"), qosh = document.getElementById("kt-qosh");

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

  function malumot(k, belgi) {
    const tarjima = til !== "uz" && k.tarjima[til], muddat = k.boshladi && k.tugadi && kun(k);
    return [
      belgi && yasa("p", "tom-belgi", t(belgi)),
      (k.boshladi || k.tugadi) && yasa("dl", "tom-sana",
        k.boshladi && qator("kt_boshladi", sana(k.boshladi)),
        k.tugadi && qator("kt_tugadi", muddat > 0 ? `${sana(k.tugadi)}, ${t("kt_kunda", muddat)}` : sana(k.tugadi))),
      tarjima && yasa("p", "tom-tarjima", t("jk_qosh", tarjima)),
      k.holat !== "hozir" && tarjimali("p", "tom-fikr", k.fikr)
    ];
  }
  // Rang pastdan sanaladi: tepaga yangi kitob qo‘shilsa ham, turganlarining rangi o‘zgarmaydi
  const rang = (i, jami) => `rang-${(jami - 1 - i) % 3}`;

  /* ---------- Javon ---------- */
  function kitob(k, sinf) {
    const muqova = yasa("div", "muqova", yasa("b", "", k.nom), k.muallif && yasa("span", "", k.muallif));
    muqova.lang = "uz";
    return yasa("li", sinf, yasa("div", "tom", muqova), yasa("div", "tom-izoh", ...malumot(k, k.holat === "hozir" ? "kt_hozir" : k.sevimli ? "kt_sevimli" : "")));
  }
  function chiz() {
    const { hozir, oqilgan } = tartibla(PROFIL.hozir.kitoblar);
    const n = oqilgan.length <= KORINADI + 1 ? oqilgan.length : KORINADI;
    joy.replaceChildren(...hozir.map(k => kitob(k, "hozirgi")), ...oqilgan.slice(0, n).map((k, i) => kitob(k, rang(i, oqilgan.length))));
    yana.hidden = n === oqilgan.length;
    yana.textContent = t("kt_yana", oqilgan.length - n);
    yoq.hidden = joy.childElementCount > 0;
    if (oyna.open) tarixChiz();
  }

  /* ---------- Tarix: tugatilgan yiliga qarab guruhlanadi, sanasi yozilmaganlari oxirida ---------- */
  function tarixQatori(k, sinf, egasi) {
    const nom = yasa("b", "", k.nom), muqova = yasa("div", "kt-muqova"), hozir = k.holat === "hozir";
    nom.lang = "uz";
    nom.tabIndex = -1;
    muqova.setAttribute("aria-hidden", "true");
    const muallif = k.muallif && yasa("span", "", k.muallif);
    if (muallif) muallif.lang = "uz";
    const tugma = (kalit, tur, uslub) => {
      const b = yasa("button", `tugma tugma-kichik ${uslub}`, t(kalit));
      b.type = "button";
      b.setAttribute("aria-label", `${t(kalit)}: ${k.nom}`);
      b.addEventListener("click", () => PROFIL.och("kitob", { tur, id: k.id }));
      return b;
    };
    const kam = egasi ? [!k.boshladi && "boshladi", !hozir && !k.tugadi && "tugadi", !hozir && !k.fikr.uz && "fikr"].filter(Boolean) : [];
    const li = yasa("li", sinf, muqova, yasa("div", "kt-malumot", nom, muallif,
      ...malumot(k, !hozir && k.sevimli && "kt_sevimli"),
      kam.length > 0 && yasa("p", "kt-yetmaydi", t("kt_yetmaydi", kam.map(x => t(`kt_y_${x}`)).join(", "))),
      egasi && yasa("div", "tugmalar", hozir && tugma("kz_tugatdim", "tugat", "tugma-qora"), tugma("kz_tahrir", "tahrir", "tugma-chiziq"))));
    li.dataset.id = k.id;
    return li;
  }
  function tarixChiz() {
    const { hozir, oqilgan } = tartibla(PROFIL.hozir.kitoblar), egasi = PROFIL.egasimi();
    const guruh = (nom, qatorlar) => yasa("section", "", yasa("div", "kt-guruh", yasa("h3", "", nom), yasa("p", "", t("kt_soni", qatorlar.length))), yasa("ul", "", ...qatorlar));
    const yillar = new Map();
    oqilgan.forEach((k, i) => {
      const y = k.tugadi.slice(0, 4);
      if (!yillar.has(y)) yillar.set(y, []);
      yillar.get(y).push(tarixQatori(k, rang(i, oqilgan.length), egasi));
    });
    document.getElementById("kt-tarix-soni").textContent = t("kt_jami", oqilgan.length);
    royxat.replaceChildren(
      ...(hozir.length ? [guruh(t("kt_hozir"), hozir.map(k => tarixQatori(k, "hozirgi", egasi)))] : []),
      ...[...yillar].map(([y, qatorlar]) => guruh(y ? t("kt_yil", y) : t("kt_oldinroq"), qatorlar)));
  }
  function tarixOch() {
    tarixChiz();
    oyna.showModal();
    oyna.scrollTop = 0;
  }
  /* Sozlamalardagi shakldan qaytilganda: o‘sha kitob ko‘rinib turadi */
  function fokus(id) {
    const li = id && [...royxat.querySelectorAll("li")].find(e => e.dataset.id === id);
    if (li) li.scrollIntoView({ block: "nearest", behavior: "instant" });
    (li?.querySelector("b") || qosh).focus({ preventScroll: true });
  }
  document.getElementById("kt-tarix-och").addEventListener("click", tarixOch);
  yana.addEventListener("click", tarixOch);
  document.getElementById("kt-tarix-yop").addEventListener("click", () => oyna.close());
  chetidanYop(oyna);
  document.addEventListener("til", chiz);
  document.addEventListener("profil", chiz);
  document.addEventListener("egasi", () => { if (oyna.open) tarixChiz(); });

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
  return { tartibla, sana, javob, oyna, fokus };
})();
