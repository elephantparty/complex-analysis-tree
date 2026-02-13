/**
 * Core data types for the Known Results Library.
 *
 * The library represents everything a student is "allowed to know" —
 * theorems they've proven, axioms given by the instructor, and
 * selective mathlib imports. The LSP proxy uses this to filter
 * autocomplete, and the knowledge graph visualizes it.
 */

export type TheoremSource =
  | "axiom"           // Given without proof (e.g., field axioms)
  | "instructor"      // Proved in lecture
  | "homework"        // Proved by student in HW
  | "classwork"       // Proved in class activity
  | "mathlib_import"; // Imported from mathlib by instructor

export interface TheoremEntry {
  id: string;                    // UUID
  name: string;                  // Lean name, e.g., "Complex.abs_add"
  display_name: string;          // Human name, e.g., "Triangle Inequality"
  statement_nl: string;          // Natural language: "|z + w| ≤ |z| + |w|"
  statement_lean: string;        // Full Lean type signature
  category: string[];            // e.g., ["inequalities", "modulus"]
  tags: string[];                // Freeform search tags
  dependencies: string[];        // IDs of theorems used in the proof
  source: TheoremSource;
  added_by: string;              // Username
  added_date: string;            // ISO date
  proof_lean: string | null;     // Full Lean proof text (null for axioms)
  annotation: string;            // Human-readable usage hint
  week: number;                  // Course week when introduced
  difficulty: number;            // 1-5

  // Graph layout (optional, saved per-student)
  position_x: number | null;
  position_y: number | null;
  color: string | null;          // Override color (otherwise auto by category)
}

/**
 * What gets sent to the knowledge graph frontend.
 */
export interface GraphNode {
  id: string;
  label: string;           // display_name
  category: string[];
  source: TheoremSource;
  statement_nl: string;
  week: number;
  difficulty: number;
  // Number of other theorems that depend on this one
  dependent_count: number;
  position?: { x: number; y: number };
  color?: string;
}

export interface GraphEdge {
  source: string;  // theorem ID that is depended upon
  target: string;  // theorem ID that uses the source
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

/**
 * Configuration for what the LSP proxy should do with
 * completions that are NOT in the library.
 */
export type FilterMode = "hidden" | "dimmed";

export interface ProxyConfig {
  filter_mode: FilterMode;
  // Lean names that should always be allowed through
  // (tactics like ring, norm_num, simp, etc.)
  always_allowed: string[];
  // Whether to add AI-powered annotations (future)
  ai_annotations: boolean;
}

/**
 * Annotation attached to a filtered autocomplete suggestion.
 */
export interface CompletionAnnotation {
  description: string;      // Plain English description
  why_useful: string | null; // Context-dependent hint (null if no AI)
  provenance: string;       // "Proved in HW 3" or "Given as axiom, Week 1"
  connections: string;      // "Depends on: X, Y. Used by: Z."
}
