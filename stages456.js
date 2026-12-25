// Teaching stages 4-6.
// Needs input.js, prim.js, draw.js, stepper.js and learner.js to be loaded first.

window.STAGES = window.STAGES || [];

// Stage 4: Prim's idea.
window.STAGES.push({
  id: "stage4",
  title: "Prim’s idea",
  render(container, done) {
    container.innerHTML = `
      <style>
        .stage4 svg { width: 100%; max-width: 420px; height: auto; border: 1px solid #777; }
        .stage4 button { font-size: 1rem; padding: 0.4rem 1rem; margin: 0 0.4rem 0.4rem 0; }
      </style>
      <div class="stage4">
        <h3>Grow one tree</h3>
        <p>We want to connect all vertices with the smallest total weight.
           Prim’s algorithm grows one tree, a little at a time:</p>
        <ol>
          <li>Choose a start vertex. At first, the tree is only this vertex.</li>
          <li>Look at every edge that leaves the tree. Such an edge joins a
              vertex inside the tree to a vertex outside it.</li>
          <li>Add the cheapest of these edges, and its new vertex, to the tree.</li>
          <li>Repeat until all vertices are in the tree.</li>
        </ol>

        <h3>A wrong rule: “go to the nearest neighbor of the last vertex”</h3>
        <p>This rule only looks at edges from the vertex you added last.
           Start at vertex 0. The blue, thick edges are the chosen ones.</p>
        <p><strong>Wrong rule:</strong> 0 to 1 (weight 1), then 1 to 2 (weight 4),
           then 2 to 3 (weight 3). Total: 8.</p>
        <svg class="s4-wrong"></svg>
        <p><strong>Prim:</strong> edge 0–1 (weight 1), then 0–2 (weight 2),
           then 2–3 (weight 3). Total: 6.</p>
        <svg class="s4-prim"></svg>
        <p>The wrong rule fails at the second step. It is at vertex 1, so it
           takes edge 1–2 (weight 4). It forgets that edge 0–2 (weight 2) also
           leaves the tree and is cheaper. Prim looks at the <strong>whole
           tree</strong>, not only at the last vertex.</p>

        <h3>Check</h3>
        <p>The tree has vertices 0 and 1 (blue). Vertex 1 was added last.
           Which edge does Prim add next?</p>
        <svg class="s4-check"></svg>
        <p class="s4-answers"></p>
        <p class="s4-feedback" aria-live="polite"></p>
      </div>`;

    const find = selector => container.querySelector(selector);

    // The example where the wrong rule fails.
    const example = {
      n: 4,
      edges: [{ u: 0, v: 1, w: 1 }, { u: 0, v: 2, w: 2 }, { u: 1, v: 2, w: 4 },
              { u: 2, v: 3, w: 3 }, { u: 1, v: 3, w: 6 }],
      positions: [{ x: 150, y: 90 }, { x: 450, y: 90 }, { x: 150, y: 310 }, { x: 450, y: 310 }]
    };
    const tree = [0, 1, 2, 3];
    const [e01, e02, e12, e23] = example.edges;
    drawGraph(find(".s4-wrong"), example, { tree, treeEdges: [e01, e12, e23] });
    drawGraph(find(".s4-prim"), example, { tree, treeEdges: [e01, e02, e23] });

    // The graph for the check question.
    const question = {
      n: 5,
      edges: [{ u: 0, v: 1, w: 2 }, { u: 1, v: 2, w: 5 }, { u: 0, v: 3, w: 4 },
              { u: 2, v: 3, w: 1 }, { u: 1, v: 4, w: 8 }, { u: 2, v: 4, w: 6 }],
      positions: [{ x: 120, y: 90 }, { x: 430, y: 90 }, { x: 340, y: 240 },
                  { x: 120, y: 330 }, { x: 520, y: 330 }]
    };
    drawGraph(find(".s4-check"), question, { tree: [0, 1], treeEdges: [question.edges[0]] });

    const answers = [
      { text: "Edge 1–2 (weight 5)",
        feedback: "Not correct. This is the wrong rule: it only looks at the last vertex, 1. Look at the edges from vertex 0 too." },
      { text: "Edge 2–3 (weight 1)",
        feedback: "Not correct. It is cheap, but vertices 2 and 3 are both outside the tree. The edge must leave the tree." },
      { text: "Edge 0–3 (weight 4)", correct: true,
        feedback: "Correct! It is the cheapest edge that leaves the tree. It starts at vertex 0, not at the last vertex." },
      { text: "Edge 1–4 (weight 8)",
        feedback: "Not correct. This edge leaves the tree, but there is a cheaper one that does too." }
    ];

    let passed = false;
    for (const answer of answers) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = answer.text;
      button.addEventListener("click", () => {
        find(".s4-feedback").textContent = answer.feedback;
        if (answer.correct && !passed) {
          passed = true; // call done() only once
          done();
        }
      });
      find(".s4-answers").appendChild(button);
    }
  }
});

// Stage 5: Prim step by step. First watch, then choose.
window.STAGES.push({
  id: "stage5",
  title: "Prim step by step",
  render(container, done) {
    container.innerHTML = `
      <div class="stage5">
        <p>Now run Prim on a graph with 7 vertices, starting at vertex 0.</p>
        <p>The <strong>key</strong> of an outside vertex is the weight of the
           cheapest edge that joins it to the tree. ∞ means there is no such
           edge yet. Prim always takes the vertex with the smallest key.</p>
        <h3 class="s5-heading"></h3>
        <p class="s5-help"></p>
        <p><button type="button" class="s5-switch"></button></p>
        <div class="s5-part"></div>
        <p class="s5-result" aria-live="polite"></p>
      </div>`;

    const find = selector => container.querySelector(selector);

    // The campus graph, placed so that no edges cross.
    const graph = parseGraph(`7 11
      0 1 4
      0 2 3
      1 2 5
      1 3 6
      2 4 7
      3 4 2
      3 5 9
      4 5 8
      4 6 10
      5 6 1
      1 4 11`);
    graph.positions = [{ x: 80, y: 200 }, { x: 200, y: 80 }, { x: 200, y: 320 },
      { x: 420, y: 80 }, { x: 300, y: 240 }, { x: 520, y: 220 }, { x: 430, y: 340 }];

    let watching = true;
    let passed = false;

    function show() {
      find(".s5-heading").textContent = watching ? "Part 1: watch" : "Part 2: you choose";
      find(".s5-help").textContent = watching
        ? "Press Next to see each step. When you understand the steps, try it yourself."
        : "Choose every vertex yourself to finish this stage.";
      find(".s5-switch").textContent = watching ? "Now I want to choose" : "Watch again";

      if (watching) {
        showStepper(find(".s5-part"), graph, 0);
      } else {
        showLearner(find(".s5-part"), graph, 0, () => {
          find(".s5-result").textContent = "Well done! You ran Prim’s algorithm yourself.";
          if (!passed) {
            passed = true; // call done() only once
            done();
          }
        });
      }
    }

    find(".s5-switch").addEventListener("click", () => {
      watching = !watching;
      find(".s5-result").textContent = "";
      show();
    });
    show();
  }
});
