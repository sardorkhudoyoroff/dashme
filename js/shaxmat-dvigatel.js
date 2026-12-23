/* Shaxmat qoidalari va kompyuter "miyasi".
   Taxta 0x88 usulida: katak = satr * 16 + ustun, 0-satr — taxtaning tepasi (8-gorizontal).
   Donalar: 1 piyoda, 2 ot, 3 fil, 4 rux, 5 farzin, 6 shoh; oq — musbat, qizil — manfiy.
   Funksiya o‘zi ichida to‘liq: uni Worker ichida ham ishga tushiramiz. */
function shaxmatDvigateli() {
  const OT = [-33, -31, -18, -14, 14, 18, 31, 33], ATROF = [-17, -16, -15, -1, 1, 15, 16, 17];
  const DIAG = [-17, -15, 15, 17], TOGRI = [-16, -1, 1, 16];
  const NARX = [0, 100, 320, 330, 500, 900, 0], MOT = 100000;
  const EP = 1, ROKIROVKA = 2, IKKI = 4;
  // Rokirovka huquqlari: 1 oq qisqa, 2 oq uzun, 4 qizil qisqa, 8 qizil uzun
  const HUQUQ = { 116: ~3, 119: ~1, 112: ~2, 4: ~12, 7: ~4, 0: ~8 };

  /* Dona qayerda yaxshi turishi (oq nuqtai nazaridan, tepadan pastga) */
  const JOY = [null,
    [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
    [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50]
  ];

  function fendan(fen) {
    const [t, n, h, e, y] = fen.split(" ");
    const s = { b: new Int8Array(128), n: n === "w" ? 1 : -1, h: 0, e: -1, y: +y || 0 };
    t.split("/").forEach((qator, r) => {
      let f = 0;
      for (const b of qator) {
        if (b >= "1" && b <= "8") { f += +b; continue; }
        const d = " pnbrqk".indexOf(b.toLowerCase());
        s.b[r * 16 + f++] = b === b.toLowerCase() ? -d : d;
      }
    });
    if (h.includes("K")) s.h |= 1; if (h.includes("Q")) s.h |= 2;
    if (h.includes("k")) s.h |= 4; if (h.includes("q")) s.h |= 8;
    if (e !== "-") s.e = (8 - +e[1]) * 16 + e.charCodeAt(0) - 97;
    return s;
  }
  const boshlangich = () => fendan("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0");

  /* "kim" tomoni k katakka hujum qilyaptimi? */
  function hujum(s, k, kim) {
    const b = s.b;
    for (const d of kim > 0 ? [15, 17] : [-15, -17]) if (!((k + d) & 0x88) && b[k + d] === kim) return true;
    for (const d of OT) if (!((k + d) & 0x88) && b[k + d] === 2 * kim) return true;
    for (const d of ATROF) if (!((k + d) & 0x88) && b[k + d] === 6 * kim) return true;
    for (const d of DIAG) for (let q = k + d; !(q & 0x88); q += d) {
      if (b[q]) { if (b[q] === 3 * kim || b[q] === 5 * kim) return true; break; }
    }
    for (const d of TOGRI) for (let q = k + d; !(q & 0x88); q += d) {
      if (b[q]) { if (b[q] === 4 * kim || b[q] === 5 * kim) return true; break; }
    }
    return false;
  }
  const shohKatagi = (s, kim) => s.b.indexOf(6 * kim);
  const shohmi = (s, kim = s.n) => hujum(s, shohKatagi(s, kim), -kim);

  /* Barcha yurishlar (shoh ostida qolish hali tekshirilmagan) */
  function xom(s, faqatOlish) {
    const b = s.b, n = s.n, v = [];
    const qosh = (d, g, o, a = 0, p = 0) => v.push({ d, g, o, a, p });
    for (let k = 0; k < 128; k++) {
      if (k & 0x88) { k += 7; continue; }
      const x = b[k] * n;
      if (x <= 0) continue;
      if (x === 1) {
        const old = -16 * n, oxir = n > 0 ? 0 : 7, bosh = n > 0 ? 6 : 1;
        const bor = (g, o, a) => {
          if (g >> 4 === oxir) for (const p of [5, 2, 4, 3]) qosh(k, g, o, a, p); else qosh(k, g, o, a);
        };
        const g = k + old;
        if (!(g & 0x88) && !b[g]) {
          if (!faqatOlish || g >> 4 === oxir) bor(g, 0, 0);
          if (!faqatOlish && k >> 4 === bosh && !b[g + old]) qosh(k, g + old, 0, IKKI);
        }
        for (const yon of [-1, 1]) {
          const q = g + yon;
          if (q & 0x88) continue;
          if (b[q] * n < 0) bor(q, b[q], 0); else if (q === s.e) qosh(k, q, -n, EP);
        }
      } else if (x === 2 || x === 6) {
        for (const d of x === 2 ? OT : ATROF) {
          const q = k + d;
          if (q & 0x88 || b[q] * n > 0 || (faqatOlish && !b[q])) continue;
          qosh(k, q, b[q]);
        }
        if (x === 6 && !faqatOlish) {
          const qisqa = n > 0 ? 1 : 4, uzun = n > 0 ? 2 : 8;
          if (s.h & (qisqa | uzun) && !hujum(s, k, -n)) {
            if (s.h & qisqa && !b[k + 1] && !b[k + 2] && !hujum(s, k + 1, -n)) qosh(k, k + 2, 0, ROKIROVKA);
            if (s.h & uzun && !b[k - 1] && !b[k - 2] && !b[k - 3] && !hujum(s, k - 1, -n)) qosh(k, k - 2, 0, ROKIROVKA);
          }
        }
      } else {
        for (const d of x === 3 ? DIAG : x === 4 ? TOGRI : ATROF) for (let q = k + d; !(q & 0x88); q += d) {
          if (b[q] * n > 0) break;
          if (b[q] || !faqatOlish) qosh(k, q, b[q]);
          if (b[q]) break;
        }
      }
    }
    return v;
  }

  function yur(s, m) {
    const b = s.b, n = s.n, eski = { h: s.h, e: s.e, y: s.y };
    const dona = b[m.d];
    b[m.d] = 0;
    b[m.g] = m.p ? m.p * n : dona;
    if (m.a === EP) b[m.g + 16 * n] = 0;
    if (m.a === ROKIROVKA) {
      if (m.g > m.d) { b[m.d + 1] = b[m.d + 3]; b[m.d + 3] = 0; } else { b[m.d - 1] = b[m.d - 4]; b[m.d - 4] = 0; }
    }
    s.h &= (HUQUQ[m.d] ?? 15) & (HUQUQ[m.g] ?? 15);
    s.e = m.a === IKKI ? m.d - 16 * n : -1;
    s.y = m.o || dona * n === 1 ? 0 : s.y + 1;
    s.n = -n;
    return eski;
  }
  function qaytar(s, m, eski) {
    const b = s.b, n = -s.n;
    b[m.d] = m.p ? n : b[m.g];
    b[m.g] = m.a === EP ? 0 : m.o;
    if (m.a === EP) b[m.g + 16 * n] = m.o;
    if (m.a === ROKIROVKA) {
      if (m.g > m.d) { b[m.d + 3] = b[m.d + 1]; b[m.d + 1] = 0; } else { b[m.d - 4] = b[m.d - 1]; b[m.d - 1] = 0; }
    }
    s.h = eski.h; s.e = eski.e; s.y = eski.y; s.n = n;
  }
  function yurishlar(s) {
    return xom(s).filter(m => {
      const e = yur(s, m), yaxshi = !shohmi(s, -s.n);
      qaytar(s, m, e);
      return yaxshi;
    });
  }
  function perft(s, chuqur) {
    if (!chuqur) return 1;
    let jami = 0;
    for (const m of yurishlar(s)) { const e = yur(s, m); jami += perft(s, chuqur - 1); qaytar(s, m, e); }
    return jami;
  }

  function donaKam(s) {
    let yengil = 0;
    for (let k = 0; k < 128; k++) {
      if (k & 0x88) continue;
      const d = Math.abs(s.b[k]);
      if (d === 1 || d === 4 || d === 5) return false;
      if (d === 2 || d === 3) yengil++;
    }
    return yengil < 2;
  }

  function baho(s) {
    let jami = 0, kuch = 0;
    for (let k = 0; k < 128; k++) {
      if (k & 0x88) { k += 7; continue; }
      const d = Math.abs(s.b[k]);
      if (d > 1 && d < 6) kuch += NARX[d];
    }
    const oxirgi = kuch < 2600;
    for (let k = 0; k < 128; k++) {
      if (k & 0x88) { k += 7; continue; }
      const x = s.b[k];
      if (!x) continue;
      const d = Math.abs(x), r = k >> 4, f = k & 7, joy = JOY[d === 6 && oxirgi ? 7 : d];
      jami += x > 0 ? NARX[d] + joy[r * 8 + f] : -NARX[d] - joy[(7 - r) * 8 + f];
    }
    return jami * s.n;
  }

  /* Qidiruv: alfa-beta va olishlarni oxirigacha hisoblash */
  let muddat = 0, tugun = 0;
  const tartib = (s, v, avval) => {
    for (const m of v) m.t = m === avval ? 1e6 : (m.o ? 10000 + NARX[Math.abs(m.o)] * 10 - NARX[Math.abs(s.b[m.d])] : 0) + (m.p ? NARX[m.p] : 0);
    return v.sort((a, b) => b.t - a.t);
  };
  const vaqt = () => { if (!(++tugun & 1023) && Date.now() > muddat) throw "vaqt"; };

  function tinch(s, a, b) {
    vaqt();
    const hozir = baho(s);
    if (hozir >= b) return b;
    if (hozir > a) a = hozir;
    for (const m of tartib(s, xom(s, true))) {
      const e = yur(s, m);
      if (shohmi(s, -s.n)) { qaytar(s, m, e); continue; }
      const q = -tinch(s, -b, -a);
      qaytar(s, m, e);
      if (q >= b) return b;
      if (q > a) a = q;
    }
    return a;
  }
  function qidir(s, chuqur, a, b, qavat) {
    vaqt();
    if (s.y >= 100) return 0;
    if (chuqur <= 0) return tinch(s, a, b);
    let bor = false;
    for (const m of tartib(s, xom(s))) {
      const e = yur(s, m);
      if (shohmi(s, -s.n)) { qaytar(s, m, e); continue; }
      bor = true;
      const q = -qidir(s, chuqur - 1, -b, -a, qavat + 1);
      qaytar(s, m, e);
      if (q >= b) return b;
      if (q > a) a = q;
    }
    if (!bor) return shohmi(s) ? -MOT + qavat : 0;
    return a;
  }

  /* Darajalar: 1 — ko‘pincha tasodifiy, 2 — 2 yurish oldinni ko‘radi, 3 — vaqt yetguncha chuqurlashadi */
  function tanla(asl, daraja) {
    let s = { ...asl, b: Int8Array.from(asl.b) };
    const v = yurishlar(s);
    if (!v.length) return null;
    if (daraja === 1 && Math.random() < .4) return v[Math.random() * v.length | 0];
    const engChuqur = [0, 1, 2, 7][daraja], tarqoq = [0, 60, 14, 6][daraja];
    muddat = Date.now() + 1300; tugun = 0;
    let eng = v[0];
    for (let ch = 1; ch <= engChuqur; ch++) {
      let engBaho = -Infinity, shuEng = null;
      try {
        for (const m of tartib(s, v, eng)) {
          const e = yur(s, m);
          const q = -qidir(s, ch - 1, -Infinity, -(engBaho - tarqoq), 1) + Math.random() * tarqoq;
          qaytar(s, m, e);
          if (q > engBaho) { engBaho = q; shuEng = m; }
        }
        eng = shuEng;
        if (engBaho > MOT - 1000) break;
      } catch (x) {
        if (x !== "vaqt") throw x;
        break;   // vaqt tugadi: oxirgi to‘liq chuqurlik natijasi qoladi
      }
    }
    return { d: eng.d, g: eng.g, o: eng.o, a: eng.a, p: eng.p };
  }

  const nom = k => "abcdefgh"[k & 7] + (8 - (k >> 4));
  const kalit = s => s.b.join("") + s.n + "|" + s.h + "|" + s.e;

  /* Yurishning yozuvi: e4, Nf3, O-O, exd5, Qh7# */
  function yozuv(s, m) {
    const d = Math.abs(s.b[m.d]);
    let y;
    if (m.a === ROKIROVKA) y = m.g > m.d ? "O-O" : "O-O-O";
    else if (d === 1) y = (m.o ? nom(m.d)[0] + "x" : "") + nom(m.g) + (m.p ? "=" + "  NBRQ"[m.p] : "");
    else {
      const boshqa = yurishlar(s).filter(q => q.g === m.g && q.d !== m.d && s.b[q.d] === s.b[m.d]);
      let aniq = "";
      if (boshqa.length) {
        if (!boshqa.some(q => (q.d & 7) === (m.d & 7))) aniq = nom(m.d)[0];
        else if (!boshqa.some(q => q.d >> 4 === m.d >> 4)) aniq = nom(m.d)[1];
        else aniq = nom(m.d);
      }
      y = "  NBRQK"[d] + aniq + (m.o ? "x" : "") + nom(m.g);
    }
    const e = yur(s, m);
    if (shohmi(s)) y += yurishlar(s).length ? "+" : "#";
    qaytar(s, m, e);
    return y;
  }

  return { fendan, boshlangich, yurishlar, yur, qaytar, shohmi, shohKatagi, tanla, yozuv, nom, kalit, donaKam, perft };
}
