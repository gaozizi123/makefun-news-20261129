// World news of Sunday 29 November 2026, drawn in code.
// Node 22, standard library only. Writes a 1024x1024 PNG to
// $MAKEFUN_OUTPUT_DIR/entry.png (or /output/entry.png in the grader).
// Run locally: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const W = 1024;
const H = 1024;
const pixels = new Uint8Array(W * H * 3);

type Colour = [number, number, number];
const NAVY: Colour = [18, 40, 75];
const CREAM: Colour = [255, 248, 236];
const WHITE: Colour = [255, 255, 255];
const YELLOW: Colour = [255, 201, 31];
const GREY: Colour = [150, 158, 168];
const DARK: Colour = [25, 32, 45];
const TEAL: Colour = [43, 140, 140];
const RED: Colour = [205, 45, 45];
const GOLD: Colour = [245, 180, 20];
const SMOKE: Colour = [175, 180, 185];

function setPixel(x: number, y: number, c: Colour): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 3;
  pixels[i] = c[0];
  pixels[i + 1] = c[1];
  pixels[i + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: Colour): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setPixel(xx, yy, c);
  }
}

function strokeRect(x: number, y: number, w: number, h: number, t: number, c: Colour): void {
  fillRect(x, y, w, t, c);
  fillRect(x, y + h - t, w, t, c);
  fillRect(x, y, t, h, c);
  fillRect(x + w - t, y, t, h, c);
}

function fillCircle(cx: number, cy: number, r: number, c: Colour): void {
  for (let y = cy - r; y <= cy + r; y++) {
    for (let x = cx - r; x <= cx + r; x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r * r) setPixel(x, y, c);
    }
  }
}

function fillPolygon(points: Array<[number, number]>, c: Colour): void {
  let minY = H;
  let maxY = 0;
  for (const p of points) {
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i]!;
      const b = points[(i + 1) % points.length]!;
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
        const t = (y - a[1]) / (b[1] - a[1]);
        xs.push(Math.round(a[0] + t * (b[0] - a[0])));
      }
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = xs[i]!; x <= xs[i + 1]!; x++) setPixel(x, y, c);
    }
  }
}

function drawLine(x0: number, y0: number, x1: number, y1: number, t: number, c: Colour): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / steps);
    const y = Math.round(y0 + ((y1 - y0) * i) / steps);
    fillRect(x - Math.floor(t / 2), y - Math.floor(t / 2), t, t, c);
  }
}

// 5x7 bitmap font, one string per row, '1' means ink.
const FONT: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
  X: ['10001', '01010', '00100', '00100', '00100', '01010', '10001'],
  Y: ['10001', '01010', '00100', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  ',': ['00000', '00000', '00000', '00000', '00100', '00100', '01000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '00110', '00110'],
  '~': ['00000', '00000', '01001', '10110', '00000', '00000', '00000'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  ':': ['00000', '00100', '00100', '00000', '00100', '00100', '00000'],
};

function textWidth(text: string, scale: number): number {
  return text.length * 6 * scale - scale;
}

function drawText(text: string, cx: number, y: number, scale: number, c: Colour): void {
  let x = Math.round(cx - textWidth(text, scale) / 2);
  for (const ch of text.toUpperCase()) {
    const glyph = FONT[ch] ?? FONT[' ']!;
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (glyph[row]![col] === '1') fillRect(x + col * scale, y + row * scale, scale, scale, c);
      }
    }
    x += 6 * scale;
  }
}

// ---- layout ----

fillRect(0, 0, W, H, CREAM);
fillRect(0, 0, W, 190, NAVY);
drawText('WORLD NEWS', 512, 28, 10, WHITE);
drawText('SUNDAY 29 NOVEMBER 2026', 512, 122, 6, YELLOW);

function panel(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, WHITE);
  strokeRect(x, y, w, h, 4, NAVY);
}

function caption(cx: number, y: number, title: string, lines: string[]): void {
  drawText(title, cx, y, 4, NAVY);
  let ly = y + 40;
  for (const line of lines) {
    drawText(line, cx, ly, 2, DARK);
    ly += 22;
  }
}

// Panel 1: Taiwan votes. Ballot box with the island above it.
panel(24, 214, 314, 330);
fillPolygon(
  [
    [168, 240],
    [190, 246],
    [202, 268],
    [202, 296],
    [194, 324],
    [182, 348],
    [172, 330],
    [162, 300],
    [160, 268],
  ],
  TEAL,
);
fillRect(101, 350, 160, 78, GREY);
strokeRect(101, 350, 160, 78, 4, NAVY);
fillRect(141, 342, 80, 10, NAVY);
caption(181, 444, 'TAIWAN VOTES', ['DPP GAINS,', 'KMT HOLDS TAIPEI']);

