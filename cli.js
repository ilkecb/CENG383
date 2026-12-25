// Test mode: node prim.js tests/T1.txt
// Runs only in Node; index.html does not load this file.

const fs = require("fs");
const { parseGraph } = require("./input.js");

// args: the words typed after "node prim.js". prim: Irmak's function.
function runCli(args, prim) {
  if (args.length !== 1) {
    console.error("Usage: node prim.js <graph file>");
    process.exitCode = 1;
    return;
  }

  try {
    const graph = parseGraph(fs.readFileSync(args[0], "utf8"));
    // Start at vertex 0. false = do not record steps (needed for speed).
    const result = prim(graph, 0, false);
    const connected = result.connected ? "yes" : "no";
    // Exactly two spaces between the three parts.
    console.log(`weight ${result.weight}  edges ${result.edgeCount}  connected ${connected}`);
  } catch (error) {
    console.error("Error: " + error.message);
    process.exitCode = 1;
  }
}

module.exports = { runCli };