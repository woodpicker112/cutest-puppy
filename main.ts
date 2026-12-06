// Entry for make.fun: "Draw the Cutest Puppy"
// The program draws a cute puppy ENTIRELY WITH CODE (no photos, no downloads,
// no image libraries) and writes /output/entry.png (1024x1024 RGB PNG).
// Node 22, stdlib only (node:fs, node:zlib). Rasterizer + PNG encoder by hand.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;
const px = Buffer.alloc(W * H * 3);

type RGB = [number, number, number];

// ---------- tiny rasterizer ----------
function setPixel(x: number, y: number, c: RGB): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H) return;
  const o = (iy * W + ix) * 3;
  px[o] = c[0];
  px[o + 1] = c[1];
  px[o + 2] = c[2];
}

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}
function mix(c1: RGB, c2: RGB, t: number): RGB {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
}

function fillCircle(cx: number, cy: number, r: number, c: RGB): void {
  const r2 = r * r;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) setPixel(x, y, c);
    }
  }
}

function fillEllipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) setPixel(x, y, c);
    }
  }
}

function fillRect(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
    for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) setPixel(x, y, c);
  }
}

function fillPolygon(points: Array<[number, number]>, c: RGB): void {
  // Even-odd scanline fill.
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [, y] of points) {
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
    const xs: number[] = [];
    for (let i = 0; i < points.length; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[(i + 1) % points.length];
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
        xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
      }
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) setPixel(x, y, c);
    }
  }
}

function quadBezier(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  t: number,
): [number, number] {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ];
}

function drawCurve(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  radius: number,
  c: RGB,
): void {
  for (let i = 0; i <= 48; i++) {
    const [x, y] = quadBezier(p0, p1, p2, i / 48);
    fillCircle(x, y, radius, c);
  }
}

