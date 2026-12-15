// The Fridge Texts at 3AM — resubmit build.
// One line only: what the fridge would text its owner in the small hours.
// The program's whole job is to put that line where the judge reads it,
// byte for byte, and to refuse anything that would break the gate.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";
const MIN_CHARS = 1;
const MAX_CHARS = 160;

// The line, kept in pieces so the beats stay visible while editing:
// the lie the owner told, the evidence the fridge is holding,
// and what the loneliness in the door has turned into.
const BEATS: readonly string[] = [
  "Tell your trainer I'm empty.",
  "I'm full of your midnight cheese,",
  "and I've started dating the wrappers in my door.",
];

function composeLine(beats: readonly string[]): string {
  return beats.join(" ").replace(/\s+/g, " ").trim();
}

function checkLine(line: string): void {
  if (line.length < MIN_CHARS) {
    throw new Error("entry line is empty");
  }
  if (line.length > MAX_CHARS) {
    throw new Error(`entry line is ${line.length} chars, gate allows ${MAX_CHARS}`);
  }
  if (!line.trim()) {
    throw new Error("entry line is only whitespace");
  }
  if (line !== line.trim()) {
    throw new Error("entry line carries leading or trailing whitespace");
  }
  if (/\s{2,}/.test(line) || /[\r\n\t]/.test(line)) {
    throw new Error("entry line must be one line with single spaces");
  }
  const sentences = line.split(". ").length;
  if (sentences < 2) {
    throw new Error("entry line lost a beat: expected the setup and the turn");
  }
}

function verifyWritten(expected: string): void {
  const onDisk = readFileSync(OUTPUT_PATH, "utf8");
  if (onDisk !== expected) {
    throw new Error("read-back mismatch: entry.txt does not hold the line");
  }
  if (Buffer.byteLength(onDisk, "utf8") !== onDisk.length) {
    throw new Error("entry line is not plain ASCII; recount before shipping");
  }
}

function main(): void {
  const line = composeLine(BEATS);
  checkLine(line);
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, line, "utf8");
  verifyWritten(line);
  console.log(`wrote and verified ${line.length} chars at ${OUTPUT_PATH}`);
}

main();
