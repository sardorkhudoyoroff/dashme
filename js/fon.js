/* Fon: bazaga hali yuborilmagan holatni panel bilan sw.js o‘rtasida olib o‘tadi, chunki sw.js localStorage ni o‘qiy olmaydi.
   Bitta yozuv turadi: { id, uid, asos, m, urindi?, natija?, gumon? }. sw.js yuborishdan oldin urindi ni, bazadan javob kelgach natija ni
   (bazada endi turgan holatni) qo‘yadi. Javob yo‘lda yo‘qolsa, m bazaga yetgan-yetmagani noma’lum qoladi: keyingi yozuvda u gumon bo‘ladi. */
const FON = (function () {
  let baza = null;
  const och = () => baza ||= new Promise((ok, xato) => {
    const t = indexedDB.open("panel-fon", 1);
    t.onupgradeneeded = () => t.result.createObjectStore("holat");
    t.onsuccess = () => { t.result.onclose = () => { baza = null; }; ok(t.result); };
    t.onerror = () => { baza = null; xato(t.error); };
  });
  /* o‘qish va yozish bitta amalda: orada boshqa tomon yozuvni almashtirib qo‘ya olmaydi */
  async function amal(ish) {
    const b = await och();
    return new Promise((ok, xato) => {
      const t = b.transaction("holat", "readwrite"), o = t.objectStore("holat");
      let y = null;
      o.get("y").onsuccess = e => { y = e.target.result || null; ish?.(o, y); };
      t.oncomplete = () => ok(y);
      t.onerror = t.onabort = () => xato(t.error);
    });
  }
  return {
    TEG: "panel-yubor",
    ol: () => amal(),
    gumoni: y => (y?.urindi ? y.m : y?.gumon) || null,
    qoy: y => amal((o, eski) => o.put({ ...y, gumon: y.gumon || (eski?.uid === y.uid ? FON.gumoni(eski) : null) }, "y")),
    belgila: (id, b) => amal((o, y) => { if (y?.id === id) o.put({ ...y, ...b }, "y"); }),
    /* Panel va sw.js bu yozuv bilan navbatma-navbat ishlaydi: biri yuborayotganda ikkinchisi kutadi */
    qulf: ish => (navigator.locks ? navigator.locks.request("panel-fon", ish) : ish()),
    ochir: id => amal((o, y) => { if (y && (id === undefined || y.id === id)) o.delete("y"); })
  };
})();
