/* Firebase loyihasining manzili. Profil sayti ham shu bazani ishlatadi, uning o‘z nusxasi bor. Bu yashirin kalit emas: yozuvlarni bazaning o‘zidagi qoidalar himoya qiladi.
   null turganda birlashtirish ko‘rinmaydi, panel faqat shu brauzerda ishlaydi. */
const FIREBASE_SOZLAMA = {
  apiKey: "AIzaSyAFt1Nwpxx_lKRuYC0yPWkQWmWtBEinXrk",
  authDomain: "dashme-panel.firebaseapp.com",
  projectId: "dashme-panel",
  appId: "1:1050529892212:web:af256d2a21439eb3a2ce21"
};

/* Firebase kutubxonasining kerakli qismlari: "app", "auth", "firestore" */
async function firebaseOl(...qismlar) {
  const manzil = qismlar.map(n => `https://www.gstatic.com/firebasejs/13.5.1/firebase-${n}.js`);
  // import() xatosi brauzer xotirasida qolib ketishi mumkin, shuning uchun avval fayllar to‘liq olinadi
  await Promise.all(manzil.map(async u => { const j = await fetch(u); if (!j.ok) throw new Error(u); await j.arrayBuffer(); }));
  return Promise.all(manzil.map(u => import(u)));
}
