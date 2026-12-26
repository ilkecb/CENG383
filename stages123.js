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
  box.textContent = "Stage 2 is not written yet.";
}

// ---------- Stage 3: The MST problem ----------
function showStage3(box, onPass) {
  box.textContent = "Stage 3 is not written yet.";
}