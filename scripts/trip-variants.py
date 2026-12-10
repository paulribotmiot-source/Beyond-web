# Makes the WebP sizes the trip tiles and the trip viewer load, from every photo listed in TRIPS
# in src/main.js. Run after adding or changing a trip photo: python3 scripts/trip-variants.py
# Output: public/media/v/<path>-<size>.webp, where size is t (tile cover), 160, 700 or 1400.
import os, re, subprocess
WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(WEB, "public")
js = open(os.path.join(WEB, "src/main.js")).read()
block = js[js.index("const TRIPS = ["):js.index("];", js.index("const TRIPS = ["))]
# a video entry (x.mp4) gets its sizes from its poster frame, x.jpg, next to it
srcs = sorted(set(s[:-4] + ".jpg" for s in re.findall(r'"(media/[^"]+\.(?:jpg|mp4))"', block)))
keys = re.findall(r'\{ k: "([a-z0-9]+)"', block)
# im() expands to media/past-<k>-n.jpg or media/trips/<k>-n.jpg; expand those calls too
for k, n, d in re.findall(r'im\("([a-z0-9]+)", (\d+)(?:, "(past)")?\)', block):
    srcs += [f"media/{'past-' + k if d else 'trips/' + k}-{i}.jpg" for i in range(1, int(n) + 1)]
# the concierge rows (data-imgs) and the trips rows (data-set) in index.html use the same sizes
html = open(os.path.join(WEB, "index.html")).read()
for lst in re.findall(r'data-imgs="([^"]+)"', html):
    srcs += [s for s in lst.split(",") if s.endswith(".jpg")]
srcs += re.findall(r'"img":"(media/[^"]+\.jpg)"', html)
srcs = sorted(set(srcs))

def dims(p):
    o = subprocess.check_output(["sips", "-g", "pixelWidth", "-g", "pixelHeight", p]).decode().split()
    return int(o[o.index("pixelWidth:") + 1]), int(o[o.index("pixelHeight:") + 1])

def out(src, size):
    return os.path.join(PUB, "media/v", re.sub(r"^media/", "", src)[:-4] + f"-{size}.webp")

def make(src, size, q, fit=None):
    o = out(src, size); i = os.path.join(PUB, src)
    if os.path.exists(o) and os.path.getmtime(o) >= os.path.getmtime(i): return 0
    os.makedirs(os.path.dirname(o), exist_ok=True)
    w, h = dims(i)
    if fit: rs = ["-resize", str(fit[0]), str(fit[1])]
    else: rs = ["-resize", str(size), "0"] if w >= h else ["-resize", "0", str(size)]
    if not fit and max(w, h) <= size: rs = []
    subprocess.run(["cwebp", "-quiet", "-q", str(q), "-m", "6", *rs, i, "-o", o], check=True)
    return 1

n = 0
for s in srcs:
    if not os.path.exists(os.path.join(PUB, s)): print("missing", s); continue
    n += make(s, 1400, 74) + make(s, 700, 70) + make(s, 160, 60)
for k in keys:
    n += make(f"media/trips/{k}-t.jpg", "t", 72, fit=(610, 760))
print(f"{len(srcs)} photos, {len(keys)} covers, {n} files written")
