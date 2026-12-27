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
// Needs input.js, prim.js, stepper.js and learner.js (see editor.html).
// Use: showGraphEditor(container)

function showGraphEditor(container) {
  const MAX = 10; // more vertices would make the drawing hard to read

  container.innerHTML = `
    <div class="editor">
      <p>Click an empty place in the picture to add a vertex, or use the button.</p>
      <svg class="editor-svg"></svg>
      <p>
        <button type="button" class="add-vertex">Add vertex</button>
        <button type="button" class="remove-vertex">Remove last vertex</button>
        <button type="button" class="clear">Clear graph</button>
      </p>
      <h2>Edges</h2>
      <p>Choose two vertices and a weight. Saving an existing edge changes its weight.</p>
      <p>
        <label>From <select class="from"></select></label>
        <label>To <select class="to"></select></label>
        <label>Weight <input type="number" class="weight" step="1" value="1"></label>
      </p>
      <p>
        <button type="button" class="save-edge">Save edge</button>
        <button type="button" class="remove-edge">Remove edge</button>
      </p>
      <p class="editor-message" aria-live="polite"></p>
      <p class="edge-list"></p>
      <h2>Run Prim</h2>
      <p>
        <label>Start vertex <select class="start"></select></label>
      </p>
      <p>
        <button type="button" class="watch">Watch the steps</button>
        <button type="button" class="choose">Choose the vertices myself</button>
      </p>
      <div class="run"></div>
    </div>`;

  const find = selector => container.querySelector(selector);
  const svg = find(".editor-svg");
  const from = find(".from");
  const to = find(".to");
  const start = find(".start");

  // Same format as parseGraph(), so prim() can use it directly.
  // positions[v] is where vertex v is drawn (600 x 400 area).
  const graph = { n: 0, edges: [], positions: [] };

  const say = text => { find(".editor-message").textContent = text; };

  // Put the numbers 0..n-1 in a menu and keep the old choice if possible.
  function fill(select, fallback) {
    const old = select.value;
    select.innerHTML = "";
    for (let v = 0; v < graph.n; v++) select.add(new Option(v, v));
    select.value = old !== "" && Number(old) < graph.n ? old : String(fallback);
  }

  // Isometric grid: rows of dots, every second row shifted by half a step,
  // so neighbouring dots form triangles with equal sides.
  const dots = [];
  for (let row = -4; row <= 4; row++) {
    const y = Math.round(200 + row * 20 * Math.sqrt(3));
    for (let x = row % 2 ? 80 : 60; x <= 540; x += 40) {
      if (y >= 60 && y <= 340) dots.push({ x, y });
    }
  }

  // Draw the graph, with the grid dots behind the edges.
  function redraw() {
    drawGraph(svg, graph, null, () => {}); // the callback makes vertices focusable
    const background = svg.querySelector("rect");
    for (const { x, y } of dots) {
      const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      dot.setAttribute("cx", x);
      dot.setAttribute("cy", y);
      dot.setAttribute("r", 2);
      dot.setAttribute("fill", "#8a875f");
      background.after(dot);
    }
  }

  // Show the current graph. Call this after every change to vertices or edges.
  function draw() {
    redraw();
    fill(from, 0);
    fill(to, Math.min(1, graph.n - 1));
    fill(start, 0);
    find(".edge-list").textContent = `${graph.n} vertices. Edges: ` +
      (graph.edges.map(e => `${e.u}–${e.v} (weight ${e.w})`).join(", ") || "none") + ".";
    find(".run").innerHTML = ""; // an old run belongs to the old graph
  }

  const isFree = p => graph.positions.every(q => Math.hypot(p.x - q.x, p.y - q.y) >= 60);

  function addVertex(position) {
    if (graph.n >= MAX) return say(`You can use at most ${MAX} vertices.`);
    graph.positions.push(position);
    graph.n++;
    draw();
    say(`Added vertex ${graph.n - 1}.`);
  }

  // Translate screen pixels to the 600 x 400 area, staying inside the grid.
  function pointer(event) {
    const point = new DOMPoint(event.clientX, event.clientY)
      .matrixTransform(svg.getScreenCTM().inverse());
    return {
      x: Math.min(540, Math.max(60, point.x)),
      y: Math.min(340, Math.max(60, point.y))
    };
  }

  function moveVertex(v, position) {
    graph.positions[v] = position;
    redraw();
  }

  let dragged = null; // number of the vertex being dragged

  // Press on a vertex: start dragging. Press elsewhere: add a vertex.
  svg.addEventListener("pointerdown", event => {
    if (event.button !== 0) return; // left mouse button, pen or finger
    event.preventDefault(); // do not select text while dragging
    const vertex = event.target.closest("[data-vertex]");
    if (vertex) {
      dragged = Number(vertex.getAttribute("data-vertex"));
      svg.setPointerCapture(event.pointerId); // keep getting moves
      return;
    }
    // Snap the new vertex to the nearest grid dot.
    const p = pointer(event);
    const distance = q => Math.hypot(p.x - q.x, p.y - q.y);
    const spot = dots.reduce((best, q) => (distance(q) < distance(best) ? q : best));
    if (isFree(spot)) addVertex(spot);
    else say("Too close to another vertex. Click farther away.");
  });

  svg.addEventListener("pointermove", event => {
    if (dragged !== null) moveVertex(dragged, pointer(event));
  });
  const stopDrag = () => { dragged = null; };
  svg.addEventListener("pointerup", stopDrag);
  svg.addEventListener("pointercancel", stopDrag);

  // Keyboard: Tab to a vertex, then move it with the arrow keys.
  svg.addEventListener("keydown", event => {
    const vertex = event.target.closest("[data-vertex]");
    const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0],
                   ArrowUp: [0, -20], ArrowDown: [0, 20] }[event.key];
    if (!vertex || !step) return;
    event.preventDefault(); // the page must not scroll
    const v = Number(vertex.getAttribute("data-vertex"));
    const p = graph.positions[v];
    moveVertex(v, {
      x: Math.min(540, Math.max(60, p.x + step[0])),
      y: Math.min(340, Math.max(60, p.y + step[1]))
    });
  });

  // The button takes the first free default spot. All are grid dots, and
  // the first nine are chosen so that no edge between them hides a vertex.
  find(".add-vertex").addEventListener("click", () => {
    const spots = [[120, 235], [300, 61], [520, 235], [160, 304], [420, 61],
      [440, 304], [180, 131], [540, 131], [260, 339], [340, 339]];
    const spot = spots.map(([x, y]) => ({ x, y })).find(isFree);
    if (spot || graph.n >= MAX) addVertex(spot);
    else say("No free place left. Drag a vertex or click a gap.");
  });

  find(".remove-vertex").addEventListener("click", () => {
    if (graph.n === 0) return say("There is no vertex to remove.");
    graph.n--;
    graph.positions.pop();
    graph.edges = graph.edges.filter(e => e.u < graph.n && e.v < graph.n);
    draw();
    say(`Removed vertex ${graph.n} and its edges.`);
  });

  find(".clear").addEventListener("click", () => {
    graph.n = 0;
    graph.edges = [];
    graph.positions = [];
    draw();
    say("The graph is empty.");
  });

  // Position of the edge between the two chosen vertices, or -1.
  function chosenEdge() {
    const u = Number(from.value);
    const v = Number(to.value);
    return graph.edges.findIndex(e => (e.u === u && e.v === v) || (e.u === v && e.v === u));
  }

  find(".save-edge").addEventListener("click", () => {
    if (graph.n < 2) return say("Add at least two vertices first.");
    if (from.value === to.value) return say("An edge must join two different vertices.");
    const text = find(".weight").value;
    const w = Number(text);
    if (text === "" || !Number.isInteger(w)) return say("The weight must be a whole number.");
    const edge = { u: Number(from.value), v: Number(to.value), w };
    const i = chosenEdge();
    if (i === -1) graph.edges.push(edge);
    else graph.edges[i] = edge;
    draw();
    say(`${i === -1 ? "Added" : "Changed"} edge ${edge.u}–${edge.v}, weight ${w}.`);
  });

  find(".remove-edge").addEventListener("click", () => {
    const i = chosenEdge();
    if (i === -1) return say("There is no edge between these two vertices.");
    graph.edges.splice(i, 1);
    draw();
    say("Edge removed.");
  });

  // Run one of the two Prim screens on the learner's graph.
  function run(screen) {
    if (graph.n === 0) return say("Add a vertex first.");
    screen(find(".run"), graph, Number(start.value));
    say("Prim is ready below. If you change the graph, start it again.");
  }
  find(".watch").addEventListener("click", () => run(showStepper));
  find(".choose").addEventListener("click", () => run(showLearner));

  draw();
  say("Your graph is empty.");
}