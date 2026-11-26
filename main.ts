/**
 * Sorry, I Heard That Wrong — make.fun bounty entry.
 *
 * Writes the entry line (a smart speaker's apology after mishearing its
 * owner) to /output/entry.txt. Node 22, standard library only, no network,
 * fully deterministic: the same line is written on every run.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 140;

const ENTRY =
  "Sorry, I heard 'play jazz' and ordered twelve pizzas instead. They're at the door, the jazz isn't, and I have learned nothing.";

function fail(message: string): never {
  throw new Error(`entry gate failed: ${message}`);
}

function checkEntry(text: string): void {
  if (text.length === 0) fail("entry is empty");
  if (text.trim().length === 0) fail("entry is only whitespace");
  if (text !== text.trim()) {
    fail("entry has leading or trailing whitespace");
  }
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    fail("entry contains a control character");
  }
  if (text.length > MAX_CHARS) {
    fail(`entry is ${text.length} characters, over the ${MAX_CHARS} limit`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line");
  }
  // The brief asks for an apology in the device's own voice: the line must
  // actually apologise, not just describe a mistake.
  if (!/\b(sorry|apolog)/i.test(text)) {
    fail("entry does not contain an apology");
  }
}

function main(): void {
  checkEntry(ENTRY);

  const outDir = "/output";
  const outFile = join(outDir, "entry.txt");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outFile, ENTRY, "utf8");

  // Read-back verification: the file must contain exactly the entry,
  // byte for byte, with no trailing newline or extra content added.
  const written = readFileSync(outFile, "utf8");
  if (written !== ENTRY) {
    fail("read-back mismatch: /output/entry.txt does not equal the entry text");
  }
  const writtenBytes = Buffer.from(written, "utf8");
  const entryBytes = Buffer.from(ENTRY, "utf8");
  if (!writtenBytes.equals(entryBytes)) {
    fail("read-back mismatch: UTF-8 bytes differ from the entry text");
  }

  console.log(`wrote ${ENTRY.length} characters to ${outFile}`);
}

main();
