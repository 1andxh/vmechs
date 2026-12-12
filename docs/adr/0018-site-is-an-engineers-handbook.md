# 0018. The site is set as an engineer's handbook

## Status

Accepted. Changes the look that ADRs 0015 and 0016 set; their content decisions stand (part colours, no 3D model on the homepage, the moving headline, the four posters' content).

## Context

The maintainer asked for a more premium and intuitive look, mostly for engineering students, across the whole site. Only the moving headline ("How things move.", a gear for the "o" and a piston for the full stop) had to stay; the warm paper, the palette and the layout were open. Four directions were sketched: a lecture-hall chalkboard, an engineer's handbook, a collider-style event display and registered geometry plates. The maintainer chose the handbook.

## Decision

- The site looks like an engineer's reference handbook: cool paper white (`--bg: #f6f6f2`), near-black ink (`--ink: #141414`), heavy 3px rules under the running head and section heads, and one red (`--tab: #c8202f`) for the thumb-index tabs, the headline's gear and the "Newest" tag.
- The homepage has, in order: the running head with the counts; the moving headline across the page; the lede and one action that opens the newest page; a framed formula box with each open simple machine's ideal mechanical advantage; "Open now" as a ruled table; the four chapters (Car, Clocks and watches, Simple machines, Mechanisms); the accuracy promise; the footer.
- Red thumb tabs run down the page's right edge, one per chapter, and jump to it. The tab of the chapter on screen turns ink-black. On phones the tabs fold into a strip at the top.
- Archivo stays the only typeface (ADR 0008), wide for display.
- Part colours are unchanged (ADR 0015).

- Every page but a lesson sits in one shared frame, `Handbook.svelte`: the running head, the page, the footer and the thumb tabs. A section page marks its machine's tab.
- Section pages set each family as a ruled table, numbered in teaching order, with each formula in a 2px frame. About sets each section's heading beside its text, under a heavy rule. The 404 page has the same frame.
- A lesson keeps its calm stage (one visual, one sentence, one control) and gets no thumb tabs. Its bar carries the heavy rule, its buttons are square ink-framed, and its sheet, its section heads and its formulas follow the handbook.
- The lessons' orange `--accent` stays: it marks a highlighted word that isn't a part, and the current step. Red would sit too close to `--part-red`, so the two meanings could be confused.
- The 3D scenes paint the new paper (`PAPER` in `src/lib/mechanisms/palette.ts`), so the stage doesn't show as a different rectangle.

## Consequences

- The covers in `static/covers/` keep the old warm paper behind the scene. They read fine as cropped thumbnails, but re-exporting them on the new paper would match better.
