/* Shaxmat taxtasi: ko‘rinish, bosishlar, hisob */
(function () {
  const D = shaxmatDvigateli();
  const el = id => document.getElementById(id);
  const taxta = el("taxta"), holatEl = el("sh-holat"), royxat = el("yurishlar"), tanlov = el("tanlov"), qaytarT = el("sh-qaytar");
  const HISOB = "shaxmat-hisob";

  let hisob = { yutuq: 0, durang: 0, maglub: 0 };
  try { hisob = { ...hisob, ...JSON.parse(xotira.ol(HISOB) || "{}") }; } catch { /* buzilgan yozuv: noldan */ }

  let s, tarix, tanlangan, fokus = 100, oylayapti, tugadi, raqam = 0, kutilgan = null;
  const daraja = () => +document.querySelector('input[name="daraja"]:checked').value;

  /* Kompyuter alohida oqimda (Worker) o‘ylaydi, sahifa qotmaydi */
  let ishchi = null;
  try {
    const manba = `${shaxmatDvigateli}\nconst D=shaxmatDvigateli();onmessage=e=>postMessage({raqam:e.data.raqam,m:D.tanla(e.data.s,e.data.daraja)});`;
    ishchi = new Worker(URL.createObjectURL(new Blob([manba], { type: "text/javascript" })));
    ishchi.onmessage = e => { if (e.data.raqam === raqam) kompyuterYurdi(e.data.m); };
    ishchi.onerror = () => { ishchi = null; if (oylayapti) ozi(raqam); };
  } catch { ishchi = null; }
  function ozi(r) { setTimeout(() => { if (r === raqam) kompyuterYurdi(D.tanla(s, daraja())); }, 60); }

  /* Kataklar bir marta yaratiladi */
  const kataklar = {};
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const k = r * 16 + f, b = document.createElement("button");
    b.type = "button";
    b.className = "katak" + ((r + f) % 2 ? " toq" : "");
    b.dataset.k = k;
    b.innerHTML = (f === 0 ? `<small class="r">${8 - r}</small>` : "") + (r === 7 ? `<small class="u">${"abcdefgh"[f]}</small>` : "");
    taxta.append(b);
    kataklar[k] = b;
  }

  const mumkin = () => (tanlangan === null ? [] : D.yurishlar(s).filter(m => m.d === tanlangan));

  function chiz() {
    const yollar = mumkin(), oxirgi = tarix.at(-1)?.m;
    const xavf = D.shohmi(s) ? D.shohKatagi(s, s.n) : -1;
    for (const [kk, b] of Object.entries(kataklar)) {
      const k = +kk, d = s.b[k], yol = yollar.some(m => m.g === k);
      if (b.dona !== d) {
        b.querySelector("svg")?.remove();
        if (d) b.insertAdjacentHTML("beforeend", `<svg class="${d > 0 ? "oq" : "qizil"}" viewBox="0 0 45 45"><use href="#d-${Math.abs(d)}"/></svg>`);
        b.dona = d;
      }
      b.classList.toggle("tanlangan", k === tanlangan);
      b.classList.toggle("mumkin", yol);
      b.classList.toggle("band", yol && d !== 0);
      b.classList.toggle("oxirgi", !!oxirgi && (oxirgi.d === k || oxirgi.g === k));
      b.classList.toggle("shoh-xavf", k === xavf);
      b.tabIndex = k === fokus ? 0 : -1;
      const n = t("dona")[Math.abs(d)];
      b.setAttribute("aria-label", `${D.nom(k)}, ${d ? `${t(d > 0 ? "oq" : "qizil")} ${n}` : t("bosh_katak")}`);
      b.setAttribute("aria-pressed", String(k === tanlangan));
    }
    holatEl.textContent = t(tugadi || (oylayapti ? "st_oyla" : xavf >= 0 ? "st_shoh" : "st_siz"));
    qaytarT.disabled = !tarix.length;

    const qatorlar = [];
    for (let i = 0; i < tarix.length; i += 2) {
      const li = document.createElement("li");
      li.innerHTML = `<i>${i / 2 + 1}.</i><span>${tarix[i].y}</span><span>${tarix[i + 1]?.y ?? ""}</span>`;
      qatorlar.push(li);
    }
    royxat.replaceChildren(...qatorlar);
    royxat.scrollTop = royxat.scrollHeight;
    el("yurish-yoq").hidden = tarix.length > 0;
    for (const x of ["yutuq", "durang", "maglub"]) el("h-" + x).textContent = hisob[x];
  }

  function sirpan(m) {
    if (kamHarakat.matches) return;
    const a = kataklar[m.d].getBoundingClientRect(), b = kataklar[m.g];
    const q = b.getBoundingClientRect(), svg = b.querySelector("svg");
    b.style.zIndex = 2;
    svg?.animate([{ transform: `translate(${a.left - q.left}px, ${a.top - q.top}px)` }, { transform: "none" }],
      { duration: 240, easing: "cubic-bezier(.16, 1, .3, 1)" }).finished.finally(() => { b.style.zIndex = ""; });
  }

  function yurgiz(m) {
    const y = D.yozuv(s, m), eski = D.yur(s, m);
    tarix.push({ m, y, eski, kalit: D.kalit(s) });
    tanlangan = null;
    const natija = yakun();
    if (natija) { tugadi = natija[0]; hisob[natija[1]]++; xotira.yoz(HISOB, JSON.stringify(hisob)); }
  }
  function yakun() {
    if (!D.yurishlar(s).length) return D.shohmi(s) ? (s.n < 0 ? ["st_yutdi", "yutuq"] : ["st_yutqazdi", "maglub"]) : ["st_pat", "durang"];
    if (D.donaKam(s)) return ["st_kam", "durang"];
    if (s.y >= 100) return ["st_50", "durang"];
    const k = D.kalit(s);
    if (tarix.filter(x => x.kalit === k).length + (k === boshKalit ? 1 : 0) >= 3) return ["st_takror", "durang"];
    return null;
  }

  function oyinchiYurdi(m) {
    yurgiz(m);
    if (!tugadi) {
      oylayapti = true;
      raqam++;
      // Juda tez javob sun’iy ko‘rinadi, shuning uchun ozgina kutamiz
      kutilgan = Date.now() + 450;
      if (ishchi) ishchi.postMessage({ raqam, daraja: daraja(), s: { b: Array.from(s.b), n: s.n, h: s.h, e: s.e, y: s.y } });
      else ozi(raqam);
    }
    chiz();
    sirpan(m);
  }
  function kompyuterYurdi(m) {
    const r = raqam;
    setTimeout(() => {
      if (r !== raqam || !oylayapti || !m) return;
      oylayapti = false;
      yurgiz(m);
      chiz();
      sirpan(m);
    }, Math.max(0, kutilgan - Date.now()));
  }

  function bos(k) {
    if (tugadi || oylayapti || !tanlov.hidden) return;
    fokus = k;
    const yollar = mumkin().filter(m => m.g === k);
    if (yollar.length > 1) return aylantir(yollar);
    if (yollar.length === 1) return oyinchiYurdi(yollar[0]);
    tanlangan = s.b[k] > 0 && k !== tanlangan ? k : null;
    chiz();
  }

  /* Piyoda oxirgi qatorga yetganda dona tanlash */
  function aylantir(yollar) {
    const p = document.createElement("p"), d = document.createElement("div");
    p.textContent = t("st_tanla");
    for (const tur of [5, 4, 3, 2]) {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", t("dona")[tur]);
      b.innerHTML = `<svg viewBox="0 0 45 45"><use href="#d-${tur}"/></svg>`;
      b.addEventListener("click", () => { yop(); oyinchiYurdi(yollar.find(m => m.p === tur)); });
      d.append(b);
    }
    tanlov.replaceChildren(p, d);
    tanlov.hidden = false;
    d.firstChild.focus();
  }
  function yop() { tanlov.hidden = true; tanlov.replaceChildren(); kataklar[fokus].focus({ preventScroll: true }); }

  let boshKalit = "";
  function yangi() {
    raqam++;
    s = D.boshlangich(); boshKalit = D.kalit(s);
    tarix = []; tanlangan = null; oylayapti = false; tugadi = null; fokus = 100;
    tanlov.hidden = true;
    chiz();
  }
  function ortga() {
    if (!tarix.length) return;
    raqam++;
    oylayapti = false;
    tanlov.hidden = true;
    // Tugagan o‘yin qaytarilsa, uning natijasi ham hisobdan chiqadi
    if (tugadi) {
      const tur = tugadi === "st_yutdi" ? "yutuq" : tugadi === "st_yutqazdi" ? "maglub" : "durang";
      hisob[tur] = Math.max(0, hisob[tur] - 1);
      xotira.yoz(HISOB, JSON.stringify(hisob));
      tugadi = null;
    }
    do { const x = tarix.pop(); D.qaytar(s, x.m, x.eski); } while (s.n < 0 && tarix.length);
    tanlangan = null;
    chiz();
  }

  taxta.addEventListener("click", e => { const b = e.target.closest(".katak"); if (b) bos(+b.dataset.k); });
  taxta.addEventListener("keydown", e => {
    const q = { ArrowUp: -16, ArrowDown: 16, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (e.key === "Escape") { tanlangan = null; chiz(); return; }
    if (!q) return;
    e.preventDefault();
    if ((fokus + q) & 0x88) return;
    kataklar[fokus].tabIndex = -1;
    fokus += q;
    kataklar[fokus].tabIndex = 0;
    kataklar[fokus].focus();
  });
  tanlov.addEventListener("keydown", e => { if (e.key === "Escape") yop(); });
  el("sh-yangi").addEventListener("click", yangi);
  qaytarT.addEventListener("click", ortga);
  document.addEventListener("til", chiz);

  yangi();
  tilniQoy(til);   // oxirgi skript: barcha qismlar tayyor, matnlarni qo‘yamiz
})();
