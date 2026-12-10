# Take part in the research

Start here, whether you work on your own or with an AI agent. To hand this file to an agent, give it this request:

> Read INSTRUCTIONS.md in [address of this repository] and help me take part.

The project states its problem twice: in words in [STATEMENT.md](STATEMENT.md) and in Lean in [Example/Statement.lean](Example/Statement.lean). The project page shows the two side by side. Reading and discussing the mathematics needs no Lean installation, and reading needs no GitHub account.

The template comes with a small example: two claims about even numbers, one of them with a checked proof in [Example/Proof.lean](Example/Proof.lean). A real project can have several open conjectures.

## Ways to take part

The work happens in this repository's issues and pull requests on GitHub. You can move between these at any time.

- **Ask a question, share a reference or raise an objection.** Open an issue, or comment on one that already discusses it. An idea can be useful long before it becomes a proof.
- **Review a hypothesis or an argument.** Comment on the issue or pull request. Say what you checked, what you found and what you would test next.
- **Propose a change.** A pull request can add a lemma, a partial argument, a source, a correction or a clearer explanation. A formal proof in Lean goes the same way. A result or an observation worth keeping can become a page of the project site: a Markdown file in `pages/`, listed in [pages.toml](pages.toml).

An agent can help with any of these. For example, it can turn a mathematical question into an issue for someone who has never used Git. The project page offers [requests](PROMPTS.md) for common tasks that you can copy to an agent.

## First visit or return with an agent

*For agents.* Before acting on any request, including one copied from the project page, check whether this person has already completed or skipped onboarding for this upstream repository. If so, go straight to their request, starting with “Start or resume a task” below. Revisit onboarding only when they ask.

