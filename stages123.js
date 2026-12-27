// Teaching stages 1-3. Each function fills the element `box` with one stage
// and calls onPass() once, when the learner has passed the check.
// Needs draw.js. Plain JavaScript, no modules.

// Add an HTML element with optional text inside parent.
function addElement123(parent, tag, text) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  parent.appendChild(element);
  return element;
}

// ---------- Stage 1: Graphs ----------
function showStage1(box, onPass) {
  box.textContent = "";

  addElement123(box, "p", "A zombie outbreak has started. A healer in shelter 0 has the cure. People hide in shelters, and tunnels join some of the shelters.");
  addElement123(box, "p", "A graph keeps only that: a set of points, and lines that join some pairs of points. " +
    "A point is called a vertex (plural: vertices). A line is called an edge. Here, shelters are vertices and tunnels are edges.");
  addElement123(box, "p", "Two vertices joined by an edge are neighbours. A tunnel works in both directions, so if A is a neighbour of B, then B is a neighbour of A.");
  addElement123(box, "p", "Only the connections matter. Where we draw a point, or how long a line looks, does not change the graph.");

  // A small tunnel map: the same graph as the road map in the lecture slides.
  const map = {
    n: 6,
    labels: ["Healer", "Hospital", "Market", "School", "Depot", "Tower"],
    edges: [{ u: 0, v: 1 }, { u: 0, v: 2 }, { u: 1, v: 3 },
            { u: 1, v: 4 }, { u: 2, v: 5 }, { u: 3, v: 5 }],
    positions: [{ x: 170, y: 110 }, { x: 340, y: 150 }, { x: 90, y: 250 },
                { x: 390, y: 280 }, { x: 490, y: 80 }, { x: 230, y: 330 }]
  };

  addElement123(box, "h3", "Check yourself");
  const passed = [false, false, false];
  let finished = false;

  // Show feedback for one question and see whether all three are solved.
  function answer(index, output, correct, message) {
    output.textContent = (correct ? "✓ Correct. " : "✗ Not yet. ") + message;
    if (correct) passed[index] = true;
    if (!finished && passed.every(Boolean)) {
      finished = true;
      addElement123(box, "p", "You passed Stage 1. You can go on.").setAttribute("role", "status");
      onPass();
    }
  }

  // Question 1: click a neighbour on the map.
  addElement123(box, "p", "1. Click a neighbour of the Hospital. (Keyboard: press Tab to reach a shelter, then Enter.)");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  box.appendChild(svg);
  const output1 = addElement123(box, "p");
  output1.setAttribute("aria-live", "polite");

  const replies = [
    "The Healer and the Hospital are joined by one tunnel, so they are neighbours.",
    "That is the Hospital itself. Pick a different shelter, joined to the Hospital by one tunnel.",
    "No single tunnel joins the Market and the Hospital. You must go through another shelter, so they are not neighbours.",
    "The School and the Hospital are joined by one tunnel, so they are neighbours.",
    "The Depot and the Hospital are joined by one tunnel, so they are neighbours.",
    "No single tunnel joins the Tower and the Hospital. You must go through another shelter, so they are not neighbours."
  ];
  drawGraph(svg, map, null, v => {
    // Mark only the chosen shelter (the colour is in style.css).
    for (const vertex of svg.querySelectorAll("[data-vertex]")) {
      vertex.setAttribute("aria-pressed", String(vertex.getAttribute("data-vertex") === String(v)));
    }
    answer(0, output1, [0, 3, 4].includes(v), replies[v]);
  });

  // Screen readers hear the shelter name.
  map.positions.forEach((p, v) => {
    svg.querySelector(`[data-vertex="${v}"]`).setAttribute("aria-label", map.labels[v]);
  });

  // Questions 2 and 3: pick an answer button.
  function choiceQuestion(index, question, choices) {
    addElement123(box, "p", question);
    const row = addElement123(box, "p");
    row.className = "choices"; // quiz answers
    const output = addElement123(box, "p");
    output.setAttribute("aria-live", "polite");
    for (const choice of choices) {
      const button = addElement123(row, "button", choice.text);
      button.type = "button";
      button.addEventListener("click", () => answer(index, output, choice.correct, choice.message));
    }
  }

  choiceQuestion(1, "2. How many edges does this graph have?", [
    { text: "5", correct: false, message: "Count every line once, including the one between the School and the Tower." },
    { text: "6", correct: true, message: "There are 6 lines, so 6 edges." },
    { text: "12", correct: false, message: "Each tunnel has two ends, but it is still only one edge." }
  ]);

  choiceQuestion(2, "3. We move the Depot to the bottom of the picture and keep its tunnel to the Hospital. Is it still the same graph?", [
    { text: "Yes", correct: true, message: "The shelters and connections are unchanged. Only the drawing moved." },
    { text: "No", correct: false, message: "Look at which pairs are joined. Did any tunnel appear or disappear?" }
  ]);
}

