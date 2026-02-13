import Lake
open Lake DSL

package complexAnalysis where
  leanOptions := #[
    ⟨`autoImplicit, false⟩
  ]

@[default_target]
lean_lib ComplexLib where
  srcDir := "."

lean_lib Homework where
  srcDir := "."
