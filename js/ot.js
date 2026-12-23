/* Qiziqishlar taxtasi: ot markazdan sakkiz tomonga yuradi, har katakda bitta qiziqish.
   Bir katakdan boshqasiga markaz orqali o‘tadi — ikkala sakrash ham qoidaga to‘g‘ri. */
(function () {
  const taxta = document.getElementById("ot-taxta");
  const maqolalar = [...document.querySelectorAll("#tanlangan-q article")];
  // [ustun, qator, matn kaliti] — tartibi index.html dagi maqolalar bilan bir xil
  const YOLLAR = [[1, 0, "q_shaxmat"], [3, 0, "q_kitob"], [4, 1, "q_til"], [4, 3, "q_it"], [3, 4, "q_fitnes"], [1, 4, "q_mat"], [0, 3, "q_fiz"], [0, 1, "q_tarix"]];
  const tugmalar = [];
  let joy = [2, 2], harakat = null, tegilgan = false;

  for (let r = 0; r < 5; r++) for (let f = 0; f < 5; f++) {
    const i = YOLLAR.findIndex(y => y[0] === f && y[1] === r);
    const el = document.createElement(i < 0 ? "i" : "button");
    if (i < 0) { if ((r + f) % 2) el.className = "o"; }
    else {
      el.type = "button";
      el.dataset.i = YOLLAR[i][2];
      el.setAttribute("aria-pressed", "false");
      el.addEventListener("click", () => { tegilgan = true; tanla(i); });
      tugmalar[i] = el;
    }
    taxta.append(el);
  }
  taxta.insertAdjacentHTML("beforeend", `<svg class="ot-dona" viewBox="0 0 45 45" aria-hidden="true"><use href="#d-2"/></svg>`);
  const ot = taxta.lastElementChild;

  const px = ([f, r]) => `translate(${(f - 2) * 100}%, ${(r - 2) * 100}%)`;
  const orta = (a, b) => `translate(${((a[0] + b[0]) / 2 - 2) * 100}%, ${((a[1] + b[1]) / 2 - 2) * 100 - 45}%)`;

  function tanla(i) {
    const yangi = YOLLAR[i].slice(0, 2), eski = joy, markaz = [2, 2];
    tugmalar.forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));
    maqolalar.forEach((m, n) => { m.hidden = n !== i; });
    if (String(yangi) === String(eski)) return;
    joy = yangi;
    ot.style.transform = px(yangi);
    if (kamHarakat.matches) return;
    harakat?.cancel();
    const kadrlar = String(eski) === "2,2"
      ? [px(eski), orta(eski, yangi), px(yangi)]
      : [px(eski), orta(eski, markaz), px(markaz), orta(markaz, yangi), px(yangi)];
    harakat = ot.animate(kadrlar.map(transform => ({ transform, easing: "ease-in-out" })), { duration: kadrlar.length > 3 ? 620 : 420 });
  }

  // Bo‘lim ko‘ringanda ot birinchi yurishni o‘zi qiladi
  const kuzat = new IntersectionObserver(([y]) => {
    if (!y.isIntersecting) return;
    kuzat.disconnect();
    setTimeout(() => { if (!tegilgan) tanla(0); }, 350);
  }, { threshold: .6 });
  kuzat.observe(taxta);
})();
