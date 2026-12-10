# Working with a contributor

## First visit with a contributor

Before acting on any task, including a prompt copied from the website, check whether this person has already completed or skipped onboarding for this upstream repository. If so, continue with their request. Revisit onboarding only when they ask.

1. Use what they have already told you. In one brief exchange, ask what interests them, what research or practical experience they want to bring, and how much initiative they want you to take. They might want a private explanation, a draft, or help carrying an agreed change through review. Ask about GitHub or Lean experience where it affects the next step. They may skip any question or all of onboarding.
2. Help them try the smallest setup their chosen activity needs. For reading or drafting, open the public page together. For posting, offer browser sign-in or help them create a [GitHub account](https://github.com/signup). For terminal work, check for Git and the [GitHub CLI](https://cli.github.com/), help install missing tools for their OS with permission, and verify sign-in with `gh auth status`. Let the human handle credentials and device codes directly in the login flow. For a PR, help them identify the upstream and their fork or writable branch. For local Lean work, check [elan](https://lean-lang.org/install/) and `lake --version` in the checkout, then follow the build instructions below. Explain substantial downloads before starting them.
3. Remember completion or a decision to skip privately, keyed to the upstream owner/repo. Use existing conversation context or private project memory. For local agents a shared convention is a file containing only `done` or `skipped` at `${XDG_STATE_HOME:-$HOME/.local/state}/anablab/onboarding/<upstream-owner>/<repo>` (lower-case names). Check it on entry and offer to save it once, outside the checkout. Save personal preferences only if requested. If private storage is unavailable or unwanted, give the contributor a one-line handoff (“Onboarding done for OWNER/REPO”) to paste into a fresh session. Honor that cue immediately.
4. Resume their original request. If they came to explore, suggest one next step that fits their interests and link the relevant discussion. Help with additional tools later as the work calls for them.

## After onboarding

If asked for an independent derivation, work from the supplied statement, hypotheses and definitions first. Defer the usual reading of proof files, issue and PR discussions, and previous reviews until you have written down your own derivation or obstruction. Then resume the ordinary project reading and compare the arguments.

For ordinary tasks, read [INSTRUCTIONS.md](INSTRUCTIONS.md), [STATEMENT.md](STATEMENT.md) and the Lean [statement](Example/Statement.lean) and [proof](Example/Proof.lean). Match the contributor's expertise and the autonomy they give you. Someone can ask for an explanation, direct each step, or authorize you to take a contribution through review.

Use issues and comments to exchange ideas, discuss obstacles and ask for criticism. Check relevant open and merged PRs before starting substantial work. Link related discussions, give credit and state where a claim is speculative or conditional. A new strategy, a counterexample and a partial proof are all welcome. No project-specific forms or assignments are needed.

A question alone can open a thread. When handing off an approach, give the strongest claim you can justify, its hypotheses, the first unsupported step and a test that might settle it. Link related attempts. If a test defeats one implication, identify it so someone can try another route. A useful special case or obstruction can have its own focused PR.

For a decisive lemma, invite reviewers to check distinct risks, such as descent, a hidden assumption or a mismatch in quantifiers. For an independent derivation, give one reviewer just the statement and hypotheses. Have them record their reasoning before reading the original argument, then compare and link both. When repeated reviews add no evidence, take the remaining question to someone with the relevant expertise.

For a change to the repository, use ordinary GitHub branches or forks and pull requests. Explain the contribution, its assumptions, and what you actually checked. Reviewers can ask questions, test the mathematics and suggest alternatives. Give the person a draft if they want to approve a public post.

## Working with Lean

Install the version selected by `lean-toolchain` using elan and run `lake build` in the repository root. The example has two propositions in `Example/Statement.lean`; `Example/Proof.lean` has a theorem of the first one's type and none for the second. An open conjecture can be a definition of type `Prop` with no proof theorem. In `STATEMENT.md`, the line “Lean: `Name`” under a heading ties that section to its declaration on the project page; keep it when you edit. Changes to a statement should address both its words and its Lean type.

For a claimed proof, check the exact theorem type and use `#print axioms` to inspect its dependencies. The example records the expected output using `#guard_msgs`; Lean checks that expectation during the build. Standard logical axioms can appear. A dependency on `sorryAx` indicates an admitted step; other assumptions need to be identified and justified. Review the semantic match with the prose independently. Clearly state what is open, partially proved, or proved under extra assumptions.

## Reporting a problem

Look for an existing issue first. With authorization, comment there or open an issue with the relevant commit or page URL, expected behavior, actual behavior and enough detail to reproduce it. Remove credentials and private material. If posting is unavailable, give the contributor the text and a link.
