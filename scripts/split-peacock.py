"""Cuts the painted peacock (assets-src/peacock.png) into the parts it flies with:
train, body (head, neck, legs), wing, and the ground it lands on. Every part keeps
the full 1536 x 864 canvas, so stacked unmoved they rebuild the painting.

    python3 scripts/split-peacock.py [--debug out.png]
"""
import sys
import numpy as np, cv2
from PIL import Image, ImageDraw

SRC, OUT = "assets-src/peacock.png", "public/art/peacock-fly"
BODY = [(108,128),(140,92),(150,55),(205,45),(285,95),(245,132),(228,160),(236,285),(300,296),(385,298),(422,410),(436,560),(352,598),(322,566),(250,540),(165,525),(120,445),(112,300),(140,165)]
WING = [(205,330),(232,298),(300,292),(372,322),(418,395),(440,480),(440,562),(420,600),(380,602),(350,592),(300,520),(240,455),(208,395)]
LEGS = [[(236,498),(274,503),(272,560),(266,608),(266,626),(292,638),(299,652),(272,658),(234,662),(206,670),(182,666),(196,650),(238,630),(242,600),(238,540)],
        [(290,512),(324,517),(328,560),(326,618),(334,638),(350,648),(355,664),(336,670),(302,670),(282,692),(260,688),(268,668),(246,666),(288,644),(298,620),(296,560)]]
TRAIN = [(370,298),(440,350),(580,440),(800,545),(1050,640),(1250,705),(1320,740),(1345,770),(1310,822),(1100,830),(860,820),(700,800),(580,730),(500,672),(440,620),(412,565),(422,410)]

im = Image.open(SRC).convert("RGBA")
src = np.array(im)
rgb, A = src[:, :, :3].copy(), src[:, :, 3].astype(np.float32)
H, W = A.shape
yy, xx = np.mgrid[0:H, 0:W]

def poly(points, feather=2.0):
    m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).polygon(points, fill=255)
    m = np.array(m).astype(np.float32) / 255
    return cv2.GaussianBlur(m, (0, 0), feather) if feather else m
# The section's soft fade at the bottom, baked into the parts so nothing has to mask them while they move
# (the same stops as .visit-peacock .living in globals.css, so the hand-over to the living art is exact).
fade = np.interp(np.arange(H) / H, [0, .74, .83, .92, .99, 1], [1, 1, .72, .28, 0, 0]).astype(np.float32)[:, None]
def save(name, colour, alpha):
    Image.fromarray(np.dstack([colour, np.clip(alpha, 0, 255).astype(np.uint8)]), "RGBA").save(f"{OUT}/{name}.webp", quality=90, method=6)

# The legs are gold; the grass between them is not, and the rock they stand on lies below this (slightly uneven) line.
rockline = 652 + (xx - 180) * 0.08 + 3 * np.sin(xx / 9.) + 2 * np.sin(xx / 4.3)
r, g, b = (rgb[:, :, i].astype(np.int16) for i in range(3))
gold = (r > g - 6) & (r > b + 20)
legs = np.zeros((H, W), np.float32)
for leg in LEGS: legs = np.maximum(legs, poly(leg, 0))
legs = legs * gold * (yy < rockline + 5)
legs = cv2.morphologyEx(legs, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
# only the two legs themselves: tufts of gold-edged grass beside them stay on the ground
lid = cv2.erode((legs > .5).astype(np.uint8), np.ones((3, 3), np.uint8))
n, lab, stats, _ = cv2.connectedComponentsWithStats(lid, 8)
keep = 1 + np.argsort(stats[1:, cv2.CC_STAT_AREA])[-2:]
legs = legs * cv2.dilate(np.isin(lab, keep).astype(np.uint8), np.ones((5, 5), np.uint8))
legs = cv2.GaussianBlur(legs, (0, 0), .8)

wing_m, train_m = poly(WING, 1.5), poly(TRAIN)
body_m = np.maximum(poly(BODY), legs)
train_m = train_m * (1 - body_m)

# The wing lifts off its back: under it goes the bird's blue running into the green at the base of the train.
def grain(y0, y1, x0, x1):
    t = rgb[y0:y1, x0:x1].astype(np.float32)
    return np.tile(t, (H // t.shape[0] + 1, W // t.shape[1] + 1, 1))[:H, :W]
blend = np.clip((xx - 250) / 170, 0, 1)[:, :, None]
shade = (.9 - .25 * np.clip((yy - 300) / 260, 0, 1))[:, :, None]
back = cv2.GaussianBlur(np.clip((grain(420, 500, 135, 215) * (1 - blend) + grain(400, 470, 440, 520) * blend) * shade, 0, 255).astype(np.uint8), (0, 0), 2.6)
under_wing = cv2.GaussianBlur(wing_m, (0, 0), 2) * body_m
body_alpha = np.maximum(A * body_m * (1 - wing_m), 255 * under_wing)
k = (A * body_m * (1 - wing_m) / np.maximum(body_alpha, 1))[:, :, None]
body_rgb = (rgb * k + back * (1 - k)).astype(np.uint8)

save("body", body_rgb, body_alpha * fade)
save("body-whole", body_rgb, body_alpha)              # unfaded, for the flight: the legs and train stay whole in the air
save("wing", rgb, A * wing_m)
save("train", rgb, A * train_m * fade)
save("train-whole", rgb, A * train_m)

# The ground it lands on, with nothing of the bird left in it.
shape = np.maximum(np.maximum(poly(BODY), wing_m), train_m)
near = np.maximum(cv2.dilate((shape > .03).astype(np.uint8), np.ones((11, 11), np.uint8)),
                  cv2.dilate((legs > .05).astype(np.uint8), np.ones((5, 5), np.uint8))).astype(np.float32)
feet_box = (xx > 170) & (xx < 365) & (yy > rockline) & (yy < 720)
near[feet_box] = 0                           # the rock under the feet stays...
toes = cv2.dilate((legs > .05).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & feet_box
pix = rgb.copy()
ty, tx = np.nonzero(toes)
below = np.minimum(ty + 34, H - 1)
pix[ty, tx] = rgb[below, tx]                 # ...with the toes painted out by the rock just below them
alpha = A * (1 - cv2.GaussianBlur(near, (0, 0), 2))
alpha[ty, tx] = np.maximum(alpha[ty, tx], A[below, tx])
alpha[:540] = 0                              # nothing of the ground stands this high
alpha[780:, 690:1320] = 0                    # the hem of the train along the bottom
n, lab, stats, _ = cv2.connectedComponentsWithStats((alpha > 40).astype(np.uint8), 8)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] < 2500: alpha[lab == i] = 0
save("ground", pix, alpha * fade)

if "--debug" in sys.argv:
    dbg = im.copy(); d = ImageDraw.Draw(dbg)
    for p, c in ((BODY, "red"), (WING, "cyan"), (TRAIN, "magenta"), *((l, "yellow") for l in LEGS)): d.line(p + [p[0]], fill=c, width=2)
    dbg.save(sys.argv[-1])