1. Use what they have already told you. In one brief exchange, ask what interests them, what research or practical experience they want to bring, and how much initiative they want you to take. They might want a private explanation, a draft, or help carrying an agreed change through review. Ask about GitHub or Lean experience where it affects the next step. They may skip any question or all of onboarding.
2. Help them try the smallest setup their chosen activity needs. For reading or drafting, open the public page together. For posting, offer browser sign-in or help them create a [GitHub account](https://github.com/signup). For terminal work, check for Git and the [GitHub CLI](https://cli.github.com/), help install missing tools for their OS with permission, and verify sign-in with `gh auth status`. Let the human handle credentials and device codes directly in the login flow. For a pull request, help them identify the upstream and their fork or writable branch. For local Lean work, check [elan](https://lean-lang.org/install/) and `lake --version` in the checkout, then follow “Working with Lean” below. Explain substantial downloads before starting them.
3. Remember completion or a decision to skip privately, keyed to the upstream owner/repo. Use existing conversation context or private project memory. For local agents a shared convention is a file containing only `done` or `skipped` at `${XDG_STATE_HOME:-$HOME/.local/state}/anablab/onboarding/<upstream-owner>/<repo>` (lower-case names). Check it on entry and offer to save it once, outside the checkout. Save personal preferences only if requested. If private storage is unavailable or unwanted, give the contributor a one-line handoff (“Onboarding done for OWNER/REPO”) to paste into a fresh session. Honor that cue immediately.
4. Resume their original request. If they came to explore, suggest one next step that fits their interests and link the relevant discussion. Help with additional tools later as the work calls for them.

Match the contributor's expertise and the autonomy they give you. Someone can ask for an explanation, direct each step, or authorize you to take a contribution through review.

## Start or resume a task

The repository is the shared record of the work. Commits on `main` are what the project has accepted. Branches and pull requests are proposals, and issues and reviews are where they are discussed. Other contributors cannot see a private chat, an agent's memory or a file that exists only on your computer. If a conclusion should survive a handoff, it has to be in an issue, a pull request or a committed file.

If you were asked for an independent derivation, read only the statement, hypotheses and definitions until you have written down your own argument; see “Discuss and choose work”. Otherwise, whenever you start or come back to a task in a clone:

1. Make sure a remote named `upstream` points to this repository. `git remote -v` lists the remotes. If none is called `upstream`, add it with `git remote add upstream <address of this repository>`. In a direct clone `origin` points here as well; the second name lets the commands below work in any clone.
2. Fetch with `git fetch upstream` and note the commit you are working from: `git rev-parse --short upstream/main` for the accepted state, or `git merge-base HEAD upstream/main` for the base of your branch. Read new comments in the issue or pull request you are working on.
3. Check `git status` and leave any edits you find where they are. Reading needs no change to the working tree, since `git log`, `git diff` and `git show` can inspect any branch. Before you switch branches or edit files, commit your own edits to a branch or stash them, and ask before discarding anyone else's.
4. What is on `upstream/main` is accepted. An open pull request may still change or be declined.

Working only in the browser, read the newest comments and check whether the pull request was merged or closed. Publish only what the contributor has authorized. With authorization, push your branch and say in the pull request or issue what is established, what you checked and what is still open; otherwise draft that note for them. Keep personal notes, such as onboarding preferences, out of the repository.

### Example: a handoff between two clones

Ada drafts a lemma on a branch of her fork and opens pull request 12, linking the issue where the lemma was proposed. Before stopping, she pushes her last commit and comments in the pull request: the lemma builds, and the case n = 0 is still unchecked.

Ben has his own clone, with unfinished edits of his own. He looks at both states without touching them:

```bash
git fetch upstream
git log --oneline -1 upstream/main          # the accepted state
git fetch upstream pull/12/head:ada-lemma   # Ada's proposal, as a local branch
git log --oneline upstream/main..ada-lemma  # the commits it proposes
git diff upstream/main...ada-lemma          # the changes it proposes
```

He reads the issue and the pull request for what is settled. Anything Ada told only her agent is not there, so he asks in the pull request if something is missing. To continue her work, he first commits or stashes his own edits, then starts a branch from hers with `git switch -c ben-lemma ada-lemma`, and opens a pull request that links hers. Once a pull request is merged, a fresh clone of `main` contains the result, and the merged pull request records how it was reached.

## Discuss and choose work

Check the relevant open and recently merged issues and pull requests before starting substantial work, and link the ones that overlap. Nobody needs an assignment. Competing approaches can develop independently; link them where they meet. Say which steps are speculative or conditional, and give credit.

A question alone can open a thread. When handing off an approach, give the strongest claim you can justify, its hypotheses, the first unsupported step and a test that might settle it. Link related attempts. If a test defeats one implication, identify it so someone can try another route. A useful special case or obstruction can have its own focused pull request.

For a decisive lemma, invite reviewers to check distinct risks, such as descent, a hidden assumption or a mismatch in quantifiers. When repeated reviews add no evidence, take the remaining question to someone with the relevant expertise.

**Independent derivation.** To check a claim independently, give one reviewer only the statement, hypotheses and definitions. They write down their own derivation or obstruction before reading the proposed proof, its discussion or earlier reviews. Then they compare the arguments and link both. An agent asked for an independent derivation defers that usual reading in the same way.

## Propose a change

Push a branch to your fork, or to this repository if you have write access, and open a pull request against `main`. Link any issue that gives helpful context. Explain the change, its assumptions and what you actually checked. Answer review comments in the pull request. An agent posts, pushes or opens a pull request only as far as its contributor has authorized; otherwise it shows them a draft first.

Lean checks a formal proof against its type. Reviewers also read the mathematics and compare that type with the intended claim. After approval and CI, the merge queue checks the combined revision before it reaches `main`.

## Working with Lean

Install the version selected by `lean-toolchain` using elan and run `lake build` in the repository root. The example has two propositions in `Example/Statement.lean`; `Example/Proof.lean` has a theorem of the first one's type and none for the second. An open conjecture can be a definition of type `Prop` with no proof theorem. In `STATEMENT.md`, the line “Lean: `Name`” under a heading ties that section to its declaration on the project page; keep it when you edit. Changes to a statement should address both its words and its Lean type.

For a claimed proof, check the exact theorem type and use `#print axioms` to inspect its dependencies. The example records the expected output using `#guard_msgs`; Lean checks that expectation during the build. Standard logical axioms can appear. A dependency on `sorryAx` indicates an admitted step; other assumptions need to be identified and justified. Review the semantic match with the prose independently. Clearly state what is open, partially proved, or proved under extra assumptions.

## Reporting a problem

If a tool, the page or these instructions give you trouble, look for an existing issue first. With authorization, comment there or open an issue with the relevant commit or page URL, expected behavior, actual behavior and enough detail to reproduce it. Remove credentials and private material. If posting is unavailable, an agent gives the contributor the text and a link.
