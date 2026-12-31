// Builds every web image in /public from the original Figma exports in /assets-src.
//   npm run images
import sharp from "sharp";

const src = (n) => `assets-src/${n}.png`;

// 1. Photographs and scenes → two WebP widths for srcset
const photos = ["avenue", "pavilion", "radhavan", "shyamavan", "govindvan", "pool", "living", "villa", "villa-center", "radhavan-pavilion", "radhavan-pavilion-center", "radhavan-garden", "shyamavan-family", "map", "dawn", "afternoon", "night", "texture", "am-gym", "am-golf", "am-pool", "am-goushala", "am-meditation", "gather", "unwind", "settle-in", "be-still", "prop-govindvan", "prop-shyamavan", "prop-radhavan", "visit-govindvan", "visit-shyamavan", "visit-radhavan"];
for (const n of photos) {
  const { width } = await sharp(src(n)).metadata();
  await sharp(src(n)).webp({ quality: 82 }).toFile(`public/img/${n}.webp`);
  await sharp(src(n)).resize({ width: Math.min(width, 800) }).webp({ quality: 78 }).toFile(`public/img/${n}-800.webp`);
}

// 2. Cut-out artwork (keeps alpha)
const art = { swing: 1024, peacock: 1536, canopy: 1536, lettering: 1100, pendants: 1100, plate: 560, pearls: 1440, flute: 1920, logo: 136, tree: 1479 };
for (const [n, w] of Object.entries(art)) await sharp(src(n)).resize({ width: w }).webp({ quality: 86, alphaQuality: 92 }).toFile(`public/art/${n}.webp`);
await sharp(src("rope")).resize({ width: 36 }).webp({ quality: 86 }).toFile("public/art/rope.webp");
await sharp(src("vine")).trim().resize({ width: 160 }).webp({ quality: 88, alphaQuality: 92 }).toFile("public/art/vine.webp");

// Marble pendants in the hero: trimmed to the carving
for (const n of ["location", "developed", "community", "progress"]) {
  const cut = await sharp(src(`pendant-${n}`)).trim({ background: "#0000", threshold: 20 }).toBuffer();
  await sharp(cut).resize({ height: 400 }).webp({ quality: 88, alphaQuality: 95 }).toFile(`public/art/pendant-${n}.webp`);
}

// Silver frame and bell: drop the faint specks left by background removal
for (const [n, w, box] of [["jharokha-silver", 900], ["bell-silver", 420, { left: 236, top: 0, width: 784, height: 1086 }]]) {
  const { data, info } = await sharp(src(n)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) if (data[i] < 40) data[i] = 0;
  let img = sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
  if (box) img = img.extract(box);
  await img.resize({ width: w }).webp({ quality: 88, alphaQuality: 95 }).toFile(`public/art/${n}.webp`);
}

// 3. Light maps: R,G = surface normal, B = metal/gold mask.
//    Volume comes from inflating the silhouette, detail from the painting itself.
async function lightMap(n, w) {
  const { data, info } = await sharp(src(n)).resize({ width: w }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info, N = W * H;
  const grey = Buffer.alloc(N), alpha = Buffer.alloc(N), gold = Buffer.alloc(N);
  for (let i = 0; i < N; i++) {
    const [r, g, b, a] = data.subarray(i * 4, i * 4 + 4);
    alpha[i] = a;
    grey[i] = ((0.3 * r + 0.59 * g + 0.11 * b) * a) / 255;
    const warm = Math.max(0, Math.min(1, (r - b - 50) / 90)) * Math.max(0, 1 - Math.abs(g / (r + 1) - 0.74) * 4);
    gold[i] = 255 * warm * (a / 255);
  }
  const blur = async (buf, s) => sharp(buf, { raw: { width: W, height: H, channels: 1 } }).blur(s).extractChannel(0).raw().toBuffer();
  const [v1, v2, v3, d1, d2] = await Promise.all([blur(alpha, 5), blur(alpha, 16), blur(alpha, 44), blur(grey, 1.1), blur(grey, 7)]);
  const h = new Float32Array(N);
  for (let i = 0; i < N; i++) h[i] = v1[i] * 0.05 + v2[i] * 0.16 + v3[i] * 0.5 + d1[i] * 0.05 + d2[i] * 0.16;
  const out = Buffer.alloc(N * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const dx = h[y * W + Math.max(0, x - 1)] - h[y * W + Math.min(W - 1, x + 1)];
    const dy = h[Math.max(0, y - 1) * W + x] - h[Math.min(H - 1, y + 1) * W + x];
    const nx = dx * 0.42, ny = dy * 0.42, l = Math.hypot(nx, ny, 1);
    out[i * 3] = 128 + (nx / l) * 127; out[i * 3 + 1] = 128 + (ny / l) * 127; out[i * 3 + 2] = gold[i];
  }
  await sharp(out, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 90 }).toFile(`public/art/${n}-light.webp`);

  // soft contact shadow, drawn behind the figure
  const sh = await sharp(alpha, { raw: { width: W, height: H, channels: 1 } }).blur(14).extractChannel(0).raw().toBuffer();
  const rgba = Buffer.alloc(N * 4);
  for (let i = 0; i < N; i++) rgba[i * 4 + 3] = sh[i] * 0.72;
  await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).resize({ width: 420 }).webp({ quality: 70 }).toFile(`public/art/${n}-shadow.webp`);
}
await lightMap("swing", 768);
await lightMap("peacock", 960);
await lightMap("canopy", 768);
await lightMap("tree", 839);

// 4. Icons and share image
await sharp(src("logo")).resize(192).png().toFile("app/icon.png");
await sharp(src("logo")).resize(180).png().toFile("app/apple-icon.png");
const bg = await sharp(src("texture")).resize(1200, 630, { fit: "cover" }).toBuffer();
await sharp(bg).composite([
  { input: await sharp(src("canopy")).resize({ width: 760 }).toBuffer(), left: 440, top: -10 },
  { input: await sharp(src("swing")).resize({ height: 620 }).toBuffer(), left: 720, top: 0 },
  { input: await sharp(src("lettering")).resize({ width: 480 }).toBuffer(), left: 110, top: 150 },
]).jpeg({ quality: 84 }).toFile("public/og.jpg");
console.log("images ready");
