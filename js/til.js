/* Til: matnlarni sahifaga qo‘yadi, tanlangan tilni shu brauzerda saqlaydi. Sayt ham, panel ham shuni ishlatadi.
   Matnlar MATNLAR da turadi: saytniki matnlar.js, panelniki panel-matnlar.js. Matn oddiy yozuv yoki funksiya bo‘ladi: ish_soni(3) → "3 ta ish".
   Tanlov kaliti skriptning data-kalit belgisidan olinadi, shuning uchun sayt bilan panelning tili bir-biriga bog‘liq emas. */
const xotira = {
  joy: () => (globalThis.NAMUNA ? sessionStorage : localStorage),   // namuna.js: panelning mehmonlar uchun namunasi
  ol(kalit) { try { return xotira.joy().getItem(kalit); } catch { return null; } },
  yoz(kalit, qiymat) { try { xotira.joy().setItem(kalit, qiymat); } catch { /* xotira yopiq bo‘lsa, sayt baribir ishlaydi */ } }
};
const TIL_KALIT = document.currentScript.dataset.kalit;
let til = Object.hasOwn(MATNLAR, xotira.ol(TIL_KALIT) ?? "") ? xotira.ol(TIL_KALIT) : "uz";

function t(kalit, ...qiymatlar) {
  const m = MATNLAR[til][kalit] ?? MATNLAR.uz[kalit] ?? kalit;
  return typeof m === "function" ? m(...qiymatlar) : m;
}

/* data-i: matn ("_html" bilan tugasa, ichida <em> bo‘ladi), data-i-ph: maydon ichidagi yozuv, data-i-alt, data-i-title, data-i-label: aria-label */
function matnQoy(joy) {
  for (const el of joy.querySelectorAll("[data-i]")) {
    const k = el.dataset.i;
    if (k.endsWith("_html")) el.innerHTML = t(k); else el.textContent = t(k);
  }
  for (const [belgi, xos] of [["iPh", "placeholder"], ["iAlt", "alt"], ["iTitle", "title"], ["iLabel", "aria-label"]])
    for (const el of joy.querySelectorAll(`[data-i-${belgi.slice(1).toLowerCase()}]`)) el.setAttribute(xos, t(el.dataset[belgi]));
}
function tilniQoy(yangi) {
  til = yangi;
  xotira.yoz(TIL_KALIT, yangi);
  document.documentElement.lang = yangi;
  document.title = t("sahifa");
  matnQoy(document);
  delete document.documentElement.dataset.kutadi;
  document.dispatchEvent(new Event("til"));
}

/* <head> da ulansa: boshqa til tanlangan bo‘lsa, HTML dagi o‘zbekcha yozuvlar bir lahza ko‘rinib qolmasin */
if (!document.body) {
  document.documentElement.lang = til;
  if (til !== "uz") document.documentElement.dataset.kutadi = "";
  document.addEventListener("DOMContentLoaded", () => { if ("kutadi" in document.documentElement.dataset) tilniQoy(til); });
}
