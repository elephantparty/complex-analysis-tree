/**
 * "Add to Library" workflow
 *
 * When a student completes a proof (no more `sorry`), they can
 * run this to register the theorem in their known results library.
 *
 * This script:
 *   1. Reads a .lean file
 *   2. Extracts theorem declarations
 *   3. Prompts for metadata (display name, annotation, etc.)
 *   4. Extracts dependencies by looking at which known names appear in the proof
 *   5. Adds the entry to the library DB
 *   6. Signals the LSP proxy to refresh its filter list
 *   7. Updates the knowledge graph
 *
 * Can be invoked as a VS Code command or a CLI tool.
 */

import * as fs from "fs";
import * as path from "path";
import { LibraryDB } from "./db";
import { TheoremEntry, TheoremSource } from "./types";

interface ExtractedTheorem {
  name: string;
  statement: string;       // The full type signature
  proof: string;           // Everything after `:= by`
  has_sorry: boolean;      // Does the proof contain `sorry`?
  line_number: number;
}

/**
 * Extract theorem declarations from a Lean 4 file.
 */
export function extractTheorems(leanSource: string): ExtractedTheorem[] {
  const results: ExtractedTheorem[] = [];
  const lines = leanSource.split("\n");

  // Simple regex-based extraction.
  // Matches: theorem <name> ... : <type> := by
  // This is a simplification; a full parser would use Lean's AST.
  const theoremPattern = /^(theorem|lemma)\s+(\S+)/;

  let i = 0;
  while (i < lines.length) {
    const match = lines[i].match(theoremPattern);
    if (match) {
      const name = match[2];
      const startLine = i;

      // Collect the full statement (up to `:= by` or `where`)
      let statement = "";
      let proofStart = -1;

      for (let j = i; j < lines.length; j++) {
        statement += lines[j] + "\n";
        if (lines[j].includes(":= by")) {
          proofStart = j + 1;
          break;
        }
      }

      // Collect the proof (up to the next theorem or end of file)
      let proof = "";
      if (proofStart > 0) {
        for (let j = proofStart; j < lines.length; j++) {
          // Stop at next theorem/lemma/def or blank line after content
          if (lines[j].match(/^(theorem|lemma|def|#|end|namespace)\s/) && proof.trim()) {
            break;
          }
          proof += lines[j] + "\n";
          i = j;
        }
      }

      const hasSorry = proof.includes("sorry");

      results.push({
        name,
        statement: statement.trim(),
        proof: proof.trim(),
        has_sorry: hasSorry,
        line_number: startLine + 1,
      });
    }
    i++;
  }

  return results;
}

/**
 * Extract dependency names from a proof by matching against the known library.
 */
export function extractDependencies(
  proof: string,
  knownNames: Set<string>
): string[] {
  const deps: string[] = [];
  for (const name of knownNames) {
    // Check if any part of the name appears in the proof
    const shortName = name.split(".").pop() || name;
    if (proof.includes(shortName) || proof.includes(name)) {
      deps.push(name);
    }
  }
  return deps;
}

/**
 * Add a completed theorem to the library.
 */
export function addTheoremToLibrary(
  db: LibraryDB,
  theorem: ExtractedTheorem,
  metadata: {
    display_name: string;
    statement_nl: string;
    annotation: string;
    category: string[];
    tags: string[];
    week: number;
    difficulty: number;
    source: TheoremSource;
    added_by: string;
  }
): TheoremEntry {
  // Resolve dependencies
  const knownNames = db.getAllLeanNames();
  const depNames = extractDependencies(theorem.proof, knownNames);
  const depIds: string[] = [];

  for (const depName of depNames) {
    const depTheorem = db.getTheoremByName(depName);
    if (depTheorem) {
      depIds.push(depTheorem.id);
    }
  }

  const entry = db.addTheorem({
    name: theorem.name,
    display_name: metadata.display_name,
    statement_nl: metadata.statement_nl,
    statement_lean: theorem.statement,
    category: metadata.category,
    tags: metadata.tags,
    dependencies: depIds,
    source: metadata.source,
    added_by: metadata.added_by,
    added_date: new Date().toISOString(),
    proof_lean: theorem.proof,
    annotation: metadata.annotation,
    week: metadata.week,
    difficulty: metadata.difficulty,
    position_x: null,
    position_y: null,
    color: null,
  });

  console.log(`Added "${metadata.display_name}" to library (${depIds.length} dependencies)`);
  return entry;
}

// ─── CLI Interface ─────────────────────────────────────────

if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.log("Usage: add-to-library <file.lean> [--db <path>]");
    console.log("");
    console.log("Extracts theorems from a Lean file and lists them.");
    console.log("Completed theorems (no sorry) can be added to the library.");
    process.exit(1);
  }

  const filePath = args[0];
  const dbPath = args.includes("--db")
    ? args[args.indexOf("--db") + 1]
    : "./library.db";

  const source = fs.readFileSync(filePath, "utf-8");
  const theorems = extractTheorems(source);

  console.log(`Found ${theorems.length} theorem(s) in ${path.basename(filePath)}:\n`);

  for (const t of theorems) {
    const status = t.has_sorry ? "INCOMPLETE (has sorry)" : "COMPLETE";
    console.log(`  [${status}] ${t.name} (line ${t.line_number})`);
  }

  const complete = theorems.filter((t) => !t.has_sorry);
  console.log(
    `\n${complete.length}/${theorems.length} theorems are complete and can be added to the library.`
  );

  if (complete.length > 0) {
    console.log("\nTo add them interactively, use the VS Code command palette:");
    console.log('  "Complex Analysis: Add Theorem to Library"');
  }
}
