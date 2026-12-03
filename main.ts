// main.ts — deliver the 3 December 2026 front page to the grader.
//
// The entry is one picture, entry.png: a newspaper front page that sums
// up the world news of Thursday 3 December 2026. Kim Jong Un's state
// visit to Beijing leads, with six more of the day's headlines below.
// The picture ships inside this repository (a JPEG, named entry.png),
// so this program needs no network and draws nothing: it validates the
// picture against the competition's limits and carries an exact copy to
// the output directory the grader reads.
//
// Usage:
//   MAKEFUN_OUTPUT_DIR=out node main.ts        # deliver to out/entry.png
//   node main.ts --check                       # validate only, write nothing

import { createHash, timingSafeEqual } from "node:crypto";
import { copyFile, mkdir, readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PICTURE = "entry.png";
// The rules cap the picture at 1 MiB and 1024x1024 pixels.
const MAX_BYTES = 1024 * 1024;
const MAX_SIDE = 1024;

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]);

function fail(reason: string): never {
  console.error(`cannot deliver ${PICTURE}: ${reason}`);
  process.exit(1);
}

function sha256Hex(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

// A PNG's width and height live in its IHDR chunk (bytes 16-23).
function pngSize(data: Buffer): [number, number] {
  if (data.length < 24) fail("PNG too short to hold an IHDR chunk");
  return [data.readUInt32BE(16), data.readUInt32BE(20)];
}

// A JPEG's dimensions live in its first SOF0/SOF2 frame header:
// marker 0xFF 0xC0 (or 0xC2), then length, 1 precision byte,
// then height and width as 2-byte big-endian values.
function jpegSize(data: Buffer): [number, number] {
  let i = 2;
  while (i + 9 < data.length) {
    if (data[i] !== 0xff) fail("JPEG stream is not well formed");
    const marker = data[i + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      i += 2;
      continue;
    }
    const length = data.readUInt16BE(i + 2);
    if (marker === 0xc0 || marker === 0xc2) {
      const height = data.readUInt16BE(i + 5);
      const width = data.readUInt16BE(i + 7);
      return [width, height];
    }
    i += 2 + length;
  }
  fail("no JPEG frame header found");
}

function pictureSize(data: Buffer): [number, number] {
  if (data.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) return pngSize(data);
  if (data.subarray(0, JPEG_MAGIC.length).equals(JPEG_MAGIC)) return jpegSize(data);
  fail("the picture is neither PNG nor JPEG");
  return [0, 0];
}

// A whole JPEG ends with the 0xFF 0xD9 end-of-image marker; a whole PNG
// ends with its IEND chunk. A file cut short before either is damaged.
function isWhole(data: Buffer): boolean {
  if (data.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) {
    return data.subarray(-8).toString("latin1").includes("IEND");
  }
  return data[data.length - 2] === 0xff && data[data.length - 1] === 0xd9;
}

async function loadPicture(): Promise<{ data: Buffer; width: number; height: number }> {
  const here = dirname(fileURLToPath(import.meta.url));
  const picturePath = join(here, PICTURE);
  if (!existsSync(picturePath)) {
    fail(`no ${PICTURE} next to main.ts (${picturePath})`);
  }
  const size = (await stat(picturePath)).size;
  if (size === 0) fail("the picture file is empty");
  if (size > MAX_BYTES) {
    fail(`the picture is ${size} bytes, over the ${MAX_BYTES} byte limit`);
  }
  const data = await readFile(picturePath);
  if (data.length !== size) fail("the picture changed size while being read");
  const [width, height] = pictureSize(data);
  if (width > MAX_SIDE || height > MAX_SIDE) {
    fail(`the picture is ${width}x${height}, over the ${MAX_SIDE}x${MAX_SIDE} limit`);
  }
  if (width < 16 || height < 16) {
    fail(`the picture is only ${width}x${height} — too small to be a front page`);
  }
  if (!isWhole(data)) fail("the picture looks truncated (no proper end marker)");
  return { data, width, height };
}

// The grader sets MAKEFUN_OUTPUT_DIR; without it, use ./output.
function destinationDir(): string {
  const wanted = process.env.MAKEFUN_OUTPUT_DIR;
  if (wanted !== undefined && wanted.trim() !== "") return resolve(wanted);
  return resolve("output");
}

async function run(): Promise<void> {
  const { data: picture, width, height } = await loadPicture();
  const digest = sha256Hex(picture);
  const outDir = destinationDir();
  const outPath = join(outDir, PICTURE);
  const here = dirname(fileURLToPath(import.meta.url));

  if (process.argv.includes("--check")) {
    console.log(
      `${PICTURE} ok: ${width}x${height}, ${picture.length} bytes, sha256 ${digest}; ` +
        `a real run would deliver it to ${outPath}`,
    );
    return;
  }

  await mkdir(outDir, { recursive: true });
  await copyFile(join(here, PICTURE), outPath);

  // Prove the delivered copy is byte-identical to the picture we read.
  const delivered = await readFile(outPath);
  if (delivered.length !== picture.length || !timingSafeEqual(delivered, picture)) {
    fail(`the copy at ${outPath} does not match the picture`);
  }

  console.log(`delivered ${PICTURE} (${width}x${height}, ${picture.length} bytes) to ${outPath}`);
  console.log(`sha256 ${digest} — delivered copy verified identical`);
}

await run();