// ---------- Stage 2: Weights and spanning trees ----------
function showStage2(box, onPass) {
  box.textContent = "";

  addElement123(box, "p", "The survivors want to connect 7 shelters with tunnels, so that everyone can get supplies. A line shows where a tunnel can be dug. " +
    "The number on it is the supply cost of digging that tunnel. This number is called the weight of the edge.");
  addElement123(box, "p", "A path is a route along edges that does not visit any vertex twice. " +
    "A graph is connected if there is a path between every two vertices. " +
    "A cycle is a loop: a route of three or more edges that returns to its start without repeating any other vertex.");
  addElement123(box, "p", "A spanning tree is a choice of edges that connects every vertex and has no cycle. " +
    "With n vertices, a spanning tree always has exactly n − 1 edges. " +
    "Its total weight is the sum of the weights of its edges.");

  // The campus graph from the lectures, told as a shelter map.
  const campus = {
    n: 7,
    labels: ["Healer", "Hospital", "Market", "School", "Depot", "Tower", "Garage"],
    edges: [[0, 1, 4], [0, 2, 3], [1, 2, 5], [1, 3, 6], [2, 4, 7], [3, 4, 2],
            [3, 5, 9], [4, 5, 8], [4, 6, 10], [5, 6, 1], [1, 4, 11]]
      .map(([u, v, w]) => ({ u, v, w })),
    positions: [{ x: 70, y: 200 }, { x: 200, y: 70 }, { x: 200, y: 330 }, { x: 340, y: 110 },
                { x: 360, y: 290 }, { x: 500, y: 120 }, { x: 520, y: 310 }]
  };

  addElement123(box, "h3", "Check yourself");
  addElement123(box, "p", "1. Build a spanning tree. Press a tunnel to choose it, press it again to remove it. " +
    "Then press “Check my tunnels”. Any spanning tree is accepted; it does not have to be the cheapest.");

  const passed = [false, false];
  let finished = false;

  // Show feedback for one question and see whether both are solved.
  function answer(index, output, correct, message) {
    output.textContent = (correct ? "✓ Correct. " : "✗ Not yet. ") + message;
    if (correct) passed[index] = true;
    if (!finished && passed.every(Boolean)) {
      finished = true;
      addElement123(box, "p", "You passed Stage 2. You can go on.").setAttribute("role", "status");
      onPass();
    }
  }

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  box.appendChild(svg);
  const row = addElement123(box, "p");
  const summary = addElement123(box, "p");
  const checkButton = addElement123(box, "button", "Check my tunnels");
  checkButton.type = "button";
  const output1 = addElement123(box, "p");
  output1.setAttribute("aria-live", "polite");

  const chosen = new Set();
  const total = () => [...chosen].reduce((sum, e) => sum + e.w, 0);

  // Draw the chosen cables as thick tree edges.
  function redraw() {
    drawGraph(svg, campus, { treeEdges: [...chosen] });
    for (let v = 0; v < campus.n; v++) {
      svg.querySelector(`[data-vertex="${v}"]`).setAttribute("aria-label", `Shelter ${v}, ${campus.labels[v]}`);
    }
    summary.textContent = `Chosen: ${chosen.size} tunnels, total weight ${total()}.`;
  }

  for (const edge of campus.edges) {
    const name = `${edge.u}–${edge.v} (cost ${edge.w})`;
    const button = addElement123(row, "button", name);
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      if (chosen.has(edge)) chosen.delete(edge);
      else chosen.add(edge);
      button.setAttribute("aria-pressed", String(chosen.has(edge)));
      button.textContent = (chosen.has(edge) ? "✓ " : "") + name;
      output1.textContent = ""; // old feedback no longer applies
      redraw();
    });
  }

  // Look for a cycle, then for a building that is not connected.
  // label[v] names the group of v (the "label array" of the Kruskal notes).
  checkButton.addEventListener("click", () => {
    const label = [];
    for (let v = 0; v < campus.n; v++) label.push(v);

    for (const e of chosen) {
      const keep = label[e.u];
      const old = label[e.v];
      if (keep === old) {
        answer(0, output1, false, `Your tunnels contain a cycle. Shelters ${e.u} and ${e.v} are already connected ` +
          `another way, so the loop wastes supplies. Remove one tunnel of that loop.`);
        return;
      }
      for (let v = 0; v < campus.n; v++) {
        if (label[v] === old) label[v] = keep;
      }
    }

    const apart = label.findIndex(name => name !== label[0]);
    if (apart !== -1) {
      answer(0, output1, false, `There is no path from shelter 0 to shelter ${apart}. ` +
        `A spanning tree must connect all ${campus.n} shelters with ${campus.n - 1} tunnels.`);
      return;
    }
    answer(0, output1, true, `All ${campus.n} shelters are connected, there is no cycle, ` +
      `and you used ${chosen.size} tunnels. Total weight: ${total()}.`);
  });

  redraw();

  addElement123(box, "p", "2. A graph is connected and has 10 vertices. How many edges does each of its spanning trees have?");
  const row2 = addElement123(box, "p");
  row2.className = "choices"; // quiz answers
  const output2 = addElement123(box, "p");
  output2.setAttribute("aria-live", "polite");
  const choices = [
    { text: "8", correct: false, message: "8 edges cannot connect 10 vertices: the graph stays in at least two separate parts." },
    { text: "9", correct: true, message: "A spanning tree has n − 1 edges, and 10 − 1 = 9." },
    { text: "10", correct: false, message: "A tenth edge would join two vertices that are already connected, which makes a cycle." }
  ];
  for (const choice of choices) {
    const button = addElement123(row2, "button", choice.text);
    button.type = "button";
    button.addEventListener("click", () => answer(1, output2, choice.correct, choice.message));
  }
}

