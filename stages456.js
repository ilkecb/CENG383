// Teaching stages 4-6.
// Needs input.js, prim.js, draw.js, stepper.js and learner.js to be loaded first.

window.STAGES = window.STAGES || [];

// Story names of the shelters, by vertex number (shown by draw.js).
const SHELTER_NAMES = ["Healer", "Hospital", "Market", "School", "Depot", "Tower", "Garage"];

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
        <h3>The story</h3>
        <p>There is a zombie outbreak. A healer in shelter 0 has the cure.
           Tunnels must connect all shelters, so the cure can reach everyone.
           Each shelter is a vertex, and each possible tunnel is an edge. The
           weight is the supply cost of digging that tunnel. We want to use as
           few supplies as possible in total.</p>

        <h3>Grow one tree</h3>
        <p>Prim’s algorithm grows one tree, a little at a time:</p>
        <ol>
          <li>Choose a start vertex: the Healer’s shelter. At first, the tree is only this vertex.</li>
          <li>Look at every edge that leaves the tree. Such an edge joins a
              vertex inside the tree to a vertex outside it.</li>
          <li>Add the cheapest of these edges, and its new vertex, to the tree.</li>
          <li>Repeat until all vertices are in the tree.</li>
        </ol>

        <h3>A wrong rule: “go to the nearest neighbor of the last vertex that is not in the tree yet”</h3>
        <p>This rule only looks at edges from the vertex you added last.
           Start at vertex 0. The blue, thick edges are the tunnels we dig.</p>
        <p><strong>Wrong rule:</strong> Healer to Hospital (cost 1), then Hospital to
           Market (cost 4), then Market to School (cost 3). Total: 8 supplies.</p>
        <svg class="s4-wrong"></svg>
        <p><strong>Prim:</strong> Healer–Hospital (cost 1), then Healer–Market
           (cost 2), then Market–School (cost 3). Total: 6 supplies.</p>
        <svg class="s4-prim"></svg>
        <p>The wrong rule fails at the second step. It is at the Hospital (1), so
           it takes edge 1–2 to the Market (cost 4). It forgets that edge 0–2
           from the Healer (cost 2) also
           leaves the tree and is cheaper. Prim looks at the <strong>whole
           tree</strong>, not only at the last vertex.</p>

        <h3>Why does this work?</h3>
        <p>Take the cheapest edge e that leaves the tree. Think of a cheapest
           network that contains our tree so far, but does not use e. If we add
           e to it, we get a cycle. This cycle has another edge f that also
           leaves the tree. f costs at least as much as e. So we can remove f
           and keep e. All vertices stay connected, and the network does not
           get more expensive. So adding e is always a safe choice.</p>

        <h3>Check</h3>
        <p>The tunnel from the Healer (0) to the Hospital (1) is ready (blue).
           The Hospital was added last. Which tunnel does Prim dig next?</p>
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
    example.labels = SHELTER_NAMES.slice(0, example.n);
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
    question.labels = SHELTER_NAMES.slice(0, question.n);
    drawGraph(find(".s4-check"), question, { tree: [0, 1], treeEdges: [question.edges[0]] });

    const answers = [
      { text: "Hospital–Market, 1–2 (cost 5)",
        feedback: "Not correct. This is the wrong rule: it only looks at the last vertex, the Hospital. Look at the tunnels from the Healer too." },
      { text: "Market–School, 2–3 (cost 1)",
        feedback: "Not correct. It is cheap, but the Market and the School are both outside the tree. The tunnel must leave the tree." },
      { text: "Healer–School, 0–3 (cost 4)", correct: true,
        feedback: "Correct! It is the cheapest tunnel that leaves the tree. It starts at the Healer, not at the last vertex." },
      { text: "Hospital–Depot, 1–4 (cost 8)",
        feedback: "Not correct. This tunnel leaves the tree, but there is a cheaper one that does too." }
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
        <p>Now connect all 7 shelters. Run Prim on the tunnel map. You start at
           the Healer (vertex 0), or you can choose another start shelter
           below. The numbers on the edges are supply costs.</p>
        <p>The <strong>key</strong> of an outside vertex is the weight of the
           cheapest edge that joins it to the tree. ∞ means there is no such
           edge yet. Prim always takes the vertex with the smallest key.</p>
        <p>A key is not the distance from the start. It is the weight of one
           edge.</p>
        <p><label>Start shelter: <select class="s5-start"></select></label></p>
        <p>A different start gives a different order, but the total cost stays
           the same when the graph is connected.</p>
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

    graph.labels = SHELTER_NAMES;

    // One option for each shelter. The first one (0) is selected.
    const startList = find(".s5-start");
    SHELTER_NAMES.forEach((name, v) => {
      const option = document.createElement("option");
      option.value = v;
      option.textContent = `${v} ${name}`;
      startList.appendChild(option);
    });

    let watching = true;
    let passed = false;

    function show() {
      const start = Number(startList.value); // the value is text
      find(".s5-heading").textContent = watching ? "Part 1: watch" : "Part 2: you choose";
      find(".s5-help").textContent = watching
        ? "Press Next to see each step. When you understand the steps, try it yourself."
        : "Choose every shelter (vertex) yourself to finish this stage.";
      find(".s5-switch").textContent = watching ? "Now I want to choose" : "Watch again";

      if (watching) {
        showStepper(find(".s5-part"), graph, start);
      } else {
        showLearner(find(".s5-part"), graph, start, () => {
          find(".s5-result").textContent = "Well done! All shelters are connected, and the cure can reach everyone.";
          if (!passed) {
            passed = true; // call done() only once
            done();
          }
        });
      }
    }

    // A new start vertex restarts the current part.
    startList.addEventListener("change", () => {
      find(".s5-result").textContent = "";
      show();
    });

    find(".s5-switch").addEventListener("click", () => {
      watching = !watching;
      find(".s5-result").textContent = "";
      show();
    });
    show();
  }
});

