/* Panel internetsiz ham ochilishi uchun uning fayllarini brauzerda saqlab turadi.
   Internet bo‘lsa, yangisi olinadi. Tarmoq uzuq bo‘lsa yoki KUT ichida javob bermasa, saqlangani ochiladi.
   Panel fayli o‘zgarganda NOM dagi son oshiriladi: sust internetda hamma yangi fayl shunda birga yetib boradi. */
const NOM = "panel-fayllar-10", SHRIFTLAR = "panel-shrift-1", SHRIFT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const KUT = 2500, SUST = 30000;
const FAYLLAR = ["panel.html", "panel.webmanifest", "css/panel.css", "css/panel-taxta.css", "css/rasm.css", "js/namuna.js", "js/rejim.js", "js/panel-matnlar.js", "js/til.js", "js/ombor.js", "js/birlash.js", "js/firebase-sozlama.js", "js/fon.js", "js/bulut.js", "js/rasm.js", "js/panel.js", "images/belgi.svg", "images/avatar.jpg"]
  .map(f => new URL(f, self.location).href);

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(NOM).then(k => k.addAll(FAYLLAR.map(u => new Request(u, { cache: "reload" })))));
});
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const n of await caches.keys()) {
    if (!n.startsWith("panel-fayllar-") || n === NOM) continue;
    const eski = await caches.open(n), yangi = await caches.open(SHRIFTLAR);
    for (const t of await eski.keys()) if (SHRIFT.test(t.url) && !await yangi.match(t.url)) await yangi.put(t.url, await eski.match(t));   // shrift qayta yuklanmasin
    await caches.delete(n);
  }
  await self.clients.claim();
})()));

/* Panel yopiqligida yozuvlarni yuborish: brauzer bu hodisani internet chiqqanda beradi */
importScripts("js/ombor.js", "js/birlash.js", "js/firebase-sozlama.js", "js/fon.js", "js/fon-yubor.js");
const korinib = async () => (await self.clients.matchAll({ type: "window", includeUncontrolled: true }))
  .some(o => o.visibilityState === "visible" && o.url.split(/[?#]/)[0] === FAYLLAR[0]);
self.addEventListener("sync", e => { if (e.tag === FON.TEG) e.waitUntil(FONDA.yubor(korinib)); });

const kut = ms => new Promise(h => setTimeout(h, ms, null));
let sustGacha = 0;   // shu paytgacha tarmoq so‘ralmaydi: bitta sahifaning hamma fayli bir joydan olinsin
async function tarmoqdan(u, talab) {
  const kesh = await caches.open(NOM), bor = await kesh.match(u);
  if (bor && Date.now() < sustGacha) return bor;
  let kechikdi = false;
  const tarmoq = (async () => {
    const j = await fetch(talab, { cache: "no-cache" });   // GitHub Pages fayllarni 10 daqiqa eskicha ushlab turadi: yangi sahifaga eski fayl aralashmasin
    if (j.ok) {
      const nusxa = j.clone();
      await j.clone().blob();   // to‘liq yetib kelgach javob beriladi: yarmida uzilgan fayl panelni buzmasin
      if (!kechikdi) await kesh.put(u, nusxa);
    }
    return j;
  })();
  if (!bor) return tarmoq;
  const j = await Promise.race([tarmoq.catch(() => null), kut(KUT)]);
  if (j?.ok) return j;
  kechikdi = true;
  sustGacha = Date.now() + SUST;
  return bor;
}
async function shrift(e) {
  const u = e.request.url, kesh = await caches.open(SHRIFTLAR), bor = await kesh.match(u);
  if (bor) return bor;
  const tarmoq = (async () => {
    const j = await fetch(u, { mode: "cors", credentials: "omit" });
    if (j.ok) await kesh.put(u, j.clone());
    return j;
  })();
  e.waitUntil(tarmoq.catch(() => {}));
  return await Promise.race([tarmoq.catch(() => null), kut(KUT)]) || Response.error();   // shrift kelmasa ham panel ochilaveradi
}
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = e.request.url.split(/[?#]/)[0];
  if (FAYLLAR.includes(u)) e.respondWith(tarmoqdan(u, e.request));
  else if (SHRIFT.test(e.request.url)) e.respondWith(shrift(e));
});
