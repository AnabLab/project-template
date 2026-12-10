# Results

Results contributed along the way: special cases, lemmas, reductions. Each section starts by naming the Lean declaration that proves it and the file that holds it. That file ends with status lines like those for the targets, and the project page shows the status they record.

To add a result, put its Lean proof in a new file in `Example/` and describe it in a new section here. A result that is not yet proved can start as an issue.

## Adding two keeps a number even

Lean: `isEven_add_two` in [Example/AddTwo.lean](Example/AddTwo.lean)

If $n$ is even, then so is $n + 2$. This is the special case of `SumClaim` in which one of the two numbers is $2$, proved directly from the definition: if $n = 2k$, then $n + 2 = 2(k + 1)$.

*This is the example result that comes with the template. It shows how a focused partial result appears on the project page.*
