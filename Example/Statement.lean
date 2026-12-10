/-!
# The statement

What the project claims, in Lean. `STATEMENT.md` says the same thing in words,
and the project page shows the two side by side.

Change this file only when the claim itself changes. Proofs go in
`Example/Proof.lean`.
-/

namespace Example

/-- A natural number is even when it is twice some natural number. -/
def IsEven (n : Nat) : Prop :=
  ∃ k : Nat, n = 2 * k

/-- The claim: the sum of two even natural numbers is even. -/
def Claim : Prop :=
  ∀ m n : Nat, IsEven m → IsEven n → IsEven (m + n)

end Example
