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
    { id: "bridal",   name: "Булчински грим", duration: "[да се уточни]", price: "[да се уточни]", includes: "[да се уточни]" },
    { id: "evening",  name: "Вечерен грим",   duration: "[да се уточни]", price: "[да се уточни]", includes: "[да се уточни]" },
    { id: "occasion", name: "Грим за повод",  duration: "[да се уточни]", price: "[да се уточни]", includes: "[да се уточни]" },
    { id: "trial",    name: "Пробен грим",    duration: "[да се уточни]", price: "[да се уточни]", includes: "[да се уточни]" }
  ],

  // spotsLeft/capacity: null = не е известно
  courses: [
    { id: "self-makeup", name: "Курс „Грим за себе си“ (пример)", duration: "[да се уточни]", price: "[да се уточни]", nextDate: "[да се уточни]", spotsLeft: null, capacity: null }
  ],

  // Примерни събития: датите и местата са само за демото, ясно отбелязани с „(пример)“.
  events: [
    { id: "mw-1", kind: "makeup-wine", title: "Грим & вино (пример)",    date: "2026-12-19", time: "19:00", place: "[да се уточни]", price: "[да се уточни]", capacity: 12, spotsLeft: 8 },
    { id: "pw-1", kind: "paint-wine",  title: "Рисуване & вино (пример)", date: "2027-01-16", time: "19:00", place: "[да се уточни]", price: "[да се уточни]", capacity: 12, spotsLeft: 10 }
  ],

  faq: [
    { q: "Колко време преди събитието да запазя час за грим?", a: "[да се уточни]" },
    { q: "Идвате ли на адрес?", a: "[да се уточни]" },
    { q: "Колко трае гримът и колко издържа?", a: "[да се уточни]" },
    { q: "Трябва ли опит за „Грим & вино“ или „Рисуване & вино“?", a: "[да се уточни]" },
    { q: "Как се плаща и може ли да отменя записване?", a: "[да се уточни]" }
  ]
};
