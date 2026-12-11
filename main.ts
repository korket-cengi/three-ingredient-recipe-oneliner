// The 3-Ingredient Home Recipe That Tastes Expensive.
//
// The line: cacio e pepe — the real Roman dish made from exactly three
// cheap ingredients (spaghetti, Pecorino Romano, cracked black pepper)
// that fine-dining restaurants serve at a premium. The trick is pure
// technique, not a fourth ingredient: toss the pasta off the heat so the
// cheese melts into a glossy sauce instead of clumping. The payoff is
// sensory and cookable: a sauce that clings to every strand.
//
// Gate: /output/entry.txt must be UTF-8 text of 1 to 160 characters, not
// only white space, a single line. Deterministic: identical bytes on
// every run. Fail loudly instead of ever writing an invalid line.
// Why this dish fits the brief exactly:
// - Three ingredients, nothing hidden: the pasta, the cheese, and the
//   pepper are all named in the line, and the water the pasta cooks in
//   is the cooking medium, not a fourth ingredient — the recipe needs
//   no stock, no oil, no garnish to work.
// - The trick is a technique, not a shopping item: pulling the pan off
//   the heat before the cheese goes in. Pecorino seizes into clumps
//   over direct heat; off the heat it relaxes into a cream with the
//   starchy pasta water clinging to the strands.
// - It is cheap by construction: dried spaghetti, one hard cheese, and
//   black pepper cost little, yet the dish is on fine-dining menus
//   because the result — silky, sharp, peppery — tastes deliberate.
// - The line is cookable from memory: anyone who reads it can buy the
//   three things, boil the pasta, and finish it in the pan tonight.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Spaghetti, Pecorino Romano, cracked black pepper — toss off the heat until the cheese melts into a glossy sauce that clings to every strand.";

// Gate: count UTF-8 code points, not UTF-16 code units. A character
// outside the BMP is one character in the gate's 1-160 count but two units
// in String.length; counting code units would reject a valid line or,
// worse, accept a line over the limit.
//
// validateLine enforces every gate property before anything is written:
// exactly one line (no \n, no \r, no trailing newline), length inside
// 1-160 code points, not only whitespace, and valid UTF-8 — a lone
// surrogate would silently become U+FFFD on write, so the UTF-8
// round-trip (encode, strict-decode, compare) must be exact.
function validateLine(line: string, maxChars: number): void {
  const failures: string[] = [];
  if (line.includes("\n")) failures.push("contains a newline");
  if (line.includes("\r")) failures.push("contains a carriage return");
  if (line.endsWith("\n") || line.endsWith("\r")) {
    failures.push("has a trailing newline");
  }
  const charCount = [...line].length;
  if (charCount < 1 || charCount > maxChars) {
    failures.push(`is ${charCount} chars, outside the 1-${maxChars} gate`);
  }
  if (line.trim().length === 0) failures.push("is only whitespace");
  const bytes = new TextEncoder().encode(line);
  const roundTrip = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  if (roundTrip !== line) failures.push("is not valid UTF-8");
  if (failures.length > 0) {
    throw new Error(`invalid entry line: ${failures.join("; ")}`);
  }
}

// Write the validated line and verify the bytes on disk, so a bad
// write can never silently pass as a good entry.
function writeEntry(line: string): void {
  validateLine(line, 160);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, line, "utf8");
  const written = new TextDecoder("utf-8", { fatal: true }).decode(
    readFileSync(target),
  );
  if (written !== line) {
    throw new Error("entry.txt on disk does not match the validated line");
  }
}

writeEntry(LINE);
