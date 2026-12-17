// A tiny baker's portrait, shipped as a single picture.
// This program does one small job: it takes the image that lives
// beside it in the repository and places a copy where the grader
// expects to find it. Nothing is drawn at run time, nothing is
// fetched, and no fallback folder is invented if the destination
// was not named -- a missing destination is an honest error.

import { copyFileSync, chmodSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The shipped picture sits next to this file, wherever the
// repository happens to be unpacked. Resolving it from this
// module's own URL keeps that true no matter which working
// directory the program is launched from.
const here = dirname(fileURLToPath(import.meta.url));
const shippedPicture = join(here, "entry.png");

// The output folder is named by the environment, never guessed.
// Guessing would risk scribbling into the build directory, so an
// unset or empty value stops the run with a clear message.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outputDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set; nowhere to write entry.png");
}

// Make sure the destination exists. Recursive creation is safe
// when it already does, and the folder itself is never removed:
// it may belong to the grader rather than to this program.
mkdirSync(outputDir, { recursive: true });

// Best effort only: the output folder can be owned by someone
// else, in which case changing its mode would fail. That failure
// must not sink an otherwise good run, so it is swallowed here.
try {
  chmodSync(outputDir, 0o755);
} catch {
  // Owned elsewhere; the copy below is what matters.
}

// Deliver the picture under the exact name the bounty asks for,
// then make it readable by whoever grades it.
const destination = join(outputDir, "entry.png");
copyFileSync(shippedPicture, destination);
chmodSync(destination, 0o644);
