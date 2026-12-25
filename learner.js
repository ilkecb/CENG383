// Learner-driven mode: the learner chooses the next vertex for Prim.
// Needs draw.js to be loaded first.
// Use: showLearner(container, graph, start, done)

function showLearner(container, graph, start = 0, done) {
  container.innerHTML = `
    <style>
      .learner svg { width: 100%; max-width: 600px; height: auto; border: 1px solid #777; }
      .learner button { font-size: 1rem; padding: 0.4rem 1rem; }
    </style>
    <div class="learner">
      <p>Choose the next vertex for Prim’s algorithm. Click it, or move to it
         with Tab and press Enter or Space.</p>
      <p class="learn-message" aria-live="polite"></p>
      <svg></svg>
      <p class="learn-total"></p>
      <p><button type="button" class="learn-reset">Start again</button></p>
    </div>`;

  const find = selector => container.querySelector(selector);
  const svg = find("svg");

  // neighbours[x] lists the other end and weight of every edge at x.
  const neighbours = [];
  for (let i = 0; i < graph.n; i++) neighbours.push([]);
  for (const { u, v, w } of graph.edges) {
    neighbours[u].push({ to: v, w });
    neighbours[v].push({ to: u, w });
  }

  let inTree, key, parent, treeEdges;

  const say = text => { find(".learn-message").textContent = text; };
  // The vertices that are still outside the tree.
  const outside = () => key.map((k, v) => v).filter(v => !inTree[v]);
  const smallestKey = () => Math.min(...outside().map(v => key[v]));

  function draw() {
    const candidates = outside()
      .filter(v => parent[v] !== -1)
      .map(v => ({ u: parent[v], v, w: key[v] }));
    const tree = key.map((k, v) => v).filter(v => inTree[v]);
    drawGraph(svg, graph, { tree, treeEdges, candidates, key, parent }, pick);
    const total = treeEdges.reduce((sum, e) => sum + e.w, 0);
    find(".learn-total").textContent =
      `Tree edges: ${treeEdges.length}. Total weight: ${total}.`;
  }

  function reset() {
    inTree = new Array(graph.n).fill(false);
    key = new Array(graph.n).fill(Infinity);
    parent = new Array(graph.n).fill(-1);
    treeEdges = [];
    key[start] = 0;
    say(`The start vertex ${start} has key 0.`);
    draw();
  }

  // Why vertex v is not a correct pick (null if it is correct).
  function whyWrong(v) {
    if (inTree[v]) {
      return `Vertex ${v} is already in the tree. Adding it again would make a cycle.`;
    }
    if (key[v] === smallestKey()) return null;
    if (key[v] === Infinity) {
      return `No edge connects vertex ${v} to the current tree, so its key is ∞. ` +
        "Choose a vertex with the smallest key.";
    }
    return `Vertex ${v} has key ${key[v]} (edge ${parent[v]}–${v}), but another vertex ` +
      "outside the tree has a smaller key. Prim always takes the smallest key.";
  }

  function pick(v) {
    if (outside().length === 0) {
      say("The algorithm has finished. Press Start again to repeat.");
      return;
    }
    const reason = whyWrong(v);
    if (reason) {
      say("Not correct. " + reason);
      return;
    }

    // Add v to the tree, then lower the keys of its neighbours.
    inTree[v] = true;
    let message = `Correct. Vertex ${v} joins the tree.`;
    if (parent[v] !== -1) {
      treeEdges.push({ u: parent[v], v, w: key[v] });
      message = `Correct. Vertex ${v} joins the tree with edge ${parent[v]}–${v} (weight ${key[v]}).`;
    }
    for (const { to, w } of neighbours[v]) {
      if (!inTree[to] && w < key[to]) { // strictly smaller only
        key[to] = w;
        parent[to] = v;
      }
    }

    const finished = outside().length === 0;
    if (finished) {
      message += " You have finished!";
    } else if (smallestKey() === Infinity) {
      // Disconnected graph: start a new tree at the next vertex outside.
      const root = outside()[0];
      key[root] = 0;
      message += ` No edge reaches the other vertices, so a new tree starts: vertex ${root} gets key 0.`;
    }
    say(message);
    draw();
    if (finished && done) done();
  }

  find(".learn-reset").addEventListener("click", reset);
  reset();
}
