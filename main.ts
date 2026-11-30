// Copies the entry image into the output directory.
// Stdlib only: no dependencies beyond Node itself.
import { closeSync, copyFileSync, mkdirSync, openSync, readSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });
const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "entry.png");
const stat = statSync(src, { throwIfNoEntry: false });
if (!stat || stat.size === 0) {
  throw new Error("entry.png is missing or empty: " + src);
}
const fd = openSync(src, "r");
const header = Buffer.alloc(8);
readSync(fd, header, 0, 8, 0);
closeSync(fd);
if (!header.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
  throw new Error("entry.png is not a PNG file: " + src);
}
const dest = join(outDir, "entry.png");
copyFileSync(src, dest);
const copied = statSync(dest);
if (copied.size !== stat.size) {
  throw new Error("entry.png copy size mismatch: expected " + stat.size + " bytes, got " + copied.size + " bytes");
}
const destFd = openSync(dest, "r");
const destHeader = Buffer.alloc(8);
readSync(destFd, destHeader, 0, 8, 0);
closeSync(destFd);
if (!destHeader.equals(header)) {
  throw new Error("entry.png copy header mismatch: " + dest);
}
console.log("entry.png copied to " + dest + " (" + copied.size + " bytes)");
