/* Rasmni almashtirish oynasi: tepadagi doirada turgan surat uchun. Panel ham, sayt ham shuni ishlatadi, ko‘rinishi css/rasm.css da.
   Tanlangan rasm shu qurilmaning o‘zida qirqilib kichraytiriladi, asl fayl hech qayerga yuborilmaydi.
   Sahifada #rasm-och (tugma) va #rasm-ich (surat) bo‘lishi kerak, natijani qayerga saqlashni sahifaning o‘zi hal qiladi. */
const RASM = (function () {
  const MATN = {
    uz: {
      rs_tanla: "Boshqa rasm tanlash", rs_asl: "Asl rasmni qaytarish", rs_hozir: "Hozirgi rasm", rs_yop: "Yopish",
      rs_sur: "Rasmni surib, yuzni doiraga to‘g‘rilang.", rs_sur_l: "Rasmni surish. Strelka tugmalari bilan ham suriladi.",
      rs_yaqin: "Kattaligi", rs_saqla: "Saqlash", rs_saqlanmoqda: "Saqlanmoqda…", rs_bekor: "Bekor qilish",
      rs_xato: "Bu faylni rasm qilib ochib bo‘lmadi. JPG yoki PNG rasm tanlang.",
      rs_saqlanmadi: "Rasm saqlanmadi. Internetni tekshirib, yana urinib ko‘ring."
    },
    en: {
      rs_tanla: "Choose another photo", rs_asl: "Restore the original", rs_hozir: "Current photo", rs_yop: "Close",
      rs_sur: "Drag the photo so the face sits in the circle.", rs_sur_l: "Move the photo. The arrow keys work too.",
      rs_yaqin: "Zoom", rs_saqla: "Save", rs_saqlanmoqda: "Saving…", rs_bekor: "Cancel",
      rs_xato: "This file could not be opened as an image. Choose a JPG or PNG.",
      rs_saqlanmadi: "The photo was not saved. Check your internet connection and try again."
    },
    ru: {
      rs_tanla: "Выбрать другое фото", rs_asl: "Вернуть исходное фото", rs_hozir: "Текущее фото", rs_yop: "Закрыть",
      rs_sur: "Передвиньте фото так, чтобы лицо было в круге.", rs_sur_l: "Перемещение фото. Можно и стрелками на клавиатуре.",
      rs_yaqin: "Масштаб", rs_saqla: "Сохранить", rs_saqlanmoqda: "Сохраняется…", rs_bekor: "Отмена",
      rs_xato: "Не удалось открыть файл как изображение. Выберите JPG или PNG.",
      rs_saqlanmadi: "Фото не сохранено. Проверьте интернет и попробуйте ещё раз."
    }
  };
  for (const k in MATN) Object.assign(MATNLAR[k], MATN[k]);

  // Tugmalarda ikkala sahifaning sinfi ham turadi: qizilli va chiziqli panelniki, tugma-… saytniki
  document.body.insertAdjacentHTML("beforeend", `
<dialog class="oyna rasm-oyna" id="rasm" aria-labelledby="rs-sar">
  <div class="rasm-bosh">
    <h2 id="rs-sar" data-i="rs_sar"></h2>
    <button type="button" class="rasm-yop" id="rasm-yop" data-i-label="rs_yop"><svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
  </div>
  <p class="rasm-xato" id="rs-xato" role="alert"></p>
  <div id="rs-korish">
    <img class="rasm-doira" id="rs-hozir" width="320" height="320" data-i-alt="rs_hozir">
    <p data-i="rs_izoh"></p>
    <div class="tugmalar">
      <label class="tugma qizilli tugma-qizil" for="rs-fayl" data-i="rs_tanla"></label>
      <input class="yashirin" type="file" id="rs-fayl" accept="image/*">
      <button type="button" class="tugma chiziqli tugma-chiziq" id="rs-asl" data-i="rs_asl" hidden></button>
    </div>
    <a class="havola" id="rs-havola" hidden></a>
  </div>
  <div id="rs-qirqish" hidden>
    <canvas class="rasm-doira" id="rs-maydon" width="560" height="560" tabindex="0" role="group" data-i-label="rs_sur_l"></canvas>
    <p data-i="rs_sur"></p>
    <label class="rasm-yaqin"><span data-i="rs_yaqin"></span><input type="range" id="rs-yaqin" min="1" max="4" step="0.01" value="1"></label>
    <div class="tugmalar">
      <button type="button" class="tugma qizilli tugma-qizil" id="rs-saqla" data-i="rs_saqla"></button>
      <button type="button" class="tugma chiziqli tugma-chiziq" id="rs-bekor" data-i="rs_bekor"></button>
    </div>
  </div>
</dialog>`);

  const $ = id => document.getElementById(id);
  const ASL = "images/avatar.jpg";                       // rasm tanlanmagan bo‘lsa, shu turadi
  const OLCHAM = 320, ISH_OLCHAM = 1400;                 // saqlanadigan va qirqish paytidagi eng katta o‘lcham, piksel
  const oyna = $("rasm"), maydon = $("rs-maydon"), yaqin = $("rs-yaqin");
  const barmoqlar = new Map();
  let saqlash = null, surat = null, x = 0, y = 0;        // x, y: kesim markazi, surat pikselida
  let tanlov = 0, ochilish = 0, xato = null;
  matnQoy(oyna);

  /* ---------- Qirqish ---------- */
  const tomon = () => Math.min(surat.width, surat.height) / yaqin.value;   // kesim kvadratining tomoni
  const orada = (n, a, b) => Math.min(Math.max(n, a), b);
  function chiz(k = maydon) {
    const a = tomon(), c = k.getContext("2d");
    x = orada(x, a / 2, surat.width - a / 2);
    y = orada(y, a / 2, surat.height - a / 2);
    c.imageSmoothingQuality = "high";
    c.fillStyle = "#c40525";                             // shaffof rasmning orqasi
    c.fillRect(0, 0, k.width, k.height);
    c.drawImage(surat, x - a / 2, y - a / 2, a, a, 0, 0, k.width, k.height);
  }
  function kattalashtir(n) { yaqin.value = yaqin.value * n; chiz(); }

  function xatoQoy(kalit) { xato = kalit; $("rs-xato").textContent = kalit ? t(kalit) : ""; }
  function holat(yangi) {
    surat = yangi;
    barmoqlar.clear();
    $("rs-korish").hidden = !!surat;
    $("rs-qirqish").hidden = !surat;
    xatoQoy(null);
  }
  async function tanla(fayl) {
    const men = ++tanlov;
    let b;
    try { b = await createImageBitmap(fayl); } catch { /* pastda aytiladi */ }
    if (men !== tanlov || !oyna.open) { b?.close(); return; }   // oyna yopilgan yoki boshqa fayl tanlangan
    if (!b) { holat(null); xatoQoy("rs_xato"); return; }
    const n = Math.min(1, ISH_OLCHAM / Math.min(b.width, b.height)), k = document.createElement("canvas");
    k.width = Math.max(1, Math.round(b.width * n));
    k.height = Math.max(1, Math.round(b.height * n));
    const c = k.getContext("2d");
    c.imageSmoothingQuality = "high";
    c.drawImage(b, 0, 0, k.width, k.height);
    b.close();
    holat(k);
    yaqin.value = 1;
    x = k.width / 2;
    y = k.height > k.width ? k.width / 2 : k.height / 2;   // bo‘yiga olingan suratda yuz odatda tepada
    chiz();
    maydon.focus({ preventScroll: true });
  }

  $("rs-fayl").addEventListener("change", e => {
    const f = e.target.files[0];
    e.target.value = "";                                 // o‘sha faylni qayta tanlash ham ishlasin
    if (f) tanla(f);
  });
  yaqin.addEventListener("input", () => chiz());
  maydon.addEventListener("wheel", e => { e.preventDefault(); kattalashtir(e.deltaY < 0 ? 1.08 : 1 / 1.08); }, { passive: false });
  maydon.addEventListener("keydown", e => {
    const [h, v] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] || [];
    if (h === undefined) return;
    e.preventDefault();
    x -= h * tomon() * .04;                              // rasm bosilgan tomonga suriladi
    y -= v * tomon() * .04;
    chiz();
  });
  maydon.addEventListener("pointerdown", e => { maydon.setPointerCapture(e.pointerId); barmoqlar.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  maydon.addEventListener("pointermove", e => {
    const eski = barmoqlar.get(e.pointerId);
    if (!eski) return;
    const joy = { x: e.clientX, y: e.clientY }, piksel = tomon() / maydon.clientWidth / barmoqlar.size;
    x -= (joy.x - eski.x) * piksel;
    y -= (joy.y - eski.y) * piksel;
    barmoqlar.set(e.pointerId, joy);
    const boshqa = [...barmoqlar].find(([id]) => id !== e.pointerId)?.[1];   // ikki barmoq: kattalashtirish
    const oldin = boshqa && Math.hypot(eski.x - boshqa.x, eski.y - boshqa.y);
    if (oldin) kattalashtir(Math.hypot(joy.x - boshqa.x, joy.y - boshqa.y) / oldin); else chiz();
  });
  for (const h of ["pointerup", "pointercancel"]) maydon.addEventListener(h, e => barmoqlar.delete(e.pointerId));

  /* ---------- Saqlash ---------- */
  function band(ha) {
    for (const b of [$("rs-saqla"), $("rs-bekor"), $("rs-asl"), $("rs-fayl")]) b.disabled = ha;
    $("rs-saqla").dataset.i = ha ? "rs_saqlanmoqda" : "rs_saqla";
    $("rs-saqla").textContent = t($("rs-saqla").dataset.i);
    oyna.setAttribute("aria-busy", String(ha));
  }
  async function qoy(r, bosilgan) {
    const men = ochilish, natija = saqlash(r);
    if (natija?.then) {                                  // internetga yoziladi: javob kelguncha oyna ochiq turadi
      let muammo = null;
      xatoQoy(null);
      band(true);
      try { await natija; } catch (e) { muammo = e?.kalit || "rs_saqlanmadi"; }
      band(false);
      if (muammo && men === ochilish) { xatoQoy(muammo); bosilgan.focus({ preventScroll: true }); }
      if (muammo) return;
    }
    if (men === ochilish) oyna.close();
  }
  $("rs-bekor").addEventListener("click", () => holat(null));
  $("rs-asl").addEventListener("click", e => qoy(null, e.currentTarget));
  $("rs-saqla").addEventListener("click", e => {
    const k = document.createElement("canvas");
    k.width = k.height = OLCHAM;
    chiz(k);
    qoy(k.toDataURL("image/jpeg", .85), e.currentTarget);
  });

  /* ---------- Oyna ---------- */
  function och() {
    if (oyna.open) return;
    ochilish++;
    holat(null);
    oyna.showModal();
  }
  $("rasm-och").addEventListener("click", och);
  $("rasm-yop").addEventListener("click", () => oyna.close());
  oyna.addEventListener("close", () => { ochilish++; tanlov++; holat(null); });
  // Chetini bossa yopiladi. Rasm surilib, barmoq oynadan tashqarida qo‘yib yuborilsa, yopilmaydi
  let chetda = false;
  const tashqari = e => { const q = oyna.getBoundingClientRect(); return e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom; };
  oyna.addEventListener("pointerdown", e => { chetda = e.target === oyna && tashqari(e); });
  oyna.addEventListener("click", e => { if (chetda && e.target === oyna && tashqari(e)) oyna.close(); });
  document.addEventListener("til", () => { if (xato) xatoQoy(xato); });

  return {
    /* f(rasm): yangi rasmni saqlaydi, null bo‘lsa aslini qaytaradi. Promise qaytarsa, tugashi kutiladi; xatoning kalit maydoni ko‘rsatiladigan matn */
    boshla(f) { saqlash = f; },
    och,
    korsat(r) {
      for (const i of [$("rasm-ich"), $("rs-hozir")]) if (i.getAttribute("src") !== (r || ASL)) i.src = r || ASL;
      $("rs-asl").hidden = !r;
    },
    /* Oyna pastidagi havola */
    havola(manzil, kalit) {
      const a = $("rs-havola");
      a.href = manzil;
      a.dataset.i = kalit;
      a.textContent = t(kalit);
      a.hidden = false;
    }
  };
})();
