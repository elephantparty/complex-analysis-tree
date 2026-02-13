# Getting Started — Complex Analysis Proof Assistant

## Open in Browser (Recommended)

Click this link to launch the environment in your browser — no installation required:

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/elephantparty/complex-analysis-tree)

This will:
1. Set up a cloud VS Code editor with Lean 4 pre-installed
2. Build the proof library automatically
3. Open your workspace ready to go

**First time setup takes ~5 minutes.** After that, reopening is instant.

## Working on Homework

1. Open `lean-project/Homework/HW1.lean`
2. Click on a `sorry` — the **Lean Infoview** panel (right side) shows your current proof goal
3. Replace `sorry` with your proof using tactics
4. When the yellow warning disappears, your proof is complete!

## Available Tactics

You can use any standard Lean 4 tactic. The most common ones:

| Tactic | What it does |
|--------|-------------|
| `apply ext` | Reduce a C equality to component equalities |
| `exact R.add_comm a b` | Close a goal with a known result |
| `rw [add_comm]` | Rewrite using a known equality |
| `rfl` | Close a goal that's true by definition |
| `simp [add, neg]` | Simplify by unfolding definitions |

## Your Known Results Library

These are the theorems you can use (see `ComplexLib/Basic.lean` for details):

**Field Axioms:**
- `C.add_comm` — z + w = w + z
- `C.add_zero` — z + 0 = z
- `C.add_neg` — z + (-z) = 0
- `C.add_assoc` — (z + w) + u = z + (w + u)

**Modulus:**
- `C.abs_nonneg` — |z| ≥ 0
- `C.abs_add` — |z + w| ≤ |z| + |w| (triangle inequality)
- `C.abs_mul` — |zw| = |z||w|

**Conjugate:**
- `C.conj_add` — conj(z + w) = conj(z) + conj(w)
- `C.conj_conj` — conj(conj(z)) = z

**Real number axioms** (for component-level proofs):
- `R.add_comm`, `R.add_assoc`, `R.add_zero`, `R.add_neg`
- `R.neg_add`, `R.neg_neg`
- `R.mul_comm`, `R.mul_assoc`, `R.mul_one`, `R.distrib`

## Knowledge Graph

Open `src/graph-panel/graph.html` in your browser to see the interactive theorem dependency graph.
