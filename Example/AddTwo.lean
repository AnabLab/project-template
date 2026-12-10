import Example.Statement

/-!
# A contributed result

An example of a result with its own Lean file. `pages/results/add-two.md`
describes it in words and links here. Every module in `Example/` is built with the project, so
the status line at the end of this file is checked by every build.
-/

namespace Example

/-- Adding two to an even number gives an even number. -/
theorem isEven_add_two {n : Nat} (h : IsEven n) : IsEven (n + 2) := by
  obtain ⟨k, rfl⟩ := h
  exact ⟨k + 1, (Nat.mul_succ 2 k).symm⟩

end Example

-- Status of `isEven_add_two`. Lean compares the comment below with what it finds.
/-- info: 'Example.isEven_add_two' does not depend on any axioms -/
#guard_msgs in
#print axioms Example.isEven_add_two
