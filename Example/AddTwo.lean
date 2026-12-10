import Example.Statement

/-!
# A contributed result

An example of a partial result with its own file. `RESULTS.md` describes it in
words and names the declaration below. The status lines at the end of this file
are read by the project page, as for the targets.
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