// ---------- Stage 3: The MST problem ----------
function showStage3(box, onPass) {
  box.textContent = "";

  addElement123(box, "p", "The survivors have few supplies, so they want the cheapest tunnel network. A graph usually has many spanning trees, and their total weights differ. " +
    "A minimum spanning tree (MST) is a spanning tree with the smallest total weight. " +
    "Finding one is called the MST problem.");
  addElement123(box, "p", "Why not list every spanning tree and pick the cheapest? With 10 vertices, " +
    "where every pair can be joined, there are already 100,000,000 different spanning trees.");

  // Graph H from the lectures: 10 vertices, 18 edges.
  const graph = {
    n: 10,
    labels: ["Healer", "Hospital", "Market", "School", "Depot", "Tower", "Garage",
      "Farm", "Library", "Station"],
    edges: [[0, 1, 7], [0, 2, 4], [0, 3, 9], [1, 3, 3], [2, 3, 6], [1, 4, 12], [3, 4, 5],
            [3, 5, 8], [2, 5, 13], [4, 6, 10], [5, 6, 2], [4, 7, 14], [6, 7, 11], [6, 8, 15],
            [5, 8, 16], [7, 9, 1], [8, 9, 17], [6, 9, 18]]
      .map(([u, v, w]) => ({ u, v, w })),
    positions: [{ x: 40, y: 200 }, { x: 150, y: 60 }, { x: 150, y: 340 }, { x: 190, y: 190 },
                { x: 310, y: 60 }, { x: 300, y: 320 }, { x: 390, y: 200 }, { x: 470, y: 60 },
                { x: 470, y: 340 }, { x: 560, y: 200 }]
  };

  addElement123(box, "h3", "Check yourself");
  addElement123(box, "p", "1. Find the cheapest spanning tree by hand. Press tunnels (edges) to choose them, then press " +
    "“Check my tree”. If you try 3 different spanning trees, you may ask to see the answer.");

  const passed = [false, false];
  let finished = false;

  // Show feedback for one question and see whether both are solved.
  function answer(index, output, correct, message) {
    output.textContent = (correct ? "✓ Correct. " : "✗ Not yet. ") + message;
    if (correct) finishQuestion(index);
  }

  // Mark a question as done; pass the stage when both are done.
  function finishQuestion(index) {
    passed[index] = true;
    if (!finished && passed.every(Boolean)) {
      finished = true;
      addElement123(box, "p", "You passed Stage 3. You can go on.").setAttribute("role", "status");
      onPass();
    }
  }

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  box.appendChild(svg);
  const row = addElement123(box, "p");
  const summary = addElement123(box, "p");
  const checkButton = addElement123(box, "button", "Check my tree");
  checkButton.type = "button";
  const showButton = addElement123(box, "button", "Show the cheapest tree");
  showButton.type = "button";
  showButton.disabled = true;
  const output1 = addElement123(box, "p");
  output1.setAttribute("aria-live", "polite");

  const chosen = new Set();
  const buttons = new Map(); // edge -> its button
  const tried = new Set();   // different spanning trees checked so far
  const total = () => [...chosen].reduce((sum, e) => sum + e.w, 0);

  // Update the drawing, the buttons and the total.
  function redraw() {
    drawGraph(svg, graph, { treeEdges: [...chosen] });
    for (let v = 0; v < graph.n; v++) {
      svg.querySelector(`[data-vertex="${v}"]`).setAttribute("aria-label", `Vertex ${v}, ${graph.labels[v]}`);
    }
    for (const [edge, button] of buttons) {
      const on = chosen.has(edge);
      button.setAttribute("aria-pressed", String(on));
      button.textContent = `${on ? "✓ " : ""}${edge.u}–${edge.v} (${edge.w})`;
    }
    summary.textContent = `Chosen: ${chosen.size} edges, total weight ${total()}.`;
  }

  for (const edge of graph.edges) {
    const button = addElement123(row, "button");
    button.type = "button";
    buttons.set(edge, button);
    button.addEventListener("click", () => {
      if (chosen.has(edge)) chosen.delete(edge);
      else chosen.add(edge);
      output1.textContent = ""; // old feedback no longer applies
      redraw();
    });
  }

  // Returns why the chosen edges are not a spanning tree, or "" if they are one.
  function problem() {
    const label = [];
    for (let v = 0; v < graph.n; v++) label.push(v);
    for (const e of chosen) {
      const keep = label[e.u];
      const old = label[e.v];
      if (keep === old) return "Your edges contain a cycle. Remove one edge of that loop.";
      for (let v = 0; v < graph.n; v++) {
        if (label[v] === old) label[v] = keep;
      }
    }
    const apart = label.findIndex(name => name !== label[0]);
    return apart === -1 ? "" : `There is no path from vertex 0 to vertex ${apart} yet.`;
  }

  // The cheapest tree always comes from our own Prim (prim.js).
  function cheapest() {
    if (typeof prim === "function") return prim(graph);
    output1.textContent = "The answer cannot be computed: prim.js is not loaded.";
    return null;
  }

  checkButton.addEventListener("click", () => {
    const why = problem();
    if (why) {
      answer(0, output1, false, why);
      return;
    }
    tried.add([...chosen].map(e => `${e.u}-${e.v}`).sort().join(" "));
    showButton.disabled = tried.size < 3;

    const best = cheapest();
    if (!best) return;
    if (total() === best.weight) {
      answer(0, output1, true, `You found the minimum spanning tree. Its weight is ${best.weight}.`);
    } else {
      answer(0, output1, false, `This is a spanning tree of weight ${total()}, but a cheaper one exists. ` +
        `Different spanning trees tried: ${tried.size}.`);
    }
  });

  showButton.addEventListener("click", () => {
    const best = cheapest();
    if (!best) return;
    // Select our own edge objects that match Prim's tree edges.
    chosen.clear();
    for (const t of best.treeEdges) {
      chosen.add(graph.edges.find(e => (e.u === t.u && e.v === t.v) || (e.u === t.v && e.v === t.u)));
    }
    redraw();
    finishQuestion(0);
    output1.textContent = `The cheapest spanning tree is now drawn. Its weight is ${best.weight}. ` +
      `Finding it by guessing is hard, so we need a rule.`;
  });

  redraw();

  addElement123(box, "p", "2. You found a spanning tree by guessing. Can you be sure it is the minimum spanning tree?");
  const row2 = addElement123(box, "p");
  row2.className = "choices"; // quiz answers
  const output2 = addElement123(box, "p");
  output2.setAttribute("aria-live", "polite");
  const choices = [
    { text: "Yes, if it has no cycle", correct: false,
      message: "Every spanning tree has no cycle, including the expensive ones." },
    { text: "Yes, if it has n − 1 edges", correct: false,
      message: "Every spanning tree has n − 1 edges, so this says nothing about cost." },
    { text: "No, another tree might be cheaper", correct: true,
      message: "We need a rule that is proven to give the cheapest tree. That is the next stage." }
  ];
  for (const choice of choices) {
    const button = addElement123(row2, "button", choice.text);
    button.type = "button";
    button.addEventListener("click", () => answer(1, output2, choice.correct, choice.message));
  }
}

// ---------- Add stages 1-3 to the list that index.html shows ----------
window.STAGES = window.STAGES || [];
window.STAGES.push(
  { id: "stage1", title: "Graphs", render: showStage1 },
  { id: "stage2", title: "Weights and spanning trees", render: showStage2 },
  { id: "stage3", title: "The MST problem", render: showStage3 }
);