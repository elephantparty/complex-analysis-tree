/-
  Homework 1 — Complex Analysis
  Due: [date]

  Instructions:
  - Replace each `sorry` with a complete proof.
  - You may only use results from your Known Results library
    (autocomplete will guide you).
  - When you complete a proof, use the "Add to Library" command
    to register it in your knowledge graph.

  Your current library contains:
  - Field axioms for ℂ
  - Modulus properties (non-negativity, multiplicativity, triangle inequality)
  - Conjugate properties (distributes over +, ×, and z·conj(z) = |z|²)
  - Basic topology (open balls, ε-δ continuity)
-/

import ComplexLib.KnownResults

open Complex

-- ═══════════════════════════════════════════════════════
-- Problem 1: Reverse Triangle Inequality
-- ═══════════════════════════════════════════════════════

/--
  The reverse triangle inequality:
  | |z| - |w| | ≤ |z - w|

  Hint: Write z = (z - w) + w and apply the triangle inequality.
  Then do the same with w = (w - z) + z.
-/
theorem reverse_triangle_ineq (z w : ℂ) :
    |Complex.abs z - Complex.abs w| ≤ Complex.abs (z - w) := by
  sorry

-- ═══════════════════════════════════════════════════════
-- Problem 2: Modulus of Conjugate
-- ═══════════════════════════════════════════════════════

/--
  The modulus of the conjugate equals the modulus:
  |conj(z)| = |z|

  Hint: Use the fact that z · conj(z) = |z|² and
  that |z · w| = |z| · |w|.
-/
theorem abs_conj_eq (z : ℂ) :
    Complex.abs (conj z) = Complex.abs z := by
  sorry

-- ═══════════════════════════════════════════════════════
-- Problem 3: Continuity of the Modulus Function
-- ═══════════════════════════════════════════════════════

/--
  The modulus function z ↦ |z| is continuous on ℂ.

  Hint: Use the reverse triangle inequality (Problem 1)
  to show that ||z| - |z₀|| ≤ |z - z₀|.
  Then for any ε > 0, take δ = ε.

  Note: You need to complete Problem 1 first!
  This demonstrates how your library builds on itself.
-/
theorem modulus_continuous : Continuous (Complex.abs : ℂ → ℝ) := by
  sorry
