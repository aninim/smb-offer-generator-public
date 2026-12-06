/**
 * Writes the PWA icons. Hand-rolled PNG encoder rather than a build dependency:
 * this runs once, and the project's whole premise is that it never becomes
 * maintenance work. Chrome does not reliably accept SVG manifest icons, so PNG
 * it is.
 */
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');

const BG = [15, 17, 21];
const FG = [110, 168, 254];

function crc32(buf) {
  let c = ~0;
  for (const byte of buf) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

/** @param {number} size @param {(x:number,y:number)=>number[]} pixel */
function png(size, pixel) {
  const raw = Buffer.alloc(size * (size * 3 + 1));
  let p = 0;
  for (let y = 0; y < size; y++) {
    raw[p++] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      const [r, g, b] = pixel(x, y);
      raw[p++] = r;
      raw[p++] = g;
      raw[p++] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // truecolour
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// Three descending bars — lines landing in the inbox. Generous margin so the
// mark survives being masked to a circle on Android.
function draw(size) {
  const bars = [0.30, 0.46, 0.62].map((top, i) => ({
    x0: size * 0.24,
    x1: size * (i === 2 ? 0.55 : 0.76),
    y0: size * top,
    y1: size * (top + 0.08),
  }));
  return (x, y) =>
    bars.some((b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) ? FG : BG;
}

for (const size of [192, 512]) {
  writeFileSync(join(OUT, `icon-${size}.png`), png(size, draw(size)));
  console.log(`wrote public/icon-${size}.png`);
}
