// Prim's algorithm (lazy version with a binary heap).
// Works in the browser (<script> tag after input.js) and in Node.

const input = typeof require === "function"
  ? require("./input.js") : { parseGraph, MinHeap };

// One step for the screen. Everything is copied, so later changes
// in prim() do not change an old step.
function snapshot(type, vertex, lines, tree, treeEdges, key, parent, pq) {
  // Cheapest known edge to each vertex that is still outside the tree.
  const inside = new Set(tree);
  const candidates = [];
  for (let v = 0; v < key.length; v++) {
    if (!inside.has(v) && parent[v] !== -1) {
      candidates.push({ u: parent[v], v, w: key[v] });
    }
  }
  return {
    type,
    vertex,
    tree: tree.slice(),
    treeEdges: treeEdges.map(e => ({ u: e.u, v: e.v, w: e.w })),
    candidates,
    key: key.slice(),
    parent: parent.slice(),
    pq: pq.items(),
    lines
  };
}

function prim(graph, start = 0, record = false) {
  const n = graph.n;

  // adj[x] lists the neighbours of vertex x with the edge weights.
  const adj = [];
  for (let i = 0; i < n; i++) adj.push([]);
  for (const { u, v, w } of graph.edges) {
    adj[u].push({ to: v, w });
    adj[v].push({ to: u, w });
  }

  const inTree = new Array(n).fill(false);
  const key = new Array(n).fill(Infinity);
  const parent = new Array(n).fill(-1);
  const pq = new input.MinHeap();
  const treeEdges = [];
  let weight = 0;
  const tree = []; // vertices in the order added (only used when recording)
  const steps = [];

  // Grow one tree from `root` until no more vertices can be reached.
  function grow(root) {
    key[root] = 0; // @start
    pq.push(0, root); // @start
    if (record) steps.push(snapshot("start", root, ["start"], tree, treeEdges, key, parent, pq));

    while (pq.size > 0) {
      const { v } = pq.pop(); // @pop
      if (inTree[v]) { // @stale
        if (record) steps.push(snapshot("stale", v, ["pop", "stale"], tree, treeEdges, key, parent, pq));
        continue; // @stale
      }
      inTree[v] = true; // @add

      if (parent[v] !== -1) { // @add
        treeEdges.push({ u: parent[v], v, w: key[v] }); // @add
        weight += key[v]; // @add
      }
      if (record) {
        tree.push(v);
        steps.push(snapshot("add", v, ["pop", "add"], tree, treeEdges, key, parent, pq));
      }

      for (const { to, w } of adj[v]) {
        if (!inTree[to] && w < key[to]) { // @relax
          key[to] = w; // @relax
          parent[to] = v; // @relax
          pq.push(w, to); // @relax
          if (record) steps.push(snapshot("relax", to, ["relax"], tree, treeEdges, key, parent, pq));
        }
      }
    }
  }

  grow(start);
  // Disconnected graph: start a new tree at each vertex still outside.
  for (let i = 0; i < n; i++) {
    if (!inTree[i]) grow(i);
  }

  const edgeCount = treeEdges.length;
  const connected = edgeCount === n - 1;
  if (record) steps.push(snapshot("done", null, ["done"], tree, treeEdges, key, parent, pq));
  return { weight, edgeCount, connected, treeEdges, steps }; // @done
}

if (typeof module !== "undefined") module.exports = { prim };

// Test mode: runs only for "node prim.js file", not in the browser.
if (typeof require === "function" && require.main === module)
  require("./cli.js").runCli(process.argv.slice(2), prim);