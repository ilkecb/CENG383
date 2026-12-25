# CENG383 – Prim's Algorithm Teaching App: Shared Rules

We are a pair working in separate AI chats. Follow these rules.
The attached assignment handout is the final authority.

## Tech
- Plain HTML, CSS, JavaScript. No framework, no build step, no ES modules.
- The app must open by double-clicking index.html (Chrome, Windows 11).
- Test mode: node prim.js tests/T1.txt

## Files and owners
- prim.js       (Irmak) prim() and step recorder
- stepper.js    (Irmak) step-by-step screen, code highlighting
- learner.js    (Irmak) learner-driven mode
- stages456.js  (Irmak) teaching stages 4-6 and checks
- tests/        (Irmak) T1-T10 inputs and outputs, our own tests
- input.js      (İlke) parseGraph, binary heap
- cli.js        (İlke) test mode, called from prim.js
- index.html    (İlke) page structure
- draw.js       (İlke) graph drawing, graph editor
- stages123.js  (İlke) teaching stages 1-3 and checks
- style.css     (İlke) keyboard-friendly, colour-blind-safe
- README.md     (both)
prim.js loads input.js in Node with require, and in the browser
with a <script> tag placed before prim.js.

## Interface between prim.js and the UI
- parseGraph(text) -> { n, edges: [{u, v, w}] }
- prim(graph, start = 0, record = false)
  -> { weight, edgeCount, connected, treeEdges, steps }
- Each step is a snapshot (copies, not references):
  { type: "start" | "add" | "relax" | "stale" | "done",
    vertex, tree: [v], treeEdges: [{u, v, w}],
    candidates: [{u, v, w}], key: [], parent: [],
    pq: [{key, v}], lines: ["tag"] }
- Code lines are marked with comments like // @add. The UI shows
  prim.toString() and highlights the tags listed in step.lines.
- prim.js works both in Node and in a <script> tag.

## Algorithm rules
- Vertices are 0..n-1. The graph is undirected.
- Use our own binary heap with (key, vertex) pairs and skip stale entries.
- Update a key only if the new weight is strictly smaller.
- Ties in the heap: smaller vertex number first.
- Learner mode: every vertex with the minimum key is a correct pick.
- Disconnected graph: continue from the next unvisited vertex (forest).
- Never record steps in test mode (T10 must finish under 5 s).
- Output format, exactly (two spaces between parts):
  weight 24  edges 6  connected yes

## Shared functions
- MinHeap (input.js, B): new MinHeap(), push(key, v),
  pop() -> {key, v}, size, items() -> sorted copy
- drawGraph(svg, graph, state, onVertexClick) (draw.js, İlke)
  Vertices must also be selectable with the keyboard.

## Working rules for the AI
- Do one small task at a time. Change only what we ask.
- Do not change the interface or another owner's file. Ask us first.
- Explain new code simply; we must defend every line in an oral check.
- No copied outside code.
- Teaching text: simple English for a beginner. We check it against
  the lecture notes.

## Process
- git pull before starting; commit small changes; push when done.
- Add each prompt that changed the project to the shared log sheet
  (exact text, member name, chat link).