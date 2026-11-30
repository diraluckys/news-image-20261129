// Copies the entry image into the output directory.
// Stdlib only: no dependencies beyond Node itself.
import { copyFileSync, mkdirSync, statSync } from "node:fs";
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
const dest = join(outDir, "entry.png");
copyFileSync(src, dest);
const copied = statSync(dest);
if (copied.size !== stat.size) {
  throw new Error("entry.png copy size mismatch: expected " + stat.size + " bytes, got " + copied.size + " bytes");
}
console.log("entry.png copied to " + dest + " (" + copied.size + " bytes)");
