// Всички данни на сайта. Сменят се само тук.
// Истински публични данни: град, телефон, имейл, Instagram.
// Всичко друго е пример или "[да се уточни]" — попълва се с Франческа.
window.ANRI = {
  brand: "Anri Makeup | Art & Wine",
  city: "Димитровград",
  phone: "0894737073",
  email: "anri.makeup@gmail.com",
  instagram: "https://www.instagram.com/anri_makeupandwine/",
  bookingUrl: "",              // празно = демо режим; по-късно линк към Google Calendar / Fresha / Studio24
  showVouchers: true,          // коледни ваучери (тя решава)
  showBrands: true,            // секция „За брандове“ (тя решава)

  // price: число в € или "[да се уточни]"
  services: [
    { id: "bridal", photo: { src: "https://images.unsplash.com/photo-1774814304885-bb5cc796a6c3", alt: "Гримьорка нанася естествен грим на булка", focus: "50% 30%" },   name: "Булчински грим", duration: "[да се уточни]", price: "[да се уточни]", includes: "[да се уточни]" },
    { id: "evening", photo: { src: "https://images.unsplash.com/photo-1594465919760-441fe5908ab0", alt: "Жена с червено червило и златни обеци" },  name: "Вечерен грим",   duration: "[да се уточни]", price: "[да се уточни]", includes: "[да се уточни]" },
    { id: "occasion", photo: { src: "https://images.unsplash.com/photo-1773688189414-7637b9b138e1", alt: "Гримьорка нанася руж с четка" }, name: "Грим за повод",  duration: "[да се уточни]", price: "[да се уточни]", includes: "[да се уточни]" },
    { id: "trial", photo: { src: "https://images.unsplash.com/photo-1596462502278-27bfdc403348", alt: "Комплект розови четки за грим" },    name: "Пробен грим",    duration: "[да се уточни]", price: "[да се уточни]", includes: "[да се уточни]" }
  ],

  // spotsLeft/capacity: null = не е известно
  courses: [
    { id: "self-makeup", name: "Курс „Грим за себе си“ (пример)", duration: "[да се уточни]", price: "[да се уточни]", nextDate: "[да се уточни]", spotsLeft: null, capacity: null }
  ],

  // Примерни събития: датите и местата са само за демото, ясно отбелязани с „(пример)“.
  events: [
    { id: "mw-1", kind: "makeup-wine", title: "Грим & вино (пример)", photo: { src: "https://images.unsplash.com/photo-1474722883778-792e7990302f", alt: "Чаша червено вино и грозде" },    date: "2026-12-19", time: "19:00", place: "[да се уточни]", price: "[да се уточни]", capacity: 12, spotsLeft: 8 },
    { id: "pw-1", kind: "paint-wine",  title: "Рисуване & вино (пример)", photo: { src: "https://images.unsplash.com/photo-1723408778833-75cde5f11d50", alt: "Картина и чаша вино на маса" }, date: "2027-01-16", time: "19:00", place: "[да се уточни]", price: "[да се уточни]", capacity: 12, spotsLeft: 10 }
  ],

  // Примерни снимки (Unsplash License). Автори и линкове: CREDITS.md.
  portfolio: [
    { src: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796", alt: "Червила и козметика отблизо" },
    { src: "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937", alt: "Четки за грим" },
    { src: "https://images.unsplash.com/photo-1757990939518-61d786ea1684", alt: "Четка с коралова пудра" },
    { src: "https://images.unsplash.com/photo-1704621354138-e124277356f2", alt: "Четка за грим на тъмен фон" },
    { src: "https://images.unsplash.com/photo-1764333746348-1df13b3a4aae", alt: "Палитри и продукти за грим на маса" }
  ],

  faq: [
    { q: "Колко време преди събитието да запазя час за грим?", a: "[да се уточни]" },
    { q: "Идвате ли на адрес?", a: "[да се уточни]" },
    { q: "Колко трае гримът и колко издържа?", a: "[да се уточни]" },
    { q: "Трябва ли опит за „Грим & вино“ или „Рисуване & вино“?", a: "[да се уточни]" },
    { q: "Как се плаща и мога ли да отменя записването?", a: "[да се уточни]" }
  ]
};
