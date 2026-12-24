/* Panel internetsiz ham ochilishi uchun uning fayllarini brauzerda saqlab turadi.
   Internet bo‘lsa, doim yangisi olinadi. Saqlangani faqat tarmoq javob bermaganda ishlatiladi. */
const NOM = "panel-fayllar-2", SHRIFT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const FAYLLAR = ["panel.html", "panel.webmanifest", "css/panel.css", "css/panel-taxta.css", "js/rejim.js", "js/ombor.js", "js/birlash.js", "js/firebase-sozlama.js", "js/bulut.js", "js/panel.js", "images/belgi.svg"]
  .map(f => new URL(f, self.location).href);

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(NOM).then(k => k.addAll(FAYLLAR.map(u => new Request(u, { cache: "reload" })))));
});
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith("panel-fayllar-") && n !== NOM) await caches.delete(n);
  await self.clients.claim();
})()));

async function tarmoqdan(u, talab) {
  const kesh = await caches.open(NOM);
  try {
    const j = await fetch(talab);
    if (j.ok) await kesh.put(u, j.clone());
    return j;
  } catch (x) {
    const j = await kesh.match(u);
    if (j) return j;
    throw x;
  }
}
async function shrift(u) {
  const kesh = await caches.open(NOM), bor = await kesh.match(u);
  if (bor) return bor;
  const j = await fetch(u, { mode: "cors", credentials: "omit" });
  if (j.ok) await kesh.put(u, j.clone());
  return j;
}
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = e.request.url.split(/[?#]/)[0];
  if (FAYLLAR.includes(u)) e.respondWith(tarmoqdan(u, e.request));
  else if (SHRIFT.test(e.request.url)) e.respondWith(shrift(e.request.url));
});
