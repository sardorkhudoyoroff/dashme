/* Sayt sozlamalari: menyudagi surat, kitoblar va matnlarni egasi shu yerdan o‘zgartiradi. Bu fayl faqat kerak bo‘lganda yuklanadi (profil.js).
   Kimligini Google tasdiqlaydi, yozishga ruxsatni esa bazaning o‘zi beradi: bu oynani begona odam ochsa ham, hech narsani o‘zgartira olmaydi. */
const SOZLAMA = (function () {
  const EGASI = "sardorkhudoyoroff@gmail.com";
  const MATN = {
    uz: {
      sz_sar: "Sayt sozlamalari", sz_bolim: "Bo‘limlar", sz_kitob: "Kitoblar", sz_matn: "Matnlar", sz_rasm: "Rasm",
      sz_kir_izoh: "Bu qism faqat sayt egasi uchun. Google hisobingiz bilan bir marta kiring: keyin sozlamalar tugmasi shu brauzerda menyuda doim turadi. Mehmonlar uni ko‘rmaydi.",
      sz_kir: "Google bilan kirish", sz_tayyorlanmoqda: "Tayyorlanmoqda…", sz_chiq: "Chiqish", sz_panel: "DashMe panelini ochish",
      sz_saqla: "Saqlash", sz_saqlanmoqda: "Saqlanmoqda…", sz_bekor: "Bekor qilish", sz_qaytar: "Qaytarish",
      sz_saqlandi: "Saqlandi, saytda ko‘rinib turibdi.", sz_shior: "Saqlandi. Havola ostidagi shior ham taxminan yarim soatda o‘zi yangilanadi.", sz_qaytdi: "Qaytarildi.",
      sx_tarmoq: "Internetga ulanib bo‘lmadi. Internetni tekshirib, yana urinib ko‘ring.",
      sx_tosildi: "Brauzer Google oynasini to‘sib qo‘ydi. Manzil satridan oyna ochishga ruxsat berib, yana bosing.",
      sx_begona: "Bu hisob sayt egasiniki emas. O‘z hisobingiz bilan kiring.",
      sx_kirish: "Kirib bo‘lmadi. Yana bir marta urinib ko‘ring.",
      sx_kirilmagan: "Google bilan qayta kiring, keyin yana saqlang. Yozganlaringiz o‘chmaydi.",
      sx_ruxsat: "Baza ruxsat bermadi: Firebase’dagi qoida hali yangilanmagan.",
      sx_saqlanmadi: "Saqlanmadi. Internetni tekshirib, yana urinib ko‘ring. Yozganlaringiz shu yerda turibdi.",
      sx_band: "Boshqa qurilmada ham o‘zgartirilyapti. Birozdan keyin yana saqlang.",
      kz_yoq: "Hozir o‘qilayotgan kitob yo‘q. Keyingisini kiriting.", kz_yangi: "Yangi kitob boshladim",
      kz_oqilgan: "O‘qib bo‘lganlarim", kz_oldin: "Oldin o‘qiganimni qo‘shish", kz_sanasiz: "Boshlagan sanasi yozilmagan", kz_sanalarsiz: "Sanasi yozilmagan",
      kf_yangi: "Yangi kitob", kf_oldin: "Oldin o‘qigan kitobim", kf_tahrir: "Kitobni tahrirlash", kf_tugat: n => `“${n}” kitobini tugatdim`,
      kf_holat: "Holati", kf_oqildi: "O‘qib bo‘ldim", kf_nom: "Kitob nomi", kf_muallif: "Muallifi", kf_boshladi: "Boshlagan sanam", kf_tugadi: "Tugatgan sanam",
      kf_fikr: "Bir jumla fikrim", kf_sevimli: "Eng yoqtirganlarim", kf_tarjima: "Inglizcha va ruschasi (shart emas)",
      kf_nom_en: "Nomi inglizcha", kf_fikr_en: "Fikrim inglizcha", kf_nom_ru: "Nomi ruscha", kf_fikr_ru: "Fikrim ruscha", kf_ochir: "Kitobni o‘chirish",
      kx_nom: "Kitob nomini yozing.", kx_muallif: "Muallifini yozing.", kx_boshladi: "Boshlagan sanangizni tanlang.", kx_tugadi: "Tugatgan sanangizni tanlang.",
      kx_fikr: "Kitob haqida bir jumla yozing.", kx_teskari: "Tugatgan sana boshlagan sanadan oldin bo‘lib qoldi.", kx_kelajak: "Sana bugundan keyin bo‘lmasin.",
      km_tugadi: n => `“${n}” o‘qilganlar tarixiga yozildi.`, km_ochdi: n => `“${n}” o‘chirildi.`,
      mt_til: "Qaysi tildagi matn", mt_izoh: "Maydon bo‘sh qolsa, asl matn qaytadi. *Yulduzcha* orasidagi gap saytda ajralib turadi, yulduzchalarni o‘chirmang.", mt_bosh: "Bosh sahifa", mt_haqimda: "Men haqimda", mt_ish: "Ishim", mt_suhbat: "“Mendan so‘rang” javoblari",
      mt_kasb: "Kasbim", mt_kirish: "Qisqa tanishtiruv", mt_hozir: "Hozir nima bilan bandman", mt_shior_html: "Shiorim (*yulduzcha* orasidagi so‘z boshqa rangda chiqadi)",
      mt_haq_1: "Birinchi xatboshi", mt_haq_2: "Ikkinchi xatboshi", mt_yosh: "Yoshim", mt_k_til_izoh: "Tillar", mt_f_hozir_i: "Hozir", mt_f_maqsad_i: "Maqsad",
      mt_ish_joy: "Ish joyim", mt_i_vaqt: "Shahar va vaqti", mt_i_1: "Nima ish qilaman", mt_i_2: "Markaz haqida",
      mt_j_kim: "Sardor kim?", mt_j_maqsad: "Maqsading nima?", mt_j_til: "Qaysi tillarni bilasan?", mt_j_ish: "Ish haqida",
      mt_loyiha: "Loyihalar", mt_l_qisqa: "Sayt: qisqacha", mt_l_m_html: "Sayt: muammo", mt_l_y_html: "Sayt: yechim", mt_l_n1_html: "Sayt: 1-natija", mt_l_n2_html: "Sayt: 2-natija", mt_l_n3_html: "Sayt: 3-natija",
      mt_p_qisqa: "Panel: qisqacha", mt_p_m_html: "Panel: muammo", mt_p_y_html: "Panel: yechim", mt_p_n1_html: "Panel: 1-natija", mt_p_n2_html: "Panel: 2-natija", mt_p_n3_html: "Panel: 3-natija",
      mt_eski: "Boshqa tilda o‘zgartirgansiz, bu yerda hali eski matn turibdi.", mt_eskilar: n => `, ${n} ta matn eski`, mt_x_yosh: "Yoshni raqam bilan yozing.",
      rz_izoh: "Bu rasm saytning menyusida turadi, uni hamma ko‘radi.", rz_och: "Rasmni almashtirish",
      rs_sar: "Saytdagi rasm", rs_izoh: "Bu rasmni saytga kirgan hamma ko‘radi."
    },
    en: {
      sz_sar: "Site settings", sz_bolim: "Sections", sz_kitob: "Books", sz_matn: "Texts", sz_rasm: "Photo",
      sz_kir_izoh: "This part is only for the owner of the site. Sign in with your Google account once, and the settings button will stay in the menu in this browser. Visitors don’t see it.",
      sz_kir: "Sign in with Google", sz_tayyorlanmoqda: "Getting ready…", sz_chiq: "Sign out", sz_panel: "Open the DashMe panel",
      sz_saqla: "Save", sz_saqlanmoqda: "Saving…", sz_bekor: "Cancel", sz_qaytar: "Undo",
      sz_saqlandi: "Saved, it’s on the site now.", sz_shior: "Saved. The motto under the link will update by itself in about half an hour.", sz_qaytdi: "Restored.",
      sx_tarmoq: "Could not connect. Check your internet connection and try again.",
      sx_tosildi: "The browser blocked the Google window. Allow pop-ups from the address bar and click again.",
      sx_begona: "This account does not belong to the owner of the site. Sign in with your own account.",
      sx_kirish: "Could not sign in. Please try once more.",
      sx_kirilmagan: "Sign in with Google again, then save once more. What you typed is kept.",
      sx_ruxsat: "The database refused: the rule in Firebase has not been updated yet.",
      sx_saqlanmadi: "Not saved. Check your internet connection and try again. What you typed is still here.",
      sx_band: "Another device is changing this too. Save again in a moment.",
      kz_yoq: "No book in progress. Add the next one.", kz_yangi: "I started a new book",
      kz_oqilgan: "Books I’ve finished", kz_oldin: "Add a book I read earlier", kz_sanasiz: "No start date yet", kz_sanalarsiz: "No dates yet",
      kf_yangi: "New book", kf_oldin: "A book I read earlier", kf_tahrir: "Edit the book", kf_tugat: n => `I finished “${n}”`,
      kf_holat: "Status", kf_oqildi: "Finished", kf_nom: "Title", kf_muallif: "Author", kf_boshladi: "Started on", kf_tugadi: "Finished on",
      kf_fikr: "My thought in one sentence (in Uzbek)", kf_sevimli: "One of my favourites", kf_tarjima: "In English and Russian (optional)",
      kf_nom_en: "Title in English", kf_fikr_en: "Thought in English", kf_nom_ru: "Title in Russian", kf_fikr_ru: "Thought in Russian", kf_ochir: "Delete the book",
      kx_nom: "Enter the title.", kx_muallif: "Enter the author.", kx_boshladi: "Choose the date you started.", kx_tugadi: "Choose the date you finished.",
      kx_fikr: "Write one sentence about the book.", kx_teskari: "The finish date is earlier than the start date.", kx_kelajak: "The date can’t be later than today.",
      km_tugadi: n => `“${n}” was added to your reading history.`, km_ochdi: n => `“${n}” was deleted.`,
      mt_til: "Language of the text", mt_izoh: "Leave a field empty to bring back the original text. Words between *asterisks* stand out on the site, so keep the asterisks.", mt_bosh: "Home", mt_haqimda: "About me", mt_ish: "My job", mt_suhbat: "“Ask me” answers",
      mt_kasb: "My role", mt_kirish: "Short introduction", mt_hozir: "What I’m busy with now", mt_shior_html: "My motto (words between *asterisks* get another colour)",
      mt_haq_1: "First paragraph", mt_haq_2: "Second paragraph", mt_yosh: "My age", mt_k_til_izoh: "Languages", mt_f_hozir_i: "Now", mt_f_maqsad_i: "Goal",
      mt_ish_joy: "Where I work", mt_i_vaqt: "City and dates", mt_i_1: "What I do", mt_i_2: "About the centre",
      mt_j_kim: "Who is Sardor?", mt_j_maqsad: "What is your goal?", mt_j_til: "Which languages do you speak?", mt_j_ish: "About work",
      mt_loyiha: "Projects", mt_l_qisqa: "Site: summary", mt_l_m_html: "Site: problem", mt_l_y_html: "Site: solution", mt_l_n1_html: "Site: result 1", mt_l_n2_html: "Site: result 2", mt_l_n3_html: "Site: result 3",
      mt_p_qisqa: "Panel: summary", mt_p_m_html: "Panel: problem", mt_p_y_html: "Panel: solution", mt_p_n1_html: "Panel: result 1", mt_p_n2_html: "Panel: result 2", mt_p_n3_html: "Panel: result 3",
      mt_eski: "You changed this in another language. Here it is still the old text.", mt_eskilar: n => `, old texts: ${n}`, mt_x_yosh: "Enter the age as a number.",
      rz_izoh: "This photo sits in the site menu, and everyone sees it.", rz_och: "Change the photo",
      rs_sar: "Photo on the site", rs_izoh: "Everyone who visits the site sees this photo."
    },
    ru: {
      sz_sar: "Настройки сайта", sz_bolim: "Разделы", sz_kitob: "Книги", sz_matn: "Тексты", sz_rasm: "Фото",
      sz_kir_izoh: "Эта часть только для владельца сайта. Войдите через Google один раз, и кнопка настроек останется в меню в этом браузере. Посетители её не видят.",
      sz_kir: "Войти через Google", sz_tayyorlanmoqda: "Подготовка…", sz_chiq: "Выйти", sz_panel: "Открыть панель DashMe",
      sz_saqla: "Сохранить", sz_saqlanmoqda: "Сохраняется…", sz_bekor: "Отмена", sz_qaytar: "Вернуть",
      sz_saqlandi: "Сохранено, уже видно на сайте.", sz_shior: "Сохранено. Девиз под ссылкой обновится сам примерно за полчаса.", sz_qaytdi: "Возвращено.",
      sx_tarmoq: "Не удалось подключиться. Проверьте интернет и попробуйте ещё раз.",
      sx_tosildi: "Браузер заблокировал окно Google. Разрешите всплывающие окна в адресной строке и нажмите ещё раз.",
      sx_begona: "Этот аккаунт не принадлежит владельцу сайта. Войдите со своим аккаунтом.",
      sx_kirish: "Не удалось войти. Попробуйте ещё раз.",
      sx_kirilmagan: "Снова войдите через Google и сохраните ещё раз. Написанное не пропадёт.",
      sx_ruxsat: "База отказала: правило в Firebase ещё не обновлено.",
      sx_saqlanmadi: "Не сохранено. Проверьте интернет и попробуйте ещё раз. Написанное осталось здесь.",
      sx_band: "На другом устройстве тоже идут изменения. Сохраните ещё раз чуть позже.",
      kz_yoq: "Сейчас книги в чтении нет. Добавьте следующую.", kz_yangi: "Начал новую книгу",
      kz_oqilgan: "Прочитанные", kz_oldin: "Добавить прочитанную раньше", kz_sanasiz: "Дата начала не указана", kz_sanalarsiz: "Даты не указаны",
      kf_yangi: "Новая книга", kf_oldin: "Книга, прочитанная раньше", kf_tahrir: "Изменить книгу", kf_tugat: n => `Закончил «${n}»`,
      kf_holat: "Статус", kf_oqildi: "Прочитал", kf_nom: "Название", kf_muallif: "Автор", kf_boshladi: "Дата начала", kf_tugadi: "Дата окончания",
      kf_fikr: "Моя мысль одной фразой (на узбекском)", kf_sevimli: "Одна из любимых", kf_tarjima: "На английском и русском (не обязательно)",
      kf_nom_en: "Название на английском", kf_fikr_en: "Мысль на английском", kf_nom_ru: "Название на русском", kf_fikr_ru: "Мысль на русском", kf_ochir: "Удалить книгу",
      kx_nom: "Напишите название.", kx_muallif: "Напишите автора.", kx_boshladi: "Выберите дату начала.", kx_tugadi: "Выберите дату окончания.",
      kx_fikr: "Напишите о книге одну фразу.", kx_teskari: "Дата окончания раньше даты начала.", kx_kelajak: "Дата не может быть позже сегодняшней.",
      km_tugadi: n => `«${n}» добавлена в историю чтения.`, km_ochdi: n => `«${n}» удалена.`,
      mt_til: "Язык текста", mt_izoh: "Если оставить поле пустым, вернётся исходный текст. Слова между *звёздочками* выделяются на сайте, не удаляйте звёздочки.", mt_bosh: "Главная", mt_haqimda: "Обо мне", mt_ish: "Моя работа", mt_suhbat: "Ответы «Спросите меня»",
      mt_kasb: "Моя должность", mt_kirish: "Короткое знакомство", mt_hozir: "Чем занят сейчас", mt_shior_html: "Мой девиз (слова между *звёздочками* будут другого цвета)",
      mt_haq_1: "Первый абзац", mt_haq_2: "Второй абзац", mt_yosh: "Мой возраст", mt_k_til_izoh: "Языки", mt_f_hozir_i: "Сейчас", mt_f_maqsad_i: "Цель",
      mt_ish_joy: "Место работы", mt_i_vaqt: "Город и даты", mt_i_1: "Что я делаю", mt_i_2: "О центре",
      mt_j_kim: "Кто такой Сардор?", mt_j_maqsad: "Какая у тебя цель?", mt_j_til: "Какие языки знаешь?", mt_j_ish: "О работе",
      mt_loyiha: "Проекты", mt_l_qisqa: "Сайт: кратко", mt_l_m_html: "Сайт: проблема", mt_l_y_html: "Сайт: решение", mt_l_n1_html: "Сайт: результат 1", mt_l_n2_html: "Сайт: результат 2", mt_l_n3_html: "Сайт: результат 3",
      mt_p_qisqa: "Панель: кратко", mt_p_m_html: "Панель: проблема", mt_p_y_html: "Панель: решение", mt_p_n1_html: "Панель: результат 1", mt_p_n2_html: "Панель: результат 2", mt_p_n3_html: "Панель: результат 3",
      mt_eski: "Вы изменили это на другом языке, здесь ещё старый текст.", mt_eskilar: n => `, старых текстов: ${n}`, mt_x_yosh: "Напишите возраст цифрами.",
      rz_izoh: "Это фото стоит в меню сайта, его видят все.", rz_och: "Сменить фото",
      rs_sar: "Фото на сайте", rs_izoh: "Это фото видят все, кто заходит на сайт."
    }
  };
  for (const l in MATN) Object.assign(MATNLAR[l], MATN[l]);

  const tanlov = (nom, belgi, r) => `<div class="sz-tanlov" role="radiogroup" ${belgi}>${r.map(([q, xos]) => `<label><input type="radio" name="${nom}" value="${q}"><span ${xos}</span></label>`).join("")}</div>`;
  const tillar = [["uz", 'lang="uz">O‘zbekcha'], ["en", 'lang="en">English'], ["ru", 'lang="ru">Русский']];
  const maydon = (id, xos = "") => `<p class="sz-maydon"><label for="kf-${id}" data-i="kf_${id}"></label><input id="kf-${id}" type="text" maxlength="120" autocomplete="off" ${xos}></p>`;
  const uzun = (id, xos = "") => `<p class="sz-maydon"><label for="kf-${id}" data-i="kf_${id}"></label><textarea id="kf-${id}" maxlength="400" rows="2" ${xos}></textarea></p>`;

  document.body.insertAdjacentHTML("beforeend", `
<dialog class="yon-oyna sozlama" id="sozlama" aria-labelledby="sz-sar">
  <div class="oyna-bosh">
    <h2 id="sz-sar" data-i="sz_sar"></h2>
    <button type="button" class="oyna-yop" id="sz-yop" data-i-label="yopish"><svg class="ik" aria-hidden="true"><use href="#i-yopish"/></svg></button>
  </div>
  <div class="oyna-tana">
    <section id="sz-kirish" hidden>
      <p data-i="sz_kir_izoh"></p>
      <button type="button" class="tugma tugma-qizil" id="sz-kir"></button>
    </section>
    <div id="sz-ichi" hidden>
      ${tanlov("sz-bolim", 'data-i-label="sz_bolim"', [["kitob", 'data-i="sz_kitob">'], ["matn", 'data-i="sz_matn">'], ["rasm", 'data-i="sz_rasm">']])}

      <div data-bolim="kitob">
        <div id="kz-royxat">
          <section>
            <h3 data-i="kt_hozir"></h3>
            <p id="kz-yoq" data-i="kz_yoq"></p>
            <ul class="sz-kitoblar" id="kz-hozir"></ul>
            <button type="button" class="tugma tugma-qizil" id="kz-yangi" data-i="kz_yangi"></button>
          </section>
          <section>
            <h3 data-i="kz_oqilgan"></h3>
            <ul class="sz-kitoblar" id="kz-oqilgan"></ul>
            <button type="button" class="tugma tugma-chiziq" id="kz-oldin" data-i="kz_oldin"></button>
          </section>
        </div>
        <form id="kf" novalidate hidden>
          <h3 id="kf-sar"></h3>
          <div id="kf-holat">${tanlov("kf-holat", 'data-i-label="kf_holat"', [["hozir", 'data-i="kt_hozir">'], ["oqilgan", 'data-i="kf_oqildi">']])}</div>
          ${maydon("nom", 'lang="uz"')}${maydon("muallif", 'lang="uz"')}
          <div class="sz-sanalar">
            <p class="sz-maydon"><label for="kf-boshladi" data-i="kf_boshladi"></label><input id="kf-boshladi" type="date"></p>
            <p class="sz-maydon" data-oqilgan><label for="kf-tugadi" data-i="kf_tugadi"></label><input id="kf-tugadi" type="date"></p>
          </div>
          <div data-oqilgan>
            ${uzun("fikr", 'lang="uz"')}
            <label class="sz-belgi"><input type="checkbox" id="kf-sevimli"><span data-i="kf_sevimli"></span></label>
          </div>
          <details>
            <summary data-i="kf_tarjima"></summary>
            ${maydon("nom_en", 'lang="en"')}<div data-oqilgan>${uzun("fikr_en", 'lang="en"')}</div>${maydon("nom_ru", 'lang="ru"')}<div data-oqilgan>${uzun("fikr_ru", 'lang="ru"')}</div>
          </details>
          <p class="sz-xato" id="kf-xato" role="alert"></p>
          <div class="tugmalar">
            <button type="submit" class="tugma tugma-qizil" data-saqla></button>
            <button type="button" class="tugma tugma-chiziq" id="kf-bekor" data-i="sz_bekor"></button>
          </div>
          <button type="button" class="sz-ochir" id="kf-ochir" data-i="kf_ochir"></button>
        </form>
      </div>

      <form data-bolim="matn" id="mt" novalidate>
        ${tanlov("mt-til", 'data-i-label="mt_til"', tillar)}
        <p class="sz-izoh" data-i="mt_izoh"></p>
        <div id="mt-guruhlar"></div>
        <div class="sz-past">
          <p class="sz-xato" id="mt-xato" role="alert"></p>
          <div class="tugmalar">
            <button type="submit" class="tugma tugma-qizil" data-saqla></button>
            <button type="button" class="tugma tugma-chiziq" id="mt-bekor" data-i="sz_bekor"></button>
          </div>
        </div>
      </form>

      <section data-bolim="rasm">
        <img class="rasm-doira" id="rz-surat" width="320" height="320" alt="">
        <p data-i="rz_izoh"></p>
        <button type="button" class="tugma tugma-qizil" id="rz-och" data-i="rz_och"></button>
      </section>

      <footer class="sz-hisob">
        <a class="havola" href="panel.html" data-i="sz_panel"></a>
        <p><span id="sz-kim"></span> <button type="button" class="havola" id="sz-chiq" data-i="sz_chiq"></button></p>
      </footer>
    </div>
  </div>
  <div class="sz-xabar" role="status"><p id="sz-xabar"></p><button type="button" id="sz-qaytar" data-i="sz_qaytar" hidden></button></div>
</dialog>`);

  const $ = id => document.getElementById(id);
  const oyna = $("sozlama"), kf = $("kf"), mt = $("mt");
  const tanlangan = nom => oyna.querySelector(`input[name="${nom}"]:checked`)?.value;
  const tanla = (nom, q) => { oyna.querySelector(`input[name="${nom}"][value="${q}"]`).checked = true; };
  const xato = kalit => Object.assign(new Error(kalit), { kalit });
  const bugun = () => { const h = new Date(), ikki = n => String(n).padStart(2, "0"); return `${h.getFullYear()}-${ikki(h.getMonth() + 1)}-${ikki(h.getDate())}`; };

  /* Xatolar kaliti bilan saqlanadi: til almashsa, matni ham almashadi */
  function xatoQoy(joy, kalit) {
    joy.dataset.kalit = kalit || "";
    joy.textContent = kalit ? t(kalit) : "";
  }
  const xabarQuti = $("sz-xabar").parentNode;
  let xabarVaqti = 0, qaytarish = null, xabarMatni = null;
  function xabar(f, qaytar) {
    clearTimeout(xabarVaqti);
    xabarMatni = f;
    qaytarish = qaytar || null;
    $("sz-xabar").textContent = f ? f() : "";
    $("sz-qaytar").hidden = !qaytar;
    if (f) xabarVaqti = setTimeout(xabar, qaytar ? 12000 : 6000);
  }

  /* ---------- Google hisobi ----------
     Sayt o‘z kirishini alohida saqlaydi ("sayt" nomli ilova): bu yerda kirish yoki chiqish paneldagi yozuvlarga ta’sir qilmaydi.
     Panelda kirilgan bo‘lsa, o‘sha hisob ham yaraydi. */
  let fb = null, hisoblar = [];
  let ulanish = null;
  const ulan = () => ulanish ||= (async () => {
    const [a, b] = await firebaseOl("app", "auth");
    const r = [b.getAuth(a.initializeApp(FIREBASE_SOZLAMA, "sayt"))];
    if (PROFIL.panelda()) r.push(b.getAuth(a.initializeApp(FIREBASE_SOZLAMA)));
    await Promise.all(r.map(h => h.authStateReady()));
    fb = b;
    hisoblar = r;
  })().catch(x => { ulanish = null; throw x; });
  const egasimi = u => !!u && u.emailVerified && u.email === EGASI;
  const kim = () => hisoblar.map(h => h.currentUser).find(egasimi) || null;

  async function kalitOl() {
    try { await ulan(); } catch { throw xato("sx_saqlanmadi"); }
    const u = kim();
    if (!u) throw xato("sx_kirilmagan");
    try { return await u.getIdToken(); } catch (x) { throw xato(x?.code === "auth/network-request-failed" ? "sx_saqlanmadi" : "sx_kirilmagan"); }
  }

  function kirildi() {
    const q = keyin;
    keyin = "";
    korsat();
    if (q) oyna.close();
    if (q === "rasm") RASM.och();
  }
  /* Panelda kirilgan bo‘lsa, hisob egasiniki ekani tekshirilgach, qayta kirish so‘ralmaydi */
  async function panelni() {
    if (!PROFIL.panelda() || xotira.ol("sayt-egasi") === "chiqdi") return;
    await ulan();
    if (!kim()) return;
    PROFIL.egasi("panel");
    if (oyna.open && !$("sz-kirish").hidden) kirildi();
  }
  function kirishTugmasi() {
    $("sz-kir").disabled = !fb && !$("sz-kir").dataset.uzildi;
    $("sz-kir").textContent = t($("sz-kir").disabled ? "sz_tayyorlanmoqda" : "sz_kir");
  }
  // Kutubxona oldindan yuklanadi: Google oynasi faqat tugma bosilgan zahoti ochilsa, brauzer uni to‘smaydi
  async function kirishgaTayyor() {
    delete $("sz-kir").dataset.uzildi;
    kirishTugmasi();
    try { await ulan(); } catch { $("sz-kir").dataset.uzildi = "1"; xatoQoy($("sz-kir-xato"), "sx_tarmoq"); }
    kirishTugmasi();
  }
  $("sz-kir").insertAdjacentHTML("beforebegin", '<p class="sz-xato" id="sz-kir-xato" role="alert"></p>');
  $("sz-kir").addEventListener("click", async () => {
    xatoQoy($("sz-kir-xato"), null);
    if (!fb) { await kirishgaTayyor(); return; }
    const g = new fb.GoogleAuthProvider(), h = hisoblar[0];
    g.setCustomParameters({ prompt: "select_account" });
    h.languageCode = til;
    $("sz-kir").disabled = true;
    try {
      const { user } = await fb.signInWithPopup(h, g);
      if (!egasimi(user)) { await fb.signOut(h); throw xato("sx_begona"); }
      PROFIL.egasi("sayt");
      kirildi();
    } catch (x) {
      const k = x?.kalit || { "auth/popup-closed-by-user": "", "auth/cancelled-popup-request": "", "auth/popup-blocked": "sx_tosildi", "auth/network-request-failed": "sx_tarmoq" }[x?.code];
      xatoQoy($("sz-kir-xato"), k ?? "sx_kirish");
    } finally { kirishTugmasi(); }
  });
  $("sz-chiq").addEventListener("click", async () => {
    PROFIL.egasi("chiqdi");
    oyna.close();
    try { await ulan(); await fb.signOut(hisoblar[0]); } catch { /* internet yo‘q: belgi olib tashlandi, tugmalar ko‘rinmaydi */ }
  });

  /* ---------- Bazaga yozish ---------- */
  const javobXatosi = s => xato(s === 401 ? "sx_kirilmagan" : s === 403 ? "sx_ruxsat" : "sx_saqlanmadi");
  async function sora(manzil, kalit, xos) {
    try { return await fetch(manzil, { cache: "no-store", ...xos, signal: AbortSignal.timeout(20000), headers: { Authorization: `Bearer ${kalit}`, "Content-Type": "application/json" } }); }
    catch { throw xato("sx_saqlanmadi"); }
  }
  async function rasmSaqla(r) {
    let kalit;
    try { kalit = await kalitOl(); } catch (x) {
      if (x.kalit === "sx_kirilmagan") {   // rasm oynasi ostida kutib turadi: kirgach, saqlash yana bosiladi
        keyin = "davom";
        kirishKorsat();
        oynaniOch();
      }
      throw x;
    }
    const j = await sora(`${PROFIL.HUJJAT}&updateMask.fieldPaths=rasm`, kalit, { method: "PATCH", body: JSON.stringify({ fields: { rasm: r ? { stringValue: r } : { nullValue: null } } }) });
    if (!j.ok) throw javobXatosi(j.status);
    PROFIL.qabul(await j.json());
  }
  /* Avval bazadagi eng yangi holat olinadi, o‘zgarish o‘shaning ustiga qo‘yiladi. Shu orada boshqa qurilma yozib ulgursa, baza rad etadi
     va hammasi boshidan qilinadi: ikki qurilmaning o‘zgarishi bir-birini bosib ketmaydi. */
  async function saqla(ozgartir) {
    const kalit = await kalitOl();
    for (let i = 0; i < 4; i++) {
      const j = await sora(PROFIL.HUJJAT, kalit);
      if (!j.ok && j.status !== 404) throw javobXatosi(j.status);
      const h = j.ok ? await j.json() : null;
      let xom = {};
      try { xom = JSON.parse(h?.fields?.sayt?.stringValue || "{}"); } catch { throw xato("sx_saqlanmadi"); }   // o‘qib bo‘lmagan narsaning ustiga yozilmaydi
      const { kitoblar, matn } = PROFIL.ochib(h || {});
      const yangi = { ...xom, ...ozgartir({ kitoblar, matn }) };
      const shart = h ? `currentDocument.updateTime=${encodeURIComponent(h.updateTime)}` : "currentDocument.exists=false";
      const y = await sora(`${PROFIL.HUJJAT}&updateMask.fieldPaths=sayt&${shart}`, kalit, { method: "PATCH", body: JSON.stringify({ fields: { sayt: { stringValue: JSON.stringify(yangi) } } }) });
      if (y.ok) { PROFIL.qabul(await y.json()); return; }
      const sabab = (await y.json().catch(() => null))?.error?.status;
      if (!["FAILED_PRECONDITION", "ABORTED", "ALREADY_EXISTS", "NOT_FOUND"].includes(sabab)) throw javobXatosi(y.status);
    }
    throw xato("sx_band");
  }
  /* Saqlash paytida shakl qulflanadi. Xato bo‘lsa, yozilganlar joyida qoladi */
  let bandmi = false;
  function saqlaTugmalari() {
    for (const b of oyna.querySelectorAll("[data-saqla]")) b.textContent = t(bandmi ? "sz_saqlanmoqda" : "sz_saqla");
    oyna.setAttribute("aria-busy", String(bandmi));
    for (const b of oyna.querySelectorAll("#sz-ichi :is(button, input, textarea)")) b.disabled = bandmi;
  }
  async function bajar(ozgartir, xatoJoyi) {
    if (bandmi) return false;
    const oldin = document.activeElement;
    bandmi = true;
    xabar();
    if (xatoJoyi) xatoQoy(xatoJoyi, null);
    saqlaTugmalari();
    let muammo = null;
    try { await saqla(ozgartir); } catch (x) { muammo = x?.kalit || "sx_saqlanmadi"; }
    bandmi = false;
    saqlaTugmalari();
    matnHolati();
    if (oyna.open && oyna.contains(oldin)) oldin.focus({ preventScroll: true });
    if (muammo) {
      if (xatoJoyi) { xatoQoy(xatoJoyi, muammo); xatoJoyi.scrollIntoView({ block: "nearest" }); } else xabar(() => t(muammo));
      if (muammo === "sx_kirilmagan") { kirishKorsat(); xatoQoy($("sz-kir-xato"), muammo); oynaniOch(); }
    }
    return !muammo;
  }

  /* ---------- Kitoblar ---------- */
  let tarixdan = false;   // shakl kitoblar tarixidan ochilgan
  let ish = null;   // ochiq shakl: { tur: "yangi" | "oldin" | "tugat" | "tahrir", k: kitob, yozildi: saqlanmagan yozuv bor }
  const KF = ["nom", "muallif", "boshladi", "tugadi", "fikr", "nom_en", "fikr_en", "nom_ru", "fikr_ru"];

  function kitobQatori(k) {
    const li = document.createElement("li"), matni = document.createElement("div"), tugmalar = document.createElement("div");
    const yoz = (nom, m, l) => { const e = document.createElement(nom); e.textContent = m; if (l) e.lang = l; matni.append(e); };
    const tugma = (sinf, kalit, f) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = sinf;
      b.textContent = t(kalit);
      b.setAttribute("aria-label", `${t(kalit)}: ${k.nom}`);
      b.disabled = bandmi;
      b.addEventListener("click", f);
      tugmalar.append(b);
    };
    yoz("b", k.nom, "uz");
    if (k.muallif) yoz("span", k.muallif, "uz");
    const sanalar = [k.boshladi, k.tugadi].filter(Boolean).map(KITOB.sana);
    yoz("small", sanalar.join(" – ") || t(k.holat === "hozir" ? "kz_sanasiz" : "kz_sanalarsiz"));
    if (k.holat === "hozir") tugma("tugma tugma-kichik tugma-qora", "kz_tugatdim", () => shaklOch("tugat", k));
    tugma("tugma tugma-kichik tugma-chiziq", "kz_tahrir", () => shaklOch("tahrir", k));
    li.dataset.id = k.id;
    li.append(matni, tugmalar);
    return li;
  }
  function kitoblarChiz() {
    const { hozir, oqilgan } = KITOB.tartibla(PROFIL.hozir.kitoblar);
    $("kz-hozir").replaceChildren(...hozir.map(kitobQatori));
    $("kz-oqilgan").replaceChildren(...oqilgan.map(kitobQatori));
    $("kz-yoq").hidden = hozir.length > 0;
  }

  const shaklHolati = () => (ish.tur === "tahrir" ? tanlangan("kf-holat") : ish.tur === "yangi" ? "hozir" : "oqilgan");
  function shaklMoslash() {
    const oqilgan = shaklHolati() === "oqilgan";
    for (const e of kf.querySelectorAll("[data-oqilgan]")) e.hidden = !oqilgan;
    if (oqilgan && ish.tur === "tahrir" && ish.k.holat === "hozir" && !$("kf-tugadi").value) $("kf-tugadi").value = bugun();
  }
  function shaklOch(tur, k = null) {
    ish = { tur, k };
    xabar();
    const q = { nom: k?.nom, muallif: k?.muallif, boshladi: k?.boshladi, tugadi: k?.tugadi, fikr: k?.fikr.uz, nom_en: k?.tarjima.en, fikr_en: k?.fikr.en, nom_ru: k?.tarjima.ru, fikr_ru: k?.fikr.ru };
    for (const n of KF) { $(`kf-${n}`).value = q[n] || ""; $(`kf-${n}`).removeAttribute("aria-invalid"); }
    for (const n of ["boshladi", "tugadi"]) $(`kf-${n}`).max = bugun();
    if (tur === "yangi") $("kf-boshladi").value = bugun();
    if (tur === "tugat") $("kf-tugadi").value = bugun();
    $("kf-sevimli").checked = !!k?.sevimli;
    kf.querySelector("details").open = false;
    $("kf-holat").hidden = $("kf-ochir").hidden = tur !== "tahrir";
    tanla("kf-holat", k?.holat || "hozir");
    xatoQoy($("kf-xato"), null);
    sarlavha();
    shaklMoslash();
    $("kz-royxat").hidden = true;
    kf.hidden = false;
    oyna.scrollTop = 0;
    (tur === "tugat" ? (k.boshladi ? $("kf-fikr") : $("kf-boshladi")) : tur === "tahrir" ? $("kf-sar") : $("kf-nom")).focus({ preventScroll: true });
  }
  function sarlavha() { if (ish) $("kf-sar").textContent = t(`kf_${ish.tur}`, ish.k?.nom); }
  function shaklYop(fokus) {
    ish = null;
    kf.hidden = true;
    $("kz-royxat").hidden = false;
    oyna.scrollTop = 0;
    if (tarixdan) {   // ish tarix oynasida boshlangan: o‘sha yerga qaytiladi, xabar ham o‘sha yerda chiqadi
      oyna.close();
      KITOB.oyna.append(xabarQuti);
      KITOB.fokus(fokus);
      return;
    }
    const li = fokus && [...oyna.querySelectorAll("#kz-royxat li")].find(e => e.dataset.id === fokus);
    (li?.querySelector("button") || $("kz-yangi")).focus({ preventScroll: !li });
  }

  /* Tugatilgan kitobda ikkala sana va fikr so‘raladi. Oldin o‘qilganida esa sanasi esda qolmagan bo‘lishi mumkin */
  function shaklTekshir(k) {
    const tugatildi = k.holat === "oqilgan" && (ish.tur === "tugat" || ish.k?.holat === "hozir");
    const kerak = [["nom", !k.nom], ["muallif", !k.muallif], ["boshladi", !k.boshladi && (k.holat === "hozir" || tugatildi)],
      ["tugadi", tugatildi && !k.tugadi], ["fikr", tugatildi && !k.fikr.uz]].find(([, yoq]) => yoq);
    if (kerak) return [kerak[0], `kx_${kerak[0]}`];
    if (k.boshladi > bugun()) return ["boshladi", "kx_kelajak"];
    if (k.tugadi > bugun()) return ["tugadi", "kx_kelajak"];
    if (k.boshladi && k.tugadi && k.tugadi < k.boshladi) return ["tugadi", "kx_teskari"];
    return null;
  }
  kf.addEventListener("submit", async e => {
    e.preventDefault();
    if (bandmi || !ish) return;
    const q = n => $(`kf-${n}`).value.trim().replace(/\s+/g, " "), holat = shaklHolati(), oqilgan = holat === "oqilgan";
    const { tur, k: eski } = ish;
    // Hali o‘qilayotgan kitobga o‘tkazilsa ham, yozilgan fikr yo‘qolmaydi: u faqat ko‘rinmaydi
    const k = {
      id: eski?.id || `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      holat, nom: q("nom"), muallif: q("muallif"), boshladi: q("boshladi"), tugadi: oqilgan ? q("tugadi") : "", sevimli: $("kf-sevimli").checked,
      fikr: { uz: q("fikr"), en: q("fikr_en"), ru: q("fikr_ru") }, tarjima: { en: q("nom_en"), ru: q("nom_ru") }
    };
    for (const n of KF) $(`kf-${n}`).removeAttribute("aria-invalid");
    const muammo = shaklTekshir(k);
    if (muammo) {
      xatoQoy($("kf-xato"), muammo[1]);
      $(`kf-${muammo[0]}`).setAttribute("aria-invalid", "true");
      $(`kf-${muammo[0]}`).focus();
      return;
    }
    const boldi = await bajar(({ kitoblar, matn }) => ({ matn, kitoblar: kitoblar.some(x => x.id === k.id) ? kitoblar.map(x => (x.id === k.id ? k : x)) : [k, ...kitoblar] }), $("kf-xato"));
    if (!boldi) return;
    shaklYop(tur === "tugat" && !tarixdan ? null : k.id);   // tugatgach keyingi kitobni kiritish tugmasi tayyor turadi
    xabar(tur === "tugat" ? () => t("km_tugadi", k.nom) : () => t("sz_saqlandi"));
  });
  $("kf-ochir").addEventListener("click", async () => {
    const { k } = ish;
    let joyi = 0;
    const boldi = await bajar(({ kitoblar, matn }) => {
      joyi = Math.max(0, kitoblar.findIndex(x => x.id === k.id));
      return { matn, kitoblar: kitoblar.filter(x => x.id !== k.id) };
    }, $("kf-xato"));
    if (!boldi) return;
    shaklYop();
    xabar(() => t("km_ochdi", k.nom), async () => {
      if (await bajar(({ kitoblar, matn }) => ({ matn, kitoblar: kitoblar.some(x => x.id === k.id) ? kitoblar : [...kitoblar.slice(0, joyi), k, ...kitoblar.slice(joyi)] }))) xabar(() => t("sz_qaytdi"));
    });
  });
  $("sz-qaytar").addEventListener("click", () => { const f = qaytarish; xabar(); f?.(); });
  $("kf-bekor").addEventListener("click", () => shaklYop(ish.k?.id));
  $("kz-yangi").addEventListener("click", () => shaklOch("yangi"));
  $("kz-oldin").addEventListener("click", () => shaklOch("oldin"));
  $("kf-holat").addEventListener("change", shaklMoslash);
  kf.addEventListener("input", () => { ish.yozildi = true; });
  $("kf-sar").tabIndex = -1;

  /* ---------- Matnlar ---------- */
  const qoralama = {};   // hali saqlanmagan o‘zgarishlar: "uz|kasb" → matn
  const matnTili = () => tanlangan("mt-til");
  const saqlangan = (l, k) => PROFIL.hozir.matn[k]?.[l] ?? PROFIL.asl(l, k);
  const matnOl = (l, k) => qoralama[`${l}|${k}`] ?? saqlangan(l, k);
  const ozgargan = (l, k) => { const m = matnOl(l, k).trim(); return m !== "" && m !== PROFIL.asl(l, k); };
  const eskimi = (l, k) => !PROFIL.UMUMIY.has(k) && !ozgargan(l, k) && PROFIL.TILLAR.some(b => b !== l && ozgargan(b, k));

  function matnlarYasa() {
    $("mt-guruhlar").replaceChildren(...Object.entries(PROFIL.GURUHLAR).map(([g, kalitlar], i) => {
      const d = document.createElement("details"), s = document.createElement("summary");
      s.dataset.i = `mt_${g}`;
      d.open = i === 0;
      d.append(s, ...kalitlar.map(k => {
        const p = document.createElement("div"), l = document.createElement("label"), m = document.createElement(k === "yosh" ? "input" : "textarea"), eski = document.createElement("p");
        p.className = "sz-maydon";
        m.id = l.htmlFor = `mt-${k}`;
        m.dataset.kalit = k;
        m.setAttribute("aria-describedby", `mt-${k}-eski`);
        if (k === "yosh") { m.type = "text"; m.inputMode = "numeric"; m.maxLength = 3; } else { m.rows = 2; m.maxLength = 700; }
        l.dataset.i = `mt_${k}`;
        eski.id = `mt-${k}-eski`;
        eski.className = "sz-eski";
        eski.dataset.i = "mt_eski";
        p.append(l, m, eski);
        return p;
      }));
      return d;
    }));
  }
  const matnMaydonlari = () => $("mt-guruhlar").querySelectorAll("[data-kalit]");
  function matnlarChiz() {
    const l = matnTili();
    for (const m of matnMaydonlari()) {
      const q = matnOl(l, m.dataset.kalit);
      if (m.value !== q) m.value = q;
      m.lang = l;
    }
    matnHolati();
  }
  function matnHolati() {
    const l = matnTili(), bor = Object.keys(qoralama).length > 0;
    for (const m of matnMaydonlari()) $(`mt-${m.dataset.kalit}-eski`).hidden = !eskimi(l, m.dataset.kalit);
    for (const i of oyna.querySelectorAll('input[name="mt-til"]')) {
      const n = Object.values(PROFIL.GURUHLAR).flat().filter(k => eskimi(i.value, k)).length;
      i.parentNode.classList.toggle("eski-bor", n > 0);
      if (n) i.setAttribute("aria-label", i.nextSibling.textContent + t("mt_eskilar", n)); else i.removeAttribute("aria-label");
    }
    mt.querySelector("[data-saqla]").disabled = bandmi || !bor;
    $("mt-bekor").disabled = bandmi || !bor;
  }
  $("mt-guruhlar").addEventListener("input", e => {
    const k = e.target.dataset.kalit;
    xabar();
    for (const l of PROFIL.UMUMIY.has(k) ? PROFIL.TILLAR : [matnTili()]) {
      if (e.target.value === saqlangan(l, k)) delete qoralama[`${l}|${k}`]; else qoralama[`${l}|${k}`] = e.target.value;
    }
    xatoQoy($("mt-xato"), null);
    matnHolati();
  });
  for (const i of oyna.querySelectorAll('input[name="mt-til"]')) i.addEventListener("change", matnlarChiz);
  const qoralamaTozala = () => { for (const k in qoralama) delete qoralama[k]; };
  $("mt-bekor").addEventListener("click", () => { qoralamaTozala(); xatoQoy($("mt-xato"), null); matnlarChiz(); });
  mt.addEventListener("submit", async e => {
    e.preventDefault();
    const yozilgan = Object.entries(qoralama);
    if (bandmi || !yozilgan.length) return;
    if (yozilgan.some(([k, m]) => k.endsWith("|yosh") && m.trim() && !/^\d{1,3}$/.test(m.trim()))) {
      xatoQoy($("mt-xato"), "mt_x_yosh");
      $("mt-yosh").closest("details").open = true;
      $("mt-yosh").focus();
      return;
    }
    const boldi = await bajar(({ kitoblar, matn }) => {
      const y = structuredClone(matn);
      for (const [joy, m] of yozilgan) {
        const [l, k] = joy.split("|"), q = m.trim();
        if (q && q !== PROFIL.asl(l, k)) (y[k] ||= {})[l] = q; else if (y[k]) { delete y[k][l]; if (!Object.keys(y[k]).length) delete y[k]; }
      }
      return { kitoblar, matn: y };
    }, $("mt-xato"));
    if (!boldi) return;
    qoralamaTozala();
    matnlarChiz();
    // Havola ostida o‘zbekcha shior chiqadi, uni .github/workflows/havola.yml yangilab turadi
    xabar(() => t(yozilgan.some(([k]) => k === "uz|shior_html") ? "sz_shior" : "sz_saqlandi"));
  });
  addEventListener("beforeunload", e => { if (bandmi || ish?.yozildi || Object.keys(qoralama).length) e.preventDefault(); });

  /* ---------- Rasm ---------- */
  RASM.boshla(rasmSaqla);
  $("rz-och").addEventListener("click", () => RASM.och());

  /* ---------- Oyna ---------- */
  let keyin = "";   // kirgandan keyin nima ochiladi
  function bolimQoy() {
    const b = tanlangan("sz-bolim");
    for (const e of oyna.querySelectorAll("[data-bolim]")) e.hidden = e.dataset.bolim !== b;
    oyna.scrollTop = 0;
  }
  for (const i of oyna.querySelectorAll('input[name="sz-bolim"]')) i.addEventListener("change", () => { xabar(); bolimQoy(); });
  function kirishKorsat() {
    $("sz-kirish").hidden = false;
    $("sz-ichi").hidden = true;
    xatoQoy($("sz-kir-xato"), null);
    kirishgaTayyor();
  }
  function korsat() {
    $("sz-kirish").hidden = true;
    $("sz-ichi").hidden = false;
    $("sz-kim").textContent = kim()?.email || "";
    ulan().then(() => { $("sz-kim").textContent = kim()?.email || ""; }, () => { /* internet yo‘q: saqlashda aytiladi */ });
  }
  function oynaniOch() {
    if (oyna.open) return;
    oyna.append(xabarQuti);
    oyna.showModal();
  }
  function och(bolim, shakl) {
    keyin = bolim === "rasm" ? bolim : "";
    if (bolim === "rasm" && PROFIL.egasimi()) { RASM.och(); return; }
    if (bolim) { tanla("sz-bolim", bolim); bolimQoy(); }
    if (PROFIL.egasimi()) korsat();
    else { kirishKorsat(); panelni().catch(() => { /* internet yo‘q: kirish oynasida aytiladi */ }); }
    tarixdan = !!shakl;
    $("sz-sar").dataset.i = tarixdan ? "kt_tarix" : "sz_sar";
    $("sz-sar").textContent = t($("sz-sar").dataset.i);
    oyna.classList.toggle("faqat-shakl", tarixdan);
    oynaniOch();
    // Shu kitobning saqlanmay qolgan yozuvi bo‘lsa, u joyida turadi
    if (shakl && !(ish?.yozildi && ish.tur === shakl.tur && ish.k?.id === shakl.id)) shaklOch(shakl.tur, PROFIL.hozir.kitoblar.find(k => k.id === shakl.id));
  }
  function chiz() {
    kitoblarChiz();
    matnlarChiz();
    RASM.korsat(PROFIL.hozir.rasm);
    $("rz-surat").src = $("rasm-ich").getAttribute("src");
  }
  $("sz-yop").addEventListener("click", () => oyna.close());
  for (const o of [oyna, KITOB.oyna]) o.addEventListener("close", () => { if (xabarQuti.parentNode === o) xabar(); });
  chetidanYop(oyna);
  document.addEventListener("profil", chiz);
  document.addEventListener("til", () => {
    for (const p of oyna.querySelectorAll(".sz-xato")) if (p.dataset.kalit) p.textContent = t(p.dataset.kalit);
    if (xabarMatni) $("sz-xabar").textContent = xabarMatni();
    sarlavha();
    kirishTugmasi();
    saqlaTugmalari();
    chiz();
  });

  matnlarYasa();
  matnQoy(oyna);
  matnQoy($("rasm"));
  tanla("sz-bolim", "kitob");
  tanla("mt-til", til);
  bolimQoy();
  kirishTugmasi();
  saqlaTugmalari();
  chiz();

  return { och, panelni };
})();
