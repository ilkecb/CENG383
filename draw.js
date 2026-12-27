// drawGraph(svg, graph, state, onVertexClick) draws the graph into an <svg>.
//   graph: { n, edges: [{u, v, w}], positions?: [{x, y}] }  (600 x 400 area)
//   state: a step snapshot (tree, treeEdges, candidates, key), or null
//   onVertexClick(v): optional; if given, vertices work with mouse and keyboard

// Icons for the named shelters; any other vertex gets a house.
const VERTEX_ICONS = {
  Healer: "🌿", Hospital: "🏥", Market: "🛒", School: "🏫",
  Depot: "📦", Tower: "📡", Garage: "🔧",
  Farm: "🌽", Library: "📚", Station: "⛽"
};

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
    .graph .back { fill: #262b1a; }
    .graph line { stroke: #9C8660; stroke-width: 2; }
    .graph line.tree { stroke: #B8E62E; stroke-width: 8; }
    .graph line.candidate { stroke: #C77DFF; stroke-width: 4; stroke-dasharray: 10 6; }
    .graph text { font: 16px sans-serif; fill: #f3f1d8; text-anchor: middle;
      dominant-baseline: central; paint-order: stroke; stroke: #262b1a; stroke-width: 5px; }
    .graph .vertex circle { fill: #e8e5c4; stroke: #a9b97c; stroke-width: 2; }
    .graph .vertex text { stroke: none; fill: #16201a; font-weight: bold; }
    .graph .vertex.in-tree circle { fill: #B8E62E; stroke: #f3f1d8; stroke-width: 6; }
    .graph .vertex.in-tree text { fill: #0b1a22; }
    .graph .vertex text.name { fill: #f3f1d8; stroke: #262b1a; }
    .graph .vertex.in-tree text.name { fill: #f3f1d8; }
    .graph .vertex text.icon { font-size: 18px; }
    .graph .walker { font-size: 30px; stroke: none; pointer-events: none; }
    .graph .vertex[role="button"] { cursor: pointer; }
    .graph .vertex:focus { outline: none; }
    .graph .vertex circle.ring { fill: none; stroke: none; }
    .graph .vertex:focus-visible circle.ring { stroke: #fff27a; stroke-width: 3; stroke-dasharray: 4 3; }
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
    add(group, "circle", { cx: p.x, cy: p.y, r: 24 });
    add(group, "circle", { class: "ring", cx: p.x, cy: p.y, r: 30 }); // keyboard focus
    // Icon in the upper half, number in the lower half.
    add(group, "text", { class: "icon", x: p.x, y: p.y - 8, "aria-hidden": "true" },
      VERTEX_ICONS[name] || "🏠");
    add(group, "text", { x: p.x, y: p.y + 11 }, v);

    if (name) add(group, "text", { class: "name", x: p.x, y: p.y - 32 }, name);

    if (keyText && name) {
      add(group, "text", { class: "name", x: p.x, y: p.y + 40 }, keyText);
    } else if (keyText) {
      // Put the key on the side that faces away from the centre.
      const dx = p.x - 300;
      const dy = p.y - 200;
      const length = Math.hypot(dx, dy) || 1;
      add(group, "text", { x: p.x + (56 * dx) / length, y: p.y + (40 * dy) / length, class: "name" }, keyText);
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

  walkHealer();

  // If exactly one tree edge is new since the last drawing, the healer walks
  // along it. prim() and learner mode store the tree end in u, the new end in v.
  function walkHealer() {
    // state.tree is missing when the learner just picks edges (stages 2 and 3).
    if (!state || !state.tree) return;

    const before = svg.drawnTreeEdges; // remembered on this <svg>
    svg.drawnTreeEdges = treeEdges;
    if (!before) return; // first drawing: nothing is "new"

    const added = state.treeEdges.filter(e => !before.has(edgeName(e)));
    if (added.length !== 1) return;
    if (doc.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const from = points[added[0].u];
    const to = points[added[0].v];
    const healer = add(svg, "text", { class: "walker", "aria-hidden": "true" }, "🧑‍⚕️");
    const walk = healer.animate(
      [{ transform: `translate(${from.x}px, ${from.y}px)` },
       { transform: `translate(${to.x}px, ${to.y}px)` }],
      { duration: 1000, easing: "ease-in-out", fill: "both" });
    walk.onfinish = () => healer.remove();
  }
}

// ---------- Graph Editor ----------
// The learner builds a graph and then runs Prim's algorithm on it.
// Use: showGraphEditor(container)

function showGraphEditor(container) {
  container.innerHTML = `
    <div class="editor">
      <h3>Graph editor</h3>
      <p class="editor-message" aria-live="polite"></p>
      <svg></svg>
    </div>`;

  const find = selector => container.querySelector(selector);
  const svg = find("svg");

  // Same format as parseGraph(), so prim() can use it directly.
  // positions[v] is where vertex v is drawn (600 x 400 area).
  const graph = { n: 0, edges: [], positions: [] };

  // Show the current graph. Call this after every change.
  function draw() {
    drawGraph(svg, graph, null);
  }

  find(".editor-message").textContent = "Your graph is empty.";
  draw();
}