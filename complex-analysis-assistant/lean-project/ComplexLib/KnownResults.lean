/-
  Known Results Library — Week 1

  This file is auto-generated from the student's library database.
  It imports and re-exports the specific mathlib results that the
  student has access to.

  DO NOT EDIT DIRECTLY — use the library management interface.
-/

import Mathlib.Analysis.Complex.Basic
import Mathlib.Topology.MetricSpace.Basic
import Mathlib.Analysis.SpecificLimits.Basic

namespace ComplexLib

-- Re-export the specific results in the student's library.
-- The LSP proxy will filter autocomplete to only suggest these.

-- ═══════════════════════════════════════════════════════
-- FIELD AXIOMS (available from week 1)
-- ═══════════════════════════════════════════════════════

-- These come free from ℂ being a field in mathlib.
-- We list them here so they show up in the knowledge graph.

#check @add_comm ℂ _         -- z + w = w + z
#check @mul_comm ℂ _         -- z * w = w * z
#check @add_assoc ℂ _        -- (z + w) + u = z + (w + u)
#check @mul_assoc ℂ _        -- (z * w) * u = z * (w * u)
#check @add_zero ℂ _         -- z + 0 = z
#check @mul_one ℂ _          -- z * 1 = z
#check @add_neg_cancel ℂ _   -- z + (-z) = 0
-- mul_inv_cancel requires z ≠ 0

-- ═══════════════════════════════════════════════════════
-- MODULUS PROPERTIES (available from week 1)
-- ═══════════════════════════════════════════════════════

#check Complex.abs.nonneg      -- |z| ≥ 0
#check Complex.abs.eq_zero     -- |z| = 0 ↔ z = 0
#check Complex.abs.map_mul     -- |z * w| = |z| * |w|
#check Complex.abs.add_le      -- |z + w| ≤ |z| + |w|  (triangle inequality)

-- ═══════════════════════════════════════════════════════
-- CONJUGATE PROPERTIES (available from week 1)
-- ═══════════════════════════════════════════════════════

#check map_add starRingEnd ℂ   -- conj(z + w) = conj(z) + conj(w)
#check map_mul starRingEnd ℂ   -- conj(z * w) = conj(z) * conj(w)
#check Complex.mul_conj        -- z * conj(z) = |z|²

-- ═══════════════════════════════════════════════════════
-- TOPOLOGY (available from week 1)
-- ═══════════════════════════════════════════════════════

#check Metric.isOpen_ball       -- B(z₀, r) is open
#check Metric.mem_ball          -- w ∈ B(z₀, r) ↔ dist w z₀ < r

-- ═══════════════════════════════════════════════════════
-- CONVERGENCE & CONTINUITY (available from week 1)
-- ═══════════════════════════════════════════════════════

#check Metric.continuousAt_iff -- ε-δ definition of continuity

end ComplexLib
