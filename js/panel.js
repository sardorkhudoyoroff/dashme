/* Panel: vazifalar, odatlar, moliya. Matnlar panel-matnlar.js da, tilni til.js qo‘yadi. Saqlash ombor.js da, qurilmalarni birlashtirish bulut.js va birlash.js da, kunduzgi va tungi rejim rejim.js da, rasm rasm.js da. */
(function () {
  const $ = id => document.getElementById(id);
  const { kunK } = OMBOR;
  const BUGUN_CHEGARA = 5, HAFTA = 8, ODAT_CHEGARA = 8, TURKUM_CHEGARA = 12;
  const PROFIL_SAYTI = "https://sardorkhudoyoroff.github.io/profil_sayt/";   // alohida loyiha, o‘z reposi bor

  let { malumot: m, holat: boshHolat } = OMBOR.ol();
  if (globalThis.NAMUNA && boshHolat !== "bor") m = NAMUNA.yozuvlar();
  let bugun = kunK(), tanlanganKun = bugun, oySurish = 0, hammasi = false, tahrir = null;

  /* ---------- Yordamchilar ---------- */
  const sanaga = k => { const [y, o, d] = k.split("-").map(Number); return new Date(y, o - 1, d); };
  const surilgan = (k, n) => { const d = sanaga(k); d.setDate(d.getDate() + n); return kunK(d); };
  const farq = (a, b) => Math.round((sanaga(b) - sanaga(a)) / 864e5);
  const haftaKuni = k => (sanaga(k).getDay() + 6) % 7;
  const sanaMatn = (k, yil) => { const d = sanaga(k); return t("sana", d.getDate(), d.getMonth(), yil); };
  const kunNomi = k => t("kunlar")[haftaKuni(k)];
  // Tayyor odat va turkum nomlari tanlangan tilda ko‘rinadi, saqlangan nom esa o‘zgarmaydi
  const nomi = s => { const n = t("nomlar"); return Object.hasOwn(n, s) ? n[s] : s; };
  const son = n => Math.abs(n).toString().replace(/\B(?=(\d{3})+$)/g, "\u00a0");
  const pul = n => (n < 0 ? "−" : "") + son(n);
  const bosh = s => s[0].toUpperCase() + s.slice(1);

  function el(teg, xos = {}, ...ichi) {
    const e = document.createElement(teg);
    for (const [k, v] of Object.entries(xos)) {
      if (k === "bos") e.addEventListener("click", v);
      else if (k === "sinf") e.className = v;
      else if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v === true ? "" : v);
    }
    e.append(...ichi.filter(x => x !== null && x !== undefined));
    return e;
  }
  function ikonka(nom) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), u = document.createElementNS("http://www.w3.org/2000/svg", "use");
    s.setAttribute("class", "ik"); s.setAttribute("aria-hidden", "true"); u.setAttribute("href", "#p-" + nom); s.append(u);
    return s;
  }
  // Qayta chizilganda klaviatura fokusi joyida qoladi (data-fok bo‘yicha)
  function almashtir(joy, bolalar) {
    const f = joy.contains(document.activeElement) ? document.activeElement.dataset.fok : null;
    joy.replaceChildren(...bolalar);
    if (f) [...joy.querySelectorAll("[data-fok]")].find(e => e.dataset.fok === f)?.focus({ preventScroll: true });
  }

  /* ---------- Saqlash, xabar va qaytarish ---------- */
  let xabarVaqt = 0, oldingi = null;
  function xabar(matn, qaytar = false, muddat = 7000) {
    $("xabar-matn").textContent = matn;
    $("xabar-qaytar").hidden = !qaytar;
    // Ochiq oyna orqasidagi xabar ko‘rinmaydi va bosilmaydi, shuning uchun u oynaning ichiga o‘tadi
    const joy = document.querySelector("dialog[open]") || document.body;
    if ($("xabar").parentNode !== joy) joy.append($("xabar"));
    $("xabar").hidden = false;
    clearTimeout(xabarVaqt);
    if (muddat) xabarVaqt = setTimeout(xabarYop, muddat);
  }
  function xabarYop() {
    if ($("xabar").matches(":hover, :focus-within")) { xabarVaqt = setTimeout(xabarYop, 2000); return; }
    $("xabar").hidden = true;
    oldingi = null;
  }
  function xabarYashir() { oldingi = null; clearTimeout(xabarVaqt); $("xabar").hidden = true; }
  function saqla() {
    if (!OMBOR.yoz(m)) xabar(t("x_saqlanmadi"), false, 0);
    chiz();
    BULUT.ozgardi();
  }
  /* O‘zgarish qiladi. matn berilsa, "Qaytarish" tugmali xabar chiqadi. */
  function ozgartir(ish, matn) {
    const eski = matn && structuredClone(m);
    ish();
    if (matn) { oldingi = BIRLASH.farq(m, eski); xabar(matn, true); }
    saqla();
  }
  $("xabar-qaytar").addEventListener("click", () => {
    if (!oldingi) return;
    m = BIRLASH.qolla(oldingi, m);   // faqat shu ish qaytadi: orada boshqa qurilmadan kelgani joyida qoladi
    xabarYashir();
    saqla();
    if ($("sozlama").open) sozlamaChiz();
  });

  /* ---------- Vazifalar ---------- */
  const ochiqlar = () => m.vazifalar.filter(v => v.joy === "bugun" && !v.bajarildi);
  const joyBor = () => ochiqlar().length < BUGUN_CHEGARA;
  const soatMatn = d => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const hozir = () => soatMatn(new Date());
  // Vaqti borlar soat bo‘yicha, vaqtsizlar ulardan keyin, yozilgan tartibida
  const vaqtBoyicha = a => [...a].sort((x, y) => (x.vaqt || "99").localeCompare(y.vaqt || "99"));
  /* "9", "930", "9:30", "18.45" → "09:00", "09:30", "18:45". Bo‘sh bo‘lsa null, xato bo‘lsa undefined */
  function vaqtOl(s) {
    s = s.trim();
    if (!s) return null;
    const [, soat, daqiqa = "00"] = s.match(/^(\d{1,2})(?:[:.\s]?(\d{2}))?$/) || [];
    return soat && +soat < 24 && +daqiqa < 60 ? `${soat.padStart(2, "0")}:${daqiqa}` : undefined;
  }
  // Maydondan chiqqanda vaqt bir xil ko‘rinishga keladi: 930 → 09:30
  const vaqtTekis = k => { const v = vaqtOl(k.value); if (v) k.value = v; k.toggleAttribute("aria-invalid", v === undefined); };
  $("v-vaqt").addEventListener("blur", e => vaqtTekis(e.target));

  $("v-forma").addEventListener("submit", e => {
    e.preventDefault();
    const matn = $("v-kirit").value.trim(), vaqt = vaqtOl($("v-vaqt").value);
    if (vaqt === undefined) { xabar(t("v_vaqt_xato")); $("v-vaqt").focus(); $("v-vaqt").select(); return; }
    if (!matn) { $("v-kirit").focus(); return; }
    const joy = joyBor() ? "bugun" : "navbat";
    $("v-kirit").value = $("v-vaqt").value = "";
    $("v-kirit").focus();
    ozgartir(() => m.vazifalar.push({ id: OMBOR.id(), matn, vaqt, joy, kun: bugun, bajarildi: null, soat: null }));
    if (joy === "navbat") xabar(t("v_navbatga", BUGUN_CHEGARA));
  });

  function tahrirForma(v) {
    const k = el("input", { type: "text", maxlength: 140, "aria-label": t("v_matni") });
    const s = el("input", { type: "text", sinf: "vaqt-kirit", maxlength: 5, inputmode: "numeric", placeholder: t("v_vaqt"), "aria-label": t("v_vaqt_l") });
    k.value = v.matn; s.value = v.vaqt || "";
    s.addEventListener("blur", () => vaqtTekis(s));
    let tugadi = false;
    const yop = saqlansin => {
      if (tugadi) return;
      const matn = k.value.trim(), vaqt = vaqtOl(s.value);
      tugadi = true; tahrir = null;
      if (saqlansin && vaqt === undefined) xabar(t("v_vaqt_xato"));
      const yangiVaqt = vaqt === undefined ? v.vaqt : vaqt;
      if (saqlansin && matn && (matn !== v.matn || yangiVaqt !== v.vaqt)) ozgartir(() => { const x = m.vazifalar.find(z => z.id === v.id); if (x) { x.matn = matn; x.vaqt = yangiVaqt; } }); else chiz();
    };
    const quti = el("div", { sinf: "tahrirda" }, s, k);
    quti.addEventListener("keydown", e => { if (e.key === "Enter") yop(true); if (e.key === "Escape") yop(false); });
    // Matndan vaqtga o‘tganda tahrir yopilmaydi, faqat ikkalasidan chiqilganda yopiladi
    quti.addEventListener("focusout", e => { if (!quti.contains(e.relatedTarget)) yop(true); });
    requestAnimationFrame(() => { k.focus(); k.select(); });
    return quti;
  }

  function vazifaQator(v) {
    const navbatda = v.joy === "navbat", otdi = !v.bajarildi && !navbatda && v.vaqt && v.vaqt < hozir();
    const li = el("li", { sinf: [v.bajarildi && "bajarilgan", v.vaqt && "vaqtli", otdi && "otdi"].filter(Boolean).join(" ") });
    li.append(el("button", {
      type: "button", sinf: "belgila", "aria-pressed": String(!!v.bajarildi), "data-fok": "b" + v.id,
      "aria-label": t("v_bajarildi_l", v.matn),
      bos: () => {
        kunTekshir();   // yarim tundan keyin birinchi bosishda ham kun va soat bir-biriga mos tushsin
        ozgartir(() => {
          if (v.bajarildi) { v.joy = joyBor() ? "bugun" : "navbat"; v.bajarildi = v.soat = null; return; }
          if (navbatda) { v.joy = "bugun"; v.kun = bugun; }
          v.bajarildi = bugun;
          v.soat = hozir();
        });
      }
    }, ikonka("belgi")));

    if (tahrir === v.id) { li.append(tahrirForma(v)); return li; }
    const kecha = !v.bajarildi && !navbatda ? farq(v.kun, bugun) : 0;
    const izoh = [kecha === 1 ? t("v_kechadan") : kecha > 1 ? t("v_kundan", kecha) : null, otdi ? t("v_otdi") : null].filter(Boolean).join(", ");
    li.append(el("button", { type: "button", sinf: "ish-matn", title: t("v_ozgartir"), "data-fok": "m" + v.id, bos: () => { tahrir = v.id; vazifaChiz(); } },
      v.vaqt ? el("b", { sinf: "vaqt" }, v.vaqt) : null, v.vaqt ? " " : null, el("span", {}, v.matn), izoh ? el("small", {}, izoh) : null));
    const kochir = t(navbatda ? "v_bugunga" : "v_navbatga_qaytar");
    if (!v.bajarildi) li.append(el("button", {
      type: "button", sinf: "ikonka", "data-fok": "j" + v.id,
      "aria-label": `${kochir}: ${v.matn}`, title: kochir,
      bos: () => {
        if (navbatda && !joyBor()) { xabar(t("v_toldi", BUGUN_CHEGARA)); return; }
        ozgartir(() => { v.joy = navbatda ? "bugun" : "navbat"; v.kun = bugun; });
      }
    }, ikonka(navbatda ? "tepa" : "past")));
    li.append(el("button", {
      type: "button", sinf: "ikonka", "aria-label": t("ochir_l", v.matn), title: t("ochirish"),
      bos: () => ozgartir(() => { m.vazifalar = m.vazifalar.filter(x => x.id !== v.id); }, t(v.bajarildi ? "v_ochdi_tarix" : "v_ochdi"))
    }, ikonka("ochir")));
    return li;
  }

  function vazifaChiz() {
    const ochiq = vaqtBoyicha(ochiqlar()), bajarilgan = vaqtBoyicha(m.vazifalar.filter(v => v.bajarildi === bugun)), navbat = m.vazifalar.filter(v => v.joy === "navbat" && !v.bajarildi);
    // Bo‘sh joylar bitta qatorda ko‘rinadi: kuniga 5 ta ish
    const bor = ochiq.length + bajarilgan.length, qoldi = BUGUN_CHEGARA - bor;
    const joy = qoldi > 0 ? [el("li", { sinf: "joy" }, el("b", { "aria-hidden": "true" }, String(bor + 1)), el("span", {}, bor ? t("v_joy", qoldi) : t("v_muhim")))] : [];
    almashtir($("v-bugun"), [...ochiq.map(vazifaQator), ...bajarilgan.map(vazifaQator), ...joy]);
    $("v-navbat-quti").hidden = !navbat.length;
    $("v-navbat-son").textContent = navbat.length;
    almashtir($("v-navbat"), navbat.map(vazifaQator));
  }

  /* ---------- Vazifalar tarixi ---------- */
  const tarix = $("tarix"), TARIX_KUN = 30;
  let tarixKun = TARIX_KUN;   // nechta kun ko‘rsatiladi, tugma bosilsa ortadi
  function tarixSana(k) {
    const d = farq(k, bugun), yil = k.slice(0, 4) === bugun.slice(0, 4) ? 0 : +k.slice(0, 4);
    return d === 0 || d === 1 ? `${bosh(t(d ? "kecha" : "bugun"))}, ${sanaMatn(k)}` : `${sanaMatn(k, yil)}, ${kunNomi(k)}`;
  }
  // Eng yangisi tepada. Soati yozilmagan eski ishlar o‘z kunining oxirida turadi
  function tarixChiz() {
    const kunlar = new Map();
    for (const v of m.vazifalar.filter(x => x.bajarildi).sort((a, b) => b.bajarildi.localeCompare(a.bajarildi) || (b.soat || "").localeCompare(a.soat || ""))) {
      if (!kunlar.has(v.bajarildi)) kunlar.set(v.bajarildi, []);
      kunlar.get(v.bajarildi).push(v);
    }
    $("t-royxat").replaceChildren(...[...kunlar].slice(0, tarixKun).map(([k, ishlar]) => el("section", {},
      el("div", { sinf: "t-kun" }, el("h3", {}, tarixSana(k)), el("p", {}, t("t_soni", ishlar.length))),
      el("ul", {}, ...ishlar.map(v => el("li", {},
        v.soat ? el("time", { datetime: `${k}T${v.soat}` }, v.soat) : el("span", { sinf: "soatsiz", title: t("t_soatsiz") }, "–"),
        el("p", {}, v.matn, v.vaqt ? el("small", {}, t("t_rejada", v.vaqt)) : null)))))));
    $("t-bosh").hidden = kunlar.size > 0;
    $("t-yana").hidden = kunlar.size <= tarixKun;
  }
  $("tarix-och").addEventListener("click", () => { tarixKun = TARIX_KUN; tarixChiz(); tarix.showModal(); tarix.scrollTop = 0; });
  $("tarix-yop").addEventListener("click", () => tarix.close());
  $("t-yana").addEventListener("click", () => { tarixKun += TARIX_KUN; tarixChiz(); });

  /* ---------- Odatlar ---------- */
  const belgilangan = (k, oid) => !!m.belgilar[k]?.includes(oid);
  // Taxtada tanlangan kungacha sanaladi, undan keyingi kunlar qo‘shilmaydi: shunda bitta belgi sonni doim bittaga o‘zgartiradi
  function ketmaKet(oid) {
    let k = belgilangan(tanlanganKun, oid) ? tanlanganKun : surilgan(tanlanganKun, -1), n = 0;
    while (belgilangan(k, oid)) { n++; k = surilgan(k, -1); }
    return n;
  }
  function kunUlushi(k) {
    // Odatlar boshlanishidan oldingi kun to‘ldirilsa, birinchi kundagi odatlar bo‘yicha hisoblanadi
    const ilk = m.odatlar.reduce((a, o) => (o.boshi < a ? o.boshi : a), bugun), chek = k < ilk ? ilk : k;
    const bor = m.odatlar.filter(o => o.boshi <= chek || belgilangan(k, o.id));
    const qilingan = bor.filter(o => belgilangan(k, o.id)).length;
    return { bor: bor.length, qilingan, ulush: bor.length ? qilingan / bor.length : 0 };
  }
  // Ketma-ket kunlar yig‘ilgani sari dona kattalashadi: piyoda, ot, fil, rux, farzin
  const DONALAR = [[0, "d-1"], [3, "p-ot"], [7, "d-3"], [14, "d-4"], [30, "d-5"]];
  function dona(n) {
    const i = DONALAR.findLastIndex(d => n >= d[0]), k = DONALAR[i + 1];
    return { rasm: DONALAR[i][1], keyingi: k ? t("o_keyingi", i + 1, k[0] - n) : t("o_eng") };
  }
  function donaRasm(id) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), u = document.createElementNS("http://www.w3.org/2000/svg", "use");
    s.setAttribute("class", "dona"); s.setAttribute("viewBox", "0 0 45 45"); s.setAttribute("aria-hidden", "true"); u.setAttribute("href", "#" + id); s.append(u);
    return s;
  }
  function odatBos(o) {
    ozgartir(() => {
      const b = new Set(m.belgilar[tanlanganKun] || []);
      if (b.has(o.id)) b.delete(o.id); else b.add(o.id);
      if (b.size) m.belgilar[tanlanganKun] = [...b]; else delete m.belgilar[tanlanganKun];
    });
  }
  function kunTanla(k, fokus) {
    tanlanganKun = k;
    odatChiz();
    if (fokus) $("o-taxta").querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  }

  function odatChiz() {
    const bugunmi = tanlanganKun === bugun;
    $("o-kun").textContent = bugunmi ? t("bugun") : `${sanaMatn(tanlanganKun)}, ${kunNomi(tanlanganKun)}`;
    $("o-bugun").hidden = bugunmi;
    almashtir($("o-royxat"), m.odatlar.length ? m.odatlar.map(o => {
      const n = ketmaKet(o.id), d = dona(n);
      return el("button", { type: "button", sinf: "odat", "aria-pressed": String(belgilangan(tanlanganKun, o.id)), "data-fok": o.id, title: n > 1 ? t("o_ketma", n) : null, bos: () => odatBos(o) },
        el("span", { sinf: "quti", "aria-hidden": "true" }, ikonka("belgi")),
        donaRasm(d.rasm),
        el("span", {}, nomi(o.nom), el("small", {}, t("o_kun", n)), el("small", { sinf: "keyingi" }, d.keyingi)));
    }) : [el("p", { sinf: "izoh" }, t("o_yoq"))]);

    // 7 qator (hafta kunlari) × 8 ustun (haftalar), oxirgi ustun shu hafta
    const boshi = surilgan(bugun, -haftaKuni(bugun) - 7 * (HAFTA - 1));
    const bolalar = [...t("qisqa").map(q => el("span", { "aria-hidden": "true" }, q)), el("span")];
    let oldOy = -1;
    for (let h = 0; h < HAFTA; h++) {
      for (let q = 0; q < 7; q++) {
        const k = surilgan(boshi, h * 7 + q);
        if (k > bugun) { bolalar.push(el("i", { sinf: "kelgusi", "aria-hidden": "true" })); continue; }
        const u = kunUlushi(k), b = el("button", {
          type: "button", sinf: "kun" + ((h + q) % 2 ? " och" : "") + (k === bugun ? " bugungi" : ""), "data-k": k, "data-u": u.qilingan ? u.qilingan : null,
          tabindex: k === tanlanganKun ? 0 : -1, "aria-pressed": String(k === tanlanganKun), "data-fok": k,
          "aria-label": t("o_katak", sanaMatn(k), kunNomi(k), u.bor, u.qilingan), title: `${sanaMatn(k)}: ${u.qilingan}/${u.bor}`,
          bos: () => kunTanla(k)
        });
        b.style.setProperty("--u", u.ulush.toFixed(2));
        bolalar.push(b);
      }
      const oy = sanaga(surilgan(boshi, h * 7)).getMonth();
      bolalar.push(el("span", { sinf: "oy", "aria-hidden": "true" }, oy !== oldOy ? t("oylar")[oy].slice(0, 3) : ""));
      oldOy = oy;
    }
    almashtir($("o-taxta"), bolalar);
  }
  $("o-bugun").addEventListener("click", () => kunTanla(bugun, true));
  $("o-taxta").addEventListener("keydown", e => {
    const n = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }[e.key];
    if (!n || !e.target.dataset.k) return;
    e.preventDefault();
    const k = surilgan(e.target.dataset.k, n);
    if (k <= bugun && k >= surilgan(bugun, -haftaKuni(bugun) - 7 * (HAFTA - 1))) kunTanla(k, true);
  });

  /* ---------- Moliya ---------- */
  const tur = () => document.querySelector('input[name="tur"]:checked').value;
  const summaK = $("m-summa"), yordam = $("m-yordam");
  const raqam = s => s.replace(/\D/g, "").replace(/^0+/, "").slice(0, 12);

  summaK.addEventListener("input", () => {
    // Kursor o‘zidan oldingi raqamlar soniga qarab joyida qoladi
    const oldin = summaK.value.slice(0, summaK.selectionStart).replace(/\D/g, "").length;
    const r = raqam(summaK.value);
    summaK.value = r ? son(+r) : "";
    let i = 0;
    for (let n = 0; i < summaK.value.length && n < oldin; i++) if (/\d/.test(summaK.value[i])) n++;
    summaK.setSelectionRange(i, i);
    yordamQoy();
  });
  function yordamQoy(kalit) { yordam.dataset.i = kalit || "m_yordam"; yordam.textContent = t(yordam.dataset.i); yordam.classList.toggle("xato", !!kalit); }
  $("m-ming").addEventListener("click", () => {
    const r = raqam(summaK.value);
    if (r && r.length <= 9) summaK.value = son(+(r + "000"));
    summaK.focus();
  });
  $("m-forma").addEventListener("submit", e => {
    e.preventDefault();
    if (!raqam(summaK.value)) { yordamQoy("m_avval"); summaK.focus(); return; }
    yordamQoy("m_endi");
    $("m-turkumlar").querySelector("button")?.focus();
  });
  document.querySelectorAll('input[name="tur"]').forEach(r => r.addEventListener("change", turkumChiz));

  function yozuvQosh(turkum) {
    const summa = +raqam(summaK.value), turi = tur();
    if (!summa) { yordamQoy("m_avval"); summaK.focus(); return; }
    summaK.value = "";
    yordamQoy();
    oySurish = 0;
    ozgartir(() => m.pul.push({ id: OMBOR.id(), tur: turi, summa, turkum, kun: bugun }), `${t(turi)}: ${son(summa)} ${t("som")}, ${nomi(turkum)}.`);
  }
  function turkumChiz() {
    almashtir($("m-turkumlar"), m.turkumlar[tur()].map(k => el("button", { type: "button", sinf: "tugma toq", "data-fok": k, bos: () => yozuvQosh(k) }, nomi(k))));
  }

  function moliyaChiz() {
    const d = sanaga(bugun), oy = new Date(d.getFullYear(), d.getMonth() + oySurish, 1), oyK = kunK(oy).slice(0, 7), shuOy = oySurish === 0;
    const yil = oy.getFullYear() === d.getFullYear() ? "" : ` ${oy.getFullYear()}`;
    $("m-oy").textContent = bosh(t("oylar")[oy.getMonth()]) + yil;
    $("m-keyin").disabled = shuOy;
    $("m-oldin").disabled = !m.pul.some(p => p.kun.slice(0, 7) < oyK);
    $("m-forma").hidden = !shuOy;

    const yozuvlar = m.pul.filter(p => p.kun.startsWith(oyK));
    const yig = (a, turi) => a.filter(p => p.tur === turi).reduce((s, p) => s + p.summa, 0);
    const kirim = yig(yozuvlar, "kirim"), chiqim = yig(yozuvlar, "chiqim"), qoldi = kirim - chiqim;
    const kunlar = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1;
    const katta = n => $("m-katta").replaceChildren(pul(n) + " ", el("small", {}, t("som")));
    if (kirim) {
      $("m-nom").textContent = t(shuOy ? "m_qoldi" : "m_ortdi");
      katta(qoldi);
      $("m-izoh").textContent = !shuOy ? "" : qoldi < 0 ? t("m_oshdi") : kunlar === 1 ? t("m_oxirgi") : t("m_kuniga", kunlar, son(Math.floor(qoldi / kunlar)));
    } else {
      $("m-nom").textContent = t(shuOy ? "m_sarf" : "m_sarf_osha");
      katta(chiqim);
      $("m-izoh").textContent = shuOy ? t("m_kirim_yoz") : "";
    }
    const jami = [[shuOy ? bosh(t("bugun")) : null, yig(yozuvlar.filter(p => p.kun === bugun), "chiqim")], [t("chiqim"), chiqim], [t("kirim"), kirim]].filter(x => x[0]);
    $("m-jami").replaceChildren(...jami.map(([n, s]) => el("div", {}, el("dt", {}, n), el("dd", {}, son(s)))));

    const ulush = {};
    for (const p of yozuvlar) if (p.tur === "chiqim") ulush[p.turkum] = (ulush[p.turkum] || 0) + p.summa;
    const saralangan = Object.entries(ulush).sort((a, b) => b[1] - a[1]);
    $("m-ulush-quti").hidden = !saralangan.length;
    $("m-ulush").replaceChildren(...saralangan.map(([n, s]) => {
      const i = el("i", { "aria-hidden": "true" });
      i.style.setProperty("--u", (s / chiqim).toFixed(3));
      return el("li", {}, el("span", {}, nomi(n)), el("b", {}, son(s)), i);
    }));

    kunlarChiz(yozuvlar.filter(p => p.tur === "chiqim"), oyK);

    const teskari = yozuvlar.map((p, i) => [p, i]).sort((a, b) => b[0].kun.localeCompare(a[0].kun) || b[1] - a[1]).map(x => x[0]);
    $("m-royxat-quti").hidden = !teskari.length;
    $("m-royxat").replaceChildren(...(hammasi ? teskari : teskari.slice(0, 5)).map(p => el("li", {},
      el("span", {}, nomi(p.turkum), el("small", {}, p.kun === bugun ? t("bugun") : p.kun === surilgan(bugun, -1) ? t("kecha") : sanaMatn(p.kun))),
      el("b", {}, (p.tur === "kirim" ? "+" : "−") + son(p.summa)),
      el("button", { type: "button", sinf: "ikonka", title: t("ochirish"), "aria-label": t("ochir_l", `${nomi(p.turkum)}, ${son(p.summa)} ${t("som")}`), bos: () => ozgartir(() => { m.pul = m.pul.filter(x => x.id !== p.id); }, t("m_ochdi")) }, ikonka("ochir")))));
    $("m-hammasi").hidden = teskari.length <= 5;
    $("m-hammasi").textContent = hammasi ? t("m_kamroq") : t("m_hammasi", teskari.length);
  }
  // Kunlik chiqim ustunlari. Aniq raqam ustun ustiga borganda yoki bosilganda pastda chiqadi
  let kunlarIzoh = "";
  function kunlarChiz(chiqimlar, oyK) {
    const [y, o] = oyK.split("-").map(Number), soni = new Date(y, o, 0).getDate(), kun = Array(soni).fill(0);
    for (const p of chiqimlar) kun[+p.kun.slice(8) - 1] += p.summa;
    const eng = Math.max(...kun), nom = i => t("sana", i + 1, o - 1);
    $("m-kunlar-quti").hidden = !eng;
    kunlarIzoh = eng ? t("m_kop", nom(kun.indexOf(eng)), son(eng)) : "";
    $("m-kunlar-izoh").textContent = kunlarIzoh;
    $("m-kunlar").replaceChildren(...kun.map((s, i) => {
      const k = `${oyK}-${String(i + 1).padStart(2, "0")}`;
      const u = el("i", { sinf: k === bugun ? "bugungi" : k > bugun ? "kelasi" : "", "data-izoh": `${nom(i)}: ${s ? `${son(s)} ${t("som")}` : t("m_yoq")}`, "data-belgi": [0, 9, 19, soni - 1].includes(i) ? i + 1 : null }, el("b"));
      u.style.setProperty("--u", eng ? (s / eng).toFixed(3) : 0);
      return u;
    }));
  }
  for (const h of ["pointerover", "click"]) $("m-kunlar").addEventListener(h, e => { const i = e.target.closest("i"); if (i) $("m-kunlar-izoh").textContent = i.dataset.izoh; });
  $("m-kunlar").addEventListener("pointerleave", e => { if (e.pointerType === "mouse") $("m-kunlar-izoh").textContent = kunlarIzoh; });
  $("m-hammasi").addEventListener("click", () => { hammasi = !hammasi; moliyaChiz(); });
  $("m-oldin").addEventListener("click", () => { oySurish--; hammasi = false; moliyaChiz(); });
  $("m-keyin").addEventListener("click", () => { if (oySurish < 0) oySurish++; hammasi = false; moliyaChiz(); });

  /* ---------- Sozlamalar ---------- */
  const soz = $("sozlama");
  function sozlamaOch() { sozlamaChiz(); rejimChiz(); BULUT.tayyorla(); soz.showModal(); }
  $("sozlama-och").addEventListener("click", sozlamaOch);
  $("sozlama-yop").addEventListener("click", () => soz.close());
  for (const d of [soz, tarix]) d.addEventListener("click", e => { if (e.target === d) d.close(); });   // chetini bossa yopiladi
  for (const d of [soz, tarix, $("rasm"), $("ism-oyna")]) d.addEventListener("close", () => document.body.append($("xabar")));
  soz.addEventListener("close", () => { tiklanadigan = null; $("z-tasdiq").hidden = $("b-tasdiq").hidden = true; });

  function tahrirQator(qiymat, nom, saqlash, ochirish) {
    const k = el("input", { type: "text", maxlength: 24, "aria-label": nom });
    k.value = qiymat;
    k.addEventListener("change", () => {
      const y = k.value.trim();
      if (!y || saqlash(y) === false) k.value = qiymat; else qiymat = y;
    });
    k.addEventListener("keydown", e => { if (e.key === "Enter") k.blur(); });
    return el("li", {}, k, el("button", { type: "button", sinf: "ikonka", "aria-label": t("ochir_l", qiymat), title: t("ochirish"), bos: ochirish }, ikonka("ochir")));
  }
  // Saqlangan nomi ham, ekranda ko‘ringani ham band hisoblanadi
  const turkumBor = (turi, y, ozi) => m.turkumlar[turi].some(x => x !== ozi && (x === y || nomi(x) === y));
  function sozlamaChiz() {
    $("s-odatlar").replaceChildren(...m.odatlar.map(o => tahrirQator(nomi(o.nom), t("s_odat_nomi"),
      y => ozgartir(() => { const x = m.odatlar.find(z => z.id === o.id); if (x) x.nom = y; }),   // orada boshqa qurilmadan yangi holat kelgan bo‘lishi mumkin
      () => { ozgartir(() => { m.odatlar = m.odatlar.filter(x => x.id !== o.id); }, t("s_odat_ochdi", nomi(o.nom))); sozlamaChiz(); })));
    for (const turi of ["chiqim", "kirim"]) $("s-" + turi).replaceChildren(...m.turkumlar[turi].map(nom => {
      let hozir = nom;
      return tahrirQator(nomi(nom), t("s_turkum_nomi"), y => {
        if (y === hozir) return;
        if (turkumBor(turi, y, hozir)) { xabar(t("s_turkum_bor", y)); return false; }
        ozgartir(() => {
          m.turkumlar[turi] = m.turkumlar[turi].map(x => (x === hozir ? y : x));
          for (const p of m.pul) if (p.tur === turi && p.turkum === hozir) p.turkum = y;
        });
        hozir = y;
      }, () => {
        if (m.turkumlar[turi].length === 1) { xabar(t("s_bitta")); return; }
        ozgartir(() => { m.turkumlar[turi] = m.turkumlar[turi].filter(x => x !== hozir); }, t("s_turkum_ochdi", nomi(hozir)));
        sozlamaChiz();
      });
    }));
  }
  document.querySelectorAll("[data-qosh]").forEach(b => b.addEventListener("click", () => {
    const turi = b.dataset.qosh, odat = turi === "odat", bor = odat ? m.odatlar.map(o => o.nom) : m.turkumlar[turi];
    if (bor.length >= (odat ? ODAT_CHEGARA : TURKUM_CHEGARA)) { xabar(t("s_chegara", odat ? ODAT_CHEGARA : TURKUM_CHEGARA)); return; }
    const asos = t(odat ? "s_yangi_odat" : "s_yangi_turkum");
    let nom = asos;
    for (let i = 2; bor.includes(nom); i++) nom = `${asos} ${i}`;
    ozgartir(() => { if (odat) m.odatlar.push({ id: OMBOR.id(), nom, boshi: bugun }); else m.turkumlar[turi].push(nom); });
    sozlamaChiz();
    const k = $(odat ? "s-odatlar" : "s-" + turi).lastElementChild.querySelector("input");
    k.focus(); k.select();
  }));

  /* ---------- Til ---------- */
  document.querySelectorAll('input[name="til"]').forEach(r => r.addEventListener("change", () => { xabarYashir(); tilniQoy(r.value); }));
  // Sahifada turgan matnlarni til.js qo‘yadi, kod chizadiganlari shu yerda qayta chiziladi
  document.addEventListener("til", () => {
    if (globalThis.NAMUNA) NAMUNA.tarjima(m);
    document.querySelector(`input[name="til"][value="${til}"]`).checked = true;
    rejimChiz();
    ilovaChiz();
    bulutChiz();
    chiz();
    if (soz.open) { sozlamaChiz(); tiklashChiz(); }
  });

  /* ---------- Kunduzgi va tungi rejim ---------- */
  function rejimChiz() {
    const tun = REJIM.hisob() === "tun", nom = t(tun ? "r_kunduzga" : "r_tunga"), b = $("rejim-tugma");
    b.title = nom;
    b.setAttribute("aria-label", nom);
    b.querySelector("use").setAttribute("href", tun ? "#p-quyosh" : "#p-oy");   // bosilsa nima yonishi ko‘rinadi
    document.querySelector(`input[name="rejim"][value="${REJIM.tur}"]`).checked = true;
    const q = REJIM.quyosh(Date.now());
    $("r-izoh").textContent = REJIM.tur === "avto"
      ? t("r_izoh_avto", REJIM.soat(q.chiqish), REJIM.soat(q.botish))
      : t("r_izoh_qol");
  }
  $("rejim-tugma").addEventListener("click", () => {
    const tun = REJIM.almashtir() === "tun";
    if (REJIM.tur !== "avto" || oldingi) return;   // “Qaytarish” turgan xabar yopilib ketmasin
    const k = REJIM.keyingi()[tun ? "chiqish" : "botish"];
    xabar(t(tun ? "r_tun_yondi" : "r_kunduz_yondi", kunK(new Date(k)) === kunK(), REJIM.soat(k)));
  });
  document.querySelectorAll('input[name="rejim"]').forEach(r => r.addEventListener("change", () => {
    REJIM.tanla(r.value);
    rejimChiz();
    if (!oldingi) $("xabar").hidden = true;   // “ertaga o‘zi o‘tadi” degan xabar endi to‘g‘ri emas
  }));
  addEventListener("rejim", rejimChiz);

  /* ---------- Ilova qilib o‘rnatish ---------- */
  const ilovaOyna = matchMedia("(display-mode: standalone)");
  const ILOVA = ilovaOyna.matches || navigator.standalone === true;   // panel o‘rnatilgan belgisidan ochilgan
  const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  let taklif = null;   // brauzer o‘rnatishga tayyor bo‘lsa, uning oynasi shu orqali ochiladi
  function ilovaChiz() {
    $("i-qism").hidden = ILOVA || ilovaOyna.matches;
    $("i-tugmalar").hidden = !taklif;
    $("i-matn").textContent = t(taklif ? "i_tayyor" : IOS ? "i_ios" : "i_menyu");
  }
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); taklif = e; ilovaChiz(); });
  addEventListener("appinstalled", () => { taklif = null; ilovaChiz(); xabar(t("i_ornatildi")); });
  ilovaOyna.addEventListener("change", ilovaChiz);
  $("i-ornat").addEventListener("click", async () => {
    const bu = taklif;
    if (!bu) return;
    taklif = null;   // bitta taklif bir marta ishlaydi, rad etilsa brauzer yangisini beradi
    try { await bu.prompt(); await bu.userChoice; } catch { /* brauzer oynani ochmadi: pastda menyu yo‘li aytiladi */ }
    ilovaChiz();
  });
  $("i-kir-tugma").addEventListener("click", () => $("b-kir").click());

  /* ---------- Qurilmalarni birlashtirish ---------- */
  const BULUT_XATO = { "permission-denied": "b_xato_ruxsat", "resource-exhausted": "b_xato_chegara" };
  const KIRISH_XATO = {
    "auth/popup-blocked": "b_kir_tosildi", "auth/network-request-failed": "b_kir_tarmoq", "auth/unauthorized-domain": "b_kir_manzil",
    "auth/popup-closed-by-user": null, "auth/cancelled-popup-request": null   // foydalanuvchi o‘zi yopgan
  };
  let bulutHolat = null, kirmoqda = 0, urinish = 0, kirishVaqt = 0;
  function bulutChiz() {
    const h = BULUT.holat(), v = BULUT.vaqt;
    $("b-qism").hidden = !BULUT.bor;
    $("b-matn").textContent = h === "tayyor" ? t("b_tayyor", v && soatMatn(v))
      : h === "tarmoqsiz" ? t("b_tarmoqsiz", BULUT.fonBor)
      : t(h === "xato" ? BULUT_XATO[BULUT.xato] || "b_xato" : `b_${h}`);   // b_chiqqan, b_ulanmoqda, b_yuborilmoqda
    $("b-kim").textContent = BULUT.kim;
    $("b-kir").hidden = h !== "chiqqan";
    $("b-chiq").hidden = h === "chiqqan";
    $("b-qayta").hidden = h !== "xato";
    $("b-ochir").disabled = h !== "tayyor";   // bazaga yetib bormagan yozuv o‘chib ketmasin
    $("b-ochir-izoh").hidden = h === "tayyor";
    if (h === "chiqqan") $("b-tasdiq").hidden = true;
    $("sozlama-och").dataset.bulut = h;
    $("sozlama-och").title = h === "xato" ? t("b_nuqta_xato") : h === "tarmoqsiz" ? t("b_nuqta_tarmoqsiz") : "";
    $("z-izoh").textContent = t(h === "chiqqan" ? "z_izoh_yolgiz" : "z_izoh");
    if (h === "chiqqan") RASM.havola(PROFIL_SAYTI, "rs_profil"); else RASM.havola(`${PROFIL_SAYTI}#rasm`, "rs_saytda");   // saytdagi rasmni faqat egasi almashtiradi
    if (kirmoqda && h !== "chiqqan") clearTimeout(kirishVaqt);
    if (kirmoqda && h === "tayyor") { kirmoqda = 0; xabar(t("b_birlashdi")); }
    if (bulutHolat !== h) { bulutHolat = h; tepaChiz(); }
  }
  $("b-kir").addEventListener("click", async () => {
    const men = kirmoqda = ++urinish;
    if (ILOVA && IOS) kirishKut(60000);
    try { await BULUT.kir(); } catch (x) {
      if (men !== kirmoqda) return;   // tugma yana bosilgan, oldingi urinish bekor bo‘lgan
      kirmoqda = 0;
      clearTimeout(kirishVaqt);
      const kalit = x?.code in KIRISH_XATO ? KIRISH_XATO[x.code] : "b_kir_xato";
      if (kalit) xabar(t(kalit), false, 10000);
    }
  });
  /* iPhone’da ilova ichidan ochilgan Google oynasi yopilganini Firebase bilmaydi, shuning uchun uni o‘zimiz kutamiz */
  function kirishKut(muddat) {
    clearTimeout(kirishVaqt);
    kirishVaqt = setTimeout(() => {
      if (!kirmoqda || BULUT.holat() !== "chiqqan") return;
      kirmoqda = 0;
      xabar(t("b_kir_tugamadi"), false, 20000);
    }, muddat);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && kirmoqda && ILOVA && IOS) kirishKut(12000); });
  $("b-qayta").addEventListener("click", () => BULUT.qayta());
  $("b-chiq").addEventListener("click", () => { $("b-tasdiq").hidden = false; $("b-qolsin").focus(); });
  $("b-bekor").addEventListener("click", () => { $("b-tasdiq").hidden = true; $("b-chiq").focus(); });
  $("b-qolsin").addEventListener("click", async () => { await BULUT.chiq(); xabar(t("b_chiqdi")); });
  $("b-ochir").addEventListener("click", async () => {
    if (BULUT.holat() !== "tayyor") return;
    await BULUT.chiq();
    OMBOR.ochir();
    location.reload();
  });
  $("b-tez").addEventListener("click", () => { sozlamaOch(); $("b-kir").focus(); });
  addEventListener("bulut", bulutChiz);

  /* Bazadan birlashgan holat keldi. Yozilayotgan narsa ustidan chizilmaydi, false qaytsa keyinroq yana keladi */
  const yozmoqda = () => { const f = document.activeElement; return !!(tahrir || tiklanadigan || (soz.open && soz.contains(f) && f.type === "text")); };
  function bulutdan(n) {
    if (yozmoqda()) return false;
    m = n;
    OMBOR.yoz(m);
    chiz();
    if (soz.open) sozlamaChiz();
    return true;
  }

  /* ---------- Boshqa oyna ---------- */
  OMBOR.almashsa(() => {
    if ($("oyna").open) return;
    BULUT.toxta();
    for (const d of document.querySelectorAll("dialog[open]")) d.close();
    $("oyna").showModal();
  });
  $("oyna").addEventListener("cancel", e => e.preventDefault());
  $("oyna-shu").addEventListener("click", () => location.reload());
  addEventListener("pageshow", e => { if (e.persisted) location.reload(); });   // “orqaga” bilan qaytilgan eski sahifa

  /* ---------- Zaxira nusxa ---------- */
  const borMi = () => m.vazifalar.length > 0 || m.pul.length > 0 || Object.keys(m.belgilar).length > 0;
  function nusxaOl() {
    ozgartir(() => { m.zaxira = bugun; });
    const u = URL.createObjectURL(new Blob([JSON.stringify(m, null, 1)], { type: "application/json" }));
    const a = el("a", { href: u, download: `dashme-zaxira-${bugun}.json` });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 5000);
    xabar(t("z_olindi"));
  }
  $("z-ol").addEventListener("click", nusxaOl);
  $("z-tez").addEventListener("click", nusxaOl);
  let tiklanadigan = null;
  function tiklashChiz() {
    const n = tiklanadigan;
    $("z-matn").textContent = n ? t("z_faylda", n.vazifalar.length, n.odatlar.length, n.pul.length, BULUT.holat() !== "chiqqan") : t("z_buzuq");
  }
  $("z-fayl").addEventListener("change", async e => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    let n = null;
    try { n = OMBOR.tozala(JSON.parse(await f.text())); } catch { /* pastda aytiladi */ }
    tiklanadigan = n;
    $("z-ha").hidden = !n;
    tiklashChiz();
    $("z-tasdiq").hidden = false;
    $(n ? "z-ha" : "z-yoq").focus();
  });
  $("z-yoq").addEventListener("click", () => { tiklanadigan = null; $("z-tasdiq").hidden = true; });
  $("z-ha").addEventListener("click", () => {
    if (!tiklanadigan) return;
    const n = tiklanadigan;
    for (const k of ["rasm", "ism", "familiya"]) n[k] ??= m[k];   // eski nusxada bular yo‘q: hozirgisi qoladi
    ozgartir(() => { m = n; }, t("z_tiklandi"));
    turkumChiz();
    soz.close();
  });

  /* ---------- Panel rasmi ---------- */
  RASM.boshla(r => ozgartir(() => { m.rasm = r; }, t(r ? "rs_almashdi" : "rs_qaytdi")));

  /* ---------- Ism va familiya ----------
     O‘zgartirilmagan bo‘lsa, panel tilidagi yozilishi turadi. Qo‘lda yozilgani hamma tilda bir xil ko‘rinadi */
  const ISM = ["ism", "familiya"], ismOyna = $("ism-oyna");
  let ochilgandagi = {};
  function ismChiz() {
    const toliq = ISM.map(k => m[k] ?? t(k)).filter(Boolean).join(" ");
    $("ism").textContent = toliq;
    $("ism-och").title = t("is_och");
    $("ism-och").setAttribute("aria-label", `${toliq}. ${t("is_och")}`);
  }
  $("ism-och").addEventListener("click", () => {
    for (const k of ISM) $("is-" + k).value = ochilgandagi[k] = m[k] ?? t(k);
    $("is-xato").textContent = "";
    ismOyna.showModal();
    $("is-ism").select();
  });
  $("is-bekor").addEventListener("click", () => ismOyna.close());
  $("is-ism").addEventListener("input", () => { $("is-xato").textContent = ""; });
  $("is-forma").addEventListener("submit", e => {
    e.preventDefault();
    const y = Object.fromEntries(ISM.map(k => [k, $("is-" + k).value.trim().replace(/\s+/g, " ")]));
    if (!y.ism) { $("is-xato").textContent = t("is_bosh"); $("is-ism").focus(); return; }
    ismOyna.close();
    const yangi = ISM.filter(k => y[k] !== ochilgandagi[k]);   // tegilmagani yozilmaydi: uni boshqa qurilma o‘zgartirgan bo‘lishi mumkin
    if (yangi.length) ozgartir(() => { for (const k of yangi) m[k] = y[k] === t(k) ? null : y[k]; }, t("is_almashdi"));
  });

  /* ---------- Umumiy ---------- */
  function tepaChiz() {
    $("sana").textContent = `${bosh(kunNomi(bugun))}, ${sanaMatn(bugun)}`;
    const ish = ochiqlar().length, bajarilgan = m.vazifalar.some(v => v.bajarildi === bugun);
    const odat = m.odatlar.filter(o => !belgilangan(bugun, o.id)).length;
    const keyingi = vaqtBoyicha(ochiqlar()).find(v => v.vaqt && v.vaqt >= hozir());
    $("kun-holati").textContent = ish || odat ? t("kun_holati", ish, odat, keyingi?.vaqt) : bajarilgan || m.odatlar.length ? t("reja_bajarildi") : "";
    const kun = m.zaxira ? farq(m.zaxira, bugun) : null;
    const yolgiz = BULUT.holat() === "chiqqan";
    $("z-oxirgi").textContent = kun === null ? t("z_yoq") : t("z_oxirgi", kun);
    $("z-holat").textContent = kun === null && yolgiz ? t("z_yoq_yolgiz") : $("z-oxirgi").textContent;
    $("b-tez").hidden = !BULUT.bor || !yolgiz;
    $("i-kir").hidden = !ILOVA || !BULUT.bor || !yolgiz || borMi();   // iPhone’da ilovaning xotirasi brauzernikidan alohida, u bo‘sh ochiladi
    $("z-qator").hidden = !yolgiz || !borMi() || (kun !== null && kun < 7);   // eslatma faqat kerak bo‘lganda
  }
  function korsatChiz() {
    const d = sanaga(bugun);
    $("k-kun").textContent = d.getDate();
    $("k-hafta").textContent = bosh(kunNomi(bugun));
    $("k-oy").textContent = bosh(t("oylar")[d.getMonth()]);
    const ish = m.vazifalar.filter(v => v.bajarildi === bugun).length, odat = m.odatlar.filter(o => belgilangan(bugun, o.id)).length;
    const jami = ish + ochiqlar().length + m.odatlar.length, bajar = ish + odat;
    $("k-bajar").textContent = `${bajar}/${jami}`;
    $("korsat").style.setProperty("--bajar", jami ? (bajar / jami * 100).toFixed(1) : 0);
  }
  function chiz() { RASM.korsat(m.rasm); ismChiz(); tepaChiz(); korsatChiz(); vazifaChiz(); odatChiz(); turkumChiz(); moliyaChiz(); if (tarix.open) tarixChiz(); }

  // Panel tunda ochiq qolsa, yangi kun o‘zi boshlanadi
  let oxirgiDaqiqa = hozir();
  function kunTekshir() {
    const k = kunK();
    if (k === bugun) {
      // Yangi daqiqa: “vaqti o‘tdi” va “keyingi ish” yangilanadi, tahrirlash paytida tegilmaydi
      if (oxirgiDaqiqa !== hozir() && !tahrir) { oxirgiDaqiqa = hozir(); tepaChiz(); vazifaChiz(); }
      return;
    }
    if (tanlanganKun === bugun) tanlanganKun = k;
    bugun = k;
    chiz();
  }
  setInterval(kunTekshir, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) kunTekshir(); });

  const havolalar = [...document.querySelectorAll(".past-menyu a")];
  const kuzat = new IntersectionObserver(y => y.forEach(x => {
    const a = havolalar.find(h => h.hash === "#" + x.target.id);
    if (x.isIntersecting) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  }), { rootMargin: "-40% 0px -59% 0px" });
  document.querySelectorAll(".varaq").forEach(v => kuzat.observe(v));

  if (boshHolat === "yangi") OMBOR.yoz(m);   // odatlar id si o‘zgarmasligi uchun
  if (!globalThis.NAMUNA) navigator.storage?.persist?.().catch(() => {});
  tilniQoy(til);   // hamma qism tayyor: matnlar qo‘yiladi va panel chiziladi
  if (boshHolat === "buzilgan") {
    if (BULUT.holat() === "chiqqan") xabar(t("x_buzilgan"), false, 0);
    else xabar(t("x_buzilgan_baza"));
  }
  if (boshHolat === "yopiq") xabar(t("x_yopiq"), false, 0);

  BULUT.boshla({
    ol: () => structuredClone(m),
    qabul: bulutdan,
    yoz: () => OMBOR.yoz(m),
    boshlangich: OMBOR.yangi().odatlar.map(o => o.nom)
  });
  if (!$("i-kir").hidden) BULUT.tayyorla();
  if (location.protocol === "https:" && !globalThis.NAMUNA) navigator.serviceWorker?.register("sw.js").catch(() => {});   // internetsiz ham ochilishi uchun
})();