// ---------- PNG encoder (RGB, filter 0, zlib deflate, CRC32) ----------
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function encodePNG(): Buffer {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    px.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

// ---------- palette ----------
const SKY_TOP: RGB = [191, 230, 255];
const SKY_BOTTOM: RGB = [255, 241, 207];
const SUN: RGB = [255, 215, 110];
const SUN_HALO: RGB = [255, 233, 168];
const GRASS: RGB = [121, 196, 104];
const GRASS_DARK: RGB = [106, 180, 92];
const SHADOW: RGB = [93, 168, 84];
const FUR: RGB = [242, 205, 150];
const FUR_DARK: RGB = [176, 123, 79];
const EAR_INNER: RGB = [216, 155, 106];
const CREAM: RGB = [255, 246, 230];
const DARK: RGB = [46, 33, 26];
const NOSE: RGB = [163, 74, 94];
const TONGUE: RGB = [242, 140, 160];
const TONGUE_LINE: RGB = [217, 106, 132];
const BLUSH: RGB = [246, 168, 160];
const WHITE: RGB = [255, 255, 255];
const MOUTH: RGB = [107, 74, 47];
const TOE: RGB = [200, 155, 106];

// ---------- scene ----------
// Sky gradient.
for (let y = 0; y < 760; y++) {
  const t = y / 760;
  const c = mix(SKY_TOP, SKY_BOTTOM, t);
  for (let x = 0; x < W; x++) setPixel(x, y, c);
}
// Sun with soft halo.
fillCircle(150, 150, 88, SUN_HALO);
fillCircle(150, 150, 60, SUN);
// Two soft clouds.
fillEllipse(360, 130, 70, 26, WHITE);
fillEllipse(410, 118, 55, 22, WHITE);
fillEllipse(315, 118, 45, 18, WHITE);
fillEllipse(770, 210, 75, 26, WHITE);
fillEllipse(825, 198, 55, 22, WHITE);
fillEllipse(720, 198, 45, 18, WHITE);
// Grass.
fillRect(0, 760, W - 1, H - 1, GRASS);
fillRect(0, 950, W - 1, H - 1, GRASS_DARK);
// Soft shadow under the puppy.
fillEllipse(512, 905, 265, 34, SHADOW);

// Tail (wagging up on the right), drawn before the body.
drawCurve([672, 800], [762, 758], [772, 686], 26, FUR);
fillCircle(772, 686, 26, FUR_DARK);

// Body + belly (raised so it overlaps the head — no gap between them).
fillEllipse(512, 765, 185, 120, FUR);
fillEllipse(512, 792, 120, 78, CREAM);

// Floppy ears (behind the head).
fillEllipse(312, 470, 62, 128, FUR_DARK);
fillEllipse(712, 470, 62, 128, FUR_DARK);
fillEllipse(328, 478, 34, 88, EAR_INNER);
fillEllipse(696, 478, 34, 88, EAR_INNER);

// Big round head.
fillEllipse(512, 445, 218, 200, FUR);

// Little red bow on the right ear (large enough to read as a bow).
const BOW: RGB = [228, 87, 46];
const BOW_DARK: RGB = [199, 67, 36];
fillPolygon(
  [
    [655, 330],
    [700, 305],
    [700, 355],
  ],
  BOW,
);
fillPolygon(
  [
    [745, 330],
    [700, 305],
    [700, 355],
  ],
  BOW,
);
fillCircle(700, 330, 14, BOW_DARK);

// Muzzle (two cream puffs).
fillEllipse(468, 545, 66, 50, CREAM);
fillEllipse(556, 545, 66, 50, CREAM);

// Blush cheeks.
fillEllipse(352, 520, 32, 18, BLUSH);
fillEllipse(672, 520, 32, 18, BLUSH);

// Big dark shiny eyes with white highlights.
fillCircle(428, 420, 36, DARK);
fillCircle(596, 420, 36, DARK);
fillCircle(416, 406, 13, WHITE);
fillCircle(584, 406, 13, WHITE);
fillCircle(440, 432, 5, WHITE);
fillCircle(608, 432, 5, WHITE);

// Nose (rounded triangle) + highlight.
fillPolygon(
  [
    [484, 505],
    [540, 505],
    [512, 540],
  ],
  NOSE,
);
fillEllipse(500, 512, 8, 5, [255, 180, 190]);

// Smiling mouth: two curves from under the nose.
drawCurve([512, 542], [490, 585], [462, 578], 6, MOUTH);
drawCurve([512, 542], [534, 585], [562, 578], 6, MOUTH);

// Tongue sticking out, with a centre line.
fillEllipse(512, 605, 30, 40, TONGUE);
drawCurve([512, 575], [512, 600], [512, 628], 3, TONGUE_LINE);

// Front paws + toe lines.
fillEllipse(425, 878, 58, 42, CREAM);
fillEllipse(599, 878, 58, 42, CREAM);
fillRect(408, 866, 411, 884, TOE);
fillRect(430, 866, 433, 884, TOE);
fillRect(582, 866, 585, 884, TOE);
fillRect(604, 866, 607, 884, TOE);

// Red ball with a white band, bottom-left.
fillCircle(205, 880, 58, BOW);
fillEllipse(205, 880, 50, 12, WHITE);
fillCircle(180, 850, 8, WHITE);

// Tiny flowers on the grass.
function flower(cx: number, cy: number, petal: RGB): void {
  fillRect(cx - 1, cy + 6, cx + 1, cy + 22, GRASS_DARK);
  const offs: Array<[number, number]> = [
    [0, -9],
    [9, -3],
    [6, 8],
    [-6, 8],
    [-9, -3],
  ];
  for (const [dx, dy] of offs) fillCircle(cx + dx, cy + dy, 7, petal);
  fillCircle(cx, cy, 6, [255, 215, 110]);
}
flower(140, 830, [242, 140, 160]);
flower(880, 850, [179, 136, 235]);
flower(830, 925, [255, 255, 255]);

// ---------- write ----------
mkdirSync("/output", { recursive: true });
const png = encodePNG();
writeFileSync("/output/entry.png", png);
console.log(`Wrote /output/entry.png: ${W}x${H}, ${png.length} bytes`);
