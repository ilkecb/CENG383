// Creates T9.txt and T10.txt using the rules in Appendix A.
// Run with: node tests/generate.js
const fs = require("fs");
const path = require("path");

function generate(name, n, steps, M) {
  const edges = [];
  for (let i = 0; i < n; i++) {
    for (const d of steps) {
      const j = i + d;
      if (j < n) {
        const w = ((i + 1) * (j + 3)) % M + 1;
        edges.push(i + " " + j + " " + w);
      }
    }
  }

  // First line is "n m", then one edge per line.
  const text = n + " " + edges.length + "\n" + edges.join("\n") + "\n";

  // __dirname is the folder of this script, so the files always go into tests/.
  fs.writeFileSync(path.join(__dirname, name), text);
  console.log(name + "  m = " + edges.length);
}

generate("T9.txt", 1000, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 101);
generate("T10.txt", 100000, [1, 7], 1009);
