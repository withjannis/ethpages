# ethpages

Definitions, lemmas, theorems, corollaries and examples from the ETH CS
first-semester scripts, with the scripts' numbering and page references.
Static site built with [Zola](https://www.getzola.org/) 0.23, styled with
[LaTeX.css](https://latex.vercel.app/), math by [KaTeX](https://katex.org/),
deployed as a Cloudflare Worker with static assets.

## Layout

```
content/
  _index.md            home page
  dm/_index.md         one section per course (front matter: title, short, source)
  dm/ch2.md            one page per chapter (front matter: title, weight, extra.chapter)
templates/             base, sidebar, home, course, chapter
static/site.{css,js}   layout, item styling, KaTeX setup, sidebar filters
static/vendor/         LaTeX.css 1.14.0, KaTeX 0.19.1 (MIT); text fonts Loggia, STIX Two,
                       Libertinus, Source Serif 4 (OFL)
scripts/lint-math.py   catches LaTeX that Markdown would mangle
```

All content lives in the Markdown files; the sidebar is generated from their
headings.

## Writing items

```markdown
## 2.3 A First Introduction to Propositional Logic

### Definition 2.6 (Equivalence) · p. 19 {#def-2-6}

Two formulas $F$ and $G$ are *equivalent*, $F \equiv G$, if …

### Lemma 2.1 (Basic equivalences) · p. 20 {#lem-2-1}

Statement (set in italics) …

Proof: … (a paragraph starting with "Proof", "Note" or "Remark" ends the italic statement)

#### Some useful rules (2.4.8)

Running text of the script that is not an item.
```

- `##` = section of the script, `###` = item, `####` = remark between items.
- The id prefix sets the kind: `def`, `lem`, `thm`, `cor`, `ex`. Lemmas,
  theorems and corollaries share their number sequence, as in the script.
- `· p. N` is the printed page number in the script.

## Writing math

`$…$` inline, `$$…$$` display (open and close on **one line**). Markdown
runs before KaTeX, so inside math:

| don't            | write instead                         |
|------------------|---------------------------------------|
| `\{ \}`          | `\set{…}`, `\lbrace`, `\rbrace`       |
| `\,` `\;` `\!`   | `\thinspace` `\thickspace` `\negthinspace` |
| `\\`             | `\cr`                                 |
| `\|`             | `\Vert`                               |
| `<`              | `\lt` (`>` is fine; `\gt` also works) |
| `*`              | `\ast`, `\cdot`                       |
| `}_x`, `)_x`     | `}\_x`, `)\_x`                        |

`scripts/lint-math.py` checks all of this and runs in every build.
Macros (defined in `static/site.js`): `\N \Z \Q \R \C`, `\set{…}`,
`\pimp` / `\piff` (the script's proof-step arrows), `\defiff`, `\nmodels`.

## Run locally (macOS)

```sh
brew bundle         # installs zola and python (see Brewfile)
./build.sh serve    # http://127.0.0.1:1111, live reload on save
```

Other commands:

```sh
./build.sh          # lint + build into ./public
./build.sh lint     # only check the math in content/
```

Zola is pinned to the version Homebrew ships (`ZOLA_VERSION` in
`build.sh`, currently 0.23.6); Cloudflare downloads exactly that release.
Zola minor versions break templates (0.23 moved to Tera 2), so after
`brew upgrade zola` the build warns about the mismatch: test locally, then
bump `ZOLA_VERSION` so production follows.

## Deploy

Cloudflare Workers Builds runs `bash ./build.sh` (see `wrangler.toml`).

- `main` → production, `https://ethpages.withjannis.dev`
- any other branch → Preview, `https://<branch>.ethpages.withjannis.dev`
  and `https://<branch>-ethpages.<subdomain>.workers.dev`

`build.sh` sets Zola's `base_url` to the preview URL on non-production
branches (from `WORKERS_CI_BRANCH`).
