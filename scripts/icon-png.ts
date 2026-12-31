import { crc32, deflateSync } from "node:zlib";
import { LABEL_SCALE, METER, METER_LABELS } from "../src/components/meter-sprite.ts";
import { toRuns } from "../src/components/pixel-sprite.ts";

export const ICONS = [
  { file: "public/icon-192.png", size: 192 },
  { file: "public/icon-512.png", size: 512 },
];

const SOURCE_SIZE = METER.rows.length * LABEL_SCALE;

function drawMeter(): Uint8Array {
  const rgba = new Uint8Array(SOURCE_SIZE * SOURCE_SIZE * 4);
  const paint = (x: number, y: number, fill: string) => {
    const rgb = Number.parseInt(fill.slice(1), 16);
    rgba.set([rgb >> 16, (rgb >> 8) & 255, rgb & 255, 255], (y * SOURCE_SIZE + x) * 4);
  };
  for (const { x, y, w, fill } of toRuns(METER)) {
    for (let dy = 0; dy < LABEL_SCALE; dy++) {
      for (let dx = 0; dx < w * LABEL_SCALE; dx++) paint(x * LABEL_SCALE + dx, y * LABEL_SCALE + dy, fill);
    }
  }
  for (const { fill, pixels } of METER_LABELS) for (const { x, y } of pixels) paint(x, y, fill);
  return rgba;
}

function coverage(target: number, size: number) {
  const start = (target * SOURCE_SIZE) / size;
  const end = ((target + 1) * SOURCE_SIZE) / size;
  const spans: { at: number; weight: number }[] = [];
  for (let at = Math.floor(start); at < end; at++) {
    const weight = Math.min(at + 1, end) - Math.max(at, start);
    if (weight > 1e-9) spans.push({ at, weight });
  }
  return spans;
}

export function renderScanlines(size: number): Buffer {
  const source = drawMeter();
  const spans = Array.from({ length: size }, (_, i) => coverage(i, size));
  const lines = Buffer.alloc(size * (size * 4 + 1));
  spans.forEach((ySpans, y) => {
    spans.forEach((xSpans, x) => {
      const sum = [0, 0, 0];
      let opaque = 0;
      let total = 0;
      for (const sy of ySpans) {
        for (const sx of xSpans) {
          const weight = sy.weight * sx.weight;
          const from = (sy.at * SOURCE_SIZE + sx.at) * 4;
          total += weight;
          if (source[from + 3] === 0) continue;
          opaque += weight;
          for (let c = 0; c < 3; c++) sum[c]! += source[from + c]! * weight;
        }
      }
      if (opaque === 0) return;
      const to = y * (size * 4 + 1) + 1 + x * 4;
      sum.forEach((value, c) => {
        lines[to + c] = Math.round(value / opaque);
      });
      lines[to + 3] = Math.round((opaque / total) * 255);
    });
  });
  return lines;
}

function chunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

export function renderPng(size: number): Buffer {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(renderScanlines(size), { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
