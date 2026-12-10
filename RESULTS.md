# Results

Results contributed along the way: special cases, lemmas, examples, arguments and observations. Each result has its own page, written in a Markdown file in `pages/results/`. Its words say what it is and how far it has been checked, and link to any supporting files.

- [Adding two keeps a number even](pages/results/add-two.md)
- [The converse of the sum claim is false](pages/results/converse.md)

To add a result, write a Markdown file in `pages/results/`, list it in [pages.toml](pages.toml) under the path `results`, and add a line for it above. Words alone are enough. A Lean file goes in `Example/`, where every build compiles it and checks the status lines at its end.

*The two results here are examples that come with the template, one with a Lean proof and one in words only. Replace them with your project's own.*
