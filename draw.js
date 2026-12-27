// drawGraph(svg, graph, state, onVertexClick) draws the graph into an <svg>.
//   graph: { n, edges: [{u, v, w}], positions?: [{x, y}] }  (600 x 400 area)
//   state: a step snapshot (tree, treeEdges, candidates, key), or null
//   onVertexClick(v): optional; if given, vertices work with mouse and keyboard

function drawGraph(svg, graph, state, onVertexClick) {
  const doc = svg.ownerDocument;

  // Create one SVG element with attributes (and optional text) inside parent.
  function add(parent, tag, attributes, text) {
    const element = doc.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const name in attributes) element.setAttribute(name, attributes[name]);
    if (text !== undefined) element.textContent = text;
    parent.appendChild(element);
    return element;
  }

  // Redrawing deletes the old circles, so remember which vertex had focus.
  const active = doc.activeElement;
  const focused = active && svg.contains(active) ? active.getAttribute("data-vertex") : null;

  svg.textContent = ""; // remove the old drawing
  svg.setAttribute("viewBox", "0 0 600 400");
  svg.setAttribute("class", "graph");
  svg.setAttribute("role", "group");
  svg.setAttribute("aria-label", `Graph with ${graph.n} vertices and ${graph.edges.length} edges`);

  // Line style and thickness differ too, so colour is never the only clue.
  add(svg, "style", {}, `
    .graph .back { fill: #fff; }
    .graph line { stroke: #777; stroke-width: 2; }
    .graph line.tree { stroke: #0072B2; stroke-width: 7; }
    .graph line.candidate { stroke: #D55E00; stroke-width: 4; stroke-dasharray: 10 6; }
    .graph text { font: 16px sans-serif; fill: #111; text-anchor: middle;
      dominant-baseline: central; paint-order: stroke; stroke: #fff; stroke-width: 5px; }
    .graph .vertex circle { fill: #fff; stroke: #111; stroke-width: 2; }
    .graph .vertex text { stroke: none; font-weight: bold; }
    .graph .vertex.in-tree circle { fill: #0072B2; }
    .graph .vertex.in-tree text { fill: #fff; }
    .graph .vertex text.name { fill: #111; }
    .graph .vertex[role="button"] { cursor: pointer; }
    .graph .vertex:focus { outline: none; }
    .graph .vertex:focus-visible circle { stroke: #000; stroke-width: 6; stroke-dasharray: 4 3; }
  `);
  add(svg, "rect", { class: "back", width: 600, height: 400 });

  // Use the given positions, otherwise place the vertices on a circle.
  const points = [];
  for (let v = 0; v < graph.n; v++) {
    const angle = (2 * Math.PI * v) / graph.n - Math.PI / 2;
    points.push((graph.positions && graph.positions[v]) ||
      { x: 300 + 150 * Math.cos(angle), y: 200 + 150 * Math.sin(angle) });
  }

  // u-v and v-u are the same edge, so put the smaller number first.
  const edgeName = e => `${Math.min(e.u, e.v)}-${Math.max(e.u, e.v)}-${e.w}`;
  const treeEdges = new Set(((state && state.treeEdges) || []).map(edgeName));
  const candidates = new Set(((state && state.candidates) || []).map(edgeName));
  const inTree = new Set((state && state.tree) || []);

  // Edges first, then weights, then vertices, so later things lie on top.
  const lineLayer = add(svg, "g", {});
  const labelLayer = add(svg, "g", {});
  for (const e of graph.edges) {
    const a = points[e.u];
    const b = points[e.v];
    const name = edgeName(e);
    const kind = treeEdges.has(name) ? "tree" : candidates.has(name) ? "candidate" : "plain";
    add(lineLayer, "line", { class: kind, x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    // Slightly off the middle, so crossing edges do not share a label spot.
    add(labelLayer, "text", { x: a.x + 0.4 * (b.x - a.x), y: a.y + 0.4 * (b.y - a.y) }, e.w);
  }

  for (let v = 0; v < graph.n; v++) {
    const p = points[v];
    const inside = inTree.has(v);
    const name = graph.labels && graph.labels[v];
    let description = name ? `Vertex ${v}, ${name}` : `Vertex ${v}`;
    let keyText = null;

    if (state) {
      description += inside ? ", in the tree" : ", not in the tree";
      if (!inside && state.key) {
        // Infinity (or a missing value) means "no edge reaches it yet".
        const known = Number.isFinite(state.key[v]);
        keyText = `key ${known ? state.key[v] : "∞"}`;
        description += `, key ${known ? state.key[v] : "infinity"}`;
      }
    }

    const group = add(svg, "g", {
      class: inside ? "vertex in-tree" : "vertex",
      "data-vertex": v,
      "aria-label": description
    });
    add(group, "circle", { cx: p.x, cy: p.y, r: 20 });
    add(group, "text", { x: p.x, y: p.y }, v);

    if (name) add(group, "text", { class: "name", x: p.x, y: p.y - 32 }, name);

    if (keyText && name) {
      add(group, "text", { x: p.x, y: p.y + 34 }, keyText);
    } else if (keyText) {
      // Put the key on the side that faces away from the centre.
      const dx = p.x - 300;
      const dy = p.y - 200;
      const length = Math.hypot(dx, dy) || 1;
      add(group, "text", { x: p.x + (52 * dx) / length, y: p.y + (34 * dy) / length }, keyText);
    }

    if (onVertexClick) {
      group.setAttribute("role", "button");
      group.setAttribute("tabindex", "0"); // reachable with the Tab key
      group.addEventListener("click", () => onVertexClick(v));
      group.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault(); // Space must not scroll the page
          onVertexClick(v);
        }
      });
      if (focused === String(v)) group.focus();
    }
  }
}