// Stage 6: from idea to program (priority queue, stale entries, code).
window.STAGES.push({
  id: "stage6",
  title: "From idea to program",
  render(container, done) {
    container.innerHTML = `
      <style>
        .stage6 .s6-answers button { display: block; font-size: 1rem;
          padding: 0.4rem 1rem; margin-bottom: 0.4rem; text-align: left; }
      </style>
      <div class="stage6">
        <h3>The priority queue</h3>
        <p>The rescue team now asks a computer to plan the tunnels. The program must find the smallest key again and again. For this it
           uses a <strong>priority queue</strong>. It holds pairs
           (key, vertex) and always gives back the pair with the smallest key.
           If two keys are equal, the smaller vertex number comes first.</p>

        <h3>Stale entries</h3>
        <p>Sometimes a vertex gets a smaller key. Our program does not change
           the old pair in the queue. It adds a new pair. The old pair stays
           there. We call it a <strong>stale</strong> entry.</p>
        <p>The new pair is smaller, so it comes out first and the vertex joins
           the tree. When the old pair comes out later, the program skips it.
           (Another way is called <strong>decrease-key</strong>: change the
           pair inside the queue. Our code does not do this.)</p>

        <h3>The code</h3>
        <p>Below are the same steps on the same graph as before, now with the
           code of our <code>prim()</code> function at the bottom. The marked
           lines run in the current step. Lines with <code>record</code> only
           save the steps for this screen.</p>
        <p class="s6-hint"></p>
        <div class="s6-stepper"></div>

        <h3>Check</h3>
        <p>The Depot (vertex 4) first got key 7 (tunnel 2–4 from the Market).
           Later it got key 2 (tunnel 3–4 from the School) and joined the tree. Now the old pair (7, 4) comes out of
           the queue. What does the program do?</p>
        <div class="s6-answers"></div>
        <p class="s6-feedback" aria-live="polite"></p>
      </div>`;

    const find = selector => container.querySelector(selector);

    // The campus graph, the same as in stage 5.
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

    graph.labels = SHELTER_NAMES;

    // Tell the learner where the first stale entry is.
    const firstStale = prim(graph, 0, true).steps.findIndex(s => s.type === "stale") + 1;
    find(".s6-hint").textContent =
      `Press Next until step ${firstStale} to see the first stale entry.`;
    showStepper(find(".s6-stepper"), graph, 0);

    const answers = [
      { text: "It adds edge 2–4 to the tree.",
        feedback: "Not correct. Vertex 4 is already in the tree. A second edge to it would make a cycle." },
      { text: "It skips the pair and takes the next one.", correct: true,
        feedback: "Correct! Vertex 4 is already in the tree, so this pair is stale." },
      { text: "It changes the key of vertex 4 back to 7.",
        feedback: "Not correct. A key only changes when a new weight is strictly smaller, and only for outside vertices." },
      { text: "It stops, because the queue has an old pair.",
        feedback: "Not correct. Old pairs are normal. The program goes on until the queue is empty." }
    ];

    let passed = false;
    for (const answer of answers) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = answer.text;
      button.addEventListener("click", () => {
        find(".s6-feedback").textContent = answer.feedback;
        if (answer.correct && !passed) {
          passed = true; // call done() only once
          done();
        }
      });
      find(".s6-answers").appendChild(button);
    }
  }
});
