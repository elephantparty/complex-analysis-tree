/-
  Homework 1 — Complex Analysis

  Instructions:
  - Replace each `sorry` with a complete proof.
  - You may only use results from your Known Results library.
  - When you complete a proof, it gets added to your knowledge graph.

  Your current library contains:
  - C.ext (prove equality from component equality)
  - C.add_comm, C.add_zero, C.add_neg, C.add_assoc (field axioms)
  - C.abs_nonneg, C.abs_zero_iff, C.abs_mul, C.abs_add (modulus)
  - C.conj_add, C.conj_conj (conjugate)
  - R.add_comm, R.add_assoc, R.add_zero, R.add_neg, R.neg_add, R.neg_neg
-/

import ComplexLib.KnownResults

open ComplexLib
open ComplexLib.C

-- ═══════════════════════════════════════════════════════
-- Problem 1: Zero is a left identity too
-- ═══════════════════════════════════════════════════════

/--
  Show that 0 + z = z.

  Hint: You already know z + 0 = z (add_zero) and
  z + w = w + z (add_comm). Combine them.
-/
theorem zero_add (z : C) : add zero z = z := by
  sorry

-- ═══════════════════════════════════════════════════════
-- Problem 2: Negation is involutive
-- ═══════════════════════════════════════════════════════

/--
  Show that -(-z) = z.

  Hint: Use C.ext to reduce to components,
  then use R.neg_neg on each component.
-/
theorem neg_neg (z : C) : neg (neg z) = z := by
  sorry

-- ═══════════════════════════════════════════════════════
-- Problem 3: Subtraction and addition cancel
-- ═══════════════════════════════════════════════════════

/--
  Show that (z - w) + w = z.

  Hint: Unfold sub, then use add_assoc, add_comm,
  add_neg, and add_zero.
-/
theorem sub_add_cancel (z w : C) : add (sub z w) w = z := by
  sorry
