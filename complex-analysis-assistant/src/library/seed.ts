/**
 * Seed data: the initial "Week 1" library for complex analysis.
 *
 * These are the foundational results students start with.
 * They appear as axioms/imports — students don't need to prove them.
 */

import { TheoremEntry } from "./types";

// We use placeholder IDs here; the DB will assign real UUIDs.
// Dependencies reference these placeholder names, which get
// resolved to real IDs during seeding.

type SeedEntry = Omit<TheoremEntry, "id" | "dependencies"> & {
  depends_on_names: string[]; // Lean names of dependencies
};

export const SEED_THEOREMS: SeedEntry[] = [
  // ─── Field Axioms ────────────────────────────────────────

  {
    name: "Complex.add_comm",
    display_name: "Commutativity of Addition",
    statement_nl: "z + w = w + z for all z, w ∈ ℂ",
    statement_lean: "theorem Complex.add_comm (z w : ℂ) : z + w = w + z",
    category: ["field_axioms", "addition"],
    tags: ["commutative", "addition", "basic"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "The order of addition doesn't matter. Use when you need to rearrange sums.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Complex.mul_comm",
    display_name: "Commutativity of Multiplication",
    statement_nl: "z · w = w · z for all z, w ∈ ℂ",
    statement_lean: "theorem Complex.mul_comm (z w : ℂ) : z * w = w * z",
    category: ["field_axioms", "multiplication"],
    tags: ["commutative", "multiplication", "basic"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "The order of multiplication doesn't matter. Use when rearranging products.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Complex.add_assoc",
    display_name: "Associativity of Addition",
    statement_nl: "(z + w) + u = z + (w + u) for all z, w, u ∈ ℂ",
    statement_lean:
      "theorem Complex.add_assoc (z w u : ℂ) : (z + w) + u = z + (w + u)",
    category: ["field_axioms", "addition"],
    tags: ["associative", "addition", "basic"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "Parentheses don't matter in sums. Use when you need to regroup additions.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Complex.mul_assoc",
    display_name: "Associativity of Multiplication",
    statement_nl: "(z · w) · u = z · (w · u) for all z, w, u ∈ ℂ",
    statement_lean:
      "theorem Complex.mul_assoc (z w u : ℂ) : (z * w) * u = z * (w * u)",
    category: ["field_axioms", "multiplication"],
    tags: ["associative", "multiplication", "basic"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation: "Parentheses don't matter in products. Use to regroup multiplications.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Complex.add_zero",
    display_name: "Additive Identity",
    statement_nl: "z + 0 = z for all z ∈ ℂ",
    statement_lean: "theorem Complex.add_zero (z : ℂ) : z + 0 = z",
    category: ["field_axioms", "addition"],
    tags: ["identity", "zero", "basic"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation: "Adding zero does nothing. Use to simplify expressions with 0.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Complex.mul_one",
    display_name: "Multiplicative Identity",
    statement_nl: "z · 1 = z for all z ∈ ℂ",
    statement_lean: "theorem Complex.mul_one (z : ℂ) : z * 1 = z",
    category: ["field_axioms", "multiplication"],
    tags: ["identity", "one", "basic"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "Multiplying by 1 does nothing. Use to simplify expressions with 1.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Complex.add_neg_cancel",
    display_name: "Additive Inverse",
    statement_nl: "z + (-z) = 0 for all z ∈ ℂ",
    statement_lean:
      "theorem Complex.add_neg_cancel (z : ℂ) : z + (-z) = 0",
    category: ["field_axioms", "addition"],
    tags: ["inverse", "negation", "basic"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "Every complex number has an additive inverse. Use when you need to cancel terms.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Complex.mul_inv_cancel",
    display_name: "Multiplicative Inverse",
    statement_nl: "z · z⁻¹ = 1 for all z ≠ 0 in ℂ",
    statement_lean:
      "theorem Complex.mul_inv_cancel (z : ℂ) (hz : z ≠ 0) : z * z⁻¹ = 1",
    category: ["field_axioms", "multiplication"],
    tags: ["inverse", "reciprocal", "basic"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "Every nonzero complex number has a multiplicative inverse. Use to cancel factors (careful: need z ≠ 0).",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },

  // ─── Modulus Properties ──────────────────────────────────

  {
    name: "Complex.abs_nonneg",
    display_name: "Modulus is Non-negative",
    statement_nl: "|z| ≥ 0 for all z ∈ ℂ",
    statement_lean:
      "theorem Complex.abs_nonneg (z : ℂ) : 0 ≤ Complex.abs z",
    category: ["modulus"],
    tags: ["modulus", "non-negative", "basic"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "The modulus is always ≥ 0. Use when you need a non-negativity fact in an inequality chain.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Complex.abs_eq_zero",
    display_name: "Modulus Zero iff Zero",
    statement_nl: "|z| = 0 if and only if z = 0",
    statement_lean:
      "theorem Complex.abs_eq_zero (z : ℂ) : Complex.abs z = 0 ↔ z = 0",
    category: ["modulus"],
    tags: ["modulus", "zero", "iff"],
    depends_on_names: ["Complex.abs_nonneg"],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "The only complex number with modulus zero is zero itself. Use when you need to conclude z = 0 from |z| = 0, or vice versa.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Complex.abs_mul",
    display_name: "Modulus is Multiplicative",
    statement_nl: "|z · w| = |z| · |w| for all z, w ∈ ℂ",
    statement_lean:
      "theorem Complex.abs_mul (z w : ℂ) : Complex.abs (z * w) = Complex.abs z * Complex.abs w",
    category: ["modulus"],
    tags: ["modulus", "multiplicative", "product"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "The modulus of a product is the product of the moduli. Very useful for bounding products.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Complex.abs_add",
    display_name: "Triangle Inequality",
    statement_nl: "|z + w| ≤ |z| + |w| for all z, w ∈ ℂ",
    statement_lean:
      "theorem Complex.abs_add (z w : ℂ) : Complex.abs (z + w) ≤ Complex.abs z + Complex.abs w",
    category: ["modulus", "inequalities"],
    tags: ["triangle inequality", "modulus", "inequality", "fundamental"],
    depends_on_names: ["Complex.abs_nonneg"],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "The fundamental inequality for complex numbers. Use whenever you need to bound |a + b|. Often the first step in epsilon-delta proofs.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },

  // ─── Conjugate Properties ────────────────────────────────

  {
    name: "Complex.conj_add",
    display_name: "Conjugate of a Sum",
    statement_nl: "conj(z + w) = conj(z) + conj(w)",
    statement_lean:
      "theorem Complex.conj_add (z w : ℂ) : conj (z + w) = conj z + conj w",
    category: ["conjugate"],
    tags: ["conjugate", "addition", "homomorphism"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "Conjugation distributes over addition. Use when simplifying expressions involving conjugates of sums.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Complex.conj_mul",
    display_name: "Conjugate of a Product",
    statement_nl: "conj(z · w) = conj(z) · conj(w)",
    statement_lean:
      "theorem Complex.conj_mul (z w : ℂ) : conj (z * w) = conj z * conj w",
    category: ["conjugate"],
    tags: ["conjugate", "multiplication", "homomorphism"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "Conjugation distributes over multiplication. Use when simplifying conjugates of products.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Complex.mul_conj",
    display_name: "z · conj(z) = |z|²",
    statement_nl: "z · conj(z) = |z|² for all z ∈ ℂ",
    statement_lean:
      "theorem Complex.mul_conj (z : ℂ) : z * conj z = ↑(Complex.abs z ^ 2)",
    category: ["conjugate", "modulus"],
    tags: ["conjugate", "modulus", "squared", "fundamental"],
    depends_on_names: ["Complex.abs_nonneg"],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "Multiplying z by its conjugate gives the square of the modulus. Crucial for computing inverses and proving modulus identities.",
    week: 1,
    difficulty: 2,
    position_x: null,
    position_y: null,
    color: null,
  },

  // ─── Topology Basics ─────────────────────────────────────

  {
    name: "Metric.isOpen_ball",
    display_name: "Open Balls are Open",
    statement_nl: "The open ball B(z₀, r) is an open set in ℂ",
    statement_lean:
      "theorem Metric.isOpen_ball {z₀ : ℂ} {r : ℝ} : IsOpen (Metric.ball z₀ r)",
    category: ["topology"],
    tags: ["open", "ball", "metric", "topology"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "Open balls are the building blocks of the topology on ℂ. Use when you need to show a set is open by expressing it as a union of balls.",
    week: 1,
    difficulty: 2,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Metric.mem_ball",
    display_name: "Membership in Open Ball",
    statement_nl: "w ∈ B(z₀, r) if and only if |w - z₀| < r",
    statement_lean:
      "theorem Metric.mem_ball {z₀ w : ℂ} {r : ℝ} : w ∈ Metric.ball z₀ r ↔ dist w z₀ < r",
    category: ["topology"],
    tags: ["ball", "membership", "distance", "metric"],
    depends_on_names: [],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "Unpacks what it means to be in an open ball — it's a distance condition. Essential for epsilon-delta arguments.",
    week: 1,
    difficulty: 1,
    position_x: null,
    position_y: null,
    color: null,
  },

  // ─── Convergence ─────────────────────────────────────────

  {
    name: "Filter.Tendsto_def",
    display_name: "Definition of Limit (Sequences)",
    statement_nl:
      "zₙ → L means for all ε > 0, there exists N such that for all n ≥ N, |zₙ - L| < ε",
    statement_lean:
      "-- Lean encoding of sequential convergence via Filter.Tendsto",
    category: ["convergence", "sequences"],
    tags: ["limit", "convergence", "epsilon-delta", "sequence"],
    depends_on_names: ["Metric.mem_ball"],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "The fundamental definition of convergence for sequences. Most proofs about limits start by unfolding this definition.",
    week: 1,
    difficulty: 2,
    position_x: null,
    position_y: null,
    color: null,
  },
  {
    name: "Metric.continuousAt_iff",
    display_name: "Continuity at a Point (ε-δ)",
    statement_nl:
      "f is continuous at z₀ iff for all ε > 0, there exists δ > 0 such that |z - z₀| < δ implies |f(z) - f(z₀)| < ε",
    statement_lean:
      "-- Lean encoding of continuity via Metric.continuousAt_iff",
    category: ["continuity", "topology"],
    tags: ["continuous", "epsilon-delta", "fundamental"],
    depends_on_names: ["Metric.mem_ball"],
    source: "axiom",
    added_by: "instructor",
    added_date: new Date().toISOString(),
    proof_lean: null,
    annotation:
      "The epsilon-delta definition of continuity. Use this to start any proof that a function is continuous at a point.",
    week: 1,
    difficulty: 2,
    position_x: null,
    position_y: null,
    color: null,
  },
];

/**
 * Seeds a fresh database with the initial Week 1 library.
 */
import { LibraryDB } from "./db";

export function seedDatabase(db: LibraryDB): void {
  // First pass: insert all theorems (with empty dependencies)
  const nameToId = new Map<string, string>();

  for (const seed of SEED_THEOREMS) {
    const entry = db.addTheorem({
      ...seed,
      dependencies: [], // Will fill in second pass
    });
    nameToId.set(seed.name, entry.id);
  }

  // Second pass: resolve dependency names to IDs and update
  for (const seed of SEED_THEOREMS) {
    const id = nameToId.get(seed.name)!;
    const depIds = seed.depends_on_names
      .map((name) => nameToId.get(name))
      .filter((id): id is string => id !== undefined);

    if (depIds.length > 0) {
      db.updateTheorem(id, { dependencies: depIds });
    }
  }

  console.log(`Seeded ${SEED_THEOREMS.length} theorems into the library.`);
}
