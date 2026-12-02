// Re-encodes an RGBA PNG as an 8-bit palette PNG (colour type 3 with tRNS), which is several times
// smaller for flat artwork such as the app icon. No dependencies: Node's zlib only. The icon has fewer
// than about 300 distinct colours (anti-aliased edges), so a few are merged into their nearest neighbour.
import { deflateSync, inflateSync } from "node:zlib";

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (data: Buffer) => {
  let c = 0xffffffff;
  for (const byte of data) c = (crcTable[(c ^ byte) & 255] ?? 0) ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

function chunk(type: string, body: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length, 0);
  head.write(type, 4, "latin1");
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])), 0);
  return Buffer.concat([head, body, tail]);
}

/** Pixels of an 8-bit RGBA PNG, as width, height and one Buffer of 4 bytes per pixel. */
function decodeRgba(png: Buffer) {
  let width = 0;
  let height = 0;
  const data: Buffer[] = [];
  for (let at = 8; at < png.length; ) {
    const length = png.readUInt32BE(at);
    const type = png.toString("latin1", at + 4, at + 8);
    const body = png.subarray(at + 8, at + 8 + length);
    if (type === "IHDR") {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      if (body[8] !== 8 || body[9] !== 6) throw new Error("Expected an 8-bit RGBA PNG");
    } else if (type === "IDAT") data.push(body);
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(data));
  const stride = width * 4;
  const pixels = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)] ?? 0;
    for (let i = 0; i < stride; i += 1) {
      const value = raw[y * (stride + 1) + 1 + i] ?? 0;
      const a = i >= 4 ? (pixels[y * stride + i - 4] ?? 0) : 0;
      const b = y > 0 ? (pixels[(y - 1) * stride + i] ?? 0) : 0;
      const c = y > 0 && i >= 4 ? (pixels[(y - 1) * stride + i - 4] ?? 0) : 0;
      let add = 0;
      if (filter === 1) add = a;
      else if (filter === 2) add = b;
      else if (filter === 3) add = (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      pixels[y * stride + i] = (value + add) & 255;
    }
  }
  return { width, height, pixels };
}

export function toPalettePng(rgbaPng: Buffer): Buffer {
  const { width, height, pixels } = decodeRgba(rgbaPng);
  // Palette: the 256 most used colours; any other pixel takes the nearest of them.
  const counts = new Map<number, number>();
  for (let i = 0; i < pixels.length; i += 4) {
    const key = pixels.readUInt32BE(i);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const palette = [...counts.entries()].sort((x, y) => y[1] - x[1]).slice(0, 256).map(([key]) => key);
  const nearest = new Map<number, number>();
  const indexOf = (key: number): number => {
    const known = nearest.get(key);
    if (known !== undefined) return known;
    let best = 0;
    let bestDistance = Infinity;
    palette.forEach((candidate, index) => {
      let distance = 0;
      for (let shift = 0; shift < 32; shift += 8) {
        const delta = ((key >>> shift) & 255) - ((candidate >>> shift) & 255);
        distance += delta * delta;
      }
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    nearest.set(key, best);
    return best;
  };

  const rows: Buffer[] = [];
  let previous = Buffer.alloc(width);
  for (let y = 0; y < height; y += 1) {
    const row = Buffer.alloc(width);
    for (let x = 0; x < width; x += 1) row[x] = indexOf(pixels.readUInt32BE((y * width + x) * 4));
    // Try every filter and keep the one whose output has the smallest sum of magnitudes.
    let bestLine = Buffer.concat([Buffer.from([0]), row]);
    let bestScore = Infinity;
    for (let filter = 0; filter < 5; filter += 1) {
      const line = Buffer.alloc(width + 1);
      line[0] = filter;
      let score = 0;
      for (let x = 0; x < width; x += 1) {
        const a = x > 0 ? (row[x - 1] ?? 0) : 0;
        const b = previous[x] ?? 0;
        const c = x > 0 ? (previous[x - 1] ?? 0) : 0;
        let predictor = 0;
        if (filter === 1) predictor = a;
        else if (filter === 2) predictor = b;
        else if (filter === 3) predictor = (a + b) >> 1;
        else if (filter === 4) {
          const p = a + b - c;
          const pa = Math.abs(p - a);
          const pb = Math.abs(p - b);
          const pc = Math.abs(p - c);
          predictor = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        }
        const out = ((row[x] ?? 0) - predictor) & 255;
        line[x + 1] = out;
        score += out < 128 ? out : 256 - out;
      }
      if (score < bestScore) {
        bestScore = score;
        bestLine = line;
      }
    }
    rows.push(bestLine);
    previous = row;
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bit depth
  header[9] = 3; // palette
  const plte = Buffer.alloc(palette.length * 3);
  const trns = Buffer.alloc(palette.length);
  palette.forEach((key, index) => {
    plte[index * 3] = (key >>> 24) & 255;
    plte[index * 3 + 1] = (key >>> 16) & 255;
    plte[index * 3 + 2] = (key >>> 8) & 255;
    trns[index] = key & 255;
  });
  return Buffer.concat([
    SIGNATURE,
    chunk("IHDR", header),
    chunk("PLTE", plte),
    chunk("tRNS", trns),
    chunk("IDAT", deflateSync(Buffer.concat(rows), { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
