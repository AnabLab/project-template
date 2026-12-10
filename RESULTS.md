# Results

Results contributed along the way: special cases, lemmas, examples, arguments and observations. Each section is one result. Its words say what it is and how far it has been checked, and link to any supporting files. The project page shows each result as written, with ways to suggest an edit or add a related result.

To add a result, write a new section here. Words alone are enough. A Lean file goes in `Example/`, where every build compiles it and checks the status lines at its end.

*The two results below are examples that come with the template, one with a Lean proof and one in words only. Replace them with your project's own.*

## Adding two keeps a number even

If $n$ is even, then so is $n + 2$. This is the special case of `SumClaim` in which one of the two numbers is $2$: if $n = 2k$, then $n + 2 = 2(k + 1)$.

Proved in Lean as `isEven_add_two` in [Example/AddTwo.lean](Example/AddTwo.lean). Its status line records that the proof uses no axioms, and every build checks that line.

## The converse of the sum claim is false

The converse of `SumClaim` would say that whenever $m + n$ is even, $m$ and $n$ are both even. It fails for $m = n = 1$: the sum $2$ is even, but $1$ is not.

Checked by hand. There is no Lean version.
