// The Most Honest Warning Label for Humans — one warning label for the box
// of a human being: the contents promise to call you back in five minutes,
// then resurface three weeks later like nothing happened.
// The line: one mechanism (the broken callback promise), one incident,
// twist word last ("happened" — the resurfacing is the punchline).
// Draft check: second party ("you") + numbers ("five minutes" / "three
// weeks") + escalation (five minutes becomes three weeks, "like nothing
// happened") — and the speaker is the contents of the box: the human.

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SETUP = "WARNING: Contents will promise to call you back in five minutes,";
const PUNCH = "then resurface three weeks later like nothing happened.";
const LABEL = `${SETUP} ${PUNCH}`;

// Gate from RULES.txt: /output/entry.txt, UTF-8, 1-180 characters.
// Brief: a single line of plain text, at most 25 words.
const MAX_CHARS = 180;
const MAX_WORDS = 25;

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR || "/output";
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function gateCheck(text: string): void {
  if (text.length < 1 || text.length > MAX_CHARS || text.trim().length === 0) {
    throw new Error(`label fails the gate: ${text.length} chars (need 1-${MAX_CHARS})`);
  }
  if (wordCount(text) > MAX_WORDS) {
    throw new Error(`label fails the brief: ${wordCount(text)} words (max ${MAX_WORDS})`);
  }
}

function writeEntry(dir: string, text: string): void {
  // uid-65534-safe: create the dir, clear only its CONTENTS, never the dir.
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
  gateCheck(text);
  writeFileSync(join(dir, "entry.txt"), text, "utf8");
}

function main(): void {
  // One sentence, no trailing newline: the file holds exactly the label,
  // so the gate counts the line and nothing else.
  const dir = outputDir();
  // Self-check before writing: the label must pass the gate on every run,
  // not just when the author remembers to count.
  gateCheck(LABEL);
  writeEntry(dir, LABEL);
  // Read-back: the written file must be byte-identical to the label.
  const back = readFileSync(join(dir, "entry.txt"), "utf8");
  if (back !== LABEL) {
    throw new Error("read-back mismatch: entry.txt differs from the label");
  }
}

main();
