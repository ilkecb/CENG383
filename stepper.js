// Step-by-step screen for Prim's algorithm.
// Needs input.js, prim.js and draw.js to be loaded first.
// Use: showStepper(container, graph, start)

function showStepper(container, graph, start = 0) {
  const steps = prim(graph, start, true).steps;
  let current = 0;

  // The parts of the screen. Colour is never the only clue for the
  // highlighted code: it also gets a ▶ mark and bold text.
  container.innerHTML = `
    <style>
      .stepper svg { width: 100%; max-width: 600px; height: auto; border: 1px solid #777; }
      .stepper table { border-collapse: collapse; }
      .stepper th, .stepper td { border: 1px solid #777; padding: 2px 10px; }
      .stepper pre { position: relative; max-height: 22em; overflow: auto;
        border: 1px solid #777; padding: 6px; background: #fff; color: #111; }
      .stepper pre span { display: block; padding-left: 1.5em; }
      .stepper pre span.on { background: #ffe58f; font-weight: bold; }
      .stepper pre span.on::before { content: "▶"; display: inline-block;
        width: 1.5em; margin-left: -1.5em; }
      .stepper button { font-size: 1rem; padding: 0.4rem 1rem; }
      .stepper button[aria-disabled="true"] { opacity: 0.4; }
    </style>
    <div class="stepper">
      <p>
        <button type="button" class="step-back">Back</button>
        <button type="button" class="step-next">Next</button>
      </p>
      <p class="step-message" aria-live="polite"></p>
      <svg></svg>
      <p class="step-tree"></p>
      <p class="step-candidates"></p>
      <p class="step-queue"></p>
      <table>
        <thead><tr><th>Vertex</th><th>Key</th><th>Parent</th><th>In tree</th></tr></thead>
        <tbody></tbody>
      </table>
      <pre></pre>
    </div>`;

  const find = selector => container.querySelector(selector);
  const svg = find("svg");
  const back = find(".step-back");
  const next = find(".step-next");
  const code = find("pre");

  // One <span> per line of prim(). The tags are kept aside, not shown.
  const codeLines = prim.toString().split(/\r?\n/).map(text => {
    const match = text.match(/\/\/ @(\w+)/);
    const span = document.createElement("span");
    span.textContent = text.replace(/\s*\/\/ @\w+/, "") || " ";
    code.appendChild(span);
    return { span, tag: match ? match[1] : null };
  });

  const edgeText = e => `${e.u}–${e.v} (weight ${e.w})`;
  const keyText = k => (Number.isFinite(k) ? k : "∞");
  const list = items => (items.length ? items.join(", ") : "none");

  // One simple sentence that says what happened in this step.
  function explain(step) {
    const v = step.vertex;
    if (step.type === "start") {
      return `Start a tree at vertex ${v}. Its key is 0 and it goes into the priority queue.`;
    }
    if (step.type === "add") {
      return step.parent[v] === -1
        ? `Take vertex ${v} from the queue. It is the first vertex of this tree.`
        : `Take vertex ${v} from the queue. Add it with edge ${step.parent[v]}–${v} (weight ${step.key[v]}).`;
    }
    if (step.type === "relax") {
      return `Edge ${step.parent[v]}–${v} is the cheapest way to vertex ${v} so far. Set its key to ${step.key[v]}.`;
    }
    if (step.type === "stale") {
      return `Vertex ${v} is already in the tree. This is an old queue entry, so skip it.`;
    }
    return "Done. There are no more vertices to add.";
  }

  function render() {
    const step = steps[current];
    const inTree = new Set(step.tree);
    const total = step.treeEdges.reduce((sum, e) => sum + e.w, 0);

    drawGraph(svg, graph, step);
    find(".step-message").textContent =
      `Step ${current + 1} of ${steps.length}. ${explain(step)}`;
    find(".step-tree").textContent =
      `Tree vertices: ${list(step.tree)}. Tree edges: ${list(step.treeEdges.map(edgeText))}. Total weight: ${total}.`;
    find(".step-candidates").textContent =
      `Candidate edges: ${list(step.candidates.map(edgeText))}.`;
    find(".step-queue").textContent =
      "Priority queue (key, vertex), smallest first: " +
      list(step.pq.map(p => `(${p.key}, ${p.v})${inTree.has(p.v) ? " old" : ""}`)) + ".";

    find("tbody").innerHTML = step.key.map((k, v) =>
      `<tr><td>${v}</td><td>${keyText(k)}</td>
       <td>${step.parent[v] === -1 ? "–" : step.parent[v]}</td>
       <td>${inTree.has(v) ? "yes" : "no"}</td></tr>`).join("");

    // Highlight the code lines of this step and scroll to the first one.
    let first = null;
    for (const line of codeLines) {
      const on = step.lines.includes(line.tag);
      line.span.classList.toggle("on", on);
      if (on && !first) first = line.span;
    }
    if (first) code.scrollTop = first.offsetTop - code.clientHeight / 3;

    // aria-disabled (not disabled) keeps keyboard focus on the button.
    back.setAttribute("aria-disabled", current === 0);
    next.setAttribute("aria-disabled", current === steps.length - 1);
  }

  back.addEventListener("click", () => {
    if (current > 0) { current--; render(); }
  });
  next.addEventListener("click", () => {
    if (current < steps.length - 1) { current++; render(); }
  });

  render();
}
