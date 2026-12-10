/*
 * The project page.
 *
 * There is no build step and nothing to install. When the page is opened, this
 * script reads the repository's own files, named in the attributes of
 * <main id="project"> in index.html, and displays them as they are.
 *
 * Everything read from those files is put on the page as text, never as HTML.
 */
(function () {
  "use strict";

  var root = document.getElementById("project");
  if (!root) return;

  var cfg = {
    statement: root.dataset.statement || "STATEMENT.md",
    leanStatement: root.dataset.leanStatement || "",
    leanProof: root.dataset.leanProof || "",
    theorem: root.dataset.theorem || "",
    prompts: root.dataset.prompts || "PROMPTS.md",
    repository: root.dataset.repository || "",
    branch: root.dataset.branch || "main",
    workflow: root.dataset.workflow || ""
  };

  // Mathematics is typeset by KaTeX. It is fetched only when a statement
  // contains mathematics; without it the TeX source is shown instead.
  var KATEX = {
    css: "https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/katex.min.css",
    cssIntegrity: "sha384-WwGtaC6ywCHxA5cstpj/3+xIZvTez8dq2IcBQaXRkenHZ7FVVq1ZROtURwfbtTlG",
    js: "https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/katex.min.js",
    jsIntegrity: "sha384-a1WQdjRj162i159OYq041X6I4K8NenkrI09LlPmiHg0YOb7CR+wJOraXwK9abpnE"
  };

  var STANDARD_AXIOMS = ["propext", "Classical.choice", "Quot.sound"];

  // ---------------------------------------------------------------- helpers

  function byId(id) { return document.getElementById(id); }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "text") node.textContent = attrs[key];
      else if (key === "class") node.className = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) {
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  function announce(text) {
    var live = byId("announce");
    live.textContent = "";
    setTimeout(function () { live.textContent = text; }, 30);
  }

  // The repository on GitHub, as "owner/name", or "" when it cannot be known.
  function findRepository() {
    if (/^[\w.-]+\/[\w.-]+$/.test(cfg.repository)) return cfg.repository;
    var host = location.hostname.match(/^([\w-]+)\.github\.io$/i);
    if (!host) return "";
    var first = location.pathname.split("/")[1] || "";
    var isFile = /\.html?$/i.test(first);
    return host[1] + "/" + (first && !isFile ? first : host[1] + ".github.io");
  }

  var repository = findRepository();
  var repositoryUrl = repository ? "https://github.com/" + repository : "";

  function onGitHub(kind, path) {
    return repositoryUrl + "/" + kind + "/" + encodeURIComponent(cfg.branch) + "/" +
      path.split("/").map(encodeURIComponent).join("/");
  }

  function read(path) {
    if (!path) return Promise.reject(new Error("no file named"));
    return fetch(path, { cache: "no-cache" }).then(function (response) {
      if (!response.ok) throw new Error(String(response.status));
      return response.text();
    }).then(function (text) { return text.replace(/\r\n?/g, "\n"); });
  }

  // -------------------------------------------- text with simple formatting

  var BLOCK_START = /^\s{0,3}(?:#{1,4}\s|```|~~~|>|\$\$|(?:[-*+]|\d+[.)])\s+\S|(?:-{3,}|\*{3,})\s*$)/;

  // Splits text into blocks: headings, paragraphs, lists, quotations, code,
  // displayed mathematics and rules.
  function parseBlocks(text) {
    var lines = text.replace(/\r\n?/g, "\n").split("\n");
    var out = [];
    var i = 0;
    var m;
    while (i < lines.length) {
      var line = lines[i];
      if (!line.trim()) { i++; continue; }

      if ((m = line.match(/^\s{0,3}(`{3,}|~{3,})\s*([\w-]*)\s*$/))) {
        var fence = m[1];
        var body = [];
        i++;
        while (i < lines.length && lines[i].trim() !== fence) body.push(lines[i++]);
        i++;
        out.push({ type: "code", text: body.join("\n") });
        continue;
      }

      if ((m = line.match(/^\s{0,3}(#{1,4})\s+(.*?)\s*#*\s*$/))) {
        out.push({ type: "heading", level: m[1].length, text: m[2] });
        i++;
        continue;
      }

      if (/^\s{0,3}\$\$/.test(line)) {
        var tex = line.replace(/^\s*\$\$/, "");
        i++;
        if (/\$\$\s*$/.test(tex)) {
          tex = tex.replace(/\$\$\s*$/, "");
        } else {
          while (i < lines.length && !/\$\$\s*$/.test(lines[i])) tex += "\n" + lines[i++];
          if (i < lines.length) tex += "\n" + lines[i++].replace(/\$\$\s*$/, "");
        }
        out.push({ type: "math", tex: tex.trim() });
        continue;
      }

      if (/^\s{0,3}(?:-{3,}|\*{3,})\s*$/.test(line)) {
        out.push({ type: "rule" });
        i++;
        continue;
      }

      if (/^\s{0,3}>/.test(line)) {
        var quoted = [];
        while (i < lines.length && /^\s{0,3}>/.test(lines[i])) quoted.push(lines[i++].replace(/^\s*>\s?/, ""));
        out.push({ type: "quote", text: quoted.join(" ") });
        continue;
      }

      if ((m = line.match(/^\s{0,3}(?:[-*+]|(\d+)[.)])\s+\S/))) {
        var items = [];
        while (i < lines.length) {
          var item = lines[i].match(/^\s{0,3}(?:[-*+]|\d+[.)])\s+(.*)$/);
          if (item) { items.push(item[1]); i++; }
          else if (lines[i].trim() && /^\s+/.test(lines[i])) { items[items.length - 1] += " " + lines[i].trim(); i++; }
          else break;
        }
        out.push({ type: "list", ordered: Boolean(m[1]), items: items });
        continue;
      }

      var paragraph = [lines[i++].trim()];
      while (i < lines.length && lines[i].trim() && !BLOCK_START.test(lines[i])) paragraph.push(lines[i++].trim());
      out.push({ type: "para", text: paragraph.join(" ") });
    }
    return out;
  }

  // Where the mark that closes *emphasis* or **strong** is, or -1.
  function closingMark(text, from, mark) {
    var j = from;
    while ((j = text.indexOf(mark, j)) !== -1) {
      if (mark === "*" && text[j + 1] === "*") { j += 2; continue; }
      if (j > from && !/\s/.test(text[j - 1]) && text[j - 1] !== "\\") return j;
      j += mark.length;
    }
    return -1;
  }

  // Where the dollar sign that closes inline mathematics is, or -1.
  function closingDollar(text, from) {
    var j = from;
    while ((j = text.indexOf("$", j)) !== -1) {
      var escaped = text[j - 1] === "\\";
      if (j > from && !escaped && !/\s/.test(text[j - 1]) && !/\d/.test(text[j + 1] || "")) return j;
      j++;
    }
    return -1;
  }

  // A link is kept only when the browser itself reads it as an ordinary web
  // or mail address; anything else is shown as plain text.
  function safeLink(address) {
    if (!address || /[\u0000- \u007f]/.test(address)) return null;
    var probe = document.createElement("a");
    probe.href = address;
    return /^(https?|mailto):$/.test(probe.protocol) ? probe.href : null;
  }

  function mathNode(tex, display) {
    var node = el("span", { class: display ? "math display" : "math" });
    node.textContent = display ? "$$" + tex + "$$" : "$" + tex + "$";
    node.dataset.tex = tex;
    return node;
  }

  // Adds the formatted form of one run of text to `parent`.
  // `link(name)` may return the address of a Lean declaration with that name.
  function inline(parent, text, link) {
    var plain = "";
    function flush() {
      if (plain) parent.appendChild(document.createTextNode(plain));
      plain = "";
    }
    var i = 0;
    while (i < text.length) {
      var c = text[i];
      var end;

      if (c === "\\" && /[\\`*_{}\[\]()#+\-.!$>]/.test(text[i + 1] || "")) {
        plain += text[i + 1];
        i += 2;
        continue;
      }

      if (c === "`") {
        var ticks = text.slice(i).match(/^`+/)[0];
        end = text.indexOf(ticks, i + ticks.length);
        if (end !== -1) {
          flush();
          var name = text.slice(i + ticks.length, end).trim();
          var code = el("code", { text: name });
          var target = link ? link(name) : null;
          parent.appendChild(target ? el("a", { class: "lean-ref", href: target, title: "Show this declaration in the Lean statement" }, [code]) : code);
          i = end + ticks.length;
          continue;
        }
      }

      if (c === "$" && text[i + 1] !== "$" && !/\s/.test(text[i + 1] || " ")) {
        end = closingDollar(text, i + 1);
        if (end !== -1) {
          // Punctuation next to a formula stays on the same line as the formula.
          var lead = (plain.match(/[(\[\u2018\u201C]+$/) || [""])[0];
          var tail = (text.slice(end + 1).match(/^[.,;:!?)\]\u2019\u201D]+/) || [""])[0];
          plain = plain.slice(0, plain.length - lead.length);
          flush();
          var math = mathNode(text.slice(i + 1, end), false);
          parent.appendChild(lead || tail ? el("span", { class: "nowrap" }, [lead, math, tail]) : math);
          i = end + 1 + tail.length;
          continue;
        }
      }

      if (c === "*") {
        var mark = text[i + 1] === "*" ? "**" : "*";
        if (!/\s/.test(text[i + mark.length] || " ")) {
          end = closingMark(text, i + mark.length, mark);
          if (end !== -1) {
            flush();
            var emphasis = el(mark === "**" ? "strong" : "em");
            inline(emphasis, text.slice(i + mark.length, end), link);
            parent.appendChild(emphasis);
            i = end + mark.length;
            continue;
          }
        }
      }

      if (c === "[") {
        var close = text.indexOf("](", i);
        var stop = close === -1 ? -1 : text.indexOf(")", close);
        if (stop !== -1 && text.slice(i + 1, close).indexOf("[") === -1) {
          var address = safeLink(text.slice(close + 2, stop).trim());
          if (address) {
            flush();
            var anchor = el("a", { href: address, rel: "noopener" });
            inline(anchor, text.slice(i + 1, close), null);
            parent.appendChild(anchor);
            i = stop + 1;
            continue;
          }
        }
      }

      plain += c;
      i++;
    }
    flush();
  }

  // Shows blocks in `container`. Headings are shifted so that "## x" in the
  // file sits below the page's own headings.
  function showBlocks(container, blocks, link) {
    clear(container);
    blocks.forEach(function (block) {
      var node;
      if (block.type === "heading") {
        node = el("h" + Math.min(block.level + 2, 5));
        inline(node, block.text, link);
      } else if (block.type === "para") {
        node = el("p");
        inline(node, block.text, link);
      } else if (block.type === "quote") {
        node = el("blockquote");
        inline(node, block.text, link);
      } else if (block.type === "list") {
        node = el(block.ordered ? "ol" : "ul");
        block.items.forEach(function (item) {
          var li = el("li");
          inline(li, item, link);
          node.appendChild(li);
        });
      } else if (block.type === "code") {
        node = el("pre", {}, [el("code", { text: block.text })]);
      } else if (block.type === "math") {
        node = mathNode(block.tex, true);
      } else {
        node = el("hr");
      }
      container.appendChild(node);
    });
    typeset(container);
  }

  var katexLoading = null;

  function loadKatex() {
    if (!katexLoading) {
      katexLoading = new Promise(function (resolve, reject) {
        document.head.appendChild(el("link", {
          rel: "stylesheet", href: KATEX.css, integrity: KATEX.cssIntegrity, crossorigin: "anonymous"
        }));
        var script = el("script", { src: KATEX.js, integrity: KATEX.jsIntegrity, crossorigin: "anonymous" });
        script.onload = function () { if (window.katex) resolve(window.katex); else reject(new Error("KaTeX")); };
        script.onerror = function () { reject(new Error("KaTeX")); };
        document.head.appendChild(script);
      });
    }
    return katexLoading;
  }

  function typeset(container) {
    if (!container.querySelector(".math:not(.done)")) return;
    loadKatex().then(function (katex) {
      Array.prototype.forEach.call(container.querySelectorAll(".math:not(.done)"), function (node) {
        try {
          katex.render(node.dataset.tex, node, {
            displayMode: node.classList.contains("display"),
            throwOnError: false
          });
          node.classList.add("done");
        } catch (problem) { /* the TeX source stays on the page */ }
      });
    }).catch(function () { /* no KaTeX: the TeX source stays on the page */ });
  }

  // ------------------------------------------------------------ Lean source

  var KEYWORDS = {};
  ("abbrev at axiom by calc class decreasing_by def deriving do else end example extends from fun have if " +
   "import in inductive instance lemma let local match mutual namespace noncomputable opaque open private " +
   "protected public scoped section set_option show structure termination_by then theorem universe variable " +
   "where with").split(" ").forEach(function (word) { KEYWORDS[word] = true; });

  var WORD = /[\p{L}_][\p{L}\p{N}_'.!?]*/uy;
  var COMMAND = /#[a-z_]+/y;

  // Splits Lean source into comments, strings, keywords and the rest. This is
  // only as careful as display needs; Lean itself is the judge of the code.
  function leanTokens(source) {
    var out = [];
    var plain = "";
    var i = 0;
    var n = source.length;
    function push(type, text) {
      if (plain) out.push({ type: "plain", text: plain });
      plain = "";
      out.push({ type: type, text: text });
    }
    while (i < n) {
      var start = i;
      if (source.startsWith("/-", i)) {
        var depth = 0;
        do {
          if (source.startsWith("/-", i)) { depth++; i += 2; }
          else if (source.startsWith("-/", i)) { depth--; i += 2; }
          else i++;
        } while (depth > 0 && i < n);
        var comment = source.slice(start, i);
        push(/^\/-[-!]/.test(comment) ? "doc" : "comment", comment);
        continue;
      }
      if (source.startsWith("--", i)) {
        while (i < n && source[i] !== "\n") i++;
        push("comment", source.slice(start, i));
        continue;
      }
      if (source[i] === "\"") {
        i++;
        while (i < n && source[i] !== "\"") i += source[i] === "\\" ? 2 : 1;
        i = Math.min(i + 1, n);
        push("string", source.slice(start, i));
        continue;
      }
      COMMAND.lastIndex = i;
      var command = COMMAND.exec(source);
      if (command) {
        i += command[0].length;
        push("command", command[0]);
        continue;
      }
      WORD.lastIndex = i;
      var word = WORD.exec(source);
      if (word) {
        i += word[0].length;
        if (word[0] === "sorry") push("sorry", word[0]);
        else if (KEYWORDS[word[0]] === true) push("keyword", word[0]);
        else plain += word[0];
        continue;
      }
      plain += source[i++];
    }
    if (plain) out.push({ type: "plain", text: plain });
    return out;
  }

  // Shows Lean source in a <pre>, one element per line. With `prefix`, line n
  // gets the id prefix + n so that it can be linked to.
  function showLean(pre, source, prefix) {
    clear(pre);
    var code = el("code");
    var number = 0;
    var line;
    function newLine() {
      number++;
      line = el("span", { class: "line" });
      if (prefix) line.id = prefix + number;
      code.appendChild(line);
    }
    newLine();
    leanTokens(source.replace(/\n+$/, "")).forEach(function (token) {
      token.text.split("\n").forEach(function (part, k) {
        if (k > 0) {
          line.appendChild(document.createTextNode("\n"));
          newLine();
        }
        if (!part) return;
        line.appendChild(token.type === "plain"
          ? document.createTextNode(part)
          : el("span", { class: "tok-" + token.type, text: part }));
      });
    });
    line.appendChild(document.createTextNode("\n"));
    pre.appendChild(code);
  }

  // Lean source with comments and strings blanked out, line structure kept.
  function leanCode(source) {
    return leanTokens(source).map(function (token) {
      var hidden = token.type === "comment" || token.type === "doc" || token.type === "string";
      return hidden ? token.text.replace(/[^\n]/g, " ") : token.text;
    }).join("");
  }

  var DECLARATION = /^\s*(?:@\[[^\]]*\]\s*)*(?:(?:private|protected|public|noncomputable|partial|unsafe|nonrec)\s+)*(?:def|theorem|lemma|abbrev|structure|class|inductive|instance|axiom|opaque)\s+([^\s:({\[⦃]+)/;

  // The declarations in a Lean file: name -> line number. Both the full name
  // (with namespaces) and the short one are listed.
  function leanDeclarations(source) {
    var lines = {};
    var scope = [];
    leanCode(source).split("\n").forEach(function (text, k) {
      var m;
      if ((m = text.match(/^\s*namespace\s+(\S+)/))) scope.push(m[1]);
      else if (/^\s*(?:section|mutual)\b/.test(text)) scope.push("");
      else if (/^\s*end\b/.test(text)) scope.pop();
      else if ((m = text.match(DECLARATION))) {
        var full = scope.filter(Boolean).concat(m[1]).join(".");
        if (!Object.prototype.hasOwnProperty.call(lines, full)) lines[full] = k + 1;
        if (!Object.prototype.hasOwnProperty.call(lines, m[1])) lines[m[1]] = k + 1;
      }
    });
    return lines;
  }

  function lineOf(declarations, name) {
    return Object.prototype.hasOwnProperty.call(declarations, name) ? declarations[name] : 0;
  }

  // -------------------------------------------------------------- the status

  // Reads the status lines for `theorem` from the proof file:
  //
  //   /-- info: 'Name' does not depend on any axioms -/
  //   #guard_msgs in
  //   #print axioms Name
  //
  // Only this exact form counts, because only this form is one that Lean
  // checks in full. Returns null when the file has no such lines.
  function readStatus(source, theorem) {
    var tokens = leanTokens(source);
    var found = [];
    var offset = 0;
    tokens.forEach(function (token, i) {
      var at = offset;
      offset += token.text.length;
      if (token.type !== "doc" || token.text.indexOf("/--") !== 0) return;
      var after = "";
      for (var j = i + 1; j < tokens.length && tokens[j].type !== "doc" && tokens[j].type !== "comment"; j++) after += tokens[j].text;
      var command = after.match(/^\s*#guard_msgs\s+in\s+#print\s+axioms\s+(\S+)/);
      if (!command) return;
      var said = token.text.replace(/^\/--/, "").replace(/-\/$/, "").replace(/\s+/g, " ").trim();
      var message = said.match(/^info: '(.+)' (?:does not depend on any axioms|depends on axioms: \[([^\]]*)\])$/);
      found.push({
        name: message ? message[1] : command[1],
        asked: command[1],
        axioms: !message ? null : (message[2] || "").split(",").map(function (a) { return a.trim(); }).filter(Boolean),
        quote: source.slice(at, at + token.text.length + command[0].length)
      });
    });
    if (!theorem) return null;
    var short = theorem.split(".").pop();
    return found.filter(function (f) { return f.name === theorem; })[0] ||
      found.filter(function (f) { return f.asked === theorem || f.asked === short; })[0] || null;
  }

  // What the status lines amount to, in words.
  function describeStatus(status) {
    if (!cfg.theorem) {
      return {
        kind: "open",
        label: "Statement only",
        summary: "The project states its target in Lean. No proof theorem is claimed here."
      };
    }
    if (!status) {
      return {
        kind: "unknown",
        label: "No stated status",
        summary: "The proof file has no status lines for " + (cfg.theorem || "a theorem") +
          ", so this page cannot say how far the proof has got. AGENTS.md describes the lines to add."
      };
    }
    if (!status.axioms) {
      return {
        kind: "unknown",
        label: "Status not readable",
        summary: "The proof file has status lines, but not in a form this page understands. They are quoted below."
      };
    }
    var open = status.axioms.indexOf("sorryAx") !== -1;
    var added = status.axioms.filter(function (a) { return a !== "sorryAx" && STANDARD_AXIOMS.indexOf(a) === -1; });
    var assumes = added.length ? " It assumes, without proof: " + added.join(", ") + "." : "";
    if (open) {
      return {
        kind: "open",
        label: "Not yet proved",
        summary: "The statement is written in Lean, but its proof is incomplete: at least one step is still marked “sorry”." + assumes
      };
    }
    if (added.length) {
      return {
        kind: "assumed",
        label: "Proved from added assumptions",
        summary: "Lean has checked the proof, but the proof takes for granted something Lean has not checked." + assumes
      };
    }
    return {
      kind: "proved",
      label: "Proved",
      summary: "Lean has checked a complete proof of the Lean statement. " + (status.axioms.length
        ? "It uses only standard axioms of Lean's logic: " + status.axioms.join(", ") + "."
        : "It rests on no axioms.")
    };
  }

  var MARKS = { proved: "✓", open: "○", assumed: "!", unknown: "?" };

  // The opening lines of the theorem, up to where its proof begins.
  function theoremHeader(source, theorem) {
    if (!theorem) return "";
    var declarations = leanDeclarations(source);
    var at = lineOf(declarations, theorem) || lineOf(declarations, theorem.split(".").pop());
    if (!at) return "";
    var lines = source.split("\n");
    var code = leanCode(source).split("\n");
    var out = [];
    for (var k = at - 1; k < lines.length && out.length < 8; k++) {
      var cut = code[k].indexOf(":=");
      if (cut !== -1) {
        out.push(lines[k].slice(0, cut).replace(/\s+$/, ""));
        break;
      }
      out.push(lines[k]);
    }
    return out.join("\n").replace(/\n+$/, "");
  }

  function plainLean(source) {
    var pre = el("pre", { class: "lean plain" });
    showLean(pre, source, "");
    return pre;
  }

  function showStatus(source, problem) {
    var body = byId("status-body");
    var headline = byId("headline-status");
    clear(body);
    clear(headline);

    if (source === null) {
      body.appendChild(el("div", { class: "status-card unknown" }, [
        el("p", { class: "status-label" }, [el("span", { "aria-hidden": "true", text: MARKS.unknown }), "Status not available"]),
        el("p", { class: "status-summary", text: "The proof file " + (cfg.leanProof || "(none named)") + " could not be read" + (problem ? " (" + problem + ")" : "") + "." })
      ]));
      return "unknown";
    }

    var status = readStatus(source, cfg.theorem);
    var said = describeStatus(status);
    var card = el("div", { class: "status-card " + said.kind }, [
      el("p", { class: "status-label" }, [el("span", { "aria-hidden": "true", text: MARKS[said.kind] }), said.label]),
      el("p", { class: "status-summary", text: said.summary })
    ]);

    var details = el("dl");
    var header = theoremHeader(source, status ? status.name : cfg.theorem);
    if (header) {
      details.appendChild(el("dt", { text: "The theorem" }));
      details.appendChild(el("dd", {}, [plainLean(header)]));
    }
    if (status) {
      details.appendChild(el("dt", { text: "Its stated status" }));
      details.appendChild(el("dd", {}, [plainLean(status.quote)]));
    }
    if (details.firstChild) card.appendChild(details);

    var note = el("p", { class: "status-note" }, ["Quoted from "]);
    note.appendChild(el("a", { href: repository ? onGitHub("blob", cfg.leanProof) : cfg.leanProof, text: cfg.leanProof }));
    note.appendChild(document.createTextNode(status
      ? ". Whenever the project is built, Lean compares the first of the status lines with what it finds itself, and the build fails if they differ."
      : "."));
    card.appendChild(note);

    if (repository && /^[\w.-]+\.ya?ml$/.test(cfg.workflow)) {
      var runs = repositoryUrl + "/actions/workflows/" + cfg.workflow;
      var build = el("p", { class: "status-note" }, ["Latest build of " + cfg.branch + ": "]);
      build.appendChild(el("a", { href: runs + "?query=branch%3A" + encodeURIComponent(cfg.branch) }, [
        el("img", { src: runs + "/badge.svg?branch=" + encodeURIComponent(cfg.branch), alt: "build result", height: "20" })
      ]));
      card.appendChild(build);
    }

    body.appendChild(card);
    headline.appendChild(document.createTextNode("Proof status: "));
    headline.appendChild(el("a", { href: "#status", text: said.label }));
    return said.kind;
  }

  // ------------------------------------------------------------ the requests

  var requests = [];
  var NEW_TEXT = "{new-statement}";

  // PROMPTS.md: each "## Title" starts a request; the paragraphs under it
  // describe it and the code block is the text to give to an agent.
  function readRequests(text) {
    var out = [];
    var current = null;
    parseBlocks(text).forEach(function (block) {
      if (block.type === "heading" && block.level === 2) {
        current = { title: block.text, about: [], text: "" };
        out.push(current);
      } else if (!current) {
        return;
      } else if (block.type === "code" && !current.text) {
        current.text = block.text;
      } else if (block.type === "para") {
        current.about.push(block.text);
      }
    });
    return out.filter(function (request) { return request.text; });
  }

  function fillIn(text) {
    return text.split("{repository}").join(repositoryUrl || "[address of this repository]");
  }

  // Shows a request, marking the parts in [square brackets] to be filled in.
  function showRequestText(pre, text) {
    clear(pre);
    text.split(/(\[[^\]\n]+\])/).forEach(function (part, k) {
      if (!part) return;
      pre.appendChild(k % 2 ? el("span", { class: "fill", text: part }) : document.createTextNode(part));
    });
  }

  function copyText(text, button, done) {
    function finished(ok) {
      var before = button.textContent;
      button.textContent = ok ? "Copied" : "Copy failed";
      announce(ok ? done : "Copying did not work. Select the text and copy it by hand.");
      setTimeout(function () { button.textContent = before; }, 2000);
    }
    function byHand() {
      var area = el("textarea", { class: "visually-hidden", "aria-hidden": "true" });
      area.value = text;
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (problem) { ok = false; }
      document.body.removeChild(area);
      finished(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { finished(true); }, byHand);
    } else {
      byHand();
    }
  }

  function showRequests(text, problem) {
    var list = byId("prompt-list");
    clear(list);
    if (text === null) {
      list.appendChild(el("p", { class: "notice", text: "The requests in " + cfg.prompts + " could not be read" + (problem ? " (" + problem + ")" : "") + "." }));
      return;
    }
    requests = readRequests(text);
    requests.forEach(function (request) {
      var filled = fillIn(request.text);
      var edits = filled.indexOf(NEW_TEXT) !== -1;
      var shown = filled.split(NEW_TEXT).join("[your new text]");
      var button = el("button", { type: "button", text: edits ? "Write the new text" : "Copy" });
      button.addEventListener("click", function () {
        if (edits) openEditor();
        else copyText(filled, button, "Copied the request “" + request.title + "”.");
      });
      var pre = el("pre", { class: "prompt-text" });
      showRequestText(pre, shown);
      var card = el("article", { class: "prompt" }, [
        el("div", { class: "prompt-head" }, [el("h3", { text: request.title }), button])
      ]);
      request.about.forEach(function (paragraph) {
        var p = el("p", { class: "prompt-about" });
        inline(p, paragraph, null);
        card.appendChild(p);
      });
      card.appendChild(el("details", {}, [el("summary", { text: "Read the request" }), pre]));
      list.appendChild(card);
    });
  }

  // ------------------------------------------------- the statement in words

  var statementText = null;
  var declarations = {};

  function leanLink(name) {
    var line = lineOf(declarations, name);
    return line ? "#lean-" + line : null;
  }

  // The statement as shown: its first "# Title" is the page's title, so the
  // pane leaves it out unless a draft is being previewed.
  function showWords(text, preview) {
    var blocks = parseBlocks(text);
    var first = blocks[0];
    var titled = first && first.type === "heading" && first.level === 1;
    if (!preview) {
      if (titled) {
        var title = el("span");
        inline(title, first.text, null);
        clear(byId("title"));
        byId("title").appendChild(title);
        document.title = title.textContent;
        typeset(byId("title"));
      }
      showBlocks(byId("words"), titled ? blocks.slice(1) : blocks, leanLink);
    } else {
      showBlocks(byId("words"), blocks, leanLink);
    }
  }

  var previewTimer = null;

  function openEditor() {
    if (statementText === null) return;
    var editor = byId("editor");
    var draft = byId("draft");
    if (editor.hidden) {
      draft.value = statementText;
      editor.hidden = false;
      byId("preview-banner").hidden = false;
      byId("edit-open").hidden = true;
      byId("edit-note").textContent = "";
      showWords(draft.value, true);
    }
    editor.scrollIntoView({ block: "nearest" });
    draft.focus();
  }

  function closeEditor() {
    byId("editor").hidden = true;
    byId("preview-banner").hidden = true;
    byId("edit-open").hidden = false;
    showWords(statementText, false);
    byId("edit-open").focus();
  }

  function copyEditRequest() {
    var draft = byId("draft").value.replace(/\r\n?/g, "\n").replace(/\s+$/, "") + "\n";
    var note = byId("edit-note");
    if (draft === statementText.replace(/\s+$/, "") + "\n") {
      note.textContent = "You have not changed the text yet.";
      return;
    }
    var template = requests.filter(function (request) { return request.text.indexOf(NEW_TEXT) !== -1; })[0];
    var text = template
      ? fillIn(template.text).split(NEW_TEXT).join(draft.replace(/\n$/, ""))
      : "In " + (repositoryUrl || "[address of this repository]") + ", read AGENTS.md and follow it.\n\n" +
        "I want " + cfg.statement + " to read exactly as written below. Tell me whether this changes the meaning of the claim, and show me the pull request text before you open it.\n\n" +
        "----------\n" + draft + "----------";
    copyText(text, byId("edit-copy"), "Copied the request with your version of the statement.");
    note.textContent = "Paste the request to your AI agent. It will tell you whether the meaning changes and propose the change as a pull request.";
  }

  function wireEditor() {
    byId("edit-open").addEventListener("click", openEditor);
    byId("edit-close").addEventListener("click", closeEditor);
    byId("edit-copy").addEventListener("click", copyEditRequest);
    byId("draft").addEventListener("input", function () {
      clearTimeout(previewTimer);
      previewTimer = setTimeout(function () { showWords(byId("draft").value, true); }, 250);
    });
  }

  // ------------------------------------------------------------- the page

  function showLinks() {
    var footer = byId("footer-links");
    if (repository) {
      var line = byId("repository-line");
      line.appendChild(el("a", { href: repositoryUrl, text: repository }));
      line.appendChild(document.createTextNode(" on GitHub"));
      byId("words-link").href = onGitHub("blob", cfg.statement);
      byId("lean-link").href = onGitHub("blob", cfg.leanStatement);
      var edit = byId("edit-github");
      edit.href = onGitHub("edit", cfg.statement);
      edit.hidden = false;
      Array.prototype.forEach.call(footer.querySelectorAll("a"), function (a) {
        a.href = onGitHub("blob", a.getAttribute("href"));
      });
      footer.appendChild(el("a", { href: repositoryUrl + "/pulls", text: "Proposed changes" }));
      footer.appendChild(el("a", { href: repositoryUrl + "/issues", text: "Issues and research discussions" }));
    }
    byId("words-link").textContent = cfg.statement;
    byId("lean-link").textContent = cfg.leanStatement;
  }

  function settle(promise) {
    return promise.then(
      function (text) { return { text: text, problem: "" }; },
      function (problem) { return { text: null, problem: problem && problem.message ? problem.message : "" }; }
    );
  }

  function start() {
    showLinks();
    wireEditor();

    if (location.protocol === "file:") {
      var notice = byId("load-problem");
      notice.hidden = false;
      notice.textContent = "This page was opened straight from the disk, and browsers do not let it read the project's files that way. In the project's folder, run “python3 -m http.server” and open the address it prints.";
      byId("edit-open").hidden = true;
      return;
    }

    Promise.all([
      settle(read(cfg.statement)),
      settle(read(cfg.leanStatement)),
      settle(read(cfg.leanProof)),
      settle(read(cfg.prompts))
    ]).then(function (files) {
      var words = files[0];
      var lean = files[1];
      var proof = files[2];
      var prompts = files[3];

      if (lean.text === null) {
        byId("lean").textContent = "Could not read " + (cfg.leanStatement || "the Lean statement") + (lean.problem ? " (" + lean.problem + ")" : "") + ".";
      } else {
        declarations = leanDeclarations(lean.text);
        showLean(byId("lean"), lean.text, "lean-");
      }

      if (words.text === null) {
        byId("words").textContent = "Could not read " + cfg.statement + (words.problem ? " (" + words.problem + ")" : "") + ".";
        byId("edit-open").hidden = true;
      } else {
        statementText = words.text;
        showWords(statementText, false);
      }

      showStatus(proof.text, proof.problem);
      showRequests(prompts.text, prompts.problem);

      // A link to a Lean line that was in the address before the lines existed.
      if (/^#lean-\d+$/.test(location.hash)) {
        var hash = location.hash;
        location.hash = "";
        location.hash = hash;
      }
    });
  }

  start();
})();
