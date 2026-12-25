// Reads a graph in the course format and provides the priority queue.
// Works in the browser (<script> tag) and in Node (require).

// Text format: first line "n m", then m lines "u v w".
function parseGraph(text) {
  // Drop empty lines. trim() also removes Windows "\r" and a BOM.
  const lines = text.split("\n").map(s => s.trim()).filter(s => s !== "");
  if (lines.length === 0) throw new Error("The graph file is empty.");

  // Turn one line into exactly `count` numbers, or explain what is wrong.
  function numbers(line, count) {
    const parts = line.split(/\s+/).map(Number);
    if (parts.length !== count || !parts.every(Number.isFinite)) {
      throw new Error(`Expected ${count} numbers but got: "${line}"`);
    }
    return parts;
  }

  const [n, m] = numbers(lines[0], 2);
  if (!Number.isInteger(n) || n < 1) throw new Error("n must be a whole number, 1 or more.");
  if (lines.length - 1 !== m) {
    throw new Error(`Expected ${m} edge lines but found ${lines.length - 1}.`);
  }

  const isVertex = x => Number.isInteger(x) && x >= 0 && x < n;
  const edges = [];
  for (let i = 1; i <= m; i++) {
    const [u, v, w] = numbers(lines[i], 3);
    if (!isVertex(u) || !isVertex(v)) {
      throw new Error(`Vertex out of range 0..${n - 1} in: "${lines[i]}"`);
    }
    edges.push({ u, v, w });
  }
  return { n, edges };
}

// Binary min-heap of {key, v} pairs, stored in an array.
// Parent of index i: (i - 1) >> 1. Children of i: 2i + 1 and 2i + 2.
class MinHeap {
  constructor() {
    this.data = [];
  }

  get size() {
    return this.data.length;
  }

  // Order: smaller key first; equal keys: smaller vertex number first.
  static compare(a, b) {
    if (a.key !== b.key) return a.key < b.key ? -1 : 1;
    return a.v - b.v;
  }

  // Add at the end, then move up while smaller than the parent.
  push(key, v) {
    const data = this.data;
    const item = { key, v };
    let i = data.length;
    data.push(item);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (MinHeap.compare(item, data[parent]) >= 0) break;
      data[i] = data[parent];
      i = parent;
    }
    data[i] = item;
  }

  // Remove and return the smallest pair (undefined if the heap is empty).
  pop() {
    const data = this.data;
    if (data.length === 0) return undefined;
    const top = data[0];
    const last = data.pop();
    if (data.length === 0) return top;

    // Move `last` down from the root until both children are not smaller.
    let i = 0;
    while (2 * i + 1 < data.length) {
      let child = 2 * i + 1;
      if (child + 1 < data.length && MinHeap.compare(data[child + 1], data[child]) < 0) {
        child++;
      }
      if (MinHeap.compare(data[child], last) >= 0) break;
      data[i] = data[child];
      i = child;
    }
    data[i] = last;
    return top;
  }

  // Sorted copy for the screen; changing it does not change the heap.
  items() {
    return this.data.map(p => ({ key: p.key, v: p.v })).sort(MinHeap.compare);
  }
}

// Node only: the browser has no `module`, so this line is skipped there.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { parseGraph, MinHeap };
}