// Всички данни на сайта. Сменят се само тук.
// Истински публични данни: град, телефон, имейл, Instagram.
// Всичко друго е пример или "[да се уточни]" — попълва се с Франческа.
window.ANRI = {
  brand: "Anri Makeup | Art & Wine",
  city: "Димитровград",
  phone: "0894737073",
  email: "anri.makeup@gmail.com",
  instagram: "https://www.instagram.com/anri_makeupandwine/",
  heroVideo: "images/hero.mp4", // видео за началото (≤4 MB, Pexels, виж CREDITS.md); празно = само снимка
  about: "[да се уточни]",     // текст „Здравей, аз съм Франческа“
  address: "[да се уточни]",   // улица и номер в Димитровград
  hours: "[да се уточни]",     // работно време
  brands: "[да се уточни]",    // „За брандове“: какво предлагат за сътрудничества
  // Коледни ваучери: value = стойност и срок
  vouchers: [
    { title: "Ваучер за грим", text: "Грим по избор от Франческа.", value: "[да се уточни]" },
    { title: "Ваучер за курс", text: "Курс по грим за себе си.", value: "[да се уточни]" },
    { title: "Ваучер „Грим & вино“", text: "Място на вечер „Грим & вино“ или „Рисуване & вино“.", value: "[да се уточни]" }
  ],
  bookingUrl: "",              // празно = демо режим; по-късно линк към Google Calendar / Fresha / Studio24
  showVouchers: true,          // коледни ваучери (тя решава)
  showBrands: true,            // секция „За брандове“ (тя решава)

  // price: число в € или "[да се уточни]"
  // timeline: примерни стъпки [{ when, what, apart }] — apart = в друг ден (пунктир). Показват се с „(примерно)“.
  services: [
    { id: "bridal", photo: { src: "https://images.unsplash.com/photo-1774814304885-bb5cc796a6c3", alt: "Гримьорка нанася естествен грим на булка", focus: "50% 30%" },
      // photo: примерна снимка над стъпката — показва се само на компютър (≥1024px)
      timeline: [
        { when: "Седмици преди", what: "Пробен грим", apart: true, photo: { src: "https://images.unsplash.com/photo-1596462502278-27bfdc403348", alt: "Розови четки за грим" } },
        { when: "08:00", what: "Подготовка", photo: { src: "https://images.unsplash.com/photo-1632920665156-c84f643fcb37", alt: "Булка с воал се подготвя" } },
        { when: "09:00", what: "Грим", photo: { src: "https://images.unsplash.com/photo-1774814304885-bb5cc796a6c3", alt: "Гримьорка нанася грим на булка", focus: "50% 30%" } },
        { when: "13:00", what: "Церемония", photo: { src: "https://images.unsplash.com/photo-1521543832500-49e69fb2bea2", alt: "Булка държи букет" } },
        { when: "Вечерта", what: "Празненство", photo: { src: "https://images.unsplash.com/photo-1474722883778-792e7990302f", alt: "Чаша червено вино и грозде" } }
      ],
        name: "Булчински грим", duration: "[да се уточни]", price: "[да се уточни]", includes: "[да се уточни]" },
    { id: "evening", photo: { src: "https://images.unsplash.com/photo-1594465919760-441fe5908ab0", alt: "Жена с червено червило и златни обеци" },
      timeline: [{ when: "Ден преди", what: "избор на визия", apart: true }, { when: "[да се уточни] преди събитието", what: "грим" }, { what: "Събитието" }],
       name: "Вечерен грим",   duration: "[да се уточни]", price: "[да се уточни]", includes: "[да се уточни]" },
    { id: "occasion", photo: { src: "https://images.unsplash.com/photo-1773688189414-7637b9b138e1", alt: "Гримьорка нанася руж с четка" },
      timeline: [{ when: "Седмица преди", what: "консултация (по желание)", apart: true }, { when: "[да се уточни] преди повода", what: "грим" }, { what: "Поводът" }],
      name: "Грим за повод",  duration: "[да се уточни]", price: "[да се уточни]", includes: "[да се уточни]" },
    { id: "trial", photo: { src: "https://images.unsplash.com/photo-1596462502278-27bfdc403348", alt: "Комплект розови четки за грим" },
      timeline: [{ when: "Консултация", what: "какво харесваш" }, { what: "Пробата" }, { what: "Решение за деня" }],
         name: "Пробен грим",    duration: "[да се уточни]", price: "[да се уточни]", includes: "[да се уточни]" }
  ],

  // spotsLeft/capacity: null = не е известно
  courses: [
    { id: "self-makeup", name: "Курс „Грим за себе си“ (пример)", duration: "[да се уточни]", price: "[да се уточни]", nextDate: "[да се уточни]", spotsLeft: null, capacity: null,
      timeline: [{ when: "Част 1", what: "основи и подготовка на кожата" }, { when: "Част 2", what: "дневен грим" }, { when: "Част 3", what: "вечерен грим" }, { when: "Финал", what: "твоята визия" }] }
  ],

  // Примерни събития: датите и местата са само за демото, ясно отбелязани с „(пример)“.
  events: [
    { id: "mw-1", kind: "makeup-wine", title: "Грим & вино (пример)", photo: { src: "https://images.unsplash.com/photo-1474722883778-792e7990302f", alt: "Чаша червено вино и грозде" },    date: "2026-12-19", time: "19:00", place: "[да се уточни]", price: "[да се уточни]", capacity: 12, spotsLeft: 8,
      timeline: [{ when: "19:00", what: "посрещане с чаша вино" }, { what: "Урок стъпка по стъпка" }, { what: "Снимки на новите визии" }] },
    { id: "pw-1", kind: "paint-wine",  title: "Рисуване & вино (пример)", photo: { src: "https://images.unsplash.com/photo-1723408778833-75cde5f11d50", alt: "Картина и чаша вино на маса" }, date: "2027-01-16", time: "19:00", place: "[да се уточни]", price: "[да се уточни]", capacity: 12, spotsLeft: 10,
      timeline: [{ when: "19:00", what: "посрещане с чаша вино" }, { what: "Рисуваме заедно" }, { what: "Тръгваш си със своята картина" }] }
  ],

  // Примерни снимки (Unsplash License). Автори и линкове: CREDITS.md.
  // Преди/след: примерна снимка; „преди“ е същата снимка, обезцветена с CSS. В истинския сайт — две снимки на Франческа.
  compare: { src: "https://images.unsplash.com/photo-1774814304885-bb5cc796a6c3", alt: "Булка с грим — примерна снимка", focus: "50% 30%" },
  portfolio: [
    { src: "https://images.unsplash.com/photo-1632920665156-c84f643fcb37", alt: "Булка с воал се подготвя" },
    { src: "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937", alt: "Четки за грим" },
    { src: "https://images.unsplash.com/photo-1757990939518-61d786ea1684", alt: "Четка с коралова пудра" },
    { src: "https://images.unsplash.com/photo-1704621354138-e124277356f2", alt: "Четка за грим на тъмен фон" },
    { src: "https://images.unsplash.com/photo-1521543832500-49e69fb2bea2", alt: "Булка държи букет" }
  ],

  faq: [
    { q: "Колко време преди събитието да запазя час за грим?", a: "[да се уточни]" },
    { q: "Идвате ли на адрес?", a: "[да се уточни]" },
    { q: "Колко трае гримът и колко издържа?", a: "[да се уточни]" },
    { q: "Трябва ли опит за „Грим & вино“ или „Рисуване & вино“?", a: "[да се уточни]" },
    { q: "Как се плаща и мога ли да отменя записването?", a: "[да се уточни]" }
  ]
};
