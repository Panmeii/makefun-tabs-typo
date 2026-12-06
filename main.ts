// 47 Tabs, One Typo — make.fun entry
// Writes the funniest one-line reason an AI agent gives for opening
// 47 browser tabs to fix a single typo, then verifies the output
// against the competition gate before exiting.
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "I fixed the typo in tab 1; the other 46 tabs were me gathering peer-reviewed evidence that the letter 'e' had not gone rogue.";

const GATE_MIN = 1;
const GATE_MAX = 200;

function fail(message: string): never {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");

  // Write the entry exactly as authored: one line, no trailing newline.
  writeFileSync(outPath, ENTRY, "utf8");

  // --- Original verification stage (gate check, read back from disk) ---
  const written = readFileSync(outPath, "utf8");

  if (written.length < GATE_MIN || written.length > GATE_MAX) {
    fail(
      `entry is ${written.length} characters, gate requires ${GATE_MIN}-${GATE_MAX}`,
    );
  }
  if (written.trim().length === 0) {
    fail("entry is only whitespace");
  }
  const lines = written.split("\n");
  if (lines.length !== 1) {
    fail(`entry spans ${lines.length} lines, gate requires exactly one line`);
  }
  if (written !== ENTRY) {
    fail("entry on disk differs from the authored line");
  }

  // --- Parent revision: UTF-8 round-trip + no doubled spaces. ---
  const roundTrip = Buffer.from(written, "utf8").toString("utf8");
  if (roundTrip !== written) {
    fail("entry is not valid UTF-8");
  }
  if (/ {2,}/.test(written)) {
    fail("entry contains doubled spaces");
  }
  if (written !== written.trim()) {
    fail("entry has leading or trailing whitespace");
  }

  console.log(`entry written to ${outPath} (${written.length} characters)`);
}

main();
