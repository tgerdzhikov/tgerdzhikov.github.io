"""Cache-busting: слага ?v=<хеш> след styles.css, app.js, data.js и logo.svg в трите HTML файла.
Хешът е от съдържанието на четирите файла (с нормализирани краища на редове), затова се сменя само когато нещо от тях се промени.
Пуска се автоматично от git pre-commit куката; може и на ръка: python obnovi_versiya.py"""
import hashlib, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent
ASSETS = ["styles.css", "app.js", "data.js", "logo.svg"]
PAGES = ["index.html", "art-and-wine.html", "za-popalvane.html"]

h = hashlib.sha1()
for name in ASSETS:
    h.update((ROOT / name).read_bytes().replace(b"\r\n", b"\n"))
v = h.hexdigest()[:8]

pat = re.compile(r'((?:src|href)="(?:styles\.css|app\.js|data\.js|logo\.svg))(?:\?v=[0-9a-f]+)?(")')
changed = []
for page in PAGES:
    p = ROOT / page
    s = p.read_text(encoding="utf-8")
    n = pat.sub(lambda m: f"{m.group(1)}?v={v}{m.group(2)}", s)
    if n != s:
        p.write_bytes(n.encode("utf-8"))
        changed.append(page)
print(f"версия {v}; обновени: {', '.join(changed) or 'нищо'}")
