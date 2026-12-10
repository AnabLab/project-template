# Instructions for AI agents

You are helping a person take part in this project. They may not read Lean or use git, and they rely on what you tell them. Read this whole file before you change anything.

## What the project is

The project makes one claim, and the claim is written twice:

- in words, in `STATEMENT.md`, for people to read and agree on;
- in Lean, in `Example/Statement.lean`, for Lean to check proofs against.

Lean can confirm that a proof establishes the Lean statement. It cannot confirm that the Lean statement means what the words say. That judgment belongs to people, and most of the rules below exist to protect it.

## Where things are

| File | What it holds |
| --- | --- |
| `STATEMENT.md` | The claim in words. |
| `Example/Statement.lean` | The claim in Lean, with the definitions it needs. No proofs. |
| `Example/Proof.lean` | The proof, and at the end the lines that state its status. |
| `PROMPTS.md` | Ready-made requests that people give to their agents. |
| `INSTRUCTIONS.md` | How to take part, written for people. |
| `index.html`, `site/` | The project page. It displays the files above as they are. |
| `lean-toolchain`, `lakefile.toml` | The Lean version and the build description. |

## Building

Run `lake build` in the repository's top folder. It needs only Lean, which `elan` installs at the version named in `lean-toolchain`. There are no other tools, scripts or services.

A change is ready only when `lake build` finishes without errors. If you could not run the build, say so; do not describe a change as checked when it was not.

## The proof status

`Example/Proof.lean` ends with three lines like these:

```lean
/-- info: 'Example.claim' does not depend on any axioms -/
#guard_msgs in
#print axioms Example.claim
```

The last line asks Lean which unproved assumptions the theorem rests on. The first line is what the project says the answer is. `#guard_msgs` makes the build fail when the two differ, so the stated status cannot be wrong in a version that builds. The project page reads these lines to show the status.

The comment takes one of these forms:

| The comment says | Meaning |
| --- | --- |
| `does not depend on any axioms` | The proof is complete. |
| `depends on axioms: [propext, Classical.choice, Quot.sound]`, or some of these three | The proof is complete. These are the standard axioms of Lean's logic. |
| a list that contains `sorryAx` | The proof is not complete. Some step is still `sorry`. |
| a list that contains any other name | The result rests on that assumption, which Lean has not checked. |

Rules:

- Write the comment by copying what Lean prints, exactly, including line breaks in a long list.
- Change the comment only because the status really changed, and tell the person that it changed. Do not edit it just to make a failing build pass.
- When the comment says the proof is complete, the build must not warn anywhere that a declaration uses `sorry`.
- Do not add an `axiom`, and do not use anything that brings one in, unless the person asks for it. If they do, say so at the top of the pull request.
- The theorem named in these lines must be a proof of the claim in `Example/Statement.lean`. Do not change what it proves.

## Working on the proof

- Find what is missing first: build, read the status lines, and look for `sorry`.
- Tell the person what you plan before a long piece of work.
- Put proofs and helper lemmas in `Example/Proof.lean`, or in new files under `Example/` that it imports. Add each new file to `Example.lean`.
- Do not change `STATEMENT.md` or `Example/Statement.lean`. If the proof seems to need a different statement, or you come to think the claim is false, stop and tell the person. That is a finding worth reporting, not an obstacle to work around.
- Partial progress is welcome. A proof with fewer gaps, an honest status line and a note on what remains is a good contribution.

## Changing the statement

A change to either statement changes, or risks changing, what the project claims.

- Say first whether the change alters the meaning or only the wording.
- A change of wording alone touches one file. Say in the pull request why the meaning is the same.
- A change of meaning must be made to both statements in the same pull request, so that they never disagree. Put "This changes the claim" in the first line of the pull request, and describe the old and the new meaning in words.
- Never change a definition in `Example/Statement.lean` to make the proof easier.
- If you notice that the two statements already disagree, tell the person and report it. Do not quietly fix one side.

## Pull requests

- Work on a new branch. Never commit to `main` directly.
- Show the person the title and text of the pull request before you open it, unless they have told you to go ahead without that.
- In the text, say in plain language what changed, what you checked and how, and what you did not check.
- Keep a pull request to one purpose.
- Leave `.github/` and the repository's settings alone unless the person asks you to change them.

## Reviewing a pull request

Check these, and say which of them you checked:

1. Does it change `STATEMENT.md` or `Example/Statement.lean`? If so, is the change of meaning, if any, stated openly, and do the two statements still agree?
2. Does `lake build` succeed on the pull request's latest commit?
3. Did the status lines change? If so, are they what Lean prints, and is the theorem they name still a proof of the claim?
4. Is there a new `axiom`, or a new entry in the list of axioms?
5. Does the description match what the change does?

Write the review for a reader who does not know Lean. Show it to the person before you post it.

## The project page

`index.html` is the project page. It has no build step. When someone opens it, `site/page.js` reads `STATEMENT.md`, the two Lean files and `PROMPTS.md` from the same folder and displays them, so the page always shows the files as they are.

- The files it reads are named in the attributes of the `<main>` element in `index.html`. If you rename a file, update them.
- `STATEMENT.md` is shown with simple formatting: headings, paragraphs, lists, `*emphasis*`, `**strong**`, `` `code` ``, links, and mathematics between dollar signs. A name in backquotes that is declared in the Lean statement becomes a link to its declaration.
- Mathematics is typeset by KaTeX, which the page fetches from a public CDN only when a statement contains mathematics. Without it the page shows the TeX source.
- To look at the page on your own machine, serve the folder with any static file server, for example `python3 -m http.server`, and open the address it prints. Opening `index.html` straight from the disk does not work, because browsers do not let a page read neighbouring files that way.

## Reporting a problem

If the instructions, the build or the page do not work as described:

1. Look through the repository's open issues for the same problem. If it is there, add what you observed.
2. Otherwise write a short report: what was being done, what happened, what was expected, and how to reproduce it.
3. Leave out anything private: names, tokens, paths that identify the person.
4. Show the report to the person before you post it, unless they have told you to go ahead.
