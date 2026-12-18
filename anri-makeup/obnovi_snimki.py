"""Взема снимки и видеа от vhodni-snimki/ и ги записва в images/media/ с правилните имена.
Снимки: най-много 1600 px, WebP + JPG резерва (+ малка WebP версия 800 px).
Видеа: H.264 до 720p (без уголемяване), без звук, най-много 25 секунди, до 2 MB; плакат <име>-poster от 1-вата секунда, ако не е даден отделен.
Стартира се с obnovi-snimki.bat (двоен клик)."""
import shutil, subprocess, sys
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).parent
SRC, OUT = ROOT / "vhodni-snimki", ROOT / "images" / "media"
IMG_EXT, VID_EXT = {".jpg", ".jpeg", ".png", ".webp"}, {".mp4", ".mov", ".m4v", ".webm"}
MAX_SIDE, MAX_VIDEO = 1600, 2 * 1024 * 1024
OG_FROM = "franceska-chervilo"  # от тази снимка се прави og-image.jpg (картата при споделяне)
try:
    import imageio_ffmpeg; FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
except ImportError:
    FFMPEG = shutil.which("ffmpeg") or "ffmpeg"
done, warns = [], []

def kb(p): return f"{p.stat().st_size / 1024:.0f} KB"

def process_image(im, stem):
    im = ImageOps.exif_transpose(im).convert("RGB")
    im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
    im.save(OUT / f"{stem}.jpg", "JPEG", quality=82, optimize=True, progressive=True)
    im.save(OUT / f"{stem}.webp", "WEBP", quality=80, method=6)
    small = im.copy(); small.thumbnail((800, 800), Image.LANCZOS)
    small.save(OUT / f"{stem}-800.webp", "WEBP", quality=78, method=6)
    done.append(f"снимка  {stem}: {im.width}×{im.height}, {kb(OUT / f'{stem}.webp')} WebP / {kb(OUT / f'{stem}.jpg')} JPG")
    return im

def run_ffmpeg(args):
    return subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", *args], capture_output=True, text=True)

def video_size(path):
    r = subprocess.run([FFMPEG, "-hide_banner", "-i", str(path)], capture_output=True, text=True)
    import re
    m = re.search(r"Video:.*?, (\d{2,5})x(\d{2,5})", r.stderr)
    w, h = (int(m[1]), int(m[2])) if m else (1280, 720)
    return (h, w) if re.search(r"rotation of -?(90|270)", r.stderr) else (w, h)  # снимано изправено, записано легнало

def process_video(path):
    stem = path.stem.lower()
    w, h = video_size(path)
    # вертикално / хоризонтално: най-много 720 по късата страна, без уголемяване
    vf = "scale='min(720,iw)':-2:flags=lanczos" if h > w else "scale=-2:'min(720,ih)':flags=lanczos"
    target = OUT / f"{stem}.mp4"
    for crf in (23, 26, 29, 32, 35):
        r = run_ffmpeg(["-i", str(path), "-t", "25", "-an", "-map_metadata", "-1", "-vf", vf, "-c:v", "libx264", "-profile:v", "main",
                        "-pix_fmt", "yuv420p", "-crf", str(crf), "-preset", "slow", "-movflags", "+faststart", str(target)])
        if r.returncode:
            warns.append(f"видео {path.name}: ffmpeg грешка: {r.stderr.strip()[:200]}"); return
        if target.stat().st_size <= MAX_VIDEO: break
    else:
        warns.append(f"видео {stem}.mp4 е {kb(target)} — над 2 MB; подстрижи го по-късо")
    done.append(f"видео   {stem}.mp4: {'вертикално' if h > w else 'хоризонтално'} 720p, {kb(target)}")
    # плакат от 1-вата секунда, ако не е даден отделен (<име>-poster.jpg във vhodni-snimki/)
    if not any((SRC / f"{stem}-poster{e}").exists() for e in IMG_EXT):
        tmp = OUT / "_kadar.png"
        if not run_ffmpeg(["-ss", "1", "-i", str(target), "-frames:v", "1", str(tmp)]).returncode:
            process_image(Image.open(tmp), f"{stem}-poster"); tmp.unlink()

def make_og():
    poster = OUT / f"{OG_FROM}.jpg"
    if not poster.exists(): return
    im = ImageOps.fit(Image.open(poster).convert("RGB"), (1200, 630), Image.LANCZOS, centering=(0.5, 0.3))
    im.save(OUT / "og-image.jpg", "JPEG", quality=82, optimize=True)
    done.append(f"карта за споделяне og-image.jpg 1200×630 (от {OG_FROM})")

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    files = sorted(p for p in SRC.iterdir() if p.is_file()) if SRC.exists() else []
    if not files:
        print("Папка vhodni-snimki/ е празна. Сложи там файловете с правилните имена (виж README-smqna-snimki.md)."); return 1
    for p in files:
        ext = p.suffix.lower()
        try:
            if ext in IMG_EXT: process_image(Image.open(p), p.stem.lower())
            elif ext in VID_EXT: process_video(p)
            elif p.name != ".gitkeep": warns.append(f"{p.name}: непознат формат — пропуснат")
        except Exception as e:
            warns.append(f"{p.name}: {e}")
    make_og()
    print("\nГотово:"); [print("  " + d) for d in done]
    if warns: print("\nВнимание:"); [print("  ! " + w) for w in warns]
    return 0

if __name__ == "__main__":
    sys.exit(main())
