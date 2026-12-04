"""Make assets/meal-scan.webp: the plate photo from the app's "Log meal - Photo" screen, with the app's own
scan UI (corner brackets, scan line and the white wash below it) taken out, so the site can draw its own.
python3 tools/clean_meal_photo.py "<path to Log meal - Photo (Step 2).png>" assets/meal-scan.webp
"""
import sys
import numpy as np, cv2
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
a = np.asarray(Image.open(src).convert('RGB')).astype(np.float64)

# 1. the wash: white laid over everything below the scan line, fading out ~360px further down
X0, X1, Y0 = 64, 1544, 1679
knots_y = [1679, 1700, 1727, 1747, 1780, 1820, 1860, 1900, 1940, 1980, 2020, 2045]
knots_a = [.50, .47, .42, .31, .25, .235, .18, .13, .07, .04, .012, 0]
ys = np.arange(Y0, knots_y[-1] + 1)
al = np.interp(ys, knots_y, knots_a)[:, None, None]
blk = a[Y0:knots_y[-1] + 1, X0:X1]
a[Y0:knots_y[-1] + 1, X0:X1] = np.clip((blk - 255 * al) / (1 - al), 0, 255)

img = a.astype(np.uint8)
mask = np.zeros(img.shape[:2], np.uint8)
# 2. the scan line itself (and a row either side for its anti-aliasing)
mask[1672:1682, X0 - 2:X1 + 2] = 255
# 3. the four corner brackets: pure white strokes inside their corner boxes
g = img.min(2)
for (x0, y0, x1, y1) in [(100, 1140, 300, 1345), (1270, 1140, 1475, 1345), (100, 2315, 300, 2520), (1270, 2315, 1475, 2520)]:
    m = (g[y0:y1, x0:x1] > 248).astype(np.uint8) * 255
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    for k in range(1, n):
        if st[k, cv2.CC_STAT_AREA] > 400: keep[lab == k] = 255
    mask[y0:y1, x0:x1] |= keep
mask = cv2.dilate(mask, np.ones((11, 11), np.uint8))
bgr = cv2.cvtColor(img, cv2.COLOR_RGB2BGR)
smooth = cv2.inpaint(bgr, mask, 9, cv2.INPAINT_TELEA).astype(np.float64)

# TELEA alone leaves a soft smear over texture (the knit sleeve, the wood). So each masked stroke takes real
# texture from the best-matching nearby offset, and TELEA only supplies its low-frequency colour.
out_bgr = smooth.copy()
src_f = bgr.astype(np.float64)
n, lab, st, _ = cv2.connectedComponentsWithStats(mask)
for k in range(1, n):
    m = (lab == k).astype(np.uint8)
    x, y, w, h = st[k, 0], st[k, 1], st[k, 2], st[k, 3]
    ring = cv2.dilate(m, np.ones((15, 15), np.uint8)) - m
    best = None
    for oy in range(-90, 91, 6):
        for ox in range(-90, 91, 6):
            if abs(ox) < 24 and abs(oy) < 24: continue
            if (np.roll(m, (oy, ox), (0, 1)).astype(bool) & mask.astype(bool)).any(): continue   # never copy from a stroke
            shifted = np.roll(src_f, (-oy, -ox), (0, 1))                  # shifted[y, x] = src[y + oy, x + ox]
            sel = ring.astype(bool)
            cost = ((shifted[sel] - src_f[sel]) ** 2).mean()
            if best is None or cost < best[0]: best = (cost, ox, oy)
    cost, ox, oy = best
    if cost > 4000:
        # over a hard edge (the plate rim against the wall and the pot) no offset matches: rebuild it with
        # frequency-selective reconstruction on a local window instead
        X0w, Y0w = max(0, x - 60), max(0, y - 60); X1w, Y1w = min(bgr.shape[1], x + w + 60), min(bgr.shape[0], y + h + 60)
        win = bgr[Y0w:Y1w, X0w:X1w].copy(); valid = (mask[Y0w:Y1w, X0w:X1w] == 0).astype(np.uint8)
        dst = win.copy(); cv2.xphoto.inpaint(win, valid, dst, cv2.xphoto.INPAINT_FSR_BEST)
        mm = (lab[Y0w:Y1w, X0w:X1w] == k)[..., None]
        out_bgr[Y0w:Y1w, X0w:X1w] = np.where(mm, dst.astype(np.float64), out_bgr[Y0w:Y1w, X0w:X1w])
        print('stroke', k, 'rebuilt (FSR), texture cost was', round(cost, 1))
        continue
    shifted = np.roll(src_f, (-oy, -ox), (0, 1))
    lo = lambda im: cv2.GaussianBlur(im, (0, 0), 9)
    fill = shifted + (lo(smooth) - lo(shifted))
    alpha = cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5), np.uint8)).astype(np.float64), (0, 0), 2.5)[..., None]
    out_bgr = out_bgr * (1 - alpha) + fill * alpha
    print('stroke', k, 'texture from offset', ox, oy, 'cost', round(cost, 1))
rgb = cv2.cvtColor(np.clip(out_bgr, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)
# outside the strokes keep the original pixels exactly
keep = cv2.dilate(mask, np.ones((9, 9), np.uint8)) == 0
rgb[keep] = img[keep]

# 4. a 3:4 crop round the plate, clear of the screen's title and buttons
crop = Image.fromarray(rgb).crop((0, 650, 1608, 650 + 2144)).resize((1200, 1600), Image.LANCZOS)
crop.save(out, 'WEBP', quality=86, method=6)
Image.fromarray((mask > 0).astype(np.uint8) * 255).crop((0, 650, 1608, 2794)).resize((402, 536)).save('/tmp/_mask_preview.png') if len(sys.argv) > 3 else None
print('wrote', out, crop.size)
