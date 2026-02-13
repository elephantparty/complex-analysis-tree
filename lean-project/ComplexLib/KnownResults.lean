/-
  Known Results Library — Week 1
  Self-contained, no mathlib dependency.

  This file re-exports the results from Basic.lean
  that students have access to.
-/

import ComplexLib.Basic

open ComplexLib
open ComplexLib.C

-- ═══════════════════════════════════════════════════════
-- AVAILABLE RESULTS (students can use these)
-- ═══════════════════════════════════════════════════════

-- Field axioms
#check C.add_comm       -- z + w = w + z
#check C.add_zero       -- z + 0 = z

-- Modulus
#check C.abs_nonneg     -- |z| ≥ 0
#check C.abs_zero_iff   -- |z| = 0 ↔ z = 0
#check C.abs_mul        -- |z * w| = |z| * |w|
#check C.abs_add        -- |z + w| ≤ |z| + |w|  (triangle inequality)

-- Conjugate
#check C.conj_add       -- conj(z + w) = conj(z) + conj(w)
#check C.mul_conj       -- z * conj(z) relates to |z|²
