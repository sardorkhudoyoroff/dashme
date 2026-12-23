/* Til almashtirish, menyu, nusxalash va mayda narsalar */
const xotira = {
  ol(kalit) { try { return localStorage.getItem(kalit); } catch { return null; } },
  yoz(kalit, qiymat) { try { localStorage.setItem(kalit, qiymat); } catch { /* xotira yopiq bo‘lsa, sayt baribir ishlaydi */ } }
};
const kamHarakat = matchMedia("(prefers-reduced-motion: reduce)");

let til = MATNLAR[xotira.ol("til")] ? xotira.ol("til") : "uz";
const t = kalit => MATNLAR[til][kalit] ?? MATNLAR.uz[kalit] ?? kalit;

function tilniQoy(yangi) {
  til = yangi;
  xotira.yoz("til", yangi);
  document.documentElement.lang = yangi;
  document.title = t("sahifa");
  document.querySelectorAll("[data-i]").forEach(el => {
    const k = el.dataset.i;
    if (k.endsWith("_html")) el.innerHTML = t(k); else el.textContent = t(k);
  });
  document.querySelectorAll("[data-i-ph]").forEach(el => { el.placeholder = t(el.dataset.iPh); });
  document.querySelectorAll("[data-i-alt]").forEach(el => { el.alt = t(el.dataset.iAlt); });
  document.querySelectorAll("[data-i-label]").forEach(el => el.setAttribute("aria-label", t(el.dataset.iLabel)));
  document.querySelectorAll("[data-til]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.til === yangi)));
  document.dispatchEvent(new Event("til"));
}
document.querySelectorAll("[data-til]").forEach(b => b.addEventListener("click", () => tilniQoy(b.dataset.til)));

/* Menyu (telefon) */
const navigatsiya = document.getElementById("navigatsiya");
const ochgich = document.querySelector(".ochgich");
function menyuniQoy(ochiq) {
  navigatsiya.classList.toggle("ochiq", ochiq);
  ochgich.setAttribute("aria-expanded", String(ochiq));
  ochgich.dataset.iLabel = ochiq ? "m_yop" : "m_och";
  ochgich.setAttribute("aria-label", t(ochgich.dataset.iLabel));
  ochgich.querySelector("use").setAttribute("href", ochiq ? "#i-yopish" : "#i-menyu");
}
ochgich.addEventListener("click", () => menyuniQoy(!navigatsiya.classList.contains("ochiq")));
navigatsiya.addEventListener("click", e => { if (e.target.closest("a")) menyuniQoy(false); });
document.addEventListener("click", e => { if (!e.target.closest(".tepa")) menyuniQoy(false); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && navigatsiya.classList.contains("ochiq")) { menyuniQoy(false); ochgich.focus(); }
});

/* Qaysi bo‘limdaligini menyuda ko‘rsatish */
const bolimKuzat = new IntersectionObserver(yozuvlar => {
  for (const y of yozuvlar) {
    const a = navigatsiya.querySelector(`a[href="#${y.target.id}"]`);
    if (!a) continue;
    if (y.isIntersecting) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  }
}, { rootMargin: "-45% 0px -54% 0px" });
document.querySelectorAll("main > section[id]").forEach(s => bolimKuzat.observe(s));

/* Manzillarni nusxalash */
const nusxaXabar = document.getElementById("nusxa-xabar");
document.querySelectorAll(".nusxa").forEach(b => b.addEventListener("click", async () => {
  const belgi = b.querySelector("use");
  try {
    await navigator.clipboard.writeText(b.dataset.nusxa);
    const yozuv = b.querySelector("span");
    belgi.setAttribute("href", "#i-tayyor");
    b.classList.add("tayyor");
    yozuv.textContent = t("a_nusxalandi");
    nusxaXabar.textContent = t("a_nusxalandi");
    setTimeout(() => { belgi.setAttribute("href", "#i-nusxa"); b.classList.remove("tayyor"); yozuv.textContent = t("a_nusxa"); }, 1600);
  } catch {
    nusxaXabar.textContent = t("a_nusxa_xato");
    getSelection().selectAllChildren(b.previousElementSibling.querySelector("span"));
  }
}));

document.getElementById("yil").textContent = new Date().getFullYear();
