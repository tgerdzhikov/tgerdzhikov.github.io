# Снимки и лицензи — Anri Makeup | Art & Wine (демо)

Всички снимки са примерни, от Unsplash, под Unsplash License (https://unsplash.com/license): безплатни, без задължително посочване на автор.
Лежат локално в `images/media/`. Не се ползват снимки от Instagram на Anri Makeup.
На сайта стои надпис: „Снимките са примерни — в истинския сайт ще са вашите“. При продажба се заменят със снимки на Франческа.
Проверено на 10.12.2026: всички са безплатни снимки (не Unsplash+), без логота и разпознаваеми места.

| Файл в `images/media/` (.webp, .jpg, -800.webp) | Автор | Страница на снимката |
|------|-------|----------------------|
| bulchinski.* и sled.* (predi.* е същата снимка, обезцветена) | Rodrigo Rodrigues | WOLF ΛRT | https://unsplash.com/photos/bride-getting-makeup-applied-before-wedding-ceremony-S08VfhoKhQI |
| vecheren.* | Amir Seilsepour | https://unsplash.com/photos/woman-with-red-lipstick-and-gold-hoop-earrings-_hAaFD1ucfk |
| povod.* и franceska.* | Alexander Mass | https://unsplash.com/photos/a-makeup-artist-applies-blush-to-a-womans-face-tKUG1Ckuryw |
| proben.* и kurs-2.* | Shamblen Studios | https://unsplash.com/photos/pink-and-brown-makeup-brush-set-xwM61TPMlYk |
| grim-i-vino.* | Roberta Sorge | https://unsplash.com/photos/red-wine-glass-with-grapes-IywM7AQTZcM |
| risuvane-i-vino.* | Melina Lozano Arellano | https://unsplash.com/photos/a-painting-and-a-glass-of-wine-on-a-table-Mw_gPBGIHXk |
| portfolio-1.* | Nina Mercado | https://unsplash.com/photos/a-bride-getting-ready-for-her-wedding-day-2CpMzlIBuN4 |
| portfolio-2.* | Rosa Rafael | https://unsplash.com/photos/assorted-make-up-brushes-closed-up-photography-pxax5WuM7eY |
| portfolio-3.* и kurs-3.* | Denisa Rama | https://unsplash.com/photos/a-makeup-brush-with-scattered-coral-powder-BuPHrr4rbR0 |
| portfolio-4.* | Kate Laine | https://unsplash.com/photos/a-close-up-of-a-makeup-brush-on-a-black-background-6ZXJFyTCZ_w |
| portfolio-5.* | Thomas AE | https://unsplash.com/photos/bride-holding-flower-bouquet-295NLwGdrKM |
| kurs.* | Kelly Sikkema | https://unsplash.com/photos/person-holding-brown-and-white-makeup-brush-KJ-us7cIsl0 |

Снимките са свалени от Unsplash на 11.12.2026 (безплатни, Unsplash License) и обработени със `obnovi-snimki.bat` (до 1600 px). Пътищата към тях са само в `data.js` (обект `media`). Не се ползват снимки от Instagram на Anri Makeup.
Смяна с оригиналите на Франческа: README-smqna-snimki.md. След смяната редовете по-горе се махат.

## Шрифтове

Локални копии в `fonts/` (woff2, variable), свалени от Google Fonts на 10.12.2026. Не се зарежда нищо от fonts.googleapis.com.

| Файл | Шрифт | Лиценз |
|------|-------|--------|
| manrope-cyrillic.woff2, manrope-latin.woff2 | Manrope (Mikhail Sharanda) | SIL Open Font License 1.1 — https://fonts.google.com/specimen/Manrope/license |
| playfair-display-cyrillic.woff2, playfair-display-latin.woff2 | Playfair Display (Claus Eggers Sørensen) | SIL Open Font License 1.1 — https://fonts.google.com/specimen/Playfair+Display/license |
| marck-script-cyrillic.woff2 (само „Франческа“) | Marck Script (Denis Masharov) | SIL Open Font License 1.1 — https://fonts.google.com/specimen/Marck+Script/license |

## Видео в началото

- `images/media/nachalo.mp4` (1280×720, без звук, 12 s, ≈0,7 MB) и `images/media/nachalo-poster.*` (първият кадър) — Pexels, Pexels License (безплатно, без посочване): https://www.pexels.com/video/7291754/ (линкът е по номера от името на файла 7291754; авторът не е проверен — Pexels блокира автоматично четене). Източникът е 3840×2160, смален и изрязан.
- Неизползваните видеа са в `images/_neizpolzvani/` (в .gitignore, не се качват).


## Собствени 3D рендери (без чужди снимки)

- `images/glass-render*.{webp,png}` и `images/glass-spin/glass-00…35.webp` — чаша вино, моделирана и рендерирана в Blender (Cycles) от скрипта в `_blender/anri-glass/`. Златното „A“ на въртящите се кадри е изписано с шрифта Playfair Display (SIL Open Font License 1.1, вж. по-горе).

## Нови примерни снимки (12.2026) — „Резултати“ и портрет

Временно са копия на вече кредитираните снимки по-горе (същите автори и лиценз), за да работи оформлението:

- `franceska.jpg` — временно същата снимка като `vecheren.jpg` (Unsplash). **Трябва да се замени с усмихнат портрет на Франческа** (виж README-smqna-snimki.md).
- `bulchinski-1…3` — `bulchinski`, `portfolio-1`, `portfolio-5`.
- `vecheren-1…3` — `vecheren`, `portfolio-4`, `portfolio-3`.
- `povod-1…3` — `povod`, `grim-i-vino`, `risuvane-i-vino`.
- `proben-1…3` — `proben`, `kurs`, `portfolio-2`.
