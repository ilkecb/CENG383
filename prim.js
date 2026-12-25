// Prim's algorithm (lazy version with a binary heap).
// Works in the browser (<script> tag after input.js) and in Node.

const input = typeof require === "function"
  ? require("./input.js") : { parseGraph, MinHeap };

function prim(graph, start = 0) {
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

  // Grow one tree from `root` until no more vertices can be reached.
  function grow(root) {
    key[root] = 0;
    pq.push(0, root);

    while (pq.size > 0) {
      const { v } = pq.pop();
      if (inTree[v]) continue; // stale entry
      inTree[v] = true;

      if (parent[v] !== -1) {
        treeEdges.push({ u: parent[v], v, w: key[v] });
        weight += key[v];
      }

      for (const { to, w } of adj[v]) {
        if (!inTree[to] && w < key[to]) {
          key[to] = w;
          parent[to] = v;
          pq.push(w, to);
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
  return { weight, edgeCount, connected, treeEdges };
}

if (typeof module !== "undefined") module.exports = { prim };

// Test mode: runs only for "node prim.js file", not in the browser.
if (typeof require === "function" && require.main === module)
  require("./cli.js").runCli(process.argv.slice(2), prim);