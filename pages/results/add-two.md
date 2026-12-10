# Adding two keeps a number even

If $n$ is even, then so is $n + 2$. This is the special case of `SumClaim` in which one of the two numbers is $2$: if $n = 2k$, then $n + 2 = 2(k + 1)$.

Proved in Lean as `isEven_add_two` in [Example/AddTwo.lean](../../Example/AddTwo.lean). Its status line records that the proof uses no axioms, and every build checks that line.
