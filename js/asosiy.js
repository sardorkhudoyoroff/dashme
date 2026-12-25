/* Menyu, nusxalash, jonli ma’lumot va mayda narsalar */
const kamHarakat = matchMedia("(prefers-reduced-motion: reduce)");

/* Boshqa saytdan jonli ma’lumot oladi va muddat (30 daqiqa) davomida saqlaydi. U sayt rad etsa yoki internet uzilsa,
   oxirgi saqlangan natija yaraydi. tanla — javobdan kerakli qismini ajratadi. */
async function jonli(kalit, manzil, tanla, muddat = 30 * 60000) {
  let k = null;
  try { k = JSON.parse(xotira.ol(kalit)); } catch { /* buzilgan bo‘lsa, yangidan olinadi */ }
  if (k?.qiymat && Date.now() - k.vaqt < muddat) return k.qiymat;
  try {
    const j = await fetch(manzil, { signal: AbortSignal.timeout(9000) });
    if (!j.ok) throw new Error(`${j.status} ${manzil}`);
    const qiymat = tanla(await j.json());
    xotira.yoz(kalit, JSON.stringify({ vaqt: Date.now(), qiymat }));
    return qiymat;
  } catch (x) {
    if (k?.qiymat) return k.qiymat;
    throw x;
  }
}

/* Til tugmalari */
const tilTugmalar = document.querySelectorAll("[data-til]");
tilTugmalar.forEach(b => b.addEventListener("click", () => tilniQoy(b.dataset.til)));
document.addEventListener("til", () => tilTugmalar.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.til === til))));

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

/* Qaysi bo‘limdaligini menyuda ko‘rsatish. Ikkitasi birga ko‘rinsa (chegarada yoki bosh varaq ustida), pastdagisi belgilanadi */
const bolimlar = [...document.querySelectorAll("main section[id]")], ortada = new Set();
const bolimKuzat = new IntersectionObserver(yozuvlar => {
  for (const y of yozuvlar) if (y.isIntersecting) ortada.add(y.target.id); else ortada.delete(y.target.id);
  const hozirgi = bolimlar.findLast(s => ortada.has(s.id))?.id;
  if (!hozirgi) return;
  for (const a of navigatsiya.querySelectorAll("a")) {
    if (a.hash === `#${hozirgi}`) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  }
}, { rootMargin: "-45% 0px -54% 0px" });
bolimlar.forEach(s => bolimKuzat.observe(s));

/* Yon oyna chetini bossa yopiladi. Matn belgilanayotib sichqoncha tashqarida qo‘yib yuborilsa, yopilib ketmaydi */
function chetidanYop(oyna) {
  let chetda = false;
  oyna.addEventListener("pointerdown", e => { chetda = e.target === oyna && e.clientX < oyna.getBoundingClientRect().left; });
  oyna.addEventListener("click", e => { if (chetda && e.target === oyna) oyna.close(); });
}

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
