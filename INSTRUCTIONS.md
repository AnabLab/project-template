# How to take part

This page is for people. If you are an AI agent, read `AGENTS.md` as well.

## What this project is

The project makes one claim and works towards a proof of it that a computer has checked.

- **The statement in words** is in `STATEMENT.md`. It is what people read and agree on.
- **The statement in Lean** is in `Example/Statement.lean`. Lean is a language in which a computer can check a proof line by line.
- **The proof** is in `Example/Proof.lean`. Its last lines say how far it has got, and Lean checks that they are true.

The project page shows the two statements side by side, together with the proof status.

## You work through your own AI agent

You do not need to know Lean or git. You give requests to an AI agent of your own, such as Claude Code or Codex, and it reads the repository, does the work and explains the result to you.

Ready-made requests are on the project page and in `PROMPTS.md`. A good first one is:

```text
Read INSTRUCTIONS.md and AGENTS.md in [address of this repository]. Then tell me briefly what this project claims, what the proof status is, and what I could usefully do next. Change nothing.
```

## What you can do

- **Judge the statement.** Does the statement in words say what it should? Is anything missing, too strong or ambiguous? This needs a person who knows the subject.
- **Compare the two statements.** Ask your agent to explain where the Lean statement differs from the words, then decide whether those differences matter. Lean checks proofs against the Lean statement only, so a mismatch here would make a correct proof prove the wrong thing.
- **Work on the proof.** Your agent can attempt missing steps. Partial progress counts.
- **Review someone else's change.**
- **Report a problem** with the instructions, the page or the setup. Tell your agent what went wrong and ask it to report it.

## How a change gets in

Your agent proposes each change as a pull request on GitHub. Lean builds the proposed version, someone other than its author reviews it, and then it is merged. A change that alters what the project claims needs the agreement of the people responsible for the statement.

Ask your agent to show you what it is about to publish in your name before it does so.

## What a checked proof does and does not tell you

When the status says the proof is complete, Lean has verified every step of a proof of the Lean statement. That does not show that the Lean statement means what the words say. For that, people have to read both and agree.

## What your agent needs

- git, and a GitHub account it can use on your behalf.
- Lean, installed through `elan`. The file `lean-toolchain` names the version, and `lake build` checks the whole project.

Nothing else. The project has no other tools to install.
