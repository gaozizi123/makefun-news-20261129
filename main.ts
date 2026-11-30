// The world on Sunday 29 November 2026, drawn in code: a dense
// two-column tabloid front page with 22 stories grouped by region.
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
const DARK: Colour = [25, 32, 45];
const MIDGREY: Colour = [90, 98, 110];
const RULE: Colour = [210, 204, 190];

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
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '+': ['00000', '00100', '00100', '01110', '00100', '00100', '00000'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
};

function textWidth(text: string, scale: number): number {
  return text.length * 6 * scale - scale;
}

function drawTextLeft(text: string, x: number, y: number, scale: number, c: Colour, bold = false): void {
  let cx = x;
  for (const ch of text.toUpperCase()) {
    const glyph = FONT[ch] ?? FONT[' ']!;
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (glyph[row]![col] === '1') {
          fillRect(cx + col * scale, y + row * scale, scale, scale, c);
          if (bold) fillRect(cx + col * scale + 1, y + row * scale, scale, scale, c);
        }
      }
    }
    cx += 6 * scale;
  }
}

function drawTextCenter(text: string, cx: number, y: number, scale: number, c: Colour): void {
  drawTextLeft(text, Math.round(cx - textWidth(text, scale) / 2), y, scale, c);
}

function wrap(text: string, maxChars: number): string[] {
  const words = text.toUpperCase().split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if (line === '') line = w;
    else if (line.length + 1 + w.length <= maxChars) line += ' ' + w;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

// ---- the day's news, grouped by region ----

type Story = [string, string];
type Region = { name: string; colour: Colour; stories: Story[] };

const REGIONS: Region[] = [
  {
    name: 'EUROPE',
    colour: [36, 84, 160],
    stories: [
      ['SPAIN: RIGHT WINS SNAP VOTE', 'Sanchez concedes: PP 134, Socialists 115, Vox 53 seats.'],
      ['UKRAINE: KHARKIV FACTORY HIT', 'Russia says plant made ammo; missile wounds 11, incl. 2 children.'],
      ['ALBANIA PROTESTS TURN VIOLENT', 'Day 2 in Tirana: tear gas, rubber bullets; PM Rama told to resign.'],
      ['SWISS BACK EASIER ARMS EXPORTS', '54.3% back easier exports to 36 states; Ukraine ban stays.'],
    ],
  },
  {
    name: 'MIDDLE EAST',
    colour: [18, 128, 120],
    stories: [
      ['GAZA: 2 MSF STAFF KILLED', 'Israeli strike near clinic kills two Doctors Without Borders staff.'],
      ['ISRAEL OKs GAZA FORCE PILOT', 'Cabinet approves first Gaza force unit vs Hamas.'],
      ['NETANYAHU PITCHES POWER-SHARE', 'PM offers rival Gadi Eisenkot a share of the premiership.'],
      ['IRAN RIAL HITS RECORD LOW', 'Rial nears 3 million per dollar amid inflation.'],
    ],
  },
  {
    name: 'ASIA',
    colour: [190, 50, 45],
    stories: [
      ['TAIWAN: DPP GAINS, KMT TAIPEI', 'DPP doubles cities held; Beijing vows reunification.'],
      ['AFGHAN SCHOOL BLAST KILLS 7', 'Explosion at Kunar school kills 7 students, wounds about 100.'],
      ['PAKISTAN: 11 MINERS AMBUSHED', 'Gunmen attack coal trucks in Balochistan, kill 11 miners.'],
      ['MYANMAR AIRSTRIKES KILL DOZENS', 'Junta bombs villages, school; 70+ reported dead.'],
    ],
  },
  {
    name: 'AFRICA',
    colour: [176, 116, 18],
    stories: [
      ['UGANDA: FIRST EBOLA MRNA TRIAL', "Africa's first Ebola mRNA vaccine trial, with Moderna."],
      ['KENYA CULT LEADER CONVICTED', 'Court convicts preacher over 123 starvation deaths of followers.'],
      ['SUDAN AID GAPS WIDEN', 'Displaced families face growing shortages as aid falls short.'],
      ['GUINEA-BISSAU VOTE DELAYED', 'Election timetable slips amid political dispute.'],
    ],
  },
  {
    name: 'AMERICAS',
    colour: [90, 60, 150],
    stories: [
      ['LOS ANGELES 5.0 QUAKE', 'Magnitude 5.0 near LA, 90+ aftershocks, no major damage.'],
      ['EL NINO FLOODS: PERU, ECUADOR', 'Deadly floods devastate Peru, Ecuador towns.'],
      ['HACKERS BREACH USAF CLOUD', 'Intruders break into Air Force Cloud One platform - Reuters.'],
      ['COSTA RICA BARS UN RAPPORTEUR', 'UN expert Albanese turned away; she travels on to Mexico.'],
    ],
  },
  {
    name: 'OCEANIA',
    colour: [40, 140, 70],
    stories: [
      ['AUSTRALIA: LABOR LOSES VICTORIA', 'Coalition landslide in state vote, 49+ of 88 seats.'],
      ['NZ SOUTHLAND WETLAND FIRE', 'Fire crews battle a blaze in Southland wetlands.'],
    ],
  },
];

const ALSO_TODAY: string[] = [
  'FRANCE BEAT S. AFRICA 40-34 FOR TITLE',
  'UK BENEFITS SITE HIT BY CYBERATTACK',
  "6.7 QUAKE IN RUSSIA'S KAMCHATKA",
  "PAKISTAN'S FIRST ASTRONAUT RETURNS",
];

// ---- layout ----

fillRect(0, 0, W, H, CREAM);
fillRect(0, 0, W, 104, NAVY);
drawTextCenter('THE WORLD TODAY', 512, 12, 7, WHITE);
drawTextCenter('SUNDAY 29 NOVEMBER 2026 - 22 STORIES, 6 REGIONS', 512, 72, 3, YELLOW);

const COL_X = [16, 520];
const COL_W = 488;
const PAD = 10;
const CHARS = 37;

function drawRegion(region: Region, x: number, y: number): number {
  const innerW = COL_W - PAD * 2;
  const itemHeights = region.stories.map((s) => {
    const lines = wrap(s[1], CHARS);
    return 16 + lines.length * 16 + 8;
  });
  const blockH = 32 + itemHeights.reduce((a, b) => a + b, 0) + 6;
  fillRect(x, y, COL_W, blockH, WHITE);
  strokeRect(x, y, COL_W, blockH, 3, region.colour);
  fillRect(x, y, COL_W, 32, region.colour);
  drawTextLeft(region.name, x + PAD, y + 6, 3, WHITE, true);
  const count = `${region.stories.length} STORIES`;
  drawTextLeft(count, x + COL_W - PAD - textWidth(count, 2), y + 9, 2, WHITE);
  let cy = y + 40;
  region.stories.forEach((story, i) => {
    fillRect(x + PAD, cy + 3, 8, 8, region.colour);
    drawTextLeft(story[0], x + PAD + 14, cy, 2, NAVY, true);
    cy += 16;
    for (const line of wrap(story[1], CHARS)) {
      drawTextLeft(line, x + PAD + 14, cy, 2, MIDGREY);
      cy += 16;
    }
    cy += 8;
    if (i < region.stories.length - 1) fillRect(x + PAD, cy - 4, innerW, 1, RULE);
  });
  return blockH;
}

let leftY = 116;
for (const region of REGIONS.slice(0, 3)) {
  leftY += drawRegion(region, COL_X[0]!, leftY) + 10;
}

let rightY = 116;
for (const region of REGIONS.slice(3)) {
  rightY += drawRegion(region, COL_X[1]!, rightY) + 10;
}

// Also-today box under the right column.
const alsoH = 32 + ALSO_TODAY.length * 22 + 8;
fillRect(COL_X[1]!, rightY, COL_W, alsoH, NAVY);
drawTextLeft('ALSO TODAY', COL_X[1]! + PAD, rightY + 6, 3, YELLOW, true);
let ay = rightY + 38;
for (const line of ALSO_TODAY) {
  fillRect(COL_X[1]! + PAD, ay + 3, 8, 8, YELLOW);
  drawTextLeft(line, COL_X[1]! + PAD + 14, ay, 2, WHITE);
  ay += 22;
}

// Footer.
fillRect(0, 972, W, 52, NAVY);
drawTextCenter('EVERY STORY ABOVE HAPPENED ON SUNDAY 29 NOVEMBER 2026', 512, 980, 3, WHITE);
drawTextCenter('SOURCES: REUTERS, AP, BBC, AFP', 512, 1002, 2, YELLOW);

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
