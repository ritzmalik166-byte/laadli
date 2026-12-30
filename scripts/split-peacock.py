"""Builds the peacock above the footer from its two paintings: the bird
(assets-src/peacock-bird.png) and the mound it lands on (assets-src/peacock-ground.png).
Writes the two together as assets-src/peacock.png, which optimize-images.mjs turns into
the living art, and cuts the parts it flies with: train, body (head, neck, legs), wing,
ground and the shadow it casts there. Every part keeps the full 1536 x 864 canvas, so stacked unmoved they
rebuild the picture. Run this first, then `npm run images`.

    python3 scripts/split-peacock.py [--debug out.png]
"""
import sys
import numpy as np, cv2
from PIL import Image, ImageDraw

W, H, OUT = 1536, 864, "public/art/peacock-fly"
# where each painting sits on the canvas: scale, x, y
BIRD, GROUND = (.74, 70, 14), (.64, -55, 447)
DROOP = 122    # how far the tip of the train is let down, so it lies along the mound instead of hanging over it
# outlines on the bird painting's own pixels; TRAIN is everything right of the line where it leaves the body
WING = [(204,402),(222,368),(262,348),(320,348),(372,366),(420,410),(464,474),(494,540),(507,600),(500,614),(488,684),(430,664),(365,632),(300,585),(250,520),(216,455)]
TRAIN = [(330,290),(375,345),(430,400),(475,470),(502,540),(510,600),(492,640),(484,700),(500,1200),(2000,1200),(2000,290)]

def place(path, at):
    k, x, y = at
    im = np.array(Image.open(path).convert("RGBA")).astype(np.float32)
    a = np.clip((im[:, :, 3] - 24) / (236 - 24), 0, 1)        # drops the haze left by background removal
    pre = np.dstack([im[:, :, :3] * a[:, :, None], a])
    small = cv2.GaussianBlur(pre, (0, 0), .35 / k)            # keeps the shrink free of jaggies
    out = cv2.warpAffine(small, np.float32([[k, 0, x], [0, k, y]]), (W, H), flags=cv2.INTER_LINEAR)
    alpha = np.clip(out[:, :, 3], 0, 1)
    return np.clip(out[:, :, :3] / np.maximum(alpha, 1e-3)[:, :, None], 0, 255), alpha

def poly(points, feather):
    k, x, y = BIRD
    m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).polygon([(px * k + x, py * k + y) for px, py in points], fill=255)
    return cv2.GaussianBlur(np.array(m).astype(np.float32) / 255, (0, 0), feather)

def save(path, colour, alpha, **kw):
    Image.fromarray(np.dstack([np.clip(colour, 0, 255), np.clip(alpha, 0, 1) * 255]).round().astype(np.uint8), "RGBA").save(path, **kw)
part = lambda name, colour, alpha: save(f"{OUT}/{name}.webp", colour, alpha, quality=90, method=6)

rgb, A = place("assets-src/peacock-bird.png", BIRD)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
lie = (yy - DROOP * np.clip((xx - 388) / 962, 0, 1.2) ** 1.4).astype(np.float32)
def droop(im): return cv2.remap(im.astype(np.float32), xx, lie, cv2.INTER_LINEAR)
rgb, A = droop(rgb * A[:, :, None]), droop(A)
rgb = np.clip(rgb / np.maximum(A, 1e-3)[:, :, None], 0, 255)
ground, G = place("assets-src/peacock-ground.png", GROUND)

# The shadow: tight and dark where the toes and train touch, wide and soft under the body. It only falls on the ground.
def cast(mask, dx, dy, blur):
    return cv2.GaussianBlur(cv2.warpAffine(mask.astype(np.float32), np.float32([[1, 0, dx], [0, 1, dy]]), (W, H)), (0, 0), blur)
feet, tail = A * (yy > 585) * (xx < 372), A * (xx > 372) * (yy > 520)
pool = np.exp(-(((xx - 285) / 150) ** 2 + ((yy - 640) / 34) ** 2))
shadow = 1 - (1 - .85 * np.clip(cast(feet, 3, 5, 3) * 1.3, 0, 1)) * (1 - .5 * cast(feet, 12, 14, 9)) * (1 - .42 * pool) * (1 - .8 * cast(tail, 0, 12, 7)) * (1 - .45 * cast(tail, 6, 30, 16))
shadow = shadow * G
lit = ground * (1 - shadow)[:, :, None]

both = A + G * (1 - A)
save("assets-src/peacock.png", (rgb * A[:, :, None] + lit * (G * (1 - A))[:, :, None]) / np.maximum(both, 1e-3)[:, :, None], both)

# The section's soft fade at the bottom, baked into the parts so nothing has to mask them while they move
# (the same stops as .visit-peacock .living in globals.css, so the hand-over to the living art is exact).
fade = np.interp(np.arange(H) / H, [0, .82, .89, .95, .995, 1], [1, 1, .72, .28, 0, 0]).astype(np.float32)[:, None]

wing_m, train_m = poly(WING, 1.5), poly(TRAIN, 2)
body_m = 1 - train_m

# The wing lifts off its back: under it goes the bird's blue running into the green at the base of the train.
def grain(y0, y1, x0, x1):
    t = rgb[y0:y1, x0:x1]
    return np.tile(t, (H // t.shape[0] + 1, W // t.shape[1] + 1, 1))[:H, :W]
blend = np.clip((xx - 250) / 170, 0, 1)[:, :, None]
shade = (.9 - .25 * np.clip((yy - 300) / 260, 0, 1))[:, :, None]
back = cv2.GaussianBlur((grain(350, 410, 160, 210) * (1 - blend) + grain(250, 270, 285, 325) * blend) * shade, (0, 0), 2.6)
under_wing = cv2.GaussianBlur(wing_m, (0, 0), 2) * body_m * A
painted = A * body_m * (1 - wing_m)
body_alpha = np.maximum(painted, under_wing)
k = (painted / np.maximum(body_alpha, 1e-3))[:, :, None]
body_rgb = rgb * k + back * (1 - k)

part("body", body_rgb, body_alpha * fade)
part("body-whole", body_rgb, body_alpha)              # unfaded, for the flight: the legs and train stay whole in the air
part("wing", rgb, A * wing_m)
part("train", rgb, A * train_m * fade)
part("train-whole", rgb, A * train_m)

# At rest the ground is left out behind the faded part of the bird, or it would show through; in flight it is whole.
part("ground", ground, G * fade * (1 - A * (fade < .999)))
part("shadow", np.zeros_like(ground), shadow * fade * (1 - A * (fade < .999)))
part("ground-whole", ground, G * fade)

if "--debug" in sys.argv:
    dbg = Image.open("assets-src/peacock-bird.png").convert("RGBA"); d = ImageDraw.Draw(dbg)
    for p, c in ((WING, "cyan"), (TRAIN, "magenta")): d.line(p + [p[0]], fill=c, width=3)
    base = Image.new("RGBA", dbg.size, "#123"); base.alpha_composite(dbg); base.save(sys.argv[-1])
