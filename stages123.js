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

  addElement123(box, "p", "Think of a simple road map. It has cities, and roads between some of the cities.");
  addElement123(box, "p", "A graph keeps only that: a set of points, and lines that join some pairs of points. " +
    "A point is called a vertex (plural: vertices). A line is called an edge. Here, cities are vertices and roads are edges.");
  addElement123(box, "p", "Two vertices joined by an edge are neighbours. A road works in both directions, so if A is a neighbour of B, then B is a neighbour of A.");
  addElement123(box, "p", "Only the connections matter. Where we draw a point, or how long a line looks, does not change the graph.");

  // The toy road map from the lecture slides (not a real map).
  const names = ["Istanbul", "Ankara", "Izmir", "Konya", "Samsun", "Antalya"];
  const map = {
    n: 6,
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
  addElement123(box, "p", "1. Click a neighbour of Ankara. (Keyboard: press Tab to reach a city, then Enter.)");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  box.appendChild(svg);
  const output1 = addElement123(box, "p");
  output1.setAttribute("aria-live", "polite");

  const replies = [
    "Istanbul and Ankara are joined by one road, so they are neighbours.",
    "That is Ankara itself. Pick a different city, joined to Ankara by one road.",
    "No single road joins Izmir and Ankara. You must go through another city, so they are not neighbours.",
    "Konya and Ankara are joined by one road, so they are neighbours.",
    "Samsun and Ankara are joined by one road, so they are neighbours.",
    "No single road joins Antalya and Ankara. You must go through another city, so they are not neighbours."
  ];
  drawGraph(svg, map, null, v => answer(0, output1, [0, 3, 4].includes(v), replies[v]));

  // Write the city names next to the numbered circles.
  map.positions.forEach((p, v) => {
    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("x", p.x);
    label.setAttribute("y", p.y - 32);
    label.textContent = names[v];
    svg.appendChild(label);
    svg.querySelector(`[data-vertex="${v}"]`).setAttribute("aria-label", names[v]);
  });

  // Questions 2 and 3: pick an answer button.
  function choiceQuestion(index, question, choices) {
    addElement123(box, "p", question);
    const row = addElement123(box, "p");
    const output = addElement123(box, "p");
    output.setAttribute("aria-live", "polite");
    for (const choice of choices) {
      const button = addElement123(row, "button", choice.text);
      button.type = "button";
      button.addEventListener("click", () => answer(index, output, choice.correct, choice.message));
    }
  }

  choiceQuestion(1, "2. How many edges does this graph have?", [
    { text: "5", correct: false, message: "Count every line once, including the one between Konya and Antalya." },
    { text: "6", correct: true, message: "There are 6 lines, so 6 edges." },
    { text: "12", correct: false, message: "Each road has two ends, but it is still only one edge." }
  ]);

  choiceQuestion(2, "3. We move Samsun to the bottom of the picture and keep its road to Ankara. Is it still the same graph?", [
    { text: "Yes", correct: true, message: "The cities and connections are unchanged. Only the drawing moved." },
    { text: "No", correct: false, message: "Look at which pairs are joined. Did any road appear or disappear?" }
  ]);
}

// ---------- Stage 2: Weights and spanning trees ----------
function showStage2(box, onPass) {
  box.textContent = "";

  addElement123(box, "p", "A university wants to connect its 7 buildings with cables. A line shows where a cable can be laid. " +
    "The number on it is the cost of that cable. This number is called the weight of the edge.");
  addElement123(box, "p", "A path is a route along edges that does not visit any vertex twice. " +
    "A graph is connected if there is a path between every two vertices. " +
    "A cycle is a loop: a route of three or more edges that returns to its start without repeating any other vertex.");
  addElement123(box, "p", "A spanning tree is a choice of edges that connects every vertex and has no cycle. " +
    "With n vertices, a spanning tree always has exactly n − 1 edges. " +
    "Its total weight is the sum of the weights of its edges.");

  // The campus graph from the lectures.
  const campus = {
    n: 7,
    edges: [[0, 1, 4], [0, 2, 3], [1, 2, 5], [1, 3, 6], [2, 4, 7], [3, 4, 2],
            [3, 5, 9], [4, 5, 8], [4, 6, 10], [5, 6, 1], [1, 4, 11]]
      .map(([u, v, w]) => ({ u, v, w })),
    positions: [{ x: 70, y: 200 }, { x: 200, y: 70 }, { x: 200, y: 330 }, { x: 340, y: 110 },
                { x: 360, y: 290 }, { x: 500, y: 120 }, { x: 520, y: 310 }]
  };

  addElement123(box, "h3", "Check yourself");
  addElement123(box, "p", "1. Build a spanning tree. Press a cable to choose it, press it again to remove it. " +
    "Then press “Check my cables”. Any spanning tree is accepted; it does not have to be the cheapest.");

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
  const checkButton = addElement123(box, "button", "Check my cables");
  checkButton.type = "button";
  const output1 = addElement123(box, "p");
  output1.setAttribute("aria-live", "polite");

  const chosen = new Set();
  const total = () => [...chosen].reduce((sum, e) => sum + e.w, 0);

  // Draw the chosen cables as thick tree edges.
  function redraw() {
    drawGraph(svg, campus, { treeEdges: [...chosen] });
    for (let v = 0; v < campus.n; v++) {
      svg.querySelector(`[data-vertex="${v}"]`).setAttribute("aria-label", `Building ${v}`);
    }
    summary.textContent = `Chosen: ${chosen.size} cables, total weight ${total()}.`;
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
        answer(0, output1, false, `Your cables contain a cycle. Buildings ${e.u} and ${e.v} are already connected ` +
          `another way, so the loop wastes a cable. Remove one cable of that loop.`);
        return;
      }
      for (let v = 0; v < campus.n; v++) {
        if (label[v] === old) label[v] = keep;
      }
    }

    const apart = label.findIndex(name => name !== label[0]);
    if (apart !== -1) {
      answer(0, output1, false, `There is no path from building 0 to building ${apart}. ` +
        `A spanning tree must connect all ${campus.n} buildings with ${campus.n - 1} cables.`);
      return;
    }
    answer(0, output1, true, `All ${campus.n} buildings are connected, there is no cycle, ` +
      `and you used ${chosen.size} cables. Total weight: ${total()}.`);
  });

  redraw();

  addElement123(box, "p", "2. A graph is connected and has 10 vertices. How many edges does each of its spanning trees have?");
  const row2 = addElement123(box, "p");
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
  box.textContent = "Stage 3 is not written yet.";
}