// Panel 2: Spain election. Ballot box in red and gold.
panel(354, 214, 314, 330);
fillRect(486, 262, 52, 62, WHITE);
strokeRect(486, 262, 52, 62, 4, NAVY);
fillRect(431, 314, 160, 114, GREY);
strokeRect(431, 314, 160, 114, 4, NAVY);
fillRect(435, 338, 152, 22, RED);
fillRect(435, 360, 152, 32, GOLD);
fillRect(435, 392, 152, 22, RED);
caption(511, 444, 'SPAIN VOTES', ['SNAP VOTE,', 'RIGHT FAVOURED']);

// Panel 3: Ukraine. Drones and searchlights over a night skyline.
panel(684, 214, 316, 330);
fillRect(692, 222, 300, 196, NAVY);
fillPolygon(
  [
    [767, 390],
    [742, 300],
    [792, 300],
  ],
  GOLD,
);
fillPolygon(
  [
    [867, 390],
    [842, 300],
    [892, 300],
  ],
  GOLD,
);
fillPolygon(
  [
    [959, 390],
    [938, 310],
    [980, 310],
  ],
  GOLD,
);
for (const bx of [706, 748, 800, 852, 904, 946]) {
  fillRect(bx, 368, 34, 50, DARK);
}
for (const d of [
  [740, 252],
  [812, 240],
  [884, 256],
  [946, 244],
  [776, 282],
  [918, 286],
] as Array<[number, number]>) {
  drawLine(d[0] - 10, d[1] - 8, d[0] + 10, d[1] + 8, 3, WHITE);
  drawLine(d[0] + 10, d[1] - 8, d[0] - 10, d[1] + 8, 3, WHITE);
  fillRect(d[0] - 5, d[1] - 4, 10, 8, WHITE);
  fillCircle(d[0] - 11, d[1] - 9, 3, WHITE);
  fillCircle(d[0] + 11, d[1] - 9, 3, WHITE);
  fillCircle(d[0] - 11, d[1] + 9, 3, WHITE);
  fillCircle(d[0] + 11, d[1] + 9, 3, WHITE);
}
caption(842, 444, 'UKRAINE', ['MASS DRONE STRIKES', 'OVERNIGHT']);

// Panel 4: Gaza. A clinic with smoke rising beside it.
panel(24, 560, 480, 330);
fillPolygon(
  [
    [104, 712],
    [244, 626],
    [384, 712],
  ],
  GREY,
);
fillRect(124, 712, 240, 104, CREAM);
strokeRect(124, 712, 240, 104, 4, NAVY);
fillRect(232, 740, 24, 76, NAVY);
fillRect(228, 676, 32, 10, RED);
fillRect(239, 665, 10, 32, RED);
fillCircle(396, 696, 20, SMOKE);
fillCircle(418, 664, 25, SMOKE);
fillCircle(438, 632, 18, SMOKE);
caption(264, 820, 'GAZA', ['2 MSF STAFF KILLED NEAR CLINIC']);

// Panel 5: Afghanistan. A cracked school building and a dust cloud.
panel(520, 560, 480, 330);
fillRect(600, 676, 220, 140, CREAM);
strokeRect(600, 676, 220, 140, 4, NAVY);
fillPolygon(
  [
    [586, 676],
    [710, 612],
    [834, 676],
  ],
  GREY,
);
fillRect(630, 706, 36, 36, NAVY);
fillRect(690, 706, 36, 36, NAVY);
fillRect(630, 762, 36, 36, NAVY);
drawLine(760, 690, 780, 730, 5, DARK);
drawLine(780, 730, 758, 764, 5, DARK);
drawLine(758, 764, 782, 800, 5, DARK);
drawLine(780, 730, 800, 744, 4, DARK);
drawLine(758, 764, 736, 776, 4, DARK);
drawLine(782, 800, 764, 812, 4, DARK);
fillCircle(856, 748, 30, SMOKE);
fillCircle(888, 726, 24, SMOKE);
fillCircle(880, 764, 22, SMOKE);
caption(760, 820, 'AFGHANISTAN', ['SCHOOL BLAST KILLS 7, ~100 HURT']);

// Footer: the rest of the day in one line each.
fillRect(0, 906, W, 118, NAVY);
drawText('ALSO TODAY: CHINA SPACE STATION HANDOVER', 512, 928, 3, WHITE);
drawText('LA 5.0 QUAKE - RECORD EL NINO', 512, 962, 3, YELLOW);

// ---- PNG encoding (RGB, filter 0, zlib) ----

const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  Buffer.from(pixels.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8;
ihdr[9] = 2;

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), png);
console.error(`entry.png written: ${png.length} bytes, ${W}x${H} pixels`);
