/* =========================================================
   Section 9, 10 & 11: Backtracking, Branch-and-Bound, Strings & NP
   - N-Queens Backtracking (§9.1)
   - Branch-and-Bound: Assignment Problem (LB) & Knapsack (UB) (§9.2)
   - Boyer-Moore (Bad Character) vs Brute Force String Search (§10.2)
   - Complexity Classes: P, NP, NP-Complete, NP-Hard Venn & Quiz (§11)
   ========================================================= */

(function () {
  const { registerModule, escapeHtml } = window.AlgoApp;

  /* ---------------------------------------------------------
     1. N-QUEENS BACKTRACKING (§9.1)
     --------------------------------------------------------- */
  registerModule({
    id: 'bt-nqueens',
    section: 9,
    sectionTitle: 'Backtracking & Branch-and-Bound',
    title: 'N-Queens Backtracking',
    sidebarLabel: 'N-Queens (Backtracking)',
    timeComplexity: 'O(N!) Worst · Pruned DFS',
    spaceComplexity: 'O(N)',
    codeTitle: 'N-Queens Backtracking (C — Study Guide §9.1)',
    code: [
      'int isSafe(int queen[], int row, int col) {',
      '  for (int i = 0; i < row; i++)',
      '    if (queen[i] == col || abs(queen[i]-col) == abs(i-row))',
      '      return 0; // Same column or diagonal!',
      '  return 1;',
      '}',
      'void solveNQueens(int queen[], int row, int N) {',
      '  if (row == N) { recordSolution(queen); return; }',
      '  for (int col = 0; col < N; col++) {',
      '    if (isSafe(queen, row, col)) {',
      '      queen[row] = col;',
      '      solveNQueens(queen, row + 1, N);',
      '      queen[row] = -1; // Backtrack (undo)',
      '    }',
      '  }',
      '}',
    ],
    notes: `
      <h3>Constraint Checking Formula</h3>
      <div class="formula-box">Represent board in 1D array: queen[row] = col
Conflict iff:
  queen[i] == col                 (same column)
  |queen[i] - col| == |i - row|   (same diagonal)</div>
      <p>Backtracking explores the State-Space Tree using <strong>DFS with Pruning</strong>: as soon as <code>isSafe()</code> returns 0, the entire subtree is pruned without exploring further rows.</p>
    `,
    mount(controlsEl, stageEl, api) {
      controlsEl.innerHTML = `
        <div class="ctrl-row">
          <div class="ctrl-group"><label>Board Size N</label>
            <select id="nqN">
              <option value="4" selected>N = 4 (Fast & Clear Exam Trace)</option>
              <option value="5">N = 5 (First Solution)</option>
              <option value="6">N = 6 (First Solution)</option>
            </select>
          </div>
          <div class="ctrl-group"><label>Mode</label>
            <select id="nqMode">
              <option value="first" selected>Stop at First Solution</option>
              <option value="all">Find All Solutions (N=4)</option>
            </select>
          </div>
          <button class="btn btn-primary" id="nqRun">Run Backtracking</button>
        </div>
      `;

      const selN = controlsEl.querySelector('#nqN');
      const selMode = controlsEl.querySelector('#nqMode');

      function build(N, findAll) {
        const queen = Array(N).fill(-1);
        const steps = [];
        let checks = 0, backtracks = 0, pruned = 0;
        const solutions = [];
        let done = false;

        steps.push({
          badge: 'INIT',
          tone: '',
          codeLine: 7,
          explanation: `Empty ${N}×${N} board. <code>queen[] = [${queen.join(', ')}]</code>. Placing queens row by row using DFS + pruning.`,
          state: { N, queen: [...queen], tryCell: null, conflictWith: null, solutions: [] },
          metrics: [{ label: 'Board N', value: `${N}×${N}` }, { label: 'Checks', value: 0 }, { label: 'Backtracks', value: 0 }],
        });

        function solve(row) {
          if (done || steps.length > 260) return;
          if (row === N) {
            solutions.push([...queen]);
            steps.push({
              badge: `SOLUTION #${solutions.length}`,
              tone: 'emerald',
              codeLine: 8,
              explanation: `<strong>Valid Solution #${solutions.length} found!</strong> <code>queen[] = [${queen.join(', ')}]</code>.`,
              state: { N, queen: [...queen], tryCell: null, conflictWith: null, solutions: solutions.map((s) => [...s]) },
              metrics: [{ label: 'Solutions', value: solutions.length, tone: 'emerald' }, { label: 'Safety Checks', value: checks }, { label: 'Pruned', value: pruned, tone: 'rose' }, { label: 'Backtracks', value: backtracks, tone: 'amber' }],
            });
            if (!findAll) done = true;
            return;
          }

          for (let col = 0; col < N; col++) {
            if (done || steps.length > 260) return;
            checks++;
            let conflictRow = -1;
            for (let i = 0; i < row; i++) {
              if (queen[i] === col || Math.abs(queen[i] - col) === Math.abs(i - row)) {
                conflictRow = i;
                break;
              }
            }

            if (conflictRow !== -1) {
              pruned++;
              const reason = queen[conflictRow] === col ? `same column ${col}` : `diagonal |${queen[conflictRow]}-${col}| == |${conflictRow}-${row}|`;
              steps.push({
                badge: 'PRUNED',
                tone: 'rose',
                codeLine: [3, 4],
                explanation: `Try <code>(${row}, ${col})</code>: <strong>CONFLICT</strong> with Queen at <code>(${conflictRow}, ${queen[conflictRow]})</code> (${reason}) → Prune branch!`,
                state: { N, queen: [...queen], tryCell: [row, col], conflictWith: [conflictRow, queen[conflictRow]], solutions: solutions.map((s) => [...s]) },
                metrics: [{ label: 'Row / Col', value: `(${row}, ${col})`, tone: 'rose' }, { label: 'Checks', value: checks }, { label: 'Pruned', value: pruned, tone: 'rose' }, { label: 'Backtracks', value: backtracks }],
              });
            } else {
              queen[row] = col;
              steps.push({
                badge: `PLACE (${row},${col})`,
                tone: 'emerald',
                codeLine: [10, 11, 12],
                explanation: `<code>isSafe(${row}, ${col}) == 1</code> → Placed Queen at <code>(${row}, ${col})</code> and recursing to row <code>${row + 1}</code>.`,
                state: { N, queen: [...queen], tryCell: [row, col], conflictWith: null, solutions: solutions.map((s) => [...s]) },
                metrics: [{ label: 'Placed', value: `(${row}, ${col})`, tone: 'emerald' }, { label: 'Checks', value: checks }, { label: 'Pruned', value: pruned }, { label: 'Backtracks', value: backtracks }],
              });
              solve(row + 1);
              if (done) return;
              queen[row] = -1;
              backtracks++;
              steps.push({
                badge: 'BACKTRACK',
                tone: 'amber',
                codeLine: 13,
                explanation: `Dead end below row <code>${row}</code> → <strong>Backtrack!</strong> Remove Queen from <code>(${row}, ${col})</code> and try next column.`,
                state: { N, queen: [...queen], tryCell: [row, col], conflictWith: null, solutions: solutions.map((s) => [...s]) },
                metrics: [{ label: 'Undone', value: `(${row}, ${col})`, tone: 'amber' }, { label: 'Checks', value: checks }, { label: 'Pruned', value: pruned }, { label: 'Backtracks', value: backtracks, tone: 'amber' }],
              });
            }
          }
        }

        solve(0);
        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        let cells = '';
        for (let r = 0; r < s.N; r++) {
          for (let c = 0; c < s.N; c++) {
            const isLight = (r + c) % 2 === 0;
            const hasQ = s.queen[r] === c;
            const isTry = s.tryCell && s.tryCell[0] === r && s.tryCell[1] === c;
            const isConflictSrc = s.conflictWith && s.conflictWith[0] === r && s.conflictWith[1] === c;
            let cls = `chess-cell ${isLight ? 'light' : 'dark'}`;
            if (isTry && s.conflictWith) cls += ' conflict';
            else if (isConflictSrc) cls += ' conflict';
            else if (hasQ) cls += ' placed';
            else if (isTry) cls += ' trying';
            cells += `<div class="${cls}">${hasQ ? '♛' : isTry && s.conflictWith ? '✕' : ''}</div>`;
          }
        }

        const qArr = s.queen.map((col, r) => `<span class="tag ${col >= 0 ? 'emerald' : ''}">row ${r}: ${col >= 0 ? 'col ' + col : '—'}</span>`).join(' ');

        stage.innerHTML = `
          <div class="split-grid">
            <div style="display:flex;justify-content:center;align-items:center;padding:8px">
              <div class="chessboard" style="grid-template-columns:repeat(${s.N}, 50px)">${cells}</div>
            </div>
            <div class="sub-panel">
              <h4>1D Representation: queen[row] = col</h4>
              <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px">${qArr}</div>
              <h4>Found Solutions (${s.solutions.length})</h4>
              ${s.solutions.length
                ? s.solutions.map((sol, idx) => `<div class="muted" style="font-family:var(--font-mono)">#${idx + 1}: ${sol.map((c, r) => `(${r},${c})`).join(' ')}</div>`).join('')
                : '<p class="muted">Searching...</p>'}
            </div>
          </div>
        `;
      }

      controlsEl.querySelector('#nqRun').addEventListener('click', () => {
        const N = parseInt(selN.value, 10);
        const all = selMode.value === 'all' && N <= 5;
        build(N, all);
      });
      selN.addEventListener('change', () => build(parseInt(selN.value, 10), selMode.value === 'all' && parseInt(selN.value, 10) <= 5));
      build(4, false);
    },
  });

  /* ---------------------------------------------------------
     2. BRANCH-AND-BOUND (ASSIGNMENT LB & KNAPSACK UB) (§9.2)
     --------------------------------------------------------- */
  registerModule({
    id: 'bnb-explorer',
    section: 9,
    sectionTitle: 'Backtracking & Branch-and-Bound',
    title: 'Branch-and-Bound (Best-First Tree)',
    sidebarLabel: 'Branch-and-Bound',
    timeComplexity: 'Worst O(2ⁿ / n!) · Pruned Best-First',
    spaceComplexity: 'O(Nodes in PQ)',
    codeTitle: 'Branch-and-Bound Best-First Search (§9.2)',
    code: [
      '// Assignment Problem (Minimization — Lower Bound LB):',
      '//   LB = assigned_cost + ∑ min available job cost per remaining person',
      '// 0-1 Knapsack (Maximization — Upper Bound UB):',
      '//   Sort items by vᵢ/wᵢ; UB = v + (W - w) * (v_{i+1} / w_{i+1})',
      'PQ.push(root);',
      'while (!PQ.empty()) {',
      '  node = PQ.popBest(); // Min LB (Assign) or Max UB (Knapsack)',
      '  if (node.bound is worse than bestSolution) PRUNE(node);',
      '  else if (node is complete) update bestSolution;',
      '  else expand children & push promising ones to PQ;',
      '}',
    ],
    notes: `
      <h3>Backtracking vs Branch-and-Bound</h3>
      <ul>
        <li><strong>Backtracking:</strong> DFS for <em>decision/constraint</em> problems (N-Queens, Subset Sum).</li>
        <li><strong>Branch-and-Bound:</strong> <strong>Best-First Search</strong> (Priority Queue) for <em>optimization</em> problems using optimistic bounds:
          <ul>
            <li><strong>Minimization (Assignment):</strong> Expand smallest <code>LB</code>; prune if <code>LB ≥ bestCost</code>.</li>
            <li><strong>Maximization (0-1 Knapsack):</strong> Expand largest <code>UB</code>; prune if <code>UB ≤ bestVal</code>.</li>
          </ul>
        </li>
      </ul>
    `,
    mount(controlsEl, stageEl, api) {
      let mode = 'assign';

      controlsEl.innerHTML = `
        <div class="ctrl-row">
          <div class="preset-chips" id="bnbMode">
            <button class="preset-chip active" data-m="assign">Assignment Problem (Minimization · Lower Bound)</button>
            <button class="preset-chip" data-m="knapsack">0-1 Knapsack B&amp;B (Maximization · Upper Bound)</button>
          </div>
        </div>
      `;

      function buildAssignment() {
        // Classic 4x4 Levitin Assignment Problem
        const cost = [
          [9, 2, 7, 8],
          [6, 4, 3, 7],
          [5, 8, 1, 8],
          [7, 6, 9, 4],
        ];
        const N = 4;
        const people = ['a', 'b', 'c', 'd'];

        function calcLB(assigned) {
          let sum = 0;
          const used = new Set(assigned);
          assigned.forEach((job, p) => (sum += cost[p][job]));
          for (let p = assigned.length; p < N; p++) {
            let mn = Infinity;
            for (let j = 0; j < N; j++) if (!used.has(j) && cost[p][j] < mn) mn = cost[p][j];
            sum += mn;
          }
          return sum;
        }

        let nextId = 0;
        const nodes = [];
        const root = { id: nextId++, parent: null, label: 'Start', assigned: [], lb: calcLB([]), status: 'open', depth: 0 };
        nodes.push(root);
        const pq = [root];
        let bestCost = Infinity, bestNode = null, prunedCount = 0;
        const steps = [];

        const snapNodes = () => nodes.map((n) => ({ ...n, assigned: [...n.assigned] }));

        steps.push({
          badge: 'ROOT LB',
          tone: '',
          codeLine: 5,
          explanation: `Root lower bound <code>LB = min(row a)+min(row b)+min(row c)+min(row d) = 2+3+1+4 = ${root.lb}</code>. Pushed to Min-Heap PQ.`,
          state: { mode: 'assign', cost, nodes: snapNodes(), activeId: root.id, pqIds: [root.id], bestCost, bestId: null },
          metrics: [{ label: 'Root LB', value: root.lb, tone: 'accent' }, { label: 'Best Cost', value: '∞' }, { label: 'Pruned', value: 0 }],
        });

        while (pq.length) {
          pq.sort((a, b) => a.lb - b.lb || b.depth - a.depth);
          const cur = pq.shift();

          if (cur.lb >= bestCost) {
            cur.status = 'pruned';
            prunedCount++;
            steps.push({
              badge: 'PRUNED ✂',
              tone: 'rose',
              codeLine: 8,
              explanation: `Popped <code>${cur.label}</code> with <code>LB = ${cur.lb} ≥ bestCost (${bestCost})</code> → Cannot beat optimal solution. <strong>PRUNED!</strong>`,
              state: { mode: 'assign', cost, nodes: snapNodes(), activeId: cur.id, pqIds: pq.map((x) => x.id), bestCost, bestId: bestNode ? bestNode.id : null },
              metrics: [{ label: 'Pruned Node', value: cur.label, tone: 'rose' }, { label: 'Best Cost', value: bestCost, tone: 'emerald' }, { label: 'Total Pruned', value: prunedCount, tone: 'rose' }],
            });
            continue;
          }

          if (cur.assigned.length === N) {
            cur.status = 'optimal';
            bestCost = cur.lb;
            bestNode = cur;
            // Mark remaining worse PQ nodes as pruned visually
            pq.forEach((p) => { if (p.lb >= bestCost) { p.status = 'pruned'; prunedCount++; } });
            const solTxt = cur.assigned.map((j, p) => `${people[p]}→J${j + 1}(${cost[p][j]})`).join(', ');
            steps.push({
              badge: `OPTIMAL = ${bestCost}`,
              tone: 'emerald',
              codeLine: 9,
              explanation: `Complete assignment <code>${solTxt}</code> has cost <strong><code>${bestCost}</code></strong>! All remaining PQ nodes have <code>LB ≥ ${bestCost}</code> and are pruned.`,
              state: { mode: 'assign', cost, nodes: snapNodes(), activeId: cur.id, pqIds: [], bestCost, bestId: cur.id },
              metrics: [{ label: 'Optimal Cost', value: bestCost, tone: 'emerald' }, { label: 'Nodes Created', value: nodes.length }, { label: 'Pruned', value: prunedCount, tone: 'rose' }],
            });
            break;
          }

          cur.status = 'expanded';
          const p = cur.assigned.length;
          const used = new Set(cur.assigned);
          const childrenDesc = [];
          for (let j = 0; j < N; j++) {
            if (used.has(j)) continue;
            const nextA = [...cur.assigned, j];
            const lb = calcLB(nextA);
            const child = { id: nextId++, parent: cur.id, label: `${people[p]}→J${j + 1}`, assigned: nextA, lb, status: 'open', depth: cur.depth + 1 };
            nodes.push(child);
            pq.push(child);
            childrenDesc.push(`${child.label}(LB=${lb})`);
          }

          steps.push({
            badge: `EXPAND ${cur.label}`,
            tone: 'amber',
            codeLine: [7, 10],
            explanation: `Popped smallest LB node <code>${cur.label}</code> (LB=${cur.lb}). Branched person <code>${people[p]}</code> into: <code>${childrenDesc.join(', ')}</code>.`,
            state: { mode: 'assign', cost, nodes: snapNodes(), activeId: cur.id, pqIds: pq.map((x) => x.id), bestCost, bestId: bestNode ? bestNode.id : null },
            metrics: [{ label: 'Expanded', value: `${cur.label} (LB=${cur.lb})`, tone: 'amber' }, { label: 'PQ Size', value: pq.length }, { label: 'Best Cost', value: bestCost === Infinity ? '∞' : bestCost }],
          });
        }

        api.setSteps(steps, render);
      }

      function buildKnapsackBnB() {
        // Levitin classic sorted by v/w: W=10, items: (w=4,v=40,r=10), (w=7,v=42,r=6), (w=5,v=25,r=5), (w=3,v=12,r=4)
        const W = 10;
        const items = [
          { id: 1, w: 4, v: 40, r: 10 },
          { id: 2, w: 7, v: 42, r: 6 },
          { id: 3, w: 5, v: 25, r: 5 },
          { id: 4, w: 3, v: 12, r: 4 },
        ];
        const calcUB = (idx, w, v) => {
          if (w > W) return -1;
          if (idx >= items.length) return v;
          return v + (W - w) * items[idx].r;
        };

        let nextId = 0;
        const nodes = [];
        const root = { id: nextId++, parent: null, label: 'Root', idx: 0, w: 0, v: 0, ub: calcUB(0, 0, 0), status: 'open', depth: 0 };
        nodes.push(root);
        const pq = [root];
        let bestVal = 0, bestNode = null, prunedCount = 0;
        const steps = [];
        const snapNodes = () => nodes.map((n) => ({ ...n }));

        steps.push({
          badge: 'ROOT UB',
          tone: '',
          codeLine: 4,
          explanation: `Items sorted by ratio <code>v/w</code> (10, 6, 5, 4), capacity <code>W = ${W}</code>. Root <code>UB = 0 + 10·10 = ${root.ub}</code>.`,
          state: { mode: 'knapsack', items, W, nodes: snapNodes(), activeId: root.id, bestVal, bestId: null },
          metrics: [{ label: 'Capacity W', value: W }, { label: 'Root UB', value: root.ub, tone: 'accent' }, { label: 'Best Val', value: 0 }],
        });

        while (pq.length) {
          pq.sort((a, b) => b.ub - a.ub || b.depth - a.depth);
          const cur = pq.shift();

          if (cur.ub <= bestVal) {
            cur.status = 'pruned';
            prunedCount++;
            steps.push({
              badge: 'PRUNED ✂',
              tone: 'rose',
              codeLine: 8,
              explanation: `Node <code>${cur.label}</code> has <code>UB = ${cur.ub} ≤ bestVal (${bestVal})</code> → <strong>PRUNED!</strong>`,
              state: { mode: 'knapsack', items, W, nodes: snapNodes(), activeId: cur.id, bestVal, bestId: bestNode ? bestNode.id : null },
              metrics: [{ label: 'Pruned', value: cur.label, tone: 'rose' }, { label: 'Best Val', value: bestVal, tone: 'emerald' }],
            });
            continue;
          }

          if (cur.idx === items.length) {
            if (cur.v > bestVal) { bestVal = cur.v; bestNode = cur; }
            cur.status = 'optimal';
            steps.push({
              badge: `LEAF v=${cur.v}`,
              tone: 'emerald',
              codeLine: 9,
              explanation: `Reached feasible leaf <code>${cur.label}</code> (w=${cur.w}/${W}, v=${cur.v}) → New <strong>bestVal = ${bestVal}</strong>!`,
              state: { mode: 'knapsack', items, W, nodes: snapNodes(), activeId: cur.id, bestVal, bestId: bestNode ? bestNode.id : null },
              metrics: [{ label: 'Best Val', value: bestVal, tone: 'emerald' }, { label: 'Pruned', value: prunedCount }],
            });
            continue;
          }

          cur.status = 'expanded';
          const item = items[cur.idx];
          // Take child
          const tw = cur.w + item.w, tv = cur.v + item.v;
          if (tw <= W) {
            const cTake = { id: nextId++, parent: cur.id, label: `+I${item.id}`, idx: cur.idx + 1, w: tw, v: tv, ub: calcUB(cur.idx + 1, tw, tv), status: 'open', depth: cur.depth + 1 };
            nodes.push(cTake);
            if (tv > bestVal) { bestVal = tv; bestNode = cTake; }
            pq.push(cTake);
          } else {
            const cInf = { id: nextId++, parent: cur.id, label: `+I${item.id} (w>${W})`, idx: cur.idx + 1, w: tw, v: tv, ub: -1, status: 'pruned', depth: cur.depth + 1 };
            nodes.push(cInf);
            prunedCount++;
          }
          // Skip child
          const cSkip = { id: nextId++, parent: cur.id, label: `-I${item.id}`, idx: cur.idx + 1, w: cur.w, v: cur.v, ub: calcUB(cur.idx + 1, cur.w, cur.v), status: 'open', depth: cur.depth + 1 };
          nodes.push(cSkip);
          pq.push(cSkip);

          steps.push({
            badge: `BRANCH I${item.id}`,
            tone: 'amber',
            codeLine: [7, 10],
            explanation: `Expanded highest UB node <code>${cur.label}</code> (w=${cur.w}, v=${cur.v}, UB=${cur.ub}) on Item ${item.id} (w=${item.w}, v=${item.v}). Current best feasible value: <code>${bestVal}</code>.`,
            state: { mode: 'knapsack', items, W, nodes: snapNodes(), activeId: cur.id, bestVal, bestId: bestNode ? bestNode.id : null },
            metrics: [{ label: 'Expanded', value: `${cur.label} (UB=${cur.ub})`, tone: 'amber' }, { label: 'Best Val', value: bestVal, tone: 'emerald' }, { label: 'Pruned', value: prunedCount, tone: 'rose' }],
          });
        }

        if (bestNode) bestNode.status = 'optimal';
        steps.push({
          badge: `OPTIMAL = ${bestVal}`,
          tone: 'emerald',
          codeLine: 9,
          explanation: `Branch-and-Bound finished! Optimal 0-1 Knapsack value = <strong><code>${bestVal}</code></strong> (expanded only ${nodes.filter((n) => n.status === 'expanded').length} internal nodes vs 15 in brute force).`,
          state: { mode: 'knapsack', items, W, nodes: snapNodes(), activeId: bestNode ? bestNode.id : null, bestVal, bestId: bestNode ? bestNode.id : null },
          metrics: [{ label: 'Optimal Value', value: bestVal, tone: 'emerald' }, { label: 'Pruned Branches', value: prunedCount, tone: 'rose' }],
        });

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        // Group nodes by depth for crisp SVG tree
        const byDepth = {};
        s.nodes.forEach((n) => {
          byDepth[n.depth] = byDepth[n.depth] || [];
          byDepth[n.depth].push(n);
        });
        const maxD = Math.max(0, ...s.nodes.map((n) => n.depth));
        const maxRowW = Math.max(1, ...Object.values(byDepth).map((r) => r.length));
        const W = Math.max(540, maxRowW * 116);
        const H = Math.max(250, (maxD + 1) * 84 + 40);
        const pos = {};
        Object.entries(byDepth).forEach(([d, arr]) => {
          const stepX = W / (arr.length + 1);
          arr.forEach((n, idx) => {
            pos[n.id] = { x: stepX * (idx + 1), y: 42 + parseInt(d, 10) * 82 };
          });
        });

        const edgesSvg = s.nodes
          .filter((n) => n.parent !== null)
          .map((n) => {
            const p = pos[n.parent], c = pos[n.id];
            const col = n.status === 'pruned' ? '#fb7185' : n.status === 'optimal' ? '#34d399' : '#475569';
            return `<line x1="${p.x}" y1="${p.y}" x2="${c.x}" y2="${c.y}" stroke="${col}" stroke-width="${n.status === 'optimal' ? 3 : 1.8}" ${n.status === 'pruned' ? 'stroke-dasharray="4,3"' : ''} />`;
          })
          .join('');

        const nodesSvg = s.nodes
          .map((n) => {
            const { x, y } = pos[n.id];
            const isAct = n.id === s.activeId;
            let fill = '#2b2926', stroke = '#7fb4a8';
            if (n.status === 'optimal' || n.id === s.bestId) { fill = '#2f5e46'; stroke = '#80c29a'; }
            else if (n.status === 'pruned') { fill = '#4d2323'; stroke = '#df7e7e'; }
            else if (isAct) { fill = '#5e4621'; stroke = '#e2b46b'; }
            else if (n.status === 'expanded') { fill = '#2d3f3b'; stroke = '#7fb4a8'; }

            const boundTxt = s.mode === 'assign'
              ? `LB=${n.lb}`
              : n.ub < 0 ? 'Infeasible' : `v=${n.v} UB=${n.ub}`;

            return `
              <g>
                <rect x="${x - 46}" y="${y - 22}" width="92" height="44" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${isAct ? 3 : 1.8}" />
                <text x="${x}" y="${y - 4}" text-anchor="middle" font-size="11" font-family="JetBrains Mono, monospace" font-weight="700" fill="#f8fafc">${escapeHtml(n.label)}</text>
                <text x="${x}" y="${y + 13}" text-anchor="middle" font-size="10" font-family="JetBrains Mono, monospace" fill="${n.status === 'pruned' ? '#fda4af' : '#93c5fd'}">${boundTxt}</text>
              </g>
            `;
          })
          .join('');

        let sideHtml = '';
        if (s.mode === 'assign') {
          sideHtml = `<div class="sub-panel" style="margin-bottom:10px"><h4>Cost Matrix (Person × Job)</h4><table class="mini-table"><thead><tr><th></th><th>J1</th><th>J2</th><th>J3</th><th>J4</th></tr></thead><tbody>` +
            s.cost.map((r, i) => `<tr><th>${['a', 'b', 'c', 'd'][i]}</th>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('') +
            `</tbody></table></div>`;
        } else {
          sideHtml = `<div class="sub-panel" style="margin-bottom:10px"><h4>Items Sorted by v/w (W = ${s.W})</h4><div style="display:flex;gap:8px;flex-wrap:wrap">` +
            s.items.map((it) => `<span class="tag accent">I${it.id}: w=${it.w}, v=${it.v} (v/w=${it.r})</span>`).join('') +
            `</div></div>`;
        }

        stage.innerHTML = `
          ${sideHtml}
          <div class="legend-row">
            <span class="legend-item"><span class="legend-dot" style="background:#fbbf24"></span>Active</span>
            <span class="legend-item"><span class="legend-dot" style="background:#38bdf8"></span>Expanded / Open</span>
            <span class="legend-item"><span class="legend-dot" style="background:#fb7185"></span>Pruned ✂</span>
            <span class="legend-item"><span class="legend-dot" style="background:#34d399"></span>Optimal Solution</span>
          </div>
          <div class="svg-container"><svg viewBox="0 0 ${W} ${H}" width="100%" height="${Math.min(390, H)}">${edgesSvg}${nodesSvg}</svg></div>
        `;
      }

      controlsEl.querySelectorAll('#bnbMode .preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          controlsEl.querySelectorAll('#bnbMode .preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          mode = chip.dataset.m;
          if (mode === 'assign') buildAssignment();
          else buildKnapsackBnB();
        });
      });

      buildAssignment();
    },
  });

  /* ---------------------------------------------------------
     3. BOYER-MOORE vs BRUTE FORCE STRING SEARCH (§10.2)
     --------------------------------------------------------- */
  registerModule({
    id: 'str-boyer-moore',
    section: 10,
    sectionTitle: 'String Search Algorithms',
    title: 'Boyer-Moore (Bad Character) vs Brute Force',
    sidebarLabel: 'Boyer-Moore String Search',
    examBadge: "Prof's Favorite",
    examTag: "Professor's Favorite",
    timeComplexity: 'Avg O(N/M) · Worst O(N·M)',
    spaceComplexity: 'O(Σ)',
    codeTitle: 'Boyer-Moore Bad Character Heuristic (C — §10.2)',
    code: [
      '// Build Bad Character Table (rightmost index in pat, else -1):',
      'for (c = 0..255) table[c] = -1;',
      'for (i = 0; i < M; i++) table[pat[i]] = i;',
      'for (int i = 0; i <= N - M; i += skip) {',
      '  int j = M - 1; // Compare RIGHT-TO-LEFT',
      '  while (j >= 0 && pat[j] == text[i + j]) j--;',
      '  if (j < 0) return i; // FOUND at index i!',
      '  skip = j - table[text[i + j]];',
      '  if (skip < 1) skip = 1; // Always move forward',
      '}',
    ],
    notes: `
      <h3>Bad Character Shift Formula</h3>
      <div class="formula-box">table[c] = rightmost index of char c in pat (or -1 if absent)

On mismatch at text[i + j] != pat[j]:
  Case 1 (char not in pat): skip = j - (-1) = j + 1
  Case 2 (char is in pat):  skip = max(1, j - table[text[i + j]])</div>
      <div class="exam-tip"><strong>Why It's Sublinear O(N/M):</strong> By comparing from <strong>right to left</strong>, a single mismatch on a character not in the pattern lets you skip the ENTIRE pattern length <code>M</code> in one jump!</div>
    `,
    mount(controlsEl, stageEl, api) {
      const presets = [
        { label: '★ el_yazisi_not p.30: NEEDLE in FINDINAHAYSTACKNEEDLE', text: 'FINDINAHAYSTACKNEEDLE', pat: 'NEEDLE' },
        { label: 'Classic: BARBER in JIM_SAW_ME_IN_A_BARBERSHOP', text: 'JIM_SAW_ME_IN_A_BARBERSHOP', pat: 'BARBER' },
        { label: 'Algorithm: ALGO in ANALYSIS_OF_ALGORITHMS', text: 'ANALYSIS_OF_ALGORITHMS', pat: 'ALGO' },
      ];

      controlsEl.innerHTML = `
        <div class="ctrl-row"><div class="preset-chips" id="bmPresets"></div></div>
        <div class="ctrl-row">
          <div class="ctrl-group" style="flex:1;min-width:200px;"><label>Text (max 34 chars)</label><input type="text" id="bmText" value="${presets[0].text}" maxlength="34" /></div>
          <div class="ctrl-group"><label>Pattern</label><input type="text" id="bmPat" value="${presets[0].pat}" maxlength="12" style="width:140px" /></div>
          <button class="btn btn-primary" id="bmRun">Trace Boyer-Moore</button>
        </div>
      `;

      const inText = controlsEl.querySelector('#bmText');
      const inPat = controlsEl.querySelector('#bmPat');
      const presetWrap = controlsEl.querySelector('#bmPresets');

      function countBruteForce(text, pat) {
        let comps = 0;
        for (let i = 0; i <= text.length - pat.length; i++) {
          let j = 0;
          while (j < pat.length) {
            comps++;
            if (text[i + j] !== pat[j]) break;
            j++;
          }
          if (j === pat.length) return comps;
        }
        return comps;
      }

      function build(text, pat) {
        text = (text || 'BARBERSHOP').toUpperCase().slice(0, 34);
        pat = (pat || 'BARBER').toUpperCase().slice(0, 12);
        const N = text.length, M = pat.length;
        const table = {};
        for (let k = 0; k < M; k++) table[pat[k]] = k;
        const bfComps = countBruteForce(text, pat);

        const steps = [];
        let comps = 0;
        let jumps = 0;

        steps.push({
          badge: 'SHIFT TABLE',
          tone: '',
          codeLine: [2, 3],
          explanation: `Built Bad Character Table for <code>"${pat}"</code> (M=${M}). Characters not in pattern map to <code>-1</code>. Comparing right-to-left starting at <code>i = 0</code>.`,
          state: { text, pat, table, i: 0, j: M - 1, matchedJs: [], mismatchJ: -1, foundAt: -1, lastSkip: 0 },
          metrics: [{ label: 'Text N / Pat M', value: `${N} / ${M}` }, { label: 'BM Comparisons', value: 0, tone: 'accent' }, { label: 'Brute Force Comps', value: bfComps }],
        });

        let i = 0;
        let foundAt = -1;
        while (i <= N - M) {
          let j = M - 1;
          const matchedJs = [];
          while (j >= 0) {
            comps++;
            if (pat[j] === text[i + j]) {
              matchedJs.push(j);
              steps.push({
                badge: 'MATCH ✓',
                tone: 'emerald',
                codeLine: 6,
                explanation: `Align <code>i=${i}</code>, compare right-to-left at <code>j=${j}</code>: <code>pat[${j}]='${pat[j]}' == text[${i + j}]='${text[i + j]}'</code> → Match! Move left to <code>j=${j - 1}</code>.`,
                state: { text, pat, table, i, j, matchedJs: [...matchedJs], mismatchJ: -1, foundAt: -1, lastSkip: 0 },
                metrics: [{ label: 'Alignment i', value: i }, { label: 'BM Comps', value: comps, tone: 'emerald' }, { label: 'Brute Force', value: bfComps }, { label: 'Total Skips', value: jumps }],
              });
              j--;
            } else {
              const badChar = text[i + j];
              const lastOcc = table[badChar] !== undefined ? table[badChar] : -1;
              const rawSkip = j - lastOcc;
              const skip = Math.max(1, rawSkip);
              jumps++;
              steps.push({
                badge: `SKIP +${skip}`,
                tone: 'rose',
                codeLine: [8, 9],
                explanation: `Mismatch at <code>j=${j}</code>: <code>text[${i + j}]='${badChar}' ≠ pat[${j}]='${pat[j]}'</code>. Lookup <code>table['${badChar}'] = ${lastOcc}</code> → <code>skip = max(1, ${j} - (${lastOcc})) = <strong>${skip}</strong></code>! Jump <code>i: ${i} → ${i + skip}</code>.`,
                state: { text, pat, table, i, j, matchedJs: [...matchedJs], mismatchJ: j, foundAt: -1, lastSkip: skip, badChar },
                metrics: [{ label: 'Bad Char', value: `'${badChar}' (tbl=${lastOcc})`, tone: 'rose' }, { label: 'Skip Jump', value: `+${skip}`, tone: 'amber' }, { label: 'BM Comps', value: comps, tone: 'accent' }, { label: 'Brute Force', value: bfComps }],
              });
              i += skip;
              break;
            }
          }
          if (j < 0) {
            foundAt = i;
            steps.push({
              badge: `FOUND @ ${i}`,
              tone: 'emerald',
              codeLine: 7,
              explanation: `<strong>Pattern "${pat}" found at index ${i}!</strong> Boyer-Moore used only <strong>${comps}</strong> comparisons vs <strong>${bfComps}</strong> for Brute Force (${((1 - comps / Math.max(1, bfComps)) * 100).toFixed(0)}% fewer!).`,
              state: { text, pat, table, i, j: -1, matchedJs: [...matchedJs], mismatchJ: -1, foundAt: i, lastSkip: 0 },
              metrics: [{ label: 'Match Index', value: i, tone: 'emerald' }, { label: 'BM Comps', value: comps, tone: 'emerald' }, { label: 'Brute Force', value: bfComps, tone: 'amber' }, { label: 'Speedup', value: `${(bfComps / Math.max(1, comps)).toFixed(1)}×`, tone: 'emerald' }],
            });
            break;
          }
        }

        if (foundAt === -1) {
          steps.push({
            badge: 'NOT FOUND',
            tone: 'rose',
            codeLine: 10,
            explanation: `Pattern <code>"${pat}"</code> not found in text. Boyer-Moore used <strong>${comps}</strong> comparisons vs <strong>${bfComps}</strong> for Brute Force.`,
            state: { text, pat, table, i: Math.min(i, Math.max(0, N - M)), j: -1, matchedJs: [], mismatchJ: -1, foundAt: -1, lastSkip: 0 },
            metrics: [{ label: 'Result', value: 'Not Found', tone: 'rose' }, { label: 'BM Comps', value: comps, tone: 'accent' }, { label: 'Brute Force', value: bfComps }],
          });
        }

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const textCells = s.text
          .split('')
          .map((ch, idx) => {
            let cls = 'char-cell';
            if (s.foundAt >= 0 && idx >= s.foundAt && idx < s.foundAt + s.pat.length) cls += ' found-span';
            else if (idx === s.i + s.mismatchJ && s.mismatchJ >= 0) cls += ' mismatch';
            else if (s.matchedJs.includes(idx - s.i)) cls += ' match';
            return `<div class="${cls}"><span>${escapeHtml(ch)}</span><span class="char-idx">${idx}</span></div>`;
          })
          .join('');

        const spacers = Array.from({ length: s.i }, () => `<div class="char-cell spacer"></div>`).join('');
        const patCells = s.pat
          .split('')
          .map((ch, j) => {
            let cls = 'char-cell';
            if (s.foundAt >= 0) cls += ' found-span';
            else if (j === s.mismatchJ) cls += ' mismatch';
            else if (s.matchedJs.includes(j)) cls += ' match';
            else if (j === s.j) cls += ' comparing';
            return `<div class="${cls}"><span>${escapeHtml(ch)}</span><span class="char-idx">j=${j}</span></div>`;
          })
          .join('');

        const tblItems = Object.entries(s.table)
          .map(([ch, idx]) => `<span class="tag ${s.badChar === ch ? 'amber' : 'accent'}">'${escapeHtml(ch)}' → ${idx}</span>`)
          .join(' ');

        stage.innerHTML = `
          <div class="sub-panel" style="margin-bottom:12px">
            <h4>Bad Character Shift Table (Rightmost Index in Pattern)</h4>
            <div style="display:flex;gap:6px;flex-wrap:wrap">${tblItems} <span class="tag">other chars → -1</span></div>
          </div>
          <div class="sub-panel">
            <h4>Text Alignment (i = ${s.i}${s.lastSkip ? ` · Next Jump: +${s.lastSkip}` : ''})</h4>
            <div class="char-sync-scroll">
              <div class="char-strip">${textCells}</div>
              <div class="char-strip">${spacers}${patCells}</div>
            </div>
          </div>
        `;
      }

      presets.forEach((p, idx) => {
        const chip = document.createElement('button');
        chip.className = 'preset-chip' + (idx === 0 ? ' active' : '');
        chip.textContent = p.label;
        chip.addEventListener('click', () => {
          presetWrap.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          inText.value = p.text; inPat.value = p.pat;
          build(p.text, p.pat);
        });
        presetWrap.appendChild(chip);
      });
      controlsEl.querySelector('#bmRun').addEventListener('click', () => build(inText.value, inPat.value));
      build(presets[0].text, presets[0].pat);
    },
  });

  /* ---------------------------------------------------------
     4. COMPLEXITY CLASSES: P, NP, NP-COMPLETE, NP-HARD (§11)
     --------------------------------------------------------- */
  registerModule({
    id: 'complexity-np',
    section: 11,
    sectionTitle: 'Complexity Classes',
    title: 'P, NP, NP-Complete & NP-Hard Explorer + Quiz',
    sidebarLabel: 'P vs NP & Exam Quiz',
    examBadge: 'Guaranteed Final Q',
    examTag: 'Guaranteed Conceptual Q',
    timeComplexity: 'P ⊆ NP · NPC = NP ∩ NPH',
    spaceComplexity: 'Decision vs Optimization',
    codeTitle: 'Complexity Class Definitions (§11)',
    code: [
      '// P:           Decision problems SOLVABLE in polynomial time O(n^k)',
      '// NP:          Decision problems VERIFIABLE in polynomial time',
      '// NP-Hard:     At least as hard as every problem in NP (reduction ≤_p)',
      '//              (Need NOT be in NP! Can be optimization or undecidable)',
      '// NP-Complete: BOTH in NP AND NP-Hard (hardest decision problems in NP)',
      '// Key Fact:    If ANY NP-Complete problem is solved in P => P == NP!',
    ],
    notes: `
      <h3>Exam-Ready Comparison</h3>
      <ul>
        <li><strong>Decision Problem:</strong> Yes/No question (e.g., <em>"Is there a tour of length ≤ K?"</em>).</li>
        <li><strong>Optimization Problem:</strong> Best value (e.g., <em>"What is the shortest tour?"</em> → NP-Hard, not in NP!).</li>
        <li><strong>Key Difference P vs NP:</strong> <code>P</code> = easy to <strong>solve</strong>; <code>NP</code> = easy to <strong>verify</strong> a candidate solution.</li>
      </ul>
    `,
    mount(controlsEl, stageEl, api) {
      api.setInteractiveMode();

      let assumeEqual = false;
      let selectedClass = 'NPC';
      let quizIdx = 0;
      let score = 0;
      let answered = null;

      const classInfo = {
        P: {
          title: 'P (Polynomial Time)',
          tone: 'emerald',
          desc: 'Decision problems that can be SOLVED in polynomial time O(n^k) by a deterministic algorithm. Tractable / easy to solve.',
          examples: 'Sorting, Binary Search, Dijkstra, Shortest Path, Minimum Spanning Tree (MST), Euler Circuit',
        },
        NP: {
          title: 'NP (Non-Deterministic Polynomial Time)',
          tone: 'accent',
          desc: 'Decision problems whose candidate solution can be VERIFIED in polynomial time. Note that P ⊆ NP (if you can solve it quickly, you can verify it quickly!).',
          examples: 'Everything in P, plus Sudoku, 0-1 Knapsack (decision), TSP (decision), Graph Coloring, Integer Factorization',
        },
        NPC: {
          title: 'NP-Complete (NP ∩ NP-Hard)',
          tone: 'amber',
          desc: 'The hardest decision problems in NP: both in NP AND NP-Hard. Every problem in NP reduces to an NP-Complete problem in polynomial time.',
          examples: 'SAT, 3-SAT, Clique, Hamiltonian Circuit, Subset Sum, Vertex Cover, TSP (decision)',
        },
        NPH: {
          title: 'NP-Hard (Outside NP)',
          tone: 'rose',
          desc: 'At least as hard as every problem in NP, but NOT required to be in NP (includes optimization problems and even undecidable problems!).',
          examples: 'Halting Problem (undecidable!), Optimization version of TSP, Optimization 0-1 Knapsack',
        },
      };

      const quiz = [
        { q: "Dijkstra's Shortest Path (non-negative weights)", ans: 'P', exp: 'Solved in O((V+E) log V) — polynomial time, so it is in P (and therefore also in NP).' },
        { q: 'Boolean Satisfiability (SAT / 3-SAT)', ans: 'NPC', exp: 'Cook-Levin theorem: verifiable in O(n) (in NP) and every NP problem reduces to it → NP-Complete!' },
        { q: 'The Halting Problem', ans: 'NPH', exp: 'Undecidable! Cannot even be verified in polynomial time (not in NP), yet at least as hard as NP → NP-Hard (outside NP).' },
        { q: 'Optimization TSP ("Find the shortest possible tour")', ans: 'NPH', exp: 'Optimization problems are not Yes/No decision problems, so Optimization TSP is NP-Hard (whereas Decision TSP "tour ≤ K?" is NP-Complete).' },
        { q: 'Hamiltonian Circuit ("Does a cycle visiting every vertex once exist?")', ans: 'NPC', exp: 'Easy to verify a given cycle in O(V) (in NP) and proven NP-Hard → NP-Complete.' },
        { q: 'Binary Search on a sorted array', ans: 'P', exp: 'Solved in O(log n) ⊂ O(n) → squarely in P!' },
        { q: 'Subset Sum ("Does a subset sum to exactly T?")', ans: 'NPC', exp: 'Classic NP-Complete decision problem: verifying a subset sum takes O(n), but finding it has no known polynomial algorithm.' },
        { q: 'Clique Problem ("Is there a clique of size K?")', ans: 'NPC', exp: 'Classic NP-Complete graph decision problem from the syllabus.' },
      ];

      controlsEl.innerHTML = `
        <div class="ctrl-row" style="justify-content:space-between;align-items:center">
          <div class="preset-chips" id="npWorld">
            <button class="preset-chip active" data-eq="0">Worldview: P ≠ NP (Widely Believed)</button>
            <button class="preset-chip" data-eq="1">Hypothetical: If P = NP</button>
          </div>
          <span class="muted">Click any region in the diagram below + test yourself on the right!</span>
        </div>
      `;

      function renderAll() {
        const info = classInfo[selectedClass];
        api.setNarration(info.title, `${info.desc} <strong>Examples:</strong> ${info.examples}.`, info.tone);

        const qItem = quiz[quizIdx];
        const vennSvg = assumeEqual
          ? `<svg viewBox="0 0 380 260" width="100%" height="260">
               <ellipse cx="215" cy="110" rx="130" ry="88" fill="rgba(251,113,133,0.18)" stroke="#fb7185" stroke-width="2.5" class="np-reg" data-c="NPH" style="cursor:pointer"/>
               <ellipse cx="165" cy="165" rx="115" ry="70" fill="rgba(52,211,153,0.22)" stroke="#34d399" stroke-width="2.5" class="np-reg" data-c="P" style="cursor:pointer"/>
               <text x="245" y="65" fill="#fb7185" font-weight="800" font-size="14" text-anchor="middle">NP-Hard</text>
               <text x="165" y="162" fill="#34d399" font-weight="800" font-size="15" text-anchor="middle">P = NP = NP-Complete</text>
               <text x="165" y="182" fill="#94a3b8" font-size="11" text-anchor="middle">(Everything in NP collapses into P!)</text>
             </svg>`
          : `<svg viewBox="0 0 380 260" width="100%" height="260">
               <ellipse cx="190" cy="86" rx="135" ry="68" fill="rgba(251,113,133,0.16)" stroke="#fb7185" stroke-width="2.2" class="np-reg" data-c="NPH" style="cursor:pointer"/>
               <ellipse cx="190" cy="170" rx="145" ry="80" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="2.2" class="np-reg" data-c="NP" style="cursor:pointer"/>
               <ellipse cx="190" cy="122" rx="92" ry="30" fill="rgba(251,191,36,0.24)" stroke="#fbbf24" stroke-width="2.5" class="np-reg" data-c="NPC" style="cursor:pointer"/>
               <ellipse cx="190" cy="202" rx="76" ry="34" fill="rgba(52,211,153,0.24)" stroke="#34d399" stroke-width="2.5" class="np-reg" data-c="P" style="cursor:pointer"/>
               <text x="190" y="54" fill="#fb7185" font-weight="800" font-size="14" text-anchor="middle" pointer-events="none">NP-Hard (Halting, Opt-TSP)</text>
               <text x="190" y="126" fill="#fbbf24" font-weight="800" font-size="13.5" text-anchor="middle" pointer-events="none">NP-Complete (SAT, Clique)</text>
               <text x="86" y="176" fill="#38bdf8" font-weight="800" font-size="14" text-anchor="middle" pointer-events="none">NP</text>
               <text x="190" y="206" fill="#34d399" font-weight="800" font-size="14" text-anchor="middle" pointer-events="none">P (Sort, Dijkstra)</text>
             </svg>`;

        stageEl.innerHTML = `
          <div class="split-grid">
            <div class="sub-panel">
              <h4>Interactive Complexity Diagram (Click a Class)</h4>
              <div class="svg-container">${vennSvg}</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
                ${['P', 'NP', 'NPC', 'NPH'].map((c) => `<button class="preset-chip ${selectedClass === c ? 'active' : ''}" data-sel="${c}">${classInfo[c].title.split(' ')[0]}</button>`).join('')}
              </div>
            </div>
            <div class="sub-panel">
              <h4>Exam Classifier Quiz (Question ${quizIdx + 1}/${quiz.length} · Score: ${score})</h4>
              <div class="formula-box" style="font-size:13.5px;margin-bottom:10px">${escapeHtml(qItem.q)}</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
                <button class="btn" data-ans="P">P (Solvable Fast)</button>
                <button class="btn" data-ans="NPC">NP-Complete</button>
                <button class="btn" data-ans="NPH">NP-Hard (Not in NP)</button>
                <button class="btn" data-ans="NP">NP Only</button>
              </div>
              ${answered !== null
                ? `<div class="exam-tip" style="margin-top:6px;border-color:var(--${answered === qItem.ans ? 'emerald' : 'rose'});background:var(--${answered === qItem.ans ? 'emerald' : 'rose'}-soft)">
                     <strong>${answered === qItem.ans ? '✓ Correct!' : `✗ Actually: ${classInfo[qItem.ans].title}`}</strong><br/>${escapeHtml(qItem.exp)}
                   </div>
                   <button class="btn btn-primary" id="npNextQ" style="margin-top:10px">${quizIdx < quiz.length - 1 ? 'Next Question →' : 'Restart Quiz ↻'}</button>`
                : '<p class="muted">Pick the most specific complexity class for this problem.</p>'}
            </div>
          </div>
        `;

        stageEl.querySelectorAll('.np-reg').forEach((el) => {
          el.addEventListener('click', () => { selectedClass = el.dataset.c; renderAll(); });
        });
        stageEl.querySelectorAll('[data-sel]').forEach((el) => {
          el.addEventListener('click', () => { selectedClass = el.dataset.sel; renderAll(); });
        });
        stageEl.querySelectorAll('[data-ans]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (answered !== null) return;
            answered = btn.dataset.ans;
            if (answered === qItem.ans) score++;
            renderAll();
          });
        });
        const nextBtn = stageEl.querySelector('#npNextQ');
        if (nextBtn) {
          nextBtn.addEventListener('click', () => {
            if (quizIdx < quiz.length - 1) quizIdx++;
            else { quizIdx = 0; score = 0; }
            answered = null;
            renderAll();
          });
        }
      }

      controlsEl.querySelectorAll('#npWorld .preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          controlsEl.querySelectorAll('#npWorld .preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          assumeEqual = chip.dataset.eq === '1';
          renderAll();
        });
      });

      renderAll();
    },
  });
})();
