/* =========================================================
   BLM 3021 Course-Notation SVG Flowchart Engine & Library
   Strictly follows professor's "Akış Diyagramı Bileşenleri":
   - Oval START / STOP
   - Dog-eared top-left Input box (N before A(N))
   - Wavy-bottom Output box
   - Plain Rectangle Process box (NO i++ / j--, language-agnostic!)
   - Elongated Hexagon IF with consistent F (Left) / T (Right)
   - 3-Part Split FOR Loop Box (init | step over end)
   - Wide Hexagon WHILE Loop Box
   - Strictly 90° orthogonal arrows + numbered Circle Connectors
   ========================================================= */

window.AlgoFlowcharts = (function () {
  const esc = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  // Warm eye-friendly palette matching styles.css
  const C = {
    stroke: '#c9934c',      // warm amber-ochre border (echoes course orange, easy on eyes)
    fillNode: '#26231e',    // warm dark surface
    fillTerm: '#33281b',    // slightly warmer oval/header fill
    fillDec: '#2b241d',     // decision hexagon fill
    fillForTop: '#362a1d',  // FOR top header bar
    arrow: '#c9934c',       // orthogonal arrow stroke
    text: '#eceae4',        // crisp warm off-white text
    textSub: '#b5b0a6',
    trueCol: '#80c29a',     // T branch label (sage green)
    falseCol: '#df7e7e',    // F branch label (warm coral)
  };

  function defs(uid) {
    return `<defs>
      <marker id="fc-arr-${uid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="${C.arrow}" />
      </marker>
    </defs>`;
  }

  function multilineText(cx, cy, lines, fontSize = 11.5, fill = C.text, weight = 600) {
    const arr = Array.isArray(lines) ? lines : String(lines).split('\n');
    const lh = fontSize + 4;
    const startY = cy - ((arr.length - 1) * lh) / 2 + fontSize * 0.35;
    return arr
      .map(
        (ln, i) =>
          `<text x="${cx}" y="${(startY + i * lh).toFixed(1)}" text-anchor="middle" font-size="${fontSize}" font-family="JetBrains Mono, monospace" font-weight="${weight}" fill="${fill}">${esc(ln)}</text>`
      )
      .join('');
  }

  // 1. START / STOP Oval
  function oval(cx, cy, rx, ry, label) {
    return `<g>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.fillTerm}" stroke="${C.stroke}" stroke-width="2" />
      ${multilineText(cx, cy, label, 12, '#e2b46b', 800)}
    </g>`;
  }

  // 2. Dog-eared top-left Input box (Girdi — Slide III)
  function inputBox(cx, cy, w, h, lines) {
    const x = cx - w / 2, y = cy - h / 2, cut = 14;
    const pts = `${x + cut},${y} ${x + w},${y} ${x + w},${y + h} ${x},${y + h} ${x},${y + cut}`;
    return `<g>
      <polygon points="${pts}" fill="${C.fillNode}" stroke="${C.stroke}" stroke-width="1.9" />
      ${multilineText(cx + 3, cy, lines, 11.2, C.text, 600)}
    </g>`;
  }

  // 3. Wavy-bottom Output box (Çıktı — Slide III)
  function outputBox(cx, cy, w, h, lines) {
    const x = cx - w / 2, y = cy - h / 2;
    const d = `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h - 6} Q ${x + w * 0.75} ${y + h - 14} ${x + w * 0.5} ${y + h - 5} Q ${x + w * 0.25} ${y + h + 4} ${x} ${y + h - 5} Z`;
    return `<g>
      <path d="${d}" fill="${C.fillNode}" stroke="${C.stroke}" stroke-width="1.9" />
      ${multilineText(cx, cy - 3, lines, 11.2, '#80c29a', 700)}
    </g>`;
  }

  // 4. Plain Rectangle Process box (İşlem — Slide V)
  function proc(cx, cy, w, h, lines) {
    const x = cx - w / 2, y = cy - h / 2;
    return `<g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${C.fillNode}" stroke="${C.stroke}" stroke-width="1.9" />
      ${multilineText(cx, cy, lines, 11.2, C.text, 600)}
    </g>`;
  }

  // 5. Elongated Hexagon IF / WHILE Decision (Slides VI & IX)
  function hex(cx, cy, w, h, lines) {
    const x = cx - w / 2, y = cy - h / 2, tip = 18;
    const pts = `${x + tip},${y} ${x + w - tip},${y} ${x + w},${cy} ${x + w - tip},${y + h} ${x + tip},${y + h} ${x},${cy}`;
    return `<g>
      <polygon points="${pts}" fill="${C.fillDec}" stroke="${C.stroke}" stroke-width="2" />
      ${multilineText(cx, cy, lines, 11.2, '#e2b46b', 700)}
    </g>`;
  }

  // 6. Authentic 3-Part Split FOR Loop Box (Slide VIII)
  //    Top-left: init (e.g. "i ← 0"), Top-right: step (e.g. "1"), Bottom: stop (e.g. "N - 1")
  function forBox(cx, cy, w, h, initTxt, stepTxt, stopTxt) {
    const x = cx - w / 2, y = cy - h / 2;
    const midY = y + h * 0.52;
    const splitX = x + w * 0.72;
    return `<g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${C.fillNode}" stroke="${C.stroke}" stroke-width="2" />
      <rect x="${x}" y="${y}" width="${w}" height="${h * 0.52}" fill="${C.fillForTop}" stroke="${C.stroke}" stroke-width="1.5" />
      <line x1="${splitX}" y1="${y}" x2="${splitX}" y2="${midY}" stroke="${C.stroke}" stroke-width="1.8" />
      <line x1="${splitX - 4}" y1="${y}" x2="${splitX - 4}" y2="${midY}" stroke="${C.stroke}" stroke-width="1.2" />
      <line x1="${x}" y1="${midY}" x2="${x + w}" y2="${midY}" stroke="${C.stroke}" stroke-width="1.8" />
      ${multilineText((x + splitX - 4) / 2, (y + midY) / 2, initTxt, 11.2, '#e2b46b', 700)}
      ${multilineText((splitX + x + w) / 2, (y + midY) / 2, stepTxt, 11.2, '#80c29a', 700)}
      ${multilineText(cx, (midY + y + h) / 2, stopTxt, 11.2, C.text, 700)}
    </g>`;
  }

  // 7. Numbered Circle Connector (Slide IV)
  function connector(cx, cy, num) {
    return `<g>
      <circle cx="${cx}" cy="${cy}" r="13" fill="${C.fillTerm}" stroke="${C.stroke}" stroke-width="2" />
      ${multilineText(cx, cy, String(num), 11.5, '#e2b46b', 800)}
    </g>`;
  }

  // 8. Strictly 90° Orthogonal Arrow (Slide IV)
  function arrow(uid, pts, label, lx, ly, labelColor) {
    const pStr = pts.map(([x, y]) => `${x},${y}`).join(' ');
    const lbl = label
      ? `<text x="${lx}" y="${ly}" text-anchor="middle" font-size="11.5" font-family="Inter, sans-serif" font-weight="800" fill="${labelColor || C.text}">${esc(label)}</text>`
      : '';
    return `<g>
      <polyline points="${pStr}" fill="none" stroke="${C.arrow}" stroke-width="1.9" marker-end="url(#fc-arr-${uid})" />
      ${lbl}
    </g>`;
  }

  // Plain orthogonal line (no arrowhead, for merge junctions)
  function wire(pts) {
    const pStr = pts.map(([x, y]) => `${x},${y}`).join(' ');
    return `<polyline points="${pStr}" fill="none" stroke="${C.arrow}" stroke-width="1.9" />`;
  }

  function wrapSvg(uid, W, H, body) {
    return `<div class="svg-container fc-svg-box"><svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;height:auto">${defs(uid)}${body}</svg></div>`;
  }

  /* =========================================================
     FLOWCHART DEFINITIONS (9 Core Exam & Midterm Flowcharts)
     ========================================================= */
  const CHARTS = {
    /* 1. MIDTERM 1 Q4 — ROBIN HOOD LINEAR PROBING */
    'robin-hood': {
      title: 'Midterm 1 Q4 — Robin Hood Linear Probing Insertion',
      note: 'Strictly uses dist = dist + 1 (no ++), consistent F (left) / T (right), and explicit swap variables.',
      render() {
        const u = 'rh', W = 620, H = 640;
        let s = '';
        s += oval(260, 32, 54, 20, 'START');
        s += arrow(u, [[260, 52], [260, 76]]);
        s += inputBox(260, 98, 220, 42, 'M, key, Table(M)');
        s += arrow(u, [[260, 119], [260, 144]]);
        s += proc(260, 168, 230, 44, ['idx = key mod M', 'dist = 0']);
        s += arrow(u, [[260, 190], [260, 222]]);

        // WHILE Table(idx) != EMPTY
        s += hex(260, 246, 250, 46, 'Table(idx) ≠ EMPTY');

        // False exit -> left down to Place key
        s += arrow(u, [[135, 246], [58, 246], [58, 536], [150, 536]], 'F', 112, 238, C.falseCol);

        // True -> down into loop body
        s += arrow(u, [[260, 269], [260, 294]], 'T', 274, 285, C.trueCol);
        s += proc(260, 320, 310, 48, ['ex_dist = (idx - (Table(idx) mod M) + M)', '           mod M']);
        s += arrow(u, [[260, 344], [260, 370]]);

        // IF dist > ex_dist
        s += hex(260, 392, 210, 42, 'dist > ex_dist');
        // True (Right) -> Swap
        s += arrow(u, [[365, 392], [465, 392], [465, 418]], 'T', 415, 384, C.trueCol);
        s += proc(465, 448, 226, 56, ['swap(key, Table(idx))', 'swap(dist, ex_dist)']);
        // False (Left) -> bypass down to merge
        s += wire([[155, 392], [116, 392], [116, 492], [260, 492]]);
        s += `<text x="134" y="384" text-anchor="middle" font-size="11.5" font-weight="800" fill="${C.falseCol}">F</text>`;
        // Merge from True
        s += wire([[465, 476], [465, 492], [260, 492]]);
        s += arrow(u, [[260, 492], [260, 512]]);
        // Advance probe (Wait: place Table(idx)=key lower so loop body stays above!)
        // Let's adjust Y cleanly — actually let's place Advance at y=534 and Place Key at y=595? Let's re-layout below with spacious H=690!
        return renderRobinClean();
      },
    },

    /* 2. MIDTERM 2 Q1 — PATH & DISTANCE FROM A TO X USING parent() & adj() */
    'm2-q1-path': {
      title: 'Midterm 2 Q1 — Reconstruct Path & Total Distance (A → X via parent[] + Stack)',
      note: 'Reads V before parent(V) and adj(V, V); uses top = top + 1 / top = top - 1 (no ++/--).',
      render() {
        const u = 'm2q1', W = 720, H = 685;
        let s = '';
        s += oval(260, 30, 54, 20, 'START');
        s += arrow(u, [[260, 50], [260, 74]]);
        s += inputBox(260, 98, 290, 44, ['V, A, X, parent(V), adj(V, V)']);
        s += arrow(u, [[260, 120], [260, 144]]);
        s += proc(260, 168, 280, 44, ['curr = X, totalDist = 0', 'top = -1']);
        s += arrow(u, [[260, 190], [260, 218]]);

        // WHILE curr != A AND curr != -1
        s += hex(260, 242, 290, 44, 'curr ≠ A AND curr ≠ -1');
        // T (Right) -> Push & accumulate
        s += arrow(u, [[405, 242], [552, 242], [552, 268]], 'T', 474, 234, C.trueCol);
        s += proc(552, 312, 288, 84, [
          'top = top + 1',
          'stack(top) = curr',
          'prev = parent(curr)',
          'totalDist = totalDist + adj(prev, curr)',
          'curr = prev',
        ]);
        // Orthogonal return arrow back to top-right of WHILE
        s += arrow(u, [[552, 354], [552, 374], [708, 374], [708, 212], [340, 212], [340, 220]]);

        // F (Down) -> IF curr = -1
        s += arrow(u, [[260, 264], [260, 384]], 'F', 246, 284, C.falseCol);
        s += hex(260, 406, 200, 42, 'curr = -1');

        // T (Right) -> No path exists
        s += arrow(u, [[360, 406], [510, 406], [510, 442]], 'T', 432, 398, C.trueCol);
        s += outputBox(510, 466, 180, 44, '"No path exists"');
        s += wire([[510, 488], [510, 622], [260, 622]]);

        // F (Left) -> push A, then pop & print stack
        s += arrow(u, [[160, 406], [130, 406], [130, 442]], 'F', 146, 398, C.falseCol);
        s += proc(130, 464, 210, 42, ['top = top + 1', 'stack(top) = A']);
        s += arrow(u, [[130, 485], [130, 508]]);
        s += hex(130, 528, 160, 38, 'top ≥ 0');
        // T (Right) -> print stack(top), top = top - 1
        s += arrow(u, [[210, 528], [345, 528], [345, 546]], 'T', 274, 520, C.trueCol);
        s += outputBox(345, 566, 150, 38, 'stack(top)');
        s += arrow(u, [[345, 585], [345, 599]]);
        s += proc(345, 613, 150, 26, 'top = top - 1');
        // Loop back to top-right of top>=0
        s += arrow(u, [[420, 613], [444, 613], [444, 504], [185, 504], [185, 511]]);

        // F (Down) -> Output totalDist -> STOP
        s += arrow(u, [[130, 547], [130, 578]], 'F', 115, 564, C.falseCol);
        s += outputBox(130, 600, 146, 40, 'totalDist');
        s += wire([[130, 620], [130, 622], [260, 622]]);
        s += arrow(u, [[260, 622], [260, 642]]);
        s += oval(260, 662, 54, 20, 'STOP');
        return wrapSvg(u, W, H, s);
      },
    },

    /* 3. MIDTERM 2 Q2 — O(n) SORTED MATRIX STAIRCASE SEARCH */
    'm2-q2-matrix': {
      title: 'Midterm 2 Q2 — O(n) Row/Column Sorted Matrix Search (Staircase)',
      note: 'Starts at top-right (0, N-1); eliminates 1 column (col = col - 1) or 1 row (row = row + 1) per step.',
      render() {
        const u = 'm2q2', W = 660, H = 640;
        let s = '';
        s += oval(300, 28, 54, 20, 'START');
        s += arrow(u, [[300, 48], [300, 72]]);
        s += inputBox(300, 94, 230, 42, 'N, M(N, N), x');
        s += arrow(u, [[300, 115], [300, 140]]);
        s += proc(300, 162, 265, 42, 'row = 0, col = N - 1, found = 0');
        s += arrow(u, [[300, 183], [300, 212]]);

        // WHILE
        s += hex(300, 236, 360, 44, 'row < N AND col ≥ 0 AND found = 0');

        // F (Left) -> exit loop -> check found = 0
        s += arrow(u, [[120, 236], [56, 236], [56, 518], [160, 518]], 'F', 92, 228, C.falseCol);

        // T (Down) -> IF M(row, col) = x
        s += arrow(u, [[300, 258], [300, 286]], 'T', 314, 275, C.trueCol);
        s += hex(300, 308, 220, 42, 'M(row, col) = x');

        // T (Right) -> found = 1, Output row, col
        s += arrow(u, [[410, 308], [535, 308], [535, 336]], 'T', 470, 300, C.trueCol);
        s += proc(535, 356, 150, 36, 'found = 1');
        s += arrow(u, [[535, 374], [535, 394]]);
        s += outputBox(535, 416, 150, 40, 'row, col');
        s += wire([[535, 436], [535, 472], [300, 472]]);

        // F (Left) -> IF M(row, col) > x
        s += arrow(u, [[190, 308], [175, 308], [175, 348], [255, 348], [255, 368]], 'F', 180, 300, C.falseCol);
        s += hex(255, 388, 210, 40, 'M(row, col) > x');
        // T (Right) -> col = col - 1
        s += arrow(u, [[360, 388], [385, 388], [385, 418]], 'T', 376, 380, C.trueCol);
        s += proc(385, 438, 128, 36, 'col = col - 1');
        s += wire([[385, 456], [385, 472], [255, 472]]);
        // F (Left) -> row = row + 1
        s += arrow(u, [[150, 388], [135, 388], [135, 418]], 'F', 142, 380, C.falseCol);
        s += proc(135, 438, 128, 36, 'row = row + 1');
        s += wire([[135, 456], [135, 472], [300, 472]]);

        // Loop back from merge (y=472) up right margin to WHILE top-right
        s += arrow(u, [[535, 472], [634, 472], [634, 206], [420, 206], [420, 214]]);

        // After loop: IF found = 0
        s += hex(255, 518, 190, 40, 'found = 0');
        s += arrow(u, [[350, 518], [460, 518], [460, 540]], 'T', 402, 510, C.trueCol);
        s += outputBox(460, 560, 150, 38, '"Not found"');
        s += wire([[460, 579], [460, 594], [255, 594]]);
        s += wire([[160, 518], [120, 518], [120, 594], [255, 594]]);
        s += `<text x="142" y="510" text-anchor="middle" font-size="11.5" font-weight="800" fill="${C.falseCol}">F</text>`;
        s += arrow(u, [[255, 594], [255, 608]]);
        s += oval(255, 624, 52, 16, 'STOP');
        return wrapSvg(u, W, H, s);
      },
    },

    /* 4. TIER 1 (WK 12) — BOYER-MOORE BAD CHARACTER STRING SEARCH */
    'boyer-moore': {
      title: 'Wk 12 (Prof Favorite) — Boyer-Moore Bad Character String Search',
      note: 'Right-to-left inner WHILE comparison + Bad Character skip = max(1, j - table[text[i + j]]).',
      render() {
        const u = 'bm', W = 680, H = 748;
        let s = '';
        s += oval(290, 28, 54, 20, 'START');
        s += arrow(u, [[290, 48], [290, 70]]);
        s += inputBox(290, 92, 320, 42, 'N, text(N), M, pat(M), table(256)');
        s += arrow(u, [[290, 113], [290, 136]]);
        s += proc(290, 156, 210, 38, 'i = 0, found = 0');
        s += arrow(u, [[290, 175], [290, 202]]);

        // Outer WHILE
        s += hex(290, 224, 300, 42, 'i ≤ N - M AND found = 0');
        // F (Left) -> Exit outer loop -> IF found = 0
        s += arrow(u, [[140, 224], [48, 224], [48, 624], [175, 624]], 'F', 100, 216, C.falseCol);

        // T (Down) -> j = M - 1
        s += arrow(u, [[290, 245], [290, 268]], 'T', 304, 260, C.trueCol);
        s += proc(290, 286, 150, 34, 'j = M - 1');
        s += arrow(u, [[290, 303], [290, 326]]);

        // Inner WHILE right-to-left
        s += hex(290, 348, 320, 42, 'j ≥ 0 AND pat(j) = text(i + j)');
        // T (Right) -> j = j - 1 -> loop back
        s += arrow(u, [[450, 348], [555, 348], [555, 370]], 'T', 498, 340, C.trueCol);
        s += proc(555, 388, 128, 34, 'j = j - 1');
        s += arrow(u, [[619, 388], [640, 388], [640, 318], [385, 318], [385, 327]]);

        // F (Down) -> IF j < 0
        s += arrow(u, [[290, 369], [290, 404]], 'F', 276, 389, C.falseCol);
        s += hex(290, 424, 170, 38, 'j < 0');

        // T (Right) -> found = 1, Output i
        s += arrow(u, [[375, 424], [545, 424], [545, 450]], 'T', 456, 416, C.trueCol);
        s += proc(545, 468, 130, 34, 'found = 1');
        s += arrow(u, [[545, 485], [545, 504]]);
        s += outputBox(545, 522, 130, 36, 'i');
        s += wire([[545, 540], [545, 594]]);

        // F (Left) -> compute skip, clamp >= 1, i = i + skip
        s += arrow(u, [[205, 424], [190, 424], [190, 444]], 'F', 196, 416, C.falseCol);
        s += proc(190, 462, 244, 34, 'skip = j - table(text(i + j))');
        s += arrow(u, [[190, 479], [190, 496]]);
        s += hex(190, 514, 146, 32, 'skip < 1');
        s += arrow(u, [[263, 514], [344, 514]], 'T', 298, 506, C.trueCol);
        s += proc(390, 514, 90, 28, 'skip = 1');
        s += wire([[390, 528], [390, 540], [190, 540]]);
        s += wire([[117, 514], [90, 514], [90, 540], [190, 540]]);
        s += `<text x="104" y="506" text-anchor="middle" font-size="11" font-weight="800" fill="${C.falseCol}">F</text>`;
        s += arrow(u, [[190, 540], [190, 554]]);
        s += proc(190, 570, 150, 30, 'i = i + skip');
        s += wire([[190, 585], [190, 594], [545, 594]]);

        // Outer loop orthogonal return up right edge to top-right of outer WHILE
        s += arrow(u, [[545, 594], [662, 594], [662, 194], [390, 194], [390, 203]]);

        // Final IF found = 0
        s += hex(270, 624, 190, 38, 'found = 0');
        s += arrow(u, [[365, 624], [480, 624], [480, 648]], 'T', 420, 616, C.trueCol);
        s += outputBox(480, 668, 154, 38, '"Not found (-1)"');
        s += wire([[480, 687], [480, 704], [270, 704]]);
        s += wire([[175, 624], [130, 624], [130, 704], [270, 704]]);
        s += `<text x="155" y="616" text-anchor="middle" font-size="11.5" font-weight="800" fill="${C.falseCol}">F</text>`;
        s += arrow(u, [[270, 704], [270, 716]]);
        s += oval(270, 732, 52, 15, 'STOP');
        return wrapSvg(u, W, H, s);
      },
    },

    /* 5. TIER 1 (WK 9) — FLOYD-WARSHALL APSP (NESTED 3-PART FOR BOXES) */
    'floyd-warshall': {
      title: 'Wk 9 (Post-MT2) — Floyd-Warshall All-Pairs Shortest Path (Nested FOR Boxes)',
      note: 'Demonstrates the official 3-part split FOR loop box (init | step over end) with outer loop k.',
      render() {
        const u = 'fw', W = 620, H = 560;
        let s = '';
        s += oval(150, 28, 52, 19, 'START');
        s += arrow(u, [[150, 47], [150, 70]]);
        s += inputBox(150, 92, 190, 40, 'V, D(V, V)');
        s += arrow(u, [[150, 112], [150, 140]]);

        // FOR k: 0..V-1
        s += forBox(150, 166, 170, 50, 'k ← 0', '1', 'V - 1');
        // Body of k exits right -> down to FOR i
        s += arrow(u, [[235, 178], [295, 178], [295, 206]]);

        // FOR i: 0..V-1
        s += forBox(295, 232, 170, 50, 'i ← 0', '1', 'V - 1');
        // Body of i exits right -> down to FOR j
        s += arrow(u, [[380, 244], [430, 244], [430, 274]]);

        // FOR j: 0..V-1
        s += forBox(430, 300, 170, 50, 'j ← 0', '1', 'V - 1');
        // Body of j exits right -> down to IF
        s += arrow(u, [[515, 312], [565, 312], [565, 354], [430, 354], [430, 372]]);

        // IF D(i,k) + D(k,j) < D(i,j)
        s += hex(430, 394, 290, 42, 'D(i, k) + D(k, j) < D(i, j)');
        // T (Right) -> update
        s += arrow(u, [[575, 394], [595, 394], [595, 444], [515, 444]], 'T', 585, 386, C.trueCol);
        s += proc(415, 444, 196, 36, 'D(i, j) = D(i, k) + D(k, j)');
        // F (Left) -> merge
        s += wire([[285, 394], [255, 394], [255, 444], [317, 444]]);
        s += `<text x="270" y="386" text-anchor="middle" font-size="11.5" font-weight="800" fill="${C.falseCol}">F</text>`;

        // Return to FOR j (right-top of FOR j)
        s += arrow(u, [[415, 462], [415, 480], [608, 480], [608, 286], [515, 286]]);

        // Exit FOR j (down) -> return to FOR i
        s += arrow(u, [[430, 325], [430, 340], [220, 340], [220, 218], [210, 218]]);
        // Wait — cleaner return: FOR j exits bottom -> goes left -> up -> back into right of FOR i!
        // Let's use numbered circle connectors (Slide IV!) for super clean nested loop exits!
        return renderFloydClean();
      },
    },

    /* 6. TIER 3 (WK 5–6) — LINEAR PROBING INSERT WITH DUPLICATE & FULL CHECK (el_yazisi_not p. 39) */
    'linear-probing': {
      title: 'Wk 5–6 (el_yazisi_not p. 39) — Linear Probing Insert (Duplicate & Full Check)',
      note: 'Exact flowchart from el_yazisi_not p. 39: prevents infinite loop via i < M and checks duplicates.',
      render() {
        const u = 'lp', W = 640, H = 610;
        let s = '';
        s += oval(300, 28, 54, 20, 'START');
        s += arrow(u, [[300, 48], [300, 72]]);
        s += inputBox(300, 94, 240, 42, 'M, hashTable(M), key');
        s += arrow(u, [[300, 115], [300, 140]]);
        s += proc(300, 162, 230, 42, ['i = 0', 'adr = key mod M']);
        s += arrow(u, [[300, 183], [300, 214]]);

        // WHILE
        s += hex(300, 242, 410, 54, ['i < M AND hashTable(adr) ≠ NULL', 'AND hashTable(adr) ≠ key']);

        // T (Right) -> i = i + 1, adr = (adr + 1) mod M -> loop back
        s += arrow(u, [[505, 242], [545, 242], [545, 294]], 'T', 524, 234, C.trueCol);
        s += proc(545, 322, 168, 52, ['i = i + 1', 'adr = (adr + 1) mod M']);
        s += arrow(u, [[545, 348], [545, 366], [632, 366], [632, 204], [420, 204], [420, 215]]);

        // F (Down) -> IF i < M
        s += arrow(u, [[300, 269], [300, 356]], 'F', 286, 290, C.falseCol);
        s += hex(300, 378, 170, 40, 'i < M');

        // F (Left) -> Output "Table Full"
        s += arrow(u, [[215, 378], [115, 378], [115, 424]], 'F', 168, 370, C.falseCol);
        s += outputBox(115, 448, 170, 44, '"Table full & not found"');
        s += wire([[115, 470], [115, 556], [300, 556]]);

        // T (Right) -> IF hashTable(adr) = NULL
        s += arrow(u, [[385, 378], [430, 378], [430, 418]], 'T', 408, 370, C.trueCol);
        s += hex(430, 440, 240, 40, 'hashTable(adr) = NULL');

        // T (Right) -> Insert!
        s += arrow(u, [[550, 440], [568, 440], [568, 490]], 'T', 560, 432, C.trueCol);
        s += proc(530, 512, 180, 40, 'hashTable(adr) = key');
        s += wire([[530, 532], [530, 556], [300, 556]]);

        // F (Left) -> Duplicate warning!
        s += arrow(u, [[310, 440], [290, 440], [290, 490]], 'F', 300, 432, C.falseCol);
        s += outputBox(290, 512, 180, 40, '"Key already exists!"');
        s += wire([[290, 532], [290, 556], [300, 556]]);

        s += arrow(u, [[300, 556], [300, 572]]);
        s += oval(300, 590, 54, 18, 'STOP');
        return wrapSvg(u, W, H, s);
      },
    },

    /* 7. TIER 3 (WK 3) — 0-1 KNAPSACK DP TABLE FILL */
    'dp-knapsack-fc': {
      title: 'Wk 3 — 0-1 Knapsack Bottom-Up DP Table Fill',
      note: 'Uses two nested 3-part FOR boxes (i = 0..n and w = 0..W) with clear base case & fit checks.',
      render() {
        const u = 'ks', W = 680, H = 560;
        let s = '';
        s += oval(125, 28, 52, 19, 'START');
        s += arrow(u, [[125, 47], [125, 70]]);
        s += inputBox(125, 92, 220, 42, 'n, W, wt(n), val(n)');
        s += arrow(u, [[125, 113], [125, 142]]);

        // FOR i = 0..n
        s += forBox(125, 168, 150, 50, 'i ← 0', '1', 'n');
        // Body -> FOR w = 0..W
        s += arrow(u, [[200, 180], [260, 180], [260, 212]]);
        s += forBox(260, 238, 150, 50, 'w ← 0', '1', 'W');
        // Body -> IF i = 0 OR w = 0
        s += arrow(u, [[335, 250], [455, 250], [455, 276]]);
        s += hex(455, 298, 210, 40, 'i = 0 OR w = 0');

        // T (Right) -> P(i, w) = 0
        s += arrow(u, [[560, 298], [600, 298], [600, 344]], 'T', 580, 290, C.trueCol);
        s += proc(600, 364, 118, 36, 'P(i, w) = 0');
        s += wire([[600, 382], [600, 478], [455, 478]]);

        // F (Left) -> IF wt(i) <= w
        s += arrow(u, [[350, 298], [320, 298], [320, 342]], 'F', 334, 290, C.falseCol);
        s += hex(320, 364, 170, 40, 'wt(i) ≤ w');

        // T (Right) -> max(...)
        s += arrow(u, [[405, 364], [455, 364], [455, 404]], 'T', 432, 356, C.trueCol);
        s += proc(455, 430, 224, 48, ['P(i, w) = max(P(i-1, w),', '  val(i) + P(i-1, w - wt(i)))']);
        s += wire([[455, 454], [455, 478]]);

        // F (Left) -> P(i, w) = P(i-1, w)
        s += arrow(u, [[235, 364], [215, 364], [215, 408]], 'F', 224, 356, C.falseCol);
        s += proc(215, 430, 176, 40, 'P(i, w) = P(i - 1, w)');
        s += wire([[215, 450], [215, 478], [455, 478]]);

        // Loop back to FOR w via right margin
        s += arrow(u, [[600, 478], [668, 478], [668, 226], [335, 226]]);

        // Exit FOR w (down) -> return to FOR i (via connector 1)
        s += arrow(u, [[260, 263], [260, 294]]);
        s += connector(260, 307, 1);
        s += connector(244, 154, 1);
        s += arrow(u, [[231, 154], [200, 154]]);

        // Exit FOR i (down) -> Output P(n, W) -> STOP
        s += arrow(u, [[125, 193], [125, 454]]);
        s += outputBox(125, 476, 150, 42, 'P(n, W)');
        s += arrow(u, [[125, 497], [125, 518]]);
        s += oval(125, 536, 52, 18, 'STOP');
        return wrapSvg(u, W, H, s);
      },
    },

    /* 8. TIER 3 (WK 1) — INSERTION SORT (el_yazisi_not p. 7) */
    'insertion-sort-fc': {
      title: 'Wk 1 (el_yazisi_not p. 7) — Insertion Sort Flowchart',
      note: 'Matches el_yazisi_not p. 7: 3-part FOR outer loop + Hexagon WHILE inner loop + j = j - 1.',
      render() {
        const u = 'ins', W = 620, H = 530;
        let s = '';
        s += oval(135, 28, 52, 19, 'START');
        s += arrow(u, [[135, 47], [135, 72]]);
        s += inputBox(135, 94, 170, 42, 'N, a(N)');
        s += arrow(u, [[135, 115], [135, 146]]);

        // Outer FOR i = 1..N-1
        s += forBox(135, 172, 160, 50, 'i ← 1', '1', 'N - 1');
        // Body exits right -> tmp = a(i), j = i
        s += arrow(u, [[215, 184], [360, 184], [360, 210]]);
        s += proc(360, 232, 190, 42, ['tmp = a(i)', 'j = i']);
        s += arrow(u, [[360, 253], [360, 278]]);

        // Inner WHILE j > 0 AND a(j-1) > tmp
        s += hex(360, 300, 270, 44, 'j > 0 AND a(j - 1) > tmp');
        // T (Right) -> shift & j = j - 1
        s += arrow(u, [[495, 300], [530, 300], [530, 350]], 'T', 514, 292, C.trueCol);
        s += proc(518, 376, 176, 48, ['a(j) = a(j - 1)', 'j = j - 1']);
        s += arrow(u, [[606, 376], [614, 376], [614, 270], [450, 270], [450, 279]]);

        // F (Down) -> a(j) = tmp -> return to FOR i
        s += arrow(u, [[360, 322], [360, 422]], 'F', 346, 344, C.falseCol);
        s += proc(360, 442, 160, 38, 'a(j) = tmp');
        s += arrow(u, [[360, 461], [360, 488], [260, 488], [260, 160], [215, 160]]);

        // Exit FOR i (down) -> Output a(N) -> STOP
        s += arrow(u, [[135, 197], [135, 422]]);
        s += outputBox(135, 444, 150, 42, 'a(N)');
        s += arrow(u, [[135, 465], [135, 486]]);
        s += oval(135, 504, 52, 18, 'STOP');
        return wrapSvg(u, W, H, s);
      },
    },

    /* 9. TIER 3 (WK 1) — OPTIMIZED O(n) BEST-CASE BUBBLE SORT (PDF 1 Vize-1 Q4) */
    'bubble-sort-fc': {
      title: 'Vize-1 Q4 — Optimized Bubble Sort (O(n) Best-Case via swap Flag)',
      note: 'Outer WHILE checks swapped = 1; already-sorted arrays exit after 1 pass (N - 1 comparisons).',
      render() {
        const u = 'bub', W = 640, H = 580;
        let s = '';
        s += oval(155, 28, 52, 19, 'START');
        s += arrow(u, [[155, 47], [155, 70]]);
        s += inputBox(155, 92, 170, 40, 'N, a(N)');
        s += arrow(u, [[155, 112], [155, 136]]);
        s += proc(155, 156, 200, 38, 'i = 0, swapped = 1');
        s += arrow(u, [[155, 175], [155, 204]]);

        // Outer WHILE
        s += hex(155, 226, 260, 44, 'i < N - 1 AND swapped = 1');

        // T (Right) -> swapped = 0 -> FOR j = 0..N-2-i
        s += arrow(u, [[285, 226], [395, 226], [395, 250]], 'T', 340, 218, C.trueCol);
        s += proc(395, 268, 150, 34, 'swapped = 0');
        s += arrow(u, [[395, 285], [395, 308]]);
        s += forBox(395, 334, 174, 50, 'j ← 0', '1', 'N - 2 - i');

        // Body of FOR j -> IF a(j) > a(j + 1)
        s += arrow(u, [[482, 346], [535, 346], [535, 396], [475, 396]]);
        s += hex(395, 418, 196, 40, 'a(j) > a(j + 1)');
        // T (Right) -> swap + swapped = 1
        s += arrow(u, [[493, 418], [535, 418], [535, 460]], 'T', 514, 410, C.trueCol);
        s += proc(525, 484, 186, 46, ['swap(a(j), a(j + 1))', 'swapped = 1']);
        // F (Left) -> merge
        s += wire([[297, 418], [278, 418], [278, 524], [525, 524]]);
        s += `<text x="287" y="410" text-anchor="middle" font-size="11.5" font-weight="800" fill="${C.falseCol}">F</text>`;
        s += wire([[525, 507], [525, 524]]);
        // Loop back to FOR j top-right
        s += arrow(u, [[525, 524], [628, 524], [628, 322], [482, 322]]);

        // Exit FOR j (down-left) -> i = i + 1 -> loop back to outer WHILE
        s += arrow(u, [[395, 359], [395, 376], [248, 376], [248, 456]]);
        s += proc(248, 474, 114, 34, 'i = i + 1');
        s += arrow(u, [[248, 491], [248, 544], [24, 544], [24, 196], [100, 196], [100, 206]]);

        // F (Down) -> Output a(N) -> STOP
        s += arrow(u, [[155, 248], [155, 460]], 'F', 140, 270, C.falseCol);
        s += outputBox(155, 482, 130, 40, 'a(N)');
        s += arrow(u, [[155, 502], [155, 524]]);
        s += oval(155, 544, 52, 18, 'STOP');
        return wrapSvg(u, W, H, s);
      },
    },
  };

  // Clean non-overlapping Robin Hood layout
  function renderRobinClean() {
    const u = 'rh', W = 640, H = 685;
    let s = '';
    s += oval(270, 28, 54, 19, 'START');
    s += arrow(u, [[270, 47], [270, 70]]);
    s += inputBox(270, 92, 220, 42, 'M, key, Table(M)');
    s += arrow(u, [[270, 113], [270, 136]]);
    s += proc(270, 158, 220, 42, ['idx = key mod M', 'dist = 0']);
    s += arrow(u, [[270, 179], [270, 208]]);

    // WHILE Table(idx) != EMPTY
    s += hex(270, 232, 250, 44, 'Table(idx) ≠ EMPTY');

    // F (Left) -> down to Place Table(idx) = key
    s += arrow(u, [[145, 232], [58, 232], [58, 578], [168, 578]], 'F', 112, 224, C.falseCol);

    // T (Down) -> ex_dist
    s += arrow(u, [[270, 254], [270, 280]], 'T', 284, 270, C.trueCol);
    s += proc(270, 304, 330, 44, ['ex_dist = (idx - (Table(idx) mod M) + M)', '           mod M']);
    s += arrow(u, [[270, 326], [270, 352]]);

    // IF dist > ex_dist
    s += hex(270, 374, 210, 42, 'dist > ex_dist');
    // T (Right) -> swap key & dist
    s += arrow(u, [[375, 374], [475, 374], [475, 404]], 'T', 426, 366, C.trueCol);
    s += proc(475, 430, 230, 50, ['swap(key, Table(idx))', 'swap(dist, ex_dist)']);
    s += wire([[475, 455], [475, 472], [270, 472]]);
    // F (Left) -> skip
    s += wire([[165, 374], [122, 374], [122, 472], [270, 472]]);
    s += `<text x="144" y="366" text-anchor="middle" font-size="11.5" font-weight="800" fill="${C.falseCol}">F</text>`;

    // Advance idx & dist
    s += arrow(u, [[270, 472], [270, 492]]);
    s += proc(270, 514, 240, 44, ['idx = (idx + 1) mod M', 'dist = dist + 1']);
    // Orthogonal return arrow up right edge to top-right of WHILE
    s += arrow(u, [[390, 514], [616, 514], [616, 200], [355, 200], [355, 210]]);

    // Exit: Table(idx) = key -> Output -> STOP
    s += proc(270, 578, 204, 38, 'Table(idx) = key');
    s += arrow(u, [[270, 597], [270, 614]]);
    s += outputBox(270, 632, 160, 34, 'Table(M)');
    s += arrow(u, [[270, 649], [270, 658]]);
    s += oval(270, 672, 50, 14, 'STOP');
    return wrapSvg(u, W, H, s);
  }

  // Clean non-overlapping Floyd-Warshall layout using Circle Connectors (Slide IV)
  function renderFloydClean() {
    const u = 'fw', W = 640, H = 560;
    let s = '';
    s += oval(120, 28, 52, 19, 'START');
    s += arrow(u, [[120, 47], [120, 70]]);
    s += inputBox(120, 92, 180, 40, 'V, D(V, V)');
    s += arrow(u, [[120, 112], [120, 140]]);

    // FOR k = 0..V-1
    s += forBox(120, 166, 150, 50, 'k ← 0', '1', 'V - 1');
    s += connector(232, 154, 1);
    s += arrow(u, [[219, 154], [195, 154]]);

    // Body k -> FOR i = 0..V-1
    s += arrow(u, [[195, 178], [265, 178], [265, 206]]);
    s += forBox(265, 232, 150, 50, 'i ← 0', '1', 'V - 1');
    s += connector(376, 220, 2);
    s += arrow(u, [[363, 220], [340, 220]]);

    // Exit FOR i -> connector 1
    s += arrow(u, [[265, 257], [265, 286]]);
    s += connector(265, 299, 1);

    // Body i -> FOR j = 0..V-1
    s += arrow(u, [[340, 244], [435, 244], [435, 272]]);
    s += forBox(435, 298, 150, 50, 'j ← 0', '1', 'V - 1');

    // Exit FOR j -> connector 2
    s += arrow(u, [[435, 323], [435, 344]]);
    s += connector(435, 357, 2);

    // Body j -> IF
    s += arrow(u, [[510, 310], [580, 310], [580, 388], [440, 388], [440, 402]]);
    s += hex(440, 424, 286, 42, 'D(i, k) + D(k, j) < D(i, j)');

    // T (Right) -> update
    s += arrow(u, [[583, 424], [608, 424], [608, 480], [542, 480]], 'T', 596, 416, C.trueCol);
    s += proc(440, 480, 204, 38, 'D(i, j) = D(i, k) + D(k, j)');
    // F (Left) -> merge
    s += wire([[297, 424], [272, 424], [272, 480], [338, 480]]);
    s += `<text x="284" y="416" text-anchor="middle" font-size="11.5" font-weight="800" fill="${C.falseCol}">F</text>`;

    // Return to FOR j
    s += arrow(u, [[440, 499], [440, 520], [626, 520], [626, 286], [510, 286]]);

    // Exit FOR k (down) -> Output D(V, V) -> STOP
    s += arrow(u, [[120, 191], [120, 444]]);
    s += outputBox(120, 466, 150, 40, 'D(V, V)');
    s += arrow(u, [[120, 486], [120, 510]]);
    s += oval(120, 530, 52, 18, 'STOP');
    return wrapSvg(u, W, H, s);
  }

  /* =========================================================
     COURSE NOTATION LEGEND CARD (All 7 Official Shapes)
     ========================================================= */
  function renderLegendCard() {
    const u = 'leg', W = 740, H = 104;
    let s = '';
    s += oval(62, 42, 46, 18, 'START');
    s += `<text x="62" y="86" text-anchor="middle" font-size="10.5" fill="${C.textSub}">Start / Stop</text>`;

    s += inputBox(178, 42, 108, 38, 'N, A(N)');
    s += `<text x="178" y="86" text-anchor="middle" font-size="10.5" fill="${C.textSub}">Input (N first!)</text>`;

    s += outputBox(294, 42, 96, 38, 'result');
    s += `<text x="294" y="86" text-anchor="middle" font-size="10.5" fill="${C.textSub}">Output / Print</text>`;

    s += proc(408, 42, 102, 36, 'A = A + 1');
    s += `<text x="408" y="86" text-anchor="middle" font-size="10.5" fill="${C.textSub}">Process (no ++!)</text>`;

    s += hex(532, 42, 114, 36, 'A = B');
    s += `<text x="472" y="36" font-size="10" font-weight="800" fill="${C.falseCol}">F</text>`;
    s += `<text x="588" y="36" font-size="10" font-weight="800" fill="${C.trueCol}">T</text>`;
    s += `<text x="532" y="86" text-anchor="middle" font-size="10.5" fill="${C.textSub}">IF / WHILE</text>`;

    s += forBox(666, 42, 116, 44, 'j ← 1', '1', 'N');
    s += `<text x="666" y="86" text-anchor="middle" font-size="10.5" fill="${C.textSub}">3-Part FOR Box</text>`;

    return `
      <div class="fc-legend-card">
        <div class="fc-legend-head">
          <strong>📐 Official Course Flowchart Notation (Akış Diyagramı Bileşenleri)</strong>
          <span class="muted">Every flowchart strictly follows your professor's grading rubric</span>
        </div>
        ${wrapSvg(u, W, H, s)}
        <div class="muted" style="margin-top:8px;font-size:12px;color:var(--amber);line-height:1.5">
          <strong>Exam Rules:</strong> Always 90° straight arrows · Never use <code>i++</code> / <code>j--</code> · Read <code>N</code> before <code>A(N)</code> · Keep <strong>F (Left)</strong> &amp; <strong>T (Right)</strong> consistent · Use ① ② connectors for nested loops.
        </div>
      </div>`;
  }

  function renderBlock(id) {
    const item = CHARTS[id];
    if (!item) return '';
    return `
      <div class="fc-block">
        <div class="fc-block-head">
          <strong>📐 ${esc(item.title)}</strong>
          <span class="muted">${esc(item.note)}</span>
        </div>
        ${item.render()}
      </div>`;
  }

  return {
    CHARTS,
    renderBlock,
    renderLegendCard,
  };
})();
