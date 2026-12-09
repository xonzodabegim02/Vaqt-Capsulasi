/* =========================================================
   TIME CAPSULE — PERSONAL DIGITAL DIARY & MEMORY ENGINE
   Vanilla JS + localStorage + MediaRecorder + Full i18n
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'time_capsule_db_v2';

  const DEFAULT_DATA = {
    profile: {
      name: 'Aziza',
      dob: '',
      bio: 'Bugungi fikrlar va ertangi xotiralar makoni',
      pin: '',
      avatar: ''
    },
    settings: {
      lang: 'uz',
      theme: 'light',
      locked: false
    },
    diary: [
      {
        id: 'd-1',
        title: 'Yangi boshlanish va sokinlik',
        category: 'Bugungi kunim',
        tags: ['sokinlik', 'reja'],
        content: 'Bugun o‘zimga vaqt ajratdim. Kichik qadamlar ham baribir olg‘a siljitadi.',
        date: todayISO(),
        time: '09:30',
        favorite: true,
        secret: false
      }
    ],
    dearMe: [
      {
        id: 'dm-1',
        topic: 'Men o‘zimni yaxshi ko‘raman',
        style: 'style-milk',
        body: 'Qiyin kunlarda ham o‘zingni qo‘llab-quvvatla. Sen harakat qilyapsan va shu kifoya.',
        date: todayISO()
      }
    ],
    futureMe: [
      {
        id: 'fm-1',
        title: '1 yildan keyingi menga maktub',
        openDate: addMonthsISO(12),
        openTime: '09:00',
        body: 'Umid qilamanki, bugun qo‘ygan maqsadlaring sari ishonch bilan yuribsan.',
        createdAt: todayISO()
      }
    ],
    dreams: [
      {
        id: 'dr-1',
        title: 'Ingliz tilini rivojlantirish',
        priority: 'Yuqori',
        targetDate: addMonthsISO(6),
        progress: 45,
        desc: 'Har kuni 20 daqiqa tinglash va yangi so‘zlar yodlash'
      }
    ],
    memories: [
      {
        id: 'mem-1',
        title: 'Kuzgi sayr',
        album: 'Sayohatlarim',
        date: todayISO(),
        desc: 'Xotirada qolgan sokin kun',
        photo: ''
      }
    ],
    gratitude: [
      {
        id: 'gr-1',
        date: todayISO(),
        item1: 'Sog‘lom va tetik uyg‘onganim uchun',
        item2: 'Yaqinlarimga samimiy suhbat uchun',
        item3: 'O‘zimni tinglay olganim uchun'
      }
    ],
    moods: [
      {
        id: 'md-1',
        date: todayISO(),
        mood: '😌 Tinch',
        note: 'Kundalik tartib yoqimli boshlandi'
      }
    ],
    voices: []
  };

  let db = loadDB();
  let currentSection = 'dashboard';
  let selectedMood = '😌 Tinch';
  let calYear = new Date().getFullYear();
  let calMonth = new Date().getMonth();
  let selectedCalDate = todayISO();
  let showOnlyFavorites = false;

  const I18N = {
    uz: {
      doc_title: 'TIME CAPSULE — Bugungi fikrlaring — ertangi xotiralaring',
      tagline: 'Bugungi fikrlaring — ertangi xotiralaring.',
      nav_dashboard: 'Dashboard',
      nav_diary: 'My Diary',
      nav_studio: 'Writing Studio',
      nav_dear: 'Dear Me',
      nav_future: 'Future Me',
      nav_dreams: 'My Dreams',
      nav_memories: 'My Memories',
      nav_gratitude: 'Gratitude',
      nav_mood: 'Mood Tracker',
      nav_voice: 'Voice Memories',
      nav_calendar: 'Calendar',
      nav_settings: 'Settings',
      lock_btn: 'Sahifani qulflash',
      greeting: 'Assalomu alaykum',
      today_mood_label: 'Bugungi kayfiyat:',
      stat_diary: 'Kundalik yozuvlari',
      stat_memories: 'Saqlangan xotiralar',
      stat_dreams: 'Bajarilgan maqsadlar',
      stat_future: 'Kelajak maktublari',
      quick_actions: 'Tezkor harakatlar',
      qa_new_diary: '+ Yangi kundalik',
      qa_studio: '✍️ Writing Studio',
      qa_future: '⏳ Kelajakka maktub',
      qa_gratitude: '🙏 Minnatdorchilik',
      recent_diary: 'So‘nggi kundalik yozuvlari',
      no_diary: 'Hozircha kundalik yozuvlari yo‘q.',
      future_banner: '🎉 Sizning kelajakdagi maktubingizni ochish vaqti keldi!',
      view_btn: 'Ko‘rish',
      diary_search: 'Sarlavha, matn yoki #teg bo‘yicha qidirish...',
      cat_all: 'Barcha kategoriyalar',
      cat_today: 'Bugungi kunim',
      cat_thoughts: 'Mening fikrlarim',
      cat_joy: 'Xursandchiliklarim',
      cat_sad: 'Xafaliklarim',
      cat_events: 'Hayotimdagi voqealar',
      cat_grat: 'Minnatdorchiligim',
      cat_about: 'O‘zim haqimda',
      cat_other: 'Boshqa',
      fav_btn: '🤍 Sevimlilar',
      new_entry_btn: '+ Yangi yozuv',
      diary_form_title: 'Yangi kundalik yozuvi',
      field_title: 'Sarlavha *',
      field_category: 'Kategoriya',
      field_tags: 'Teglar',
      field_content: 'Kundalik matni *',
      opt_secret: 'Maxfiy yozuv',
      opt_fav: 'Sevimlilarga qo‘shish',
      save_btn: 'Saqlash',
      cancel_btn: 'Bekor qilish',
      edit_btn: 'Tahrirlash',
      delete_btn: 'O‘chirish',
      studio_heading: 'Writing Studio — Shaxsiy Yozuv Muharriri',
      size_label: 'Hajm:',
      color_label: 'Matn rangi:',
      line_label: 'Qator oralig‘i:',
      paper_milk: 'Malochniy daftar',
      paper_cocoa: 'Karichniviy qog‘oz',
      paper_white: 'Oddiy oq',
      paper_beige: 'Bej daftar',
      paper_pink: 'Pushti kundalik',
      paper_dark: 'Qora elegant',
      paper_letter: 'Xat ko‘rinishi',
      paper_vintage: 'Vintage qog‘oz',
      studio_title_ph: 'Sahifa sarlavhasi...',
      save_to_diary: 'Kundalikka saqlash',
      copy_text: 'Matnni nusxalash',
      print_pdf: 'PDF / Chop etish',
      export_txt: 'TXT yuklash',
      dear_heading: '💌 Dear Me — O‘zimga Maktub',
      dear_topic_lbl: 'Tayyor mavzu tanlang',
      dear_style_lbl: 'Maktub dizayn uslubi',
      field_letter_body: 'Maktub matni *',
      save_letter_btn: 'Maktubni saqlash',
      saved_letters: 'Saqlangan maktublarim',
      future_heading: '⏳ Future Me — Kelajakdagi Men',
      future_note: 'Ochilish sanasi kelmaguncha maktub mazmuni yopiq saqlanadi. Sana sayt ochilganda tekshiriladi.',
      future_title_lbl: 'Maktub nomi *',
      future_period_lbl: 'Ochilish muddati',
      p_1m: '1 oy',
      p_3m: '3 oy',
      p_6m: '6 oy',
      p_1y: '1 yil',
      p_3y: '3 yil',
      p_5y: '5 yil',
      p_custom: 'O‘zim tanlagan sana',
      open_date_lbl: 'Ochilish sanasi *',
      open_time_lbl: 'Ochilish vaqti',
      seal_capsule_btn: 'Kapsulaga muhrlash',
      future_box: 'Kelajak maktublari qutisi',
      unlocked_lbl: '🔓 Ochildi',
      locked_lbl: '🔒 Yopiq',
      dreams_heading: '🌟 My Dreams — Orzular va Vision Board',
      dream_title_ph: 'Maqsad nomi',
      prio_high: 'Muhimlik: Yuqori',
      prio_med: 'Muhimlik: O‘rta',
      prio_low: 'Muhimlik: Past',
      progress_lbl: 'Bajarilish:',
      desc_ph: 'Qisqa tavsif...',
      add_dream_btn: '+ Orzu qo‘shish',
      mem_search_ph: 'Xotiralarni qidirish...',
      alb_all: 'Barcha albomlar',
      mem_add_heading: '🖼️ Yangi xotira qo‘shish',
      mem_title_ph: 'Xotira sarlavhasi',
      save_mem_btn: '+ Xotirani saqlash',
      grat_heading: '🙏 Gratitude — Bugungi 3 ta minnatdorchilik',
      grat_q1: '1. Bugun nimadan xursand bo‘ldim? *',
      grat_q2: '2. Kimga rahmat aytmoqchiman? *',
      grat_q3: '3. Bugun hayotimdagi eng yaxshi narsa nima bo‘ldi? *',
      save_grat_btn: 'Bugungi minnatdorchilikni saqlash',
      grat_history: 'Minnatdorchilik tarixi',
      mood_heading: '🎭 Mood Tracker — Bugungi kayfiyatim',
      mood_note_lbl: 'Kayfiyatga izoh',
      save_mood_btn: 'Kayfiyatni qayd etish',
      mood_stats: 'Kayfiyat tarixi va statistikasi',
      voice_heading: '🎙️ Voice Memories — Ovozli Xotiralar',
      voice_note: 'Mikrofon ruxsati berilsa, ovoz yozib olishingiz va qayta tinglashingiz mumkin.',
      voice_title_ph: 'Ovozli xotira nomi...',
      rec_start: '⏺ Yozishni boshlash',
      rec_stop: '⏹ To‘xtatish',
      rec_idle: 'Holat: Kutish rejimi',
      rec_active: 'Holat: Ovoz yozilmoqda...',
      rec_done: 'Holat: Yozuv yakunlandi',
      cal_day_title: 'Tanlangan kundagi yozuvlar',
      cal_no_entry: 'Bu sanada kundalik yozuvi yo‘q.',
      set_prof_heading: '⚙️ Profil va PIN-kod sozlamalari',
      set_local_note: 'Eslatma: Ma’lumotlar faqat ushbu brauzerning localStorage xotirasida saqlanadi (bu server/backend autentifikatsiyasi emas).',
      edit_prof_btn: 'Profil va PIN-kodni tahrirlash',
      set_backup_heading: '📦 Ma’lumotlarni eksport va tiklash (JSON / TXT)',
      exp_json: 'JSON zaxira yuklash',
      exp_txt: 'TXT formatda yuklash',
      imp_json: 'JSON-dan tiklash',
      pin_title: 'Shaxsiy Kundalik Qulflangan',
      pin_desc: 'Davom etish uchun PIN-kodingizni kiriting',
      pin_open: 'Ochish',
      pin_reset: 'PIN-ni unutdim',
      pin_error: 'Noto‘g‘ri PIN-kod. Qayta urinib ko‘ring.',
      prof_modal_title: 'Xush kelibsiz — TIME CAPSULE',
      prof_name: 'Ism yoki Username *',
      prof_dob: 'Tug‘ilgan sana (ixtiyoriy)',
      prof_avatar: 'Profil rasmi (ixtiyoriy rasm fayli)',
      prof_bio: 'O‘zingiz haqingizda qisqa tavsif',
      prof_pin: 'Yangi PIN-kod (ixtiyoriy)',
      prof_save: 'Profilni saqlash',
      prof_edit_title: 'Profilni tahrirlash'
    },
    ru: {
      doc_title: 'TIME CAPSULE — Твои сегодняшние мысли — завтрашние воспоминания',
      tagline: 'Твои сегодняшние мысли — завтрашние воспоминания.',
      nav_dashboard: 'Главная',
      nav_diary: 'Мой дневник',
      nav_studio: 'Студия письма',
      nav_dear: 'Письма себе',
      nav_future: 'В будущее',
      nav_dreams: 'Мои мечты',
      nav_memories: 'Воспоминания',
      nav_gratitude: 'Благодарность',
      nav_mood: 'Настроение',
      nav_voice: 'Голосовые',
      nav_calendar: 'Календарь',
      nav_settings: 'Настройки',
      lock_btn: 'Заблокировать',
      greeting: 'Здравствуйте',
      today_mood_label: 'Настроение сегодня:',
      stat_diary: 'Записей в дневнике',
      stat_memories: 'Воспоминаний',
      stat_dreams: 'Выполнено целей',
      stat_future: 'Писем в будущее',
      quick_actions: 'Быстрые действия',
      qa_new_diary: '+ Новая запись',
      qa_studio: '✍️ Студия письма',
      qa_future: '⏳ Письмо в будущее',
      qa_gratitude: '🙏 Благодарность',
      recent_diary: 'Последние записи дневника',
      no_diary: 'Записей в дневнике пока нет.',
      future_banner: '🎉 Пришло время открыть ваше письмо из будущего!',
      view_btn: 'Открыть',
      diary_search: 'Поиск по заголовку, тексту или #тегу...',
      cat_all: 'Все категории',
      cat_today: 'Мой день',
      cat_thoughts: 'Мои мысли',
      cat_joy: 'Радости',
      cat_sad: 'Переживания',
      cat_events: 'События жизни',
      cat_grat: 'Благодарности',
      cat_about: 'О себе',
      cat_other: 'Другое',
      fav_btn: '🤍 Избранное',
      new_entry_btn: '+ Новая запись',
      diary_form_title: 'Новая запись в дневнике',
      field_title: 'Заголовок *',
      field_category: 'Категория',
      field_tags: 'Теги',
      field_content: 'Текст записи *',
      opt_secret: 'Секретная запись',
      opt_fav: 'В избранное',
      save_btn: 'Сохранить',
      cancel_btn: 'Отмена',
      edit_btn: 'Изменить',
      delete_btn: 'Удалить',
      studio_heading: 'Студия письма — Личный редактор',
      size_label: 'Размер:',
      color_label: 'Цвет текста:',
      line_label: 'Интервал:',
      paper_milk: 'Молочный лист',
      paper_cocoa: 'Коричневая бумага',
      paper_white: 'Белый лист',
      paper_beige: 'Бежевый блокнот',
      paper_pink: 'Розовый дневник',
      paper_dark: 'Тёмный элегантный',
      paper_letter: 'Стиль письма',
      paper_vintage: 'Винтаж',
      studio_title_ph: 'Заголовок страницы...',
      save_to_diary: 'Сохранить в дневник',
      copy_text: 'Копировать текст',
      print_pdf: 'PDF / Печать',
      export_txt: 'Скачать TXT',
      dear_heading: '💌 Письма себе — Dear Me',
      dear_topic_lbl: 'Выберите тему',
      dear_style_lbl: 'Оформление письма',
      field_letter_body: 'Текст письма *',
      save_letter_btn: 'Сохранить письмо',
      saved_letters: 'Сохранённые письма',
      future_heading: '⏳ В будущее — Future Me',
      future_note: 'Содержание письма скрыто до даты открытия и проверяется при открытии сайта.',
      future_title_lbl: 'Название письма *',
      future_period_lbl: 'Срок открытия',
      p_1m: '1 месяц',
      p_3m: '3 месяца',
      p_6m: '6 месяцев',
      p_1y: '1 год',
      p_3y: '3 года',
      p_5y: '5 лет',
      p_custom: 'Своя дата',
      open_date_lbl: 'Дата открытия *',
      open_time_lbl: 'Время открытия',
      seal_capsule_btn: 'Запечатать капсулу',
      future_box: 'Капсула писем в будущее',
      unlocked_lbl: '🔓 Открыто',
      locked_lbl: '🔒 Закрыто',
      dreams_heading: '🌟 Мои мечты — Vision Board',
      dream_title_ph: 'Название цели',
      prio_high: 'Приоритет: Высокий',
      prio_med: 'Приоритет: Средний',
      prio_low: 'Приоритет: Низкий',
      progress_lbl: 'Прогресс:',
      desc_ph: 'Краткое описание...',
      add_dream_btn: '+ Добавить цель',
      mem_search_ph: 'Поиск воспоминаний...',
      alb_all: 'Все альбомы',
      mem_add_heading: '🖼️ Новое воспоминание',
      mem_title_ph: 'Заголовок воспоминания',
      save_mem_btn: '+ Сохранить',
      grat_heading: '🙏 Благодарность — 3 вещи за сегодня',
      grat_q1: '1. Чему я сегодня порадовался? *',
      grat_q2: '2. Кому хочу сказать спасибо? *',
      grat_q3: '3. Что лучшего произошло сегодня? *',
      save_grat_btn: 'Сохранить благодарности',
      grat_history: 'История благодарностей',
      mood_heading: '🎭 Трекер настроения',
      mood_note_lbl: 'Комментарий к настроению',
      save_mood_btn: 'Отметить настроение',
      mood_stats: 'История и статистика настроения',
      voice_heading: '🎙️ Голосовые воспоминания',
      voice_note: 'При разрешении микрофона можно записывать и прослушивать голосовые заметки.',
      voice_title_ph: 'Название записи...',
      rec_start: '⏺ Начать запись',
      rec_stop: '⏹ Остановить',
      rec_idle: 'Статус: Ожидание',
      rec_active: 'Статус: Идёт запись...',
      rec_done: 'Статус: Запись завершена',
      cal_day_title: 'Записи за выбранный день',
      cal_no_entry: 'В этот день записей нет.',
      set_prof_heading: '⚙️ Профиль и PIN-код',
      set_local_note: 'Примечание: Данные хранятся только в localStorage этого браузера (это не серверная аутентификация).',
      edit_prof_btn: 'Редактировать профиль и PIN',
      set_backup_heading: '📦 Экспорт и восстановление (JSON / TXT)',
      exp_json: 'Скачать JSON-бэкап',
      exp_txt: 'Скачать TXT',
      imp_json: 'Восстановить из JSON',
      pin_title: 'Дневник заблокирован',
      pin_desc: 'Введите PIN-код для продолжения',
      pin_open: 'Открыть',
      pin_reset: 'Забыл PIN',
      pin_error: 'Неверный PIN-код. Попробуйте снова.',
      prof_modal_title: 'Добро пожаловать — TIME CAPSULE',
      prof_name: 'Имя или Username *',
      prof_dob: 'Дата рождения (необязательно)',
      prof_avatar: 'Фото профиля (необязательно)',
      prof_bio: 'Кратко о себе',
      prof_pin: 'Новый PIN-код (необязательно)',
      prof_save: 'Сохранить профиль',
      prof_edit_title: 'Редактировать профиль'
    },
    en: {
      doc_title: 'TIME CAPSULE — Today’s thoughts — tomorrow’s memories',
      tagline: 'Today’s thoughts — tomorrow’s memories.',
      nav_dashboard: 'Dashboard',
      nav_diary: 'My Diary',
      nav_studio: 'Writing Studio',
      nav_dear: 'Dear Me',
      nav_future: 'Future Me',
      nav_dreams: 'My Dreams',
      nav_memories: 'My Memories',
      nav_gratitude: 'Gratitude',
      nav_mood: 'Mood Tracker',
      nav_voice: 'Voice Memories',
      nav_calendar: 'Calendar',
      nav_settings: 'Settings',
      lock_btn: 'Lock Space',
      greeting: 'Welcome back',
      today_mood_label: 'Today’s mood:',
      stat_diary: 'Diary entries',
      stat_memories: 'Saved memories',
      stat_dreams: 'Completed goals',
      stat_future: 'Future letters',
      quick_actions: 'Quick actions',
      qa_new_diary: '+ New entry',
      qa_studio: '✍️ Writing Studio',
      qa_future: '⏳ Future letter',
      qa_gratitude: '🙏 Gratitude',
      recent_diary: 'Recent diary entries',
      no_diary: 'No diary entries yet.',
      future_banner: '🎉 It is time to open your letter from the future!',
      view_btn: 'View',
      diary_search: 'Search title, text, or #tag...',
      cat_all: 'All categories',
      cat_today: 'My Day',
      cat_thoughts: 'My Thoughts',
      cat_joy: 'Joys',
      cat_sad: 'Sadness',
      cat_events: 'Life Events',
      cat_grat: 'Gratitude',
      cat_about: 'About Me',
      cat_other: 'Other',
      fav_btn: '🤍 Favorites',
      new_entry_btn: '+ New entry',
      diary_form_title: 'New diary entry',
      field_title: 'Title *',
      field_category: 'Category',
      field_tags: 'Tags',
      field_content: 'Diary content *',
      opt_secret: 'Secret entry',
      opt_fav: 'Add to favorites',
      save_btn: 'Save',
      cancel_btn: 'Cancel',
      edit_btn: 'Edit',
      delete_btn: 'Delete',
      studio_heading: 'Writing Studio — Personal Editor',
      size_label: 'Size:',
      color_label: 'Text color:',
      line_label: 'Line height:',
      paper_milk: 'Milk notebook',
      paper_cocoa: 'Brown paper',
      paper_white: 'Plain white',
      paper_beige: 'Beige pad',
      paper_pink: 'Soft rose',
      paper_dark: 'Dark elegant',
      paper_letter: 'Letter style',
      paper_vintage: 'Vintage paper',
      studio_title_ph: 'Page title...',
      save_to_diary: 'Save to diary',
      copy_text: 'Copy text',
      print_pdf: 'PDF / Print',
      export_txt: 'Download TXT',
      dear_heading: '💌 Dear Me — Letters to Myself',
      dear_topic_lbl: 'Choose a topic',
      dear_style_lbl: 'Letter style',
      field_letter_body: 'Letter text *',
      save_letter_btn: 'Save letter',
      saved_letters: 'Saved letters',
      future_heading: '⏳ Future Me — Future Self',
      future_note: 'Letter content stays sealed until the unlock date and is checked when the site opens.',
      future_title_lbl: 'Letter title *',
      future_period_lbl: 'Unlock duration',
      p_1m: '1 month',
      p_3m: '3 months',
      p_6m: '6 months',
      p_1y: '1 year',
      p_3y: '3 years',
      p_5y: '5 years',
      p_custom: 'Custom date',
      open_date_lbl: 'Unlock date *',
      open_time_lbl: 'Unlock time',
      seal_capsule_btn: 'Seal capsule',
      future_box: 'Future letters box',
      unlocked_lbl: '🔓 Unlocked',
      locked_lbl: '🔒 Sealed',
      dreams_heading: '🌟 My Dreams — Vision Board',
      dream_title_ph: 'Goal title',
      prio_high: 'Priority: High',
      prio_med: 'Priority: Medium',
      prio_low: 'Priority: Low',
      progress_lbl: 'Progress:',
      desc_ph: 'Short description...',
      add_dream_btn: '+ Add goal',
      mem_search_ph: 'Search memories...',
      alb_all: 'All albums',
      mem_add_heading: '🖼️ Add new memory',
      mem_title_ph: 'Memory title',
      save_mem_btn: '+ Save memory',
      grat_heading: '🙏 Gratitude — 3 things today',
      grat_q1: '1. What made me happy today? *',
      grat_q2: '2. Who do I want to thank? *',
      grat_q3: '3. What was the best thing today? *',
      save_grat_btn: 'Save today’s gratitude',
      grat_history: 'Gratitude history',
      mood_heading: '🎭 Mood Tracker — Today’s mood',
      mood_note_lbl: 'Mood note',
      save_mood_btn: 'Log mood',
      mood_stats: 'Mood history & stats',
      voice_heading: '🎙️ Voice Memories',
      voice_note: 'Allow microphone access to record and replay voice notes.',
      voice_title_ph: 'Voice note title...',
      rec_start: '⏺ Start recording',
      rec_stop: '⏹ Stop',
      rec_idle: 'Status: Idle',
      rec_active: 'Status: Recording...',
      rec_done: 'Status: Recording complete',
      cal_day_title: 'Entries for selected day',
      cal_no_entry: 'No diary entries on this date.',
      set_prof_heading: '⚙️ Profile & PIN settings',
      set_local_note: 'Note: Data is stored only in this browser’s localStorage (not server/backend authentication).',
      edit_prof_btn: 'Edit profile & PIN',
      set_backup_heading: '📦 Export & restore (JSON / TXT)',
      exp_json: 'Download JSON backup',
      exp_txt: 'Download TXT',
      imp_json: 'Restore from JSON',
      pin_title: 'Diary Locked',
      pin_desc: 'Enter your PIN to continue',
      pin_open: 'Unlock',
      pin_reset: 'Forgot PIN',
      pin_error: 'Incorrect PIN. Please try again.',
      prof_modal_title: 'Welcome — TIME CAPSULE',
      prof_name: 'Name or Username *',
      prof_dob: 'Birth date (optional)',
      prof_avatar: 'Profile photo (optional)',
      prof_bio: 'Short bio',
      prof_pin: 'New PIN (optional)',
      prof_save: 'Save profile',
      prof_edit_title: 'Edit profile'
    }
  };

  const MOTIVATIONS = {
    uz: [
      'Sen o‘ylaganingdan ham kuchlisan.',
      'O‘zingga ishonishni hech qachon to‘xtatma.',
      'Har bir kichik qadam katta natijaga olib boradi.',
      'Sen o‘z hayotingning muallifisan.',
      'Bugun o‘zing uchun nimadir yaxshi ish qil.'
    ],
    ru: [
      'Ты сильнее, чем думаешь.',
      'Никогда не переставай верить в себя.',
      'Каждый маленький шаг ведёт к большому результату.',
      'Ты — автор своей жизни.',
      'Сделай сегодня что-то доброе для себя.'
    ],
    en: [
      'You are stronger than you think.',
      'Never stop believing in yourself.',
      'Every small step leads to a meaningful result.',
      'You are the author of your own story.',
      'Do something kind for yourself today.'
    ]
  };

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function addMonthsISO(months) {
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    return d.toISOString().slice(0, 10);
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_DATA);
      return { ...structuredClone(DEFAULT_DATA), ...JSON.parse(raw) };
    } catch {
      return structuredClone(DEFAULT_DATA);
    }
  }

  function saveDB() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    renderDashboard();
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => toast.classList.add('hidden'), 2800);
  }

  function escapeHTML(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function t(key) {
    const dict = I18N[db.settings.lang] || I18N.uz;
    return dict[key] || I18N.uz[key] || key;
  }

  // NAVIGATION (Sidebar + Top Navbar)
  function switchSection(secName) {
    currentSection = secName;
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.section === secName);
    });
    document.querySelectorAll('.top-nav-link').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.section === secName);
    });
    document.querySelectorAll('.section').forEach(sec => {
      sec.classList.toggle('active', sec.id === `sec-${secName}`);
    });
    const activeBtn = document.querySelector(`.nav-item[data-section="${secName}"]`);
    document.getElementById('pageHeaderTitle').textContent = activeBtn
      ? activeBtn.innerText.replace(/^[^\s]+\s/, '')
      : secName;
    document.getElementById('sidebar').classList.remove('open');

    if (secName === 'calendar') renderCalendar();
    if (secName === 'mood') renderMoods();
  }

  document.querySelectorAll('#sidebarNav .nav-item, #topNavbar .top-nav-link').forEach(btn => {
    btn.addEventListener('click', () => switchSection(btn.dataset.section));
  });

  document.querySelectorAll('[data-go]').forEach(btn => {
    btn.addEventListener('click', () => switchSection(btn.dataset.go));
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  // THEME & LANGUAGE (with language-specific style class)
  function applyTheme(theme) {
    db.settings.theme = theme;
    document.body.classList.toggle('dark-mode', theme === 'dark');
    document.getElementById('themeToggleBtn').textContent = theme === 'dark' ? '☀️' : '🌙';
    saveDB();
  }

  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    applyTheme(db.settings.theme === 'dark' ? 'light' : 'dark');
  });

  function applyLang(lang) {
    const validLang = ['uz', 'ru', 'en'].includes(lang) ? lang : 'uz';
    db.settings.lang = validLang;
    document.documentElement.lang = validLang;
    document.getElementById('langSelect').value = validLang;

    document.body.classList.remove('lang-uz', 'lang-ru', 'lang-en');
    document.body.classList.add(`lang-${validLang}`);

    const dict = I18N[validLang];
    document.title = dict.doc_title;

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      if (dict[k]) el.textContent = dict[k];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const k = el.dataset.i18nPlaceholder;
      if (dict[k]) el.placeholder = dict[k];
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const k = el.dataset.i18nTitle;
      if (dict[k]) el.title = dict[k];
    });

    const activeBtn = document.querySelector(`.nav-item[data-section="${currentSection}"]`);
    if (activeBtn) {
      document.getElementById('pageHeaderTitle').textContent = activeBtn.innerText.replace(/^[^\s]+\s/, '');
    }

    renderProfileUI();
    renderMotivation();
    renderDashboard();
    renderDiary();
    renderFutureMe();
    renderCalendar();
    saveDB();
  }

  document.getElementById('langSelect').addEventListener('change', (e) => applyLang(e.target.value));

  // PIN LOCK & PROFILE
  function checkInitialLock() {
    if (db.profile.pin && db.settings.locked) {
      document.getElementById('pinLockScreen').classList.remove('hidden');
    }
  }

  document.getElementById('lockNowBtn').addEventListener('click', () => {
    if (!db.profile.pin) {
      showToast('PIN');
      document.getElementById('onboardingModal').classList.remove('hidden');
      return;
    }
    db.settings.locked = true;
    saveDB();
    document.getElementById('pinLockScreen').classList.remove('hidden');
  });

  document.getElementById('pinUnlockBtn').addEventListener('click', () => {
    const val = document.getElementById('pinUnlockInput').value;
    if (val === db.profile.pin) {
      db.settings.locked = false;
      saveDB();
      document.getElementById('pinLockScreen').classList.add('hidden');
      document.getElementById('pinUnlockInput').value = '';
      document.getElementById('pinErrorMsg').classList.add('hidden');
    } else {
      document.getElementById('pinErrorMsg').classList.remove('hidden');
    }
  });

  document.getElementById('pinResetDemoBtn').addEventListener('click', () => {
    if (!confirm('PIN?')) return;
    db.profile.pin = '';
    db.settings.locked = false;
    saveDB();
    document.getElementById('pinLockScreen').classList.add('hidden');
  });

  function openProfileModal() {
    document.getElementById('profName').value = db.profile.name || '';
    document.getElementById('profDob').value = db.profile.dob || '';
    document.getElementById('profBio').value = db.profile.bio || '';
    document.getElementById('profPin').value = db.profile.pin || '';
    document.getElementById('onboardingModal').classList.remove('hidden');
  }

  document.getElementById('profileQuickBtn').addEventListener('click', openProfileModal);
  document.getElementById('editProfileOpenBtn').addEventListener('click', openProfileModal);

  document.getElementById('profileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    db.profile.name = document.getElementById('profName').value.trim() || 'Aziza';
    db.profile.dob = document.getElementById('profDob').value;
    db.profile.bio = document.getElementById('profBio').value.trim();
    db.profile.pin = document.getElementById('profPin').value.trim();

    const file = document.getElementById('profAvatarInput').files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        db.profile.avatar = reader.result;
        saveDB();
        renderProfileUI();
      };
      reader.readAsDataURL(file);
    } else {
      saveDB();
      renderProfileUI();
    }

    document.getElementById('onboardingModal').classList.add('hidden');
    showToast('✓');
  });

  function renderProfileUI() {
    const name = db.profile.name || 'Aziza';
    document.getElementById('sidebarUserName').textContent = name;
    document.getElementById('sidebarUserBio').textContent = db.profile.bio || '';
    document.getElementById('greetingTitle').textContent = `${t('greeting')}, ${name}!`;
    if (db.profile.avatar) {
      document.getElementById('sidebarAvatar').src = db.profile.avatar;
    }
  }

  // DASHBOARD & MOTIVATION
  function renderMotivation() {
    const list = MOTIVATIONS[db.settings.lang] || MOTIVATIONS.uz;
    const dayIndex = new Date().getDate() % list.length;
    document.getElementById('dailyMotivationText').textContent = `“${list[dayIndex]}”`;
  }

  function renderDashboard() {
    const localeMap = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-US' };
    const loc = localeMap[db.settings.lang] || 'uz-UZ';
    document.getElementById('liveDateDisplay').textContent = new Date().toLocaleDateString(loc, {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    document.getElementById('statDiaryCount').textContent = db.diary.length;
    document.getElementById('statMemoriesCount').textContent = db.memories.length;
    const doneDreams = db.dreams.filter(d => Number(d.progress) >= 100).length;
    document.getElementById('statDreamsCount').textContent = doneDreams;
    document.getElementById('statFutureCount').textContent = db.futureMe.length;

    if (db.moods.length > 0) {
      document.getElementById('dashMoodDisplay').textContent = db.moods[0].mood;
    }

    const recentBox = document.getElementById('recentDiaryList');
    recentBox.innerHTML = db.diary.slice(0, 3).map(item => `
      <div class="mini-item">
        <strong>${escapeHTML(item.title)}</strong>
        <div class="muted-small">${item.date} • ${escapeHTML(item.category)}</div>
      </div>
    `).join('') || `<p class="muted-small">${escapeHTML(t('no_diary'))}</p>`;

    const now = new Date();
    const hasDue = db.futureMe.some(f => new Date(`${f.openDate}T${f.openTime || '00:00'}`) <= now);
    document.getElementById('futureAlertBanner').classList.toggle('hidden', !hasDue);
  }

  document.getElementById('jumpToFutureBtn').addEventListener('click', () => switchSection('future-me'));

  // MY DIARY
  document.getElementById('openNewDiaryBtn').addEventListener('click', () => {
    document.getElementById('diaryEditId').value = '';
    document.getElementById('diaryEntryForm').reset();
    document.getElementById('diaryEditorBox').classList.remove('hidden');
  });

  document.getElementById('cancelDiaryBtn').addEventListener('click', () => {
    document.getElementById('diaryEditorBox').classList.add('hidden');
  });

  document.getElementById('diaryEntryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const editId = document.getElementById('diaryEditId').value;
    const title = document.getElementById('diaryTitle').value.trim();
    const category = document.getElementById('diaryCategory').value;
    const tags = document.getElementById('diaryTags').value.split(',').map(t => t.trim()).filter(Boolean);
    const content = document.getElementById('diaryContent').value.trim();
    const secret = document.getElementById('diarySecret').checked;
    const favorite = document.getElementById('diaryFavorite').checked;

    if (editId) {
      const idx = db.diary.findIndex(x => x.id === editId);
      if (idx > -1) {
        db.diary[idx] = { ...db.diary[idx], title, category, tags, content, secret, favorite };
      }
    } else {
      db.diary.unshift({
        id: `d-${Date.now()}`,
        title,
        category,
        tags,
        content,
        date: todayISO(),
        time: new Date().toTimeString().slice(0, 5),
        favorite,
        secret
      });
    }

    saveDB();
    renderDiary();
    document.getElementById('diaryEditorBox').classList.add('hidden');
    showToast('✓');
  });

  function renderDiary() {
    const q = document.getElementById('diarySearchInput').value.trim().toLowerCase();
    const cat = document.getElementById('diaryCategoryFilter').value;
    const dt = document.getElementById('diaryDateFilter').value;

    const list = db.diary.filter(item => {
      if (cat !== 'all' && item.category !== cat) return false;
      if (dt && item.date !== dt) return false;
      if (showOnlyFavorites && !item.favorite) return false;
      if (q) {
        const hay = `${item.title} ${item.content} ${(item.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const grid = document.getElementById('diaryEntriesGrid');
    grid.innerHTML = list.map(item => `
      <article class="entry-card">
        <div class="entry-meta">
          <span>${item.date} • ${item.time || ''}</span>
          <span>${escapeHTML(item.category)}</span>
        </div>
        <h4>${item.secret ? '🔒 ' : ''}${escapeHTML(item.title)}</h4>
        <p style="font-size:0.9rem; color:var(--text-muted);">${escapeHTML(item.content)}</p>
        <div>${(item.tags || []).map(tag => `<span class="tag-chip">#${escapeHTML(tag)}</span>`).join('')}</div>
        <div class="entry-actions">
          <button class="btn btn-soft btn-small" onclick="toggleDiaryFav('${item.id}')">${item.favorite ? '❤️' : '🤍'}</button>
          <button class="btn btn-soft btn-small" onclick="editDiaryEntry('${item.id}')">${escapeHTML(t('edit_btn'))}</button>
          <button class="btn btn-danger btn-small" onclick="deleteDiaryEntry('${item.id}')">${escapeHTML(t('delete_btn'))}</button>
        </div>
      </article>
    `).join('') || `<p class="muted-small">${escapeHTML(t('no_diary'))}</p>`;
  }

  window.toggleDiaryFav = (id) => {
    const item = db.diary.find(x => x.id === id);
    if (item) {
      item.favorite = !item.favorite;
      saveDB();
      renderDiary();
    }
  };

  window.editDiaryEntry = (id) => {
    const item = db.diary.find(x => x.id === id);
    if (!item) return;
    document.getElementById('diaryEditId').value = item.id;
    document.getElementById('diaryTitle').value = item.title;
    document.getElementById('diaryCategory').value = item.category;
    document.getElementById('diaryTags').value = (item.tags || []).join(', ');
    document.getElementById('diaryContent').value = item.content;
    document.getElementById('diarySecret').checked = Boolean(item.secret);
    document.getElementById('diaryFavorite').checked = Boolean(item.favorite);
    document.getElementById('diaryEditorBox').classList.remove('hidden');
  };

  window.deleteDiaryEntry = (id) => {
    if (!confirm('?')) return;
    db.diary = db.diary.filter(x => x.id !== id);
    saveDB();
    renderDiary();
  };

  ['diarySearchInput', 'diaryCategoryFilter', 'diaryDateFilter'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderDiary);
    document.getElementById(id).addEventListener('change', renderDiary);
  });

  document.getElementById('diaryFavOnlyBtn').addEventListener('click', function () {
    showOnlyFavorites = !showOnlyFavorites;
    this.classList.toggle('active', showOnlyFavorites);
    renderDiary();
  });

  // WRITING STUDIO
  const studioEditor = document.getElementById('studioEditor');

  document.getElementById('studioFontSelect').addEventListener('change', (e) => {
    document.execCommand('fontName', false, e.target.value);
    studioEditor.style.fontFamily = e.target.value;
  });

  document.getElementById('studioSizeSelect').addEventListener('change', (e) => {
    studioEditor.style.fontSize = e.target.value;
  });

  document.getElementById('studioTextColor').addEventListener('input', (e) => {
    document.execCommand('foreColor', false, e.target.value);
  });

  document.getElementById('studioLineHeight').addEventListener('change', (e) => {
    studioEditor.style.lineHeight = e.target.value;
  });

  document.querySelectorAll('[data-cmd]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.execCommand(btn.dataset.cmd, false, null);
      studioEditor.focus();
    });
  });

  document.querySelectorAll('#paperThemes .paper-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#paperThemes .paper-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      studioEditor.className = `studio-paper ${chip.dataset.paper}`;
    });
  });

  document.querySelectorAll('#studioEmojiBar .emoji-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.execCommand('insertText', false, btn.textContent);
      studioEditor.focus();
    });
  });

  document.getElementById('studioSaveBtn').addEventListener('click', () => {
    const title = document.getElementById('studioDocTitle').value.trim() || 'TIME CAPSULE';
    const plainText = studioEditor.innerText.trim();
    if (!plainText) return;
    db.diary.unshift({
      id: `d-${Date.now()}`,
      title,
      category: 'Mening fikrlarim',
      tags: ['studio'],
      content: plainText,
      date: todayISO(),
      time: new Date().toTimeString().slice(0, 5),
      favorite: false,
      secret: false
    });
    saveDB();
    renderDiary();
    showToast('✓');
  });

  document.getElementById('studioCopyBtn').addEventListener('click', () => {
    navigator.clipboard.writeText(studioEditor.innerText || '');
    showToast('✓');
  });

  document.getElementById('studioPrintPdfBtn').addEventListener('click', () => window.print());

  document.getElementById('studioExportTxtBtn').addEventListener('click', () => {
    const title = document.getElementById('studioDocTitle').value.trim() || 'TimeCapsule';
    downloadFile(`${title}.txt`, `${title}\n\n${studioEditor.innerText}`, 'text/plain;charset=utf-8');
  });

  // DEAR ME
  document.getElementById('dearMeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    db.dearMe.unshift({
      id: `dm-${Date.now()}`,
      topic: document.getElementById('dearTopicSelect').value,
      style: document.getElementById('dearStyleSelect').value,
      body: document.getElementById('dearBodyInput').value.trim(),
      date: todayISO()
    });
    e.target.reset();
    saveDB();
    renderDearMe();
    showToast('✓');
  });

  function renderDearMe() {
    document.getElementById('dearMeList').innerHTML = db.dearMe.map(m => `
      <div class="entry-card">
        <div class="entry-meta"><span>${m.date}</span><span>${escapeHTML(m.topic)}</span></div>
        <p style="font-size:0.92rem;">${escapeHTML(m.body)}</p>
        <div class="entry-actions">
          <button class="btn btn-danger btn-small" onclick="deleteDearMe('${m.id}')">${escapeHTML(t('delete_btn'))}</button>
        </div>
      </div>
    `).join('');
  }

  window.deleteDearMe = (id) => {
    db.dearMe = db.dearMe.filter(x => x.id !== id);
    saveDB();
    renderDearMe();
  };

  // FUTURE ME
  document.getElementById('futPreset').addEventListener('change', (e) => {
    const v = e.target.value;
    const dateInput = document.getElementById('futDate');
    if (v === '1m') dateInput.value = addMonthsISO(1);
    else if (v === '3m') dateInput.value = addMonthsISO(3);
    else if (v === '6m') dateInput.value = addMonthsISO(6);
    else if (v === '1y') dateInput.value = addMonthsISO(12);
    else if (v === '3y') dateInput.value = addMonthsISO(36);
    else if (v === '5y') dateInput.value = addMonthsISO(60);
  });
  document.getElementById('futDate').value = addMonthsISO(12);

  document.getElementById('futureForm').addEventListener('submit', (e) => {
    e.preventDefault();
    db.futureMe.unshift({
      id: `fm-${Date.now()}`,
      title: document.getElementById('futTitle').value.trim(),
      openDate: document.getElementById('futDate').value,
      openTime: document.getElementById('futTime').value || '09:00',
      body: document.getElementById('futBody').value.trim(),
      createdAt: todayISO()
    });
    e.target.reset();
    document.getElementById('futDate').value = addMonthsISO(12);
    saveDB();
    renderFutureMe();
    showToast('✓');
  });

  function renderFutureMe() {
    const now = new Date();
    document.getElementById('futureList').innerHTML = db.futureMe.map(f => {
      const unlockTime = new Date(`${f.openDate}T${f.openTime || '00:00'}`);
      const isUnlocked = unlockTime <= now;
      return `
        <div class="entry-card">
          <div class="entry-meta">
            <span>${f.openDate} ${f.openTime || ''}</span>
            <span>${escapeHTML(isUnlocked ? t('unlocked_lbl') : t('locked_lbl'))}</span>
          </div>
          <h4>${escapeHTML(f.title)}</h4>
          ${isUnlocked
            ? `<p style="font-size:0.92rem;">${escapeHTML(f.body)}</p>`
            : `<p class="muted-small">${f.openDate}</p>`
          }
          <div class="entry-actions">
            <button class="btn btn-danger btn-small" onclick="deleteFuture('${f.id}')">${escapeHTML(t('delete_btn'))}</button>
          </div>
        </div>
      `;
    }).join('');
  }

  window.deleteFuture = (id) => {
    db.futureMe = db.futureMe.filter(x => x.id !== id);
    saveDB();
    renderFutureMe();
  };

  // MY DREAMS
  document.getElementById('dreamPct').addEventListener('input', (e) => {
    document.getElementById('dreamPctLabel').textContent = `${e.target.value}%`;
  });

  document.getElementById('dreamForm').addEventListener('submit', (e) => {
    e.preventDefault();
    db.dreams.unshift({
      id: `dr-${Date.now()}`,
      title: document.getElementById('dreamTitle').value.trim(),
      priority: document.getElementById('dreamPriority').value,
      targetDate: document.getElementById('dreamTargetDate').value,
      progress: Number(document.getElementById('dreamPct').value) || 0,
      desc: document.getElementById('dreamDesc').value.trim()
    });
    e.target.reset();
    document.getElementById('dreamPctLabel').textContent = '35%';
    saveDB();
    renderDreams();
    showToast('✓');
  });

  function renderDreams() {
    document.getElementById('dreamsGrid').innerHTML = db.dreams.map(d => `
      <div class="entry-card">
        <div class="entry-meta">
          <span>${escapeHTML(d.priority)}</span>
          <span>${d.targetDate || ''}</span>
        </div>
        <h4>${escapeHTML(d.title)}</h4>
        <p class="muted-small">${escapeHTML(d.desc || '')}</p>
        <div class="progress-track"><div class="progress-fill" style="width:${d.progress}%"></div></div>
        <div style="font-size:0.8rem; font-weight:700;">${d.progress}%</div>
        <div class="entry-actions">
          <button class="btn btn-soft btn-small" onclick="bumpDream('${d.id}')">+10%</button>
          <button class="btn btn-danger btn-small" onclick="deleteDream('${d.id}')">${escapeHTML(t('delete_btn'))}</button>
        </div>
      </div>
    `).join('');
  }

  window.bumpDream = (id) => {
    const d = db.dreams.find(x => x.id === id);
    if (d) {
      d.progress = Math.min(100, Number(d.progress) + 10);
      saveDB();
      renderDreams();
    }
  };

  window.deleteDream = (id) => {
    db.dreams = db.dreams.filter(x => x.id !== id);
    saveDB();
    renderDreams();
  };

  // MY MEMORIES
  document.getElementById('memoryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('memTitle').value.trim();
    const album = document.getElementById('memAlbum').value;
    const date = document.getElementById('memDate').value || todayISO();
    const desc = document.getElementById('memDesc').value.trim();
    const file = document.getElementById('memPhotoInput').files[0];

    const pushMem = (photoData) => {
      db.memories.unshift({ id: `mem-${Date.now()}`, title, album, date, desc, photo: photoData });
      e.target.reset();
      saveDB();
      renderMemories();
      showToast('✓');
    };

    if (file) {
      const reader = new FileReader();
      reader.onload = () => pushMem(reader.result);
      reader.readAsDataURL(file);
    } else {
      pushMem('');
    }
  });

  function renderMemories() {
    const q = document.getElementById('memorySearch').value.trim().toLowerCase();
    const alb = document.getElementById('memoryAlbumFilter').value;
    const list = db.memories.filter(m => {
      if (alb !== 'all' && m.album !== alb) return false;
      if (q && !`${m.title} ${m.desc}`.toLowerCase().includes(q)) return false;
      return true;
    });

    document.getElementById('memoriesGrid').innerHTML = list.map(m => `
      <div class="entry-card">
        ${m.photo ? `<img src="${m.photo}" alt="${escapeHTML(m.title)}" class="memory-thumb" onclick="openLightbox('${m.id}')" />` : ''}
        <div class="entry-meta"><span>${m.date}</span><span>${escapeHTML(m.album)}</span></div>
        <h4>${escapeHTML(m.title)}</h4>
        <p class="muted-small">${escapeHTML(m.desc || '')}</p>
        <div class="entry-actions">
          <button class="btn btn-danger btn-small" onclick="deleteMemory('${m.id}')">${escapeHTML(t('delete_btn'))}</button>
        </div>
      </div>
    `).join('');
  }

  window.openLightbox = (id) => {
    const m = db.memories.find(x => x.id === id);
    if (!m || !m.photo) return;
    document.getElementById('lightboxTitle').textContent = m.title;
    document.getElementById('lightboxImg').src = m.photo;
    document.getElementById('lightboxDesc').textContent = m.desc || '';
    document.getElementById('lightboxModal').classList.remove('hidden');
  };

  window.deleteMemory = (id) => {
    db.memories = db.memories.filter(x => x.id !== id);
    saveDB();
    renderMemories();
  };

  document.getElementById('memorySearch').addEventListener('input', renderMemories);
  document.getElementById('memoryAlbumFilter').addEventListener('change', renderMemories);

  // GRATITUDE
  document.getElementById('gratitudeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    db.gratitude.unshift({
      id: `gr-${Date.now()}`,
      date: todayISO(),
      item1: document.getElementById('grat1').value.trim(),
      item2: document.getElementById('grat2').value.trim(),
      item3: document.getElementById('grat3').value.trim()
    });
    e.target.reset();
    saveDB();
    renderGratitude();
    showToast('✓');
  });

  function renderGratitude() {
    document.getElementById('gratitudeList').innerHTML = db.gratitude.map(g => `
      <div class="entry-card">
        <div class="entry-meta"><strong>${g.date}</strong></div>
        <p>• ${escapeHTML(g.item1)}</p>
        <p>• ${escapeHTML(g.item2)}</p>
        <p>• ${escapeHTML(g.item3)}</p>
      </div>
    `).join('');
  }

  // MOOD TRACKER
  document.querySelectorAll('#moodPicker .mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#moodPicker .mood-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedMood = btn.dataset.mood;
    });
  });

  document.getElementById('moodForm').addEventListener('submit', (e) => {
    e.preventDefault();
    db.moods.unshift({
      id: `md-${Date.now()}`,
      date: todayISO(),
      mood: selectedMood,
      note: document.getElementById('moodNote').value.trim()
    });
    document.getElementById('moodNote').value = '';
    saveDB();
    renderMoods();
    showToast('✓');
  });

  function renderMoods() {
    const counts = {};
    db.moods.forEach(m => { counts[m.mood] = (counts[m.mood] || 0) + 1; });
    const total = Math.max(1, db.moods.length);

    document.getElementById('moodStatsBars').innerHTML = Object.entries(counts).map(([label, cnt]) => {
      const pct = Math.round((cnt / total) * 100);
      return `
        <div class="mood-bar-row">
          <span style="min-width:120px;">${escapeHTML(label)}</span>
          <div class="mood-bar-track"><div class="mood-bar-fill" style="width:${pct}%"></div></div>
          <span>${cnt}</span>
        </div>
      `;
    }).join('');

    document.getElementById('moodHistoryList').innerHTML = db.moods.slice(0, 8).map(m => `
      <div class="mini-item">
        <strong>${escapeHTML(m.mood)}</strong> — <span class="muted-small">${m.date}</span>
        ${m.note ? `<div>${escapeHTML(m.note)}</div>` : ''}
      </div>
    `).join('');
  }

  // VOICE MEMORIES (MEDIARECORDER)
  let mediaRecorder = null;
  let audioChunks = [];

  document.getElementById('startRecBtn').addEventListener('click', async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (ev) => audioChunks.push(ev.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          const title = document.getElementById('voiceTitleInput').value.trim() || todayISO();
          db.voices.unshift({
            id: `vc-${Date.now()}`,
            title,
            date: todayISO(),
            audioData: reader.result
          });
          document.getElementById('voiceTitleInput').value = '';
          saveDB();
          renderVoices();
          showToast('✓');
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(tr => tr.stop());
      };
      mediaRecorder.start();
      document.getElementById('startRecBtn').disabled = true;
      document.getElementById('stopRecBtn').disabled = false;
      document.getElementById('voiceStatusText').textContent = t('rec_active');
    } catch {
      document.getElementById('voiceStatusText').textContent = t('rec_idle');
    }
  });

  document.getElementById('stopRecBtn').addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    document.getElementById('startRecBtn').disabled = false;
    document.getElementById('stopRecBtn').disabled = true;
    document.getElementById('voiceStatusText').textContent = t('rec_done');
  });

  function renderVoices() {
    document.getElementById('voiceList').innerHTML = db.voices.map(v => `
      <div class="entry-card">
        <div class="entry-meta"><span>${v.date}</span></div>
        <h4>${escapeHTML(v.title)}</h4>
        <audio controls src="${v.audioData}" style="width:100%; margin-top:6px;"></audio>
        <div class="entry-actions">
          <button class="btn btn-danger btn-small" onclick="deleteVoice('${v.id}')">${escapeHTML(t('delete_btn'))}</button>
        </div>
      </div>
    `).join('');
  }

  window.deleteVoice = (id) => {
    db.voices = db.voices.filter(x => x.id !== id);
    saveDB();
    renderVoices();
  };

  // CALENDAR
  function renderCalendar() {
    const localeMap = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-US' };
    const loc = localeMap[db.settings.lang] || 'uz-UZ';
    const grid = document.getElementById('calendarGrid');
    const firstDay = new Date(calYear, calMonth, 1);
    const lastDay = new Date(calYear, calMonth + 1, 0);
    document.getElementById('calMonthTitle').textContent = firstDay.toLocaleDateString(loc, { month: 'long', year: 'numeric' });

    const entryDates = new Set(db.diary.map(d => d.date));
    let html = '';

    for (let i = 0; i < firstDay.getDay(); i++) {
      html += '<div></div>';
    }

    for (let day = 1; day <= lastDay.getDate(); day++) {
      const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const hasEntry = entryDates.has(iso) ? 'has-entry' : '';
      const isSel = selectedCalDate === iso ? 'selected' : '';
      html += `<div class="cal-day ${hasEntry} ${isSel}" data-date="${iso}">${day}</div>`;
    }

    grid.innerHTML = html;
    grid.querySelectorAll('.cal-day').forEach(cell => {
      cell.addEventListener('click', () => {
        selectedCalDate = cell.dataset.date;
        renderCalendar();
        renderCalendarDay(selectedCalDate);
      });
    });

    renderCalendarDay(selectedCalDate);
  }

  function renderCalendarDay(iso) {
    document.getElementById('selectedCalDateTitle').textContent = `${iso} — ${t('cal_day_title')}`;
    const matches = db.diary.filter(d => d.date === iso);
    document.getElementById('calendarDayEntries').innerHTML = matches.map(m => `
      <div class="mini-item">
        <strong>${escapeHTML(m.title)}</strong>
        <p style="font-size:0.86rem; margin-top:4px;">${escapeHTML(m.content)}</p>
      </div>
    `).join('') || `<p class="muted-small">${escapeHTML(t('cal_no_entry'))}</p>`;
  }

  document.getElementById('prevMonthBtn').addEventListener('click', () => {
    calMonth--;
    if (calMonth < 0) { calMonth = 11; calYear--; }
    renderCalendar();
  });

  document.getElementById('nextMonthBtn').addEventListener('click', () => {
    calMonth++;
    if (calMonth > 11) { calMonth = 0; calYear++; }
    renderCalendar();
  });

  // EXPORT & IMPORT
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    downloadFile(`time_capsule_backup_${todayISO()}.json`, JSON.stringify(db, null, 2), 'application/json');
    showToast('✓');
  });

  document.getElementById('exportAllTxtBtn').addEventListener('click', () => {
    const text = db.diary.map(d => `[${d.date}] ${d.title}\n${d.content}\n-------------------\n`).join('\n');
    downloadFile(`time_capsule_diary_${todayISO()}.txt`, text, 'text/plain;charset=utf-8');
  });

  document.getElementById('importJsonInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        db = { ...structuredClone(DEFAULT_DATA), ...parsed };
        saveDB();
        renderAll();
        applyLang(db.settings.lang || 'uz');
        showToast('✓');
      } catch {
        showToast('JSON');
      }
    };
    reader.readAsText(file);
  });

  // MODAL CLOSE
  document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', () => document.getElementById(btn.dataset.close).classList.add('hidden'));
  });
  document.querySelectorAll('.modal-backdrop').forEach(bd => {
    bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.add('hidden'); });
  });

  function renderAll() {
    renderProfileUI();
    renderDashboard();
    renderDiary();
    renderDearMe();
    renderFutureMe();
    renderDreams();
    renderMemories();
    renderGratitude();
    renderMoods();
    renderVoices();
  }

  // INIT
  applyTheme(db.settings.theme || 'light');
  renderAll();
  applyLang(db.settings.lang || 'uz');
  checkInitialLock();
});