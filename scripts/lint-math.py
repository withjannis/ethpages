#!/usr/bin/env python3
"""Catch LaTeX that Markdown would silently mangle before KaTeX sees it.

Zola's Markdown parser knows nothing about $…$, so inside math:
  * a backslash before ASCII punctuation is an escape: \\{ \\} \\, \\; \\| \\\\ lose it
  * `*` and some `_` act as emphasis markers
  * `<` can start an HTML tag
  * a $$ block spread over several lines can turn into lists or headings

Usage: lint-math.py <content-dir>   (exit code 1 on problems)
"""
import re
import sys
from pathlib import Path

FIX = {
    "\\{": "\\lbrace or \\set{…}",
    "\\}": "\\rbrace or \\set{…}",
    "\\,": "\\thinspace",
    "\\;": "\\thickspace",
    "\\!": "\\negthinspace",
    "\\|": "\\Vert",
    "\\\\": "\\cr",
    "\\#": "\\text{\\#} is not possible either — rephrase",
}

MATH = re.compile(r"\$\$(.+?)\$\$|\$(.+?)\$")
CODE = re.compile(r"`[^`]*`")


def check_math(expr):
    problems = []
    i = 0
    while i < len(expr):
        c = expr[i]
        if c == "\\" and i + 1 < len(expr):
            nxt = expr[i + 1]
            if nxt == "_":
                # allowed: escaped underscore, used after punctuation (see below)
                i += 2
                continue
            if not nxt.isalnum() and nxt.isascii() and not nxt.isspace():
                pair = c + nxt
                problems.append(f"'{pair}' (use {FIX.get(pair, 'a macro')})")
                i += 2
                continue
            if nxt.isalpha():
                i += 2
                while i < len(expr) and expr[i].isalpha():
                    i += 1
                continue
        if c == "*":
            problems.append("'*' (use \\ast or \\cdot)")
        elif c == "<":
            problems.append("'<' (use \\lt)")
        elif c == "_" and i > 0 and not expr[i - 1].isalnum():
            problems.append(f"'{expr[i - 1]}_' can start emphasis (write '{expr[i - 1]}\\_')")
        i += 1
    return problems


def lint_file(path):
    errors = []
    text = path.read_text(encoding="utf-8")
    body = text.split("+++", 2)[-1] if text.startswith("+++") else text
    offset = text[: len(text) - len(body)].count("\n")
    in_fence = False
    for no, line in enumerate(body.split("\n"), start=offset + 1):
        if line.lstrip().startswith("```"):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        line = CODE.sub("", line)
        if line.count("$$") % 2:
            errors.append((no, "display math must open and close on one line"))
        for m in MATH.finditer(line):
            for p in check_math(m.group(1) or m.group(2)):
                errors.append((no, p))
    return errors


def main(root):
    total = 0
    for path in sorted(Path(root).rglob("*.md")):
        for no, msg in lint_file(path):
            print(f"{path}:{no}: {msg}")
            total += 1
    if total:
        print(f"lint-math: {total} problem(s)", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "content")
