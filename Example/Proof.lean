import Example.Statement

/-!
# The proof, and how far it has got

The proof of the claim goes here. The last lines of this file state the proof's
status, and Lean checks them on every build: if they stop being true, the build
fails. `AGENTS.md` lists the forms those lines can take.
-/

namespace Example

/-- The claim in `Example/Statement.lean` holds. -/
theorem claim : Claim := by
  intro m n hm hn
  obtain ⟨a, rfl⟩ := hm
  obtain ⟨b, rfl⟩ := hn
  exact ⟨a + b, (Nat.mul_add 2 a b).symm⟩

end Example

-- Proof status. Lean compares the comment below with what it finds.
/-- info: 'Example.claim' does not depend on any axioms -/
#guard_msgs in
#print axioms Example.claim
