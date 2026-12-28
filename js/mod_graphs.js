/* =========================================================
   Section 8: Graph Algorithms
   - BFS, DFS & Kahn's Topological Sort (§8.1)
   - Dijkstra's Shortest Path + Midterm 2 Q1 parent[] Stack Trace (§8.2)
   - Floyd-Warshall & Warshall's Transitive Closure (§8.3)
   ========================================================= */

(function () {
  const { registerModule, escapeHtml } = window.AlgoApp;

  /* ---------- Shared SVG Graph Renderer ---------- */
  function renderGraphSvg(graph, state = {}) {
    const W = 500, H = 310;
    const { directed } = graph;
    const nodeMap = Object.fromEntries(graph.nodes.map((n) => [n.id, n]));

    const defs = directed
      ? `<defs>
          <marker id="arr-def" viewBox="0 0 10 10" refX="26" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"/></marker>
          <marker id="arr-act" viewBox="0 0 10 10" refX="26" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8"/></marker>
          <marker id="arr-opt" viewBox="0 0 10 10" refX="26" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399"/></marker>
          <marker id="arr-amb" viewBox="0 0 10 10" refX="26" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#fbbf24"/></marker>
          <marker id="arr-rose" viewBox="0 0 10 10" refX="26" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#fb7185"/></marker>
        </defs>`
      : '';

    const edgeSvg = graph.edges
      .map((e) => {
        const u = nodeMap[e.u], v = nodeMap[e.v];
        const key = `${e.u}->${e.v}`;
        const rev = `${e.v}->${e.u}`;
        const isActive = state.activeEdge === key || (!directed && state.activeEdge === rev);
        const isPath = (state.pathEdges || []).includes(key) || (!directed && (state.pathEdges || []).includes(rev));
        const isTree = (state.treeEdges || []).includes(key) || (!directed && (state.treeEdges || []).includes(rev));
        const isBack = (state.backEdges || []).includes(key);
        const isCross = (state.crossEdges || []).includes(key);

        let color = '#475569';
        let width = 2;
        let dash = '';
        let marker = directed ? 'url(#arr-def)' : '';

        if (isPath) { color = '#34d399'; width = 4; marker = directed ? 'url(#arr-opt)' : ''; }
        else if (isActive) { color = '#fbbf24'; width = 3.5; marker = directed ? 'url(#arr-amb)' : ''; }
        else if (isBack) { color = '#fb7185'; width = 2.5; dash = '5,4'; marker = directed ? 'url(#arr-rose)' : ''; }
        else if (isCross) { color = '#c084fc'; width = 2; dash = '4,4'; }
        else if (isTree) { color = '#38bdf8'; width = 3; marker = directed ? 'url(#arr-act)' : ''; }

        const mx = (u.x + v.x) / 2;
        const my = (u.y + v.y) / 2;
        const dx = v.x - u.x, dy = v.y - u.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = (-dy / len) * 12, ny = (dx / len) * 12;

        const weightTag =
          e.w !== undefined
            ? `<rect x="${mx + nx - 13}" y="${my + ny - 9}" width="26" height="17" rx="4" fill="#0f172a" stroke="${color}" stroke-width="1"/>
               <text x="${mx + nx}" y="${my + ny + 3}" text-anchor="middle" font-size="11" font-family="JetBrains Mono, monospace" font-weight="700" fill="#e2e8f0">${e.w}</text>`
            : '';

        return `
          <g>
            <line x1="${u.x}" y1="${u.y}" x2="${v.x}" y2="${v.y}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" ${marker ? `marker-end="${marker}"` : ''} />
            ${weightTag}
          </g>
        `;
      })
      .join('');

    const nodeSvg = graph.nodes
      .map((n) => {
        const id = n.id;
        const isCurrent = state.current === id;
        const isVisited = (state.visited || []).includes(id);
        const isFrontier = (state.frontier || []).includes(id);
        const isPath = (state.pathNodes || []).includes(id);
        const isIntermediate = state.kNode === id;

        let fill = '#2b2926', stroke = '#7c766c', sw = 2;
        if (isPath) { fill = '#3e7c5d'; stroke = '#9ad4b2'; sw = 3.5; }
        else if (isCurrent) { fill = '#a67a32'; stroke = '#eed19c'; sw = 3.5; }
        else if (isIntermediate) { fill = '#6e5a94'; stroke = '#c4a7d6'; sw = 3.5; }
        else if (isVisited) { fill = '#3d6b62'; stroke = '#7fb4a8'; sw = 2.5; }
        else if (isFrontier) { fill = '#483f59'; stroke = '#b5a3d6'; sw = 2.5; }

        const sub = state.nodeBadges && state.nodeBadges[id] !== undefined
          ? `<rect x="${n.x - 24}" y="${n.y + 23}" width="48" height="16" rx="4" fill="#171615" stroke="#46423c"/>
             <text x="${n.x}" y="${n.y + 34}" text-anchor="middle" font-size="10" font-family="JetBrains Mono, monospace" font-weight="700" fill="#7fb4a8">${escapeHtml(state.nodeBadges[id])}</text>`
          : '';

        return `
          <g class="g-node" data-id="${id}" style="cursor:pointer">
            <circle cx="${n.x}" cy="${n.y}" r="20" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />
            <text x="${n.x}" y="${n.y + 5}" text-anchor="middle" font-size="14" font-family="JetBrains Mono, monospace" font-weight="800" fill="#f8fafc">${id}</text>
            ${sub}
          </g>
        `;
      })
      .join('');

    return `<div class="svg-container"><svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}">${defs}${edgeSvg}${nodeSvg}</svg></div>`;
  }

  /* ---------------------------------------------------------
     1. BFS, DFS & KAHN'S TOPOLOGICAL SORT
     --------------------------------------------------------- */
  registerModule({
    id: 'graph-traversal',
    section: 8,
    sectionTitle: 'Graph Algorithms',
    title: 'BFS, DFS & Topological Sort (Kahn)',
    sidebarLabel: 'BFS, DFS & Topo Sort',
    timeComplexity: 'O(V + E) List · O(V²) Matrix',
    spaceComplexity: 'O(V)',
    codeTitle: 'BFS / DFS / Kahn Topological Sort (§8.1)',
    code: [
      '// BFS (Queue): shortest hops in unweighted graphs',
      'queue.push(s); visited[s] = true;',
      'while (!queue.empty()) {',
      '  u = queue.pop();  // visit neighbors v -> Tree/Cross edges',
      '}',
      '// DFS (Stack / Recursion): Tree & Back edges',
      'dfs(u): visited[u] = true; for (v of adj[u]) if (!visited[v]) dfs(v);',
      '// Kahn Topological Sort (DAG):',
      'enqueue all v with indegree[v] == 0;',
      'while (!q.empty()): u = q.pop(); output(u);',
      '  for (v of adj[u]): if (--indegree[v] == 0) q.push(v);',
    ],
    notes: `
      <h3>Comparing Graph Traversals</h3>
      <ul>
        <li><strong>BFS (Queue):</strong> Explores level-by-level. Finds shortest path (min edges) in unweighted graphs. Produces <em>Tree</em> and <em>Cross</em> edges.</li>
        <li><strong>DFS (Stack / Recursion):</strong> Plunges deep first. Produces <em>Tree</em> and <em>Back</em> edges (a back edge in a directed graph indicates a cycle!).</li>
        <li><strong>Kahn's Algorithm (Source Removal):</strong> Repeatedly removes nodes with <code>indegree == 0</code>. If output count <code>&lt; |V|</code>, the graph has a <strong>cycle</strong> and no topological order exists!</li>
      </ul>
    `,
    mount(controlsEl, stageEl, api) {
      const graphs = {
        undirected: {
          name: 'Undirected Graph (BFS / DFS)',
          directed: false,
          nodes: [
            { id: 'A', x: 75, y: 150 }, { id: 'B', x: 185, y: 65 }, { id: 'C', x: 185, y: 235 },
            { id: 'D', x: 315, y: 65 }, { id: 'E', x: 315, y: 235 }, { id: 'F', x: 425, y: 150 },
          ],
          edges: [
            { u: 'A', v: 'B' }, { u: 'A', v: 'C' }, { u: 'B', v: 'D' }, { u: 'B', v: 'C' },
            { u: 'C', v: 'E' }, { u: 'D', v: 'E' }, { u: 'D', v: 'F' }, { u: 'E', v: 'F' },
          ],
        },
        dag: {
          name: 'Course Prerequisites DAG (Topo Sort / DFS)',
          directed: true,
          nodes: [
            { id: 'C1', x: 70, y: 80 }, { id: 'C2', x: 70, y: 225 }, { id: 'C3', x: 205, y: 150 },
            { id: 'C4', x: 335, y: 80 }, { id: 'C5', x: 335, y: 225 }, { id: 'C6', x: 445, y: 150 },
          ],
          edges: [
            { u: 'C1', v: 'C3' }, { u: 'C2', v: 'C3' }, { u: 'C1', v: 'C4' },
            { u: 'C3', v: 'C4' }, { u: 'C3', v: 'C5' }, { u: 'C4', v: 'C6' }, { u: 'C5', v: 'C6' },
          ],
        },
      };

      let algo = 'bfs';
      let graphKey = 'undirected';
      let startNode = 'A';

      controlsEl.innerHTML = `
        <div class="ctrl-row">
          <div class="preset-chips" id="gtAlgo">
            <button class="preset-chip active" data-a="bfs">BFS (Queue)</button>
            <button class="preset-chip" data-a="dfs">DFS (Stack)</button>
            <button class="preset-chip" data-a="topo">Kahn's Topological Sort (DAG)</button>
          </div>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-group"><label>Graph</label>
            <select id="gtGraph"><option value="undirected">Undirected (6 nodes)</option><option value="dag">Directed DAG (Course Prereqs)</option></select>
          </div>
          <div class="ctrl-group"><label>Start Vertex</label><select id="gtStart"></select></div>
          <button class="btn btn-primary" id="gtRun">Run Traversal</button>
          <span class="muted">Tip: Click any vertex on the graph to start from it!</span>
        </div>
      `;

      const selGraph = controlsEl.querySelector('#gtGraph');
      const selStart = controlsEl.querySelector('#gtStart');

      function populateStarts() {
        const g = graphs[graphKey];
        selStart.innerHTML = g.nodes.map((n) => `<option value="${n.id}">${n.id}</option>`).join('');
        startNode = g.nodes[0].id;
        selStart.value = startNode;
      }

      function buildAdj(g) {
        const adj = Object.fromEntries(g.nodes.map((n) => [n.id, []]));
        g.edges.forEach((e) => {
          adj[e.u].push(e.v);
          if (!g.directed) adj[e.v].push(e.u);
        });
        Object.values(adj).forEach((arr) => arr.sort());
        return adj;
      }

      function build() {
        const g = graphs[graphKey];
        const adj = buildAdj(g);
        const steps = [];

        if (algo === 'bfs') {
          const visited = new Set([startNode]);
          const dist = { [startNode]: 0 };
          const queue = [startNode];
          const order = [];
          const treeEdges = [], crossEdges = [];

          steps.push({
            badge: 'BFS INIT',
            tone: '',
            codeLine: 2,
            explanation: `Enqueue start vertex <code>${startNode}</code> (hop distance 0) and mark visited.`,
            state: { g, visited: [...visited], frontier: [...queue], current: startNode, treeEdges: [], crossEdges: [], order: [], dsLabel: 'Queue (FIFO)', ds: [...queue], nodeBadges: { ...dist } },
            metrics: [{ label: 'Queue Size', value: 1 }, { label: 'Visited', value: `1 / ${g.nodes.length}` }],
          });

          while (queue.length) {
            const u = queue.shift();
            order.push(u);
            steps.push({
              badge: `DEQUEUE ${u}`,
              tone: 'amber',
              codeLine: 4,
              explanation: `Dequeue <code>${u}</code> (dist=${dist[u]}) and inspect neighbors <code>[${adj[u].join(', ')}]</code>.`,
              state: { g, visited: [...visited], frontier: [...queue], current: u, treeEdges: [...treeEdges], crossEdges: [...crossEdges], order: [...order], dsLabel: 'Queue (FIFO)', ds: [...queue], nodeBadges: { ...dist } },
              metrics: [{ label: 'Current', value: u, tone: 'amber' }, { label: 'Visited', value: `${order.length}/${g.nodes.length}` }, { label: 'Queue', value: queue.join(', ') || 'empty' }],
            });

            for (const v of adj[u]) {
              if (!visited.has(v)) {
                visited.add(v);
                dist[v] = dist[u] + 1;
                queue.push(v);
                treeEdges.push(`${u}->${v}`);
                steps.push({
                  badge: `TREE EDGE`,
                  tone: 'emerald',
                  codeLine: 4,
                  explanation: `Discovered unvisited neighbor <code>${v}</code> via <strong>Tree Edge ${u}→${v}</strong>. Set <code>dist[${v}] = ${dist[v]}</code> and enqueue <code>${v}</code>.`,
                  state: { g, visited: [...visited], frontier: [...queue], current: u, activeEdge: `${u}->${v}`, treeEdges: [...treeEdges], crossEdges: [...crossEdges], order: [...order], dsLabel: 'Queue (FIFO)', ds: [...queue], nodeBadges: { ...dist } },
                  metrics: [{ label: 'Discovered', value: `${v} (d=${dist[v]})`, tone: 'emerald' }, { label: 'Queue', value: queue.join(', ') }],
                });
              } else if (!treeEdges.includes(`${u}->${v}`) && !treeEdges.includes(`${v}->${u}`)) {
                crossEdges.push(`${u}->${v}`);
              }
            }
          }

          steps.push({
            badge: 'BFS DONE',
            tone: 'emerald',
            codeLine: 5,
            explanation: `BFS complete! Visit order: <code>${order.join(' → ')}</code>. Node badges show shortest hop count from <code>${startNode}</code>.`,
            state: { g, visited: [...visited], frontier: [], current: null, treeEdges: [...treeEdges], crossEdges: [...crossEdges], order: [...order], dsLabel: 'Visit Order', ds: [...order], nodeBadges: { ...dist } },
            metrics: [{ label: 'Order', value: order.join(' → '), tone: 'emerald' }, { label: 'Tree Edges', value: treeEdges.length }],
          });
        } else if (algo === 'dfs') {
          const visited = new Set();
          const inStack = new Set();
          const callStack = [];
          const order = [];
          const treeEdges = [], backEdges = [];
          let timer = 0;
          const disc = {};

          function dfs(u, parent) {
            visited.add(u);
            inStack.add(u);
            callStack.push(u);
            disc[u] = `d=${++timer}`;
            order.push(u);

            steps.push({
              badge: `VISIT ${u}`,
              tone: 'accent',
              codeLine: 7,
              explanation: `DFS enters <code>${u}</code> (discovery #${timer}). Call stack: <code>[${callStack.join(' → ')}]</code>.`,
              state: { g, visited: [...visited], frontier: [...callStack], current: u, treeEdges: [...treeEdges], backEdges: [...backEdges], order: [...order], dsLabel: 'Recursion Stack', ds: [...callStack], nodeBadges: { ...disc } },
              metrics: [{ label: 'Current', value: u, tone: 'accent' }, { label: 'Stack Depth', value: callStack.length }, { label: 'Visited', value: `${order.length}/${g.nodes.length}` }],
            });

            for (const v of adj[u]) {
              if (!visited.has(v)) {
                treeEdges.push(`${u}->${v}`);
                steps.push({
                  badge: `TREE ${u}→${v}`,
                  tone: 'emerald',
                  codeLine: 7,
                  explanation: `Neighbor <code>${v}</code> is unvisited → Follow <strong>Tree Edge ${u}→${v}</strong> recursively.`,
                  state: { g, visited: [...visited], frontier: [...callStack], current: u, activeEdge: `${u}->${v}`, treeEdges: [...treeEdges], backEdges: [...backEdges], order: [...order], dsLabel: 'Recursion Stack', ds: [...callStack], nodeBadges: { ...disc } },
                  metrics: [{ label: 'Edge', value: `${u} → ${v} (Tree)`, tone: 'emerald' }, { label: 'Stack', value: callStack.join('→') }],
                });
                dfs(v, u);
              } else if (v !== parent && inStack.has(v)) {
                backEdges.push(`${u}->${v}`);
                steps.push({
                  badge: `BACK EDGE`,
                  tone: 'rose',
                  codeLine: 7,
                  explanation: `Neighbor <code>${v}</code> is already an ancestor on the active stack → <strong>Back Edge ${u}→${v}</strong> (indicates a cycle!).`,
                  state: { g, visited: [...visited], frontier: [...callStack], current: u, activeEdge: `${u}->${v}`, treeEdges: [...treeEdges], backEdges: [...backEdges], order: [...order], dsLabel: 'Recursion Stack', ds: [...callStack], nodeBadges: { ...disc } },
                  metrics: [{ label: 'Edge', value: `${u} → ${v} (Back)`, tone: 'rose' }, { label: 'Back Edges', value: backEdges.length, tone: 'rose' }],
                });
              }
            }
            callStack.pop();
            inStack.delete(u);
          }

          dfs(startNode, null);
          steps.push({
            badge: 'DFS DONE',
            tone: 'emerald',
            codeLine: 7,
            explanation: `DFS complete! Visit order: <code>${order.join(' → ')}</code> (${treeEdges.length} tree edges, ${backEdges.length} back edges).`,
            state: { g, visited: [...visited], frontier: [], current: null, treeEdges: [...treeEdges], backEdges: [...backEdges], order: [...order], dsLabel: 'DFS Order', ds: [...order], nodeBadges: { ...disc } },
            metrics: [{ label: 'DFS Order', value: order.join(' → '), tone: 'emerald' }, { label: 'Back Edges', value: backEdges.length }],
          });
        } else {
          // Kahn's Topological Sort (force DAG)
          const dg = graphs.dag;
          const dAdj = buildAdj(dg);
          const indeg = Object.fromEntries(dg.nodes.map((n) => [n.id, 0]));
          dg.edges.forEach((e) => indeg[e.v]++);
          const q = dg.nodes.filter((n) => indeg[n.id] === 0).map((n) => n.id);
          const order = [];
          const badges = () => Object.fromEntries(Object.entries(indeg).map(([k, v]) => [k, `in=${v}`]));

          steps.push({
            badge: 'INDEGREES',
            tone: '',
            codeLine: 9,
            explanation: `Computed indegrees for all vertices. Zero-indegree sources enqueued: <code>[${q.join(', ')}]</code>.`,
            state: { g: dg, visited: [], frontier: [...q], current: null, treeEdges: [], order: [], dsLabel: 'Zero-Indegree Queue', ds: [...q], nodeBadges: badges() },
            metrics: [{ label: 'Sources (in=0)', value: q.join(', ') || 'None', tone: 'accent' }, { label: 'Output Count', value: `0/${dg.nodes.length}` }],
          });

          while (q.length) {
            const u = q.shift();
            order.push(u);
            const relaxed = [];
            for (const v of dAdj[u]) {
              indeg[v]--;
              relaxed.push(`${v}→${indeg[v]}`);
              if (indeg[v] === 0) q.push(v);
            }
            steps.push({
              badge: `REMOVE ${u}`,
              tone: 'emerald',
              codeLine: [10, 11],
              explanation: `Dequeued source <code>${u}</code> → added to topological order. Decremented neighbor indegrees: <code>${relaxed.join(', ') || 'none'}</code>.`,
              state: { g: dg, visited: [...order], frontier: [...q], current: u, treeEdges: dg.edges.filter((e) => order.includes(e.u)).map((e) => `${e.u}->${e.v}`), order: [...order], dsLabel: 'Zero-Indegree Queue', ds: [...q], nodeBadges: badges() },
              metrics: [{ label: 'Removed', value: u, tone: 'emerald' }, { label: 'Queue', value: q.join(', ') || 'empty' }, { label: 'Topo Order', value: order.join(' → '), tone: 'accent' }],
            });
          }

          steps.push({
            badge: 'TOPO DONE',
            tone: 'emerald',
            codeLine: 11,
            explanation: `Valid Topological Order found (all ${dg.nodes.length} vertices processed → acyclic DAG!): <code>${order.join(' → ')}</code>.`,
            state: { g: dg, visited: [...order], frontier: [], current: null, pathNodes: [...order], treeEdges: [], order: [...order], dsLabel: 'Topological Order', ds: [...order], nodeBadges: badges() },
            metrics: [{ label: 'DAG Valid?', value: 'Yes (0 cycles)', tone: 'emerald' }, { label: 'Order', value: order.join(' → '), tone: 'emerald' }],
          });
        }

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        stage.innerHTML = `
          <div class="legend-row">
            <span class="legend-item"><span class="legend-dot" style="background:#d97706"></span>Current</span>
            <span class="legend-item"><span class="legend-dot" style="background:#0369a1"></span>Visited</span>
            <span class="legend-item"><span class="legend-dot" style="background:#38bdf8"></span>Tree Edge</span>
            <span class="legend-item"><span class="legend-dot" style="background:#fb7185"></span>Back Edge (Cycle)</span>
            <span class="legend-item"><span class="legend-dot" style="background:#c084fc"></span>Cross Edge</span>
          </div>
          <div class="split-grid">
            <div>${renderGraphSvg(s.g, s)}</div>
            <div class="sub-panel">
              <h4>${escapeHtml(s.dsLabel)}</h4>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">
                ${s.ds.length ? s.ds.map((x) => `<span class="tag accent">${x}</span>`).join('') : '<span class="muted">Empty</span>'}
              </div>
              <h4>Visited / Output Sequence</h4>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                ${s.order.length ? s.order.map((x) => `<span class="tag emerald">${x}</span>`).join(' → ') : '<span class="muted">None yet</span>'}
              </div>
            </div>
          </div>
        `;
        stage.querySelectorAll('.g-node').forEach((el) => {
          el.addEventListener('click', () => {
            if (algo === 'topo') return;
            startNode = el.dataset.id;
            selStart.value = startNode;
            build();
          });
        });
      }

      controlsEl.querySelectorAll('#gtAlgo .preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          controlsEl.querySelectorAll('#gtAlgo .preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          algo = chip.dataset.a;
          if (algo === 'topo') { graphKey = 'dag'; selGraph.value = 'dag'; populateStarts(); }
          build();
        });
      });

      selGraph.addEventListener('change', () => {
        graphKey = selGraph.value;
        populateStarts();
        build();
      });
      selStart.addEventListener('change', () => { startNode = selStart.value; build(); });
      controlsEl.querySelector('#gtRun').addEventListener('click', build);

      populateStarts();
      build();
    },
  });

  /* ---------------------------------------------------------
     2. DIJKSTRA'S ALGORITHM + MIDTERM 2 Q1 PATH RECONSTRUCTION
     --------------------------------------------------------- */
  registerModule({
    id: 'graph-dijkstra',
    section: 8,
    sectionTitle: 'Graph Algorithms',
    title: "Dijkstra's Shortest Path & parent[] Trace",
    sidebarLabel: "Dijkstra's Algorithm",
    examBadge: 'Midterm 2 Q1',
    examTag: 'Midterm 2 Q1',
    timeComplexity: 'O((V + E) log V) Heap · O(V²) Array',
    spaceComplexity: 'O(V)',
    codeTitle: "Dijkstra + Midterm 2 Q1 Path Reconstruction (§8.2)",
    code: [
      'dist[s] = 0;  for (v != s) dist[v] = INF, parent[v] = -1;',
      'repeat |V| times:',
      '  u = unvisited vertex with minimum dist[u];',
      '  visited[u] = true;',
      '  for each neighbor v of u:',
      '    if (!visited[v] && dist[u] + w(u,v) < dist[v]) {',
      '      dist[v] = dist[u] + w(u,v);',
      '      parent[v] = u;',
      '    }',
      '// Midterm 2 Q1: Reconstruct path A -> X using parent[] + Stack:',
      'curr = X; totalDist = 0;',
      'while (curr != A && curr != -1):',
      '  push(stack, curr); totalDist += adj[parent[curr]][curr]; curr = parent[curr];',
      'push(stack, A); pop & print stack!',
    ],
    notes: `
      <h3>Greedy Relaxation + Midterm 2 Q1</h3>
      <p>Dijkstra's algorithm requires <strong>non-negative edge weights</strong> (<code>w(u,v) ≥ 0</code>). Once a vertex is popped as the minimum unvisited vertex, its shortest distance is finalized forever.</p>
      <div class="exam-tip"><strong>Midterm 2 Q1 Included!</strong> After Dijkstra finishes, the final steps explicitly animate the <strong>stack-based backtracking</strong> from target <code>X</code> back to <code>A</code> using <code>parent[]</code> and summing <code>adj[prev][curr]</code>!</div>
    `,
    mount(controlsEl, stageEl, api) {
      const graphPresets = {
        m2q1: {
          label: '★ Midterm 2 Q1 (A → X = 13)',
          defaultSrc: 'A',
          defaultDst: 'X',
          directed: true,
          nodes: [
            { id: 'A', x: 65, y: 155 },
            { id: 'B', x: 185, y: 65 },
            { id: 'C', x: 185, y: 245 },
            { id: 'D', x: 325, y: 65 },
            { id: 'E', x: 325, y: 245 },
            { id: 'X', x: 440, y: 155 },
          ],
          edges: [
            { u: 'A', v: 'B', w: 4 }, { u: 'A', v: 'C', w: 2 },
            { u: 'C', v: 'B', w: 1 }, { u: 'B', v: 'D', w: 5 },
            { u: 'C', v: 'D', w: 8 }, { u: 'C', v: 'E', w: 10 },
            { u: 'D', v: 'E', w: 2 }, { u: 'D', v: 'X', w: 6 },
            { u: 'E', v: 'X', w: 3 },
          ],
        },
        el2025: {
          label: '★ el_yazisi_not p.47 (s → d = 7)',
          defaultSrc: 's',
          defaultDst: 'd',
          directed: true,
          nodes: [
            { id: 's', x: 75, y: 155 },
            { id: 'b', x: 225, y: 65 },
            { id: 'a', x: 225, y: 245 },
            { id: 'c', x: 410, y: 65 },
            { id: 'd', x: 410, y: 245 },
          ],
          edges: [
            { u: 's', v: 'a', w: 2 }, { u: 's', v: 'b', w: 7 },
            { u: 'a', v: 'b', w: 3 }, { u: 'a', v: 'c', w: 8 },
            { u: 'a', v: 'd', w: 5 }, { u: 'b', v: 'a', w: 2 },
            { u: 'b', v: 'c', w: 1 }, { u: 'c', v: 'd', w: 4 },
            { u: 'd', v: 'c', w: 5 },
          ],
        },
      };

      let gKey = 'm2q1';
      let g = graphPresets[gKey];

      controlsEl.innerHTML = `
        <div class="ctrl-row">
          <div class="preset-chips" id="djPresets">
            <button class="preset-chip exam active" data-gk="m2q1">${graphPresets.m2q1.label}</button>
            <button class="preset-chip exam" data-gk="el2025">${graphPresets.el2025.label}</button>
          </div>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-group"><label>Source</label><select id="djSrc"></select></div>
          <div class="ctrl-group"><label>Target (Path Trace)</label><select id="djDst"></select></div>
          <button class="btn btn-primary" id="djRun">Run Dijkstra + Path Trace</button>
        </div>
      `;

      const selSrc = controlsEl.querySelector('#djSrc');
      const selDst = controlsEl.querySelector('#djDst');

      function populateSelectors() {
        selSrc.innerHTML = g.nodes.map((n) => `<option value="${n.id}" ${n.id === g.defaultSrc ? 'selected' : ''}>${n.id}</option>`).join('');
        selDst.innerHTML = g.nodes.map((n) => `<option value="${n.id}" ${n.id === g.defaultDst ? 'selected' : ''}>${n.id}</option>`).join('');
      }

      controlsEl.querySelectorAll('#djPresets .preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          controlsEl.querySelectorAll('#djPresets .preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          gKey = chip.dataset.gk;
          g = graphPresets[gKey];
          populateSelectors();
          build();
        });
      });

      populateSelectors();

      function build() {
        const src = selSrc.value;
        const dst = selDst.value;
        const dist = Object.fromEntries(g.nodes.map((n) => [n.id, Infinity]));
        const parent = Object.fromEntries(g.nodes.map((n) => [n.id, null]));
        const visited = new Set();
        dist[src] = 0;

        const adj = Object.fromEntries(g.nodes.map((n) => [n.id, []]));
        const weightMap = {};
        g.edges.forEach((e) => {
          adj[e.u].push(e);
          weightMap[`${e.u}->${e.v}`] = e.w;
        });

        const steps = [];
        const badges = () => Object.fromEntries(g.nodes.map((n) => [n.id, dist[n.id] === Infinity ? 'd=∞' : `d=${dist[n.id]}`]));

        steps.push({
          badge: 'INIT',
          tone: '',
          codeLine: 1,
          explanation: `Initialized <code>dist[${src}] = 0</code>, all others <code>∞</code>, and <code>parent[] = -1</code>.`,
          state: { g, dist: { ...dist }, parent: { ...parent }, visited: [], current: src, activeEdge: null, pathNodes: [], pathEdges: [], stack: [], nodeBadges: badges() },
          metrics: [{ label: 'Source', value: src }, { label: 'Target', value: dst }, { label: 'Finalized', value: `0 / ${g.nodes.length}` }],
        });

        for (let iter = 0; iter < g.nodes.length; iter++) {
          let u = null, bestD = Infinity;
          for (const n of g.nodes) {
            if (!visited.has(n.id) && dist[n.id] < bestD) { bestD = dist[n.id]; u = n.id; }
          }
          if (u === null) break;
          visited.add(u);

          steps.push({
            badge: `EXTRACT ${u}`,
            tone: 'amber',
            codeLine: [3, 4],
            explanation: `Min-Heap extracted unvisited vertex <code>${u}</code> with smallest distance <code>dist[${u}] = ${dist[u]}</code>. Marking <code>${u}</code> finalized.`,
            state: { g, dist: { ...dist }, parent: { ...parent }, visited: [...visited], current: u, activeEdge: null, pathNodes: [], pathEdges: [], stack: [], nodeBadges: badges() },
            metrics: [{ label: 'Extracted u', value: `${u} (d=${dist[u]})`, tone: 'amber' }, { label: 'Finalized', value: `${visited.size}/${g.nodes.length}` }],
          });

          for (const e of adj[u]) {
            const v = e.v;
            if (visited.has(v)) continue;
            const cand = dist[u] + e.w;
            const relaxed = cand < dist[v];
            if (relaxed) {
              dist[v] = cand;
              parent[v] = u;
            }
            steps.push({
              badge: relaxed ? `RELAX ${u}→${v}` : `CHECK ${u}→${v}`,
              tone: relaxed ? 'emerald' : '',
              codeLine: relaxed ? [6, 7, 8] : 6,
              explanation: `Edge <code>${u}→${v}</code> (w=${e.w}): <code>dist[${u}](${dist[u]}) + ${e.w} = ${cand}</code> vs <code>dist[${v}] = ${relaxed ? (cand === dist[v] ? 'old' : dist[v]) : (dist[v] === Infinity ? '∞' : dist[v])}</code> → ${relaxed ? `<strong>Updated dist[${v}] = ${cand}, parent[${v}] = ${u}!</strong>` : 'No improvement.'}`,
              state: { g, dist: { ...dist }, parent: { ...parent }, visited: [...visited], current: u, activeEdge: `${u}->${v}`, pathNodes: [], pathEdges: [], stack: [], nodeBadges: badges() },
              metrics: [{ label: 'Relaxing', value: `${u} → ${v} (w=${e.w})`, tone: relaxed ? 'emerald' : '' }, { label: `dist[${v}]`, value: dist[v] === Infinity ? '∞' : dist[v], tone: 'accent' }],
            });
          }
        }

        // Midterm 2 Q1: Stack-based path reconstruction from dst back to src
        const stack = [];
        const pathNodes = [];
        const pathEdges = [];
        let curr = dst;
        let totalDist = 0;

        if (dist[dst] < Infinity) {
          while (curr !== src && curr !== null) {
            stack.push(curr);
            pathNodes.push(curr);
            const prev = parent[curr];
            const w = weightMap[`${prev}->${curr}`] || 0;
            totalDist += w;
            pathEdges.push(`${prev}->${curr}`);
            steps.push({
              badge: 'M2 Q1 TRACE',
              tone: 'indigo',
              codeLine: [12, 13],
              explanation: `Midterm 2 Q1 Backtrack: <code>push(stack, ${curr})</code>, add <code>adj[${prev}][${curr}] = ${w}</code> (running sum = <code>${totalDist}</code>), jump to <code>parent[${curr}] = ${prev}</code>.`,
              state: { g, dist: { ...dist }, parent: { ...parent }, visited: [...visited], current: curr, activeEdge: `${prev}->${curr}`, pathNodes: [...pathNodes], pathEdges: [...pathEdges], stack: [...stack], nodeBadges: badges() },
              metrics: [{ label: 'Stack (top→)', value: [...stack].reverse().join(', '), tone: 'indigo' }, { label: 'Running Dist', value: totalDist, tone: 'emerald' }],
            });
            curr = prev;
          }
          stack.push(src);
          pathNodes.push(src);
          const finalPath = [...stack].reverse();
          steps.push({
            badge: 'SHORTEST PATH',
            tone: 'emerald',
            codeLine: 14,
            explanation: `Pushed source <code>${src}</code> and popped stack → Shortest path: <strong><code>${finalPath.join(' → ')}</code></strong> with total distance <strong><code>${totalDist}</code></strong>!`,
            state: { g, dist: { ...dist }, parent: { ...parent }, visited: [...visited], current: null, activeEdge: null, pathNodes: [...pathNodes], pathEdges: [...pathEdges], stack: [...stack], nodeBadges: badges() },
            metrics: [{ label: 'Shortest Path', value: finalPath.join(' → '), tone: 'emerald' }, { label: 'Total Distance', value: totalDist, tone: 'emerald' }],
          });
        } else {
          steps.push({
            badge: 'UNREACHABLE',
            tone: 'rose',
            codeLine: 12,
            explanation: `<code>parent[${dst}] == -1</code>: No path exists from <code>${src}</code> to <code>${dst}</code>.`,
            state: { g, dist: { ...dist }, parent: { ...parent }, visited: [...visited], current: null, activeEdge: null, pathNodes: [], pathEdges: [], stack: [], nodeBadges: badges() },
            metrics: [{ label: 'Result', value: 'No Path', tone: 'rose' }],
          });
        }

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const rows = s.g.nodes
          .map((n) => {
            const vis = s.visited.includes(n.id);
            const cls = s.current === n.id ? 'active-row' : s.pathNodes.includes(n.id) ? 'done-row' : '';
            return `<tr class="${cls}"><td><strong>${n.id}</strong></td><td>${s.dist[n.id] === Infinity ? '∞' : s.dist[n.id]}</td><td>${s.parent[n.id] || '-1'}</td><td>${vis ? '✓' : '·'}</td></tr>`;
          })
          .join('');

        const fcHtml = window.AlgoFlowcharts
          ? `<details class="fc-details" open><summary>📐 Midterm 2 Q1 — Path &amp; Distance Reconstruction Flowchart (Click to Toggle)</summary>${window.AlgoFlowcharts.renderBlock('m2-q1-path')}</details>`
          : '';

        stage.innerHTML = `
          <div class="split-grid">
            <div>${renderGraphSvg(s.g, s)}</div>
            <div class="sub-panel">
              <h4>dist[] &amp; parent[] Table</h4>
              <table class="mini-table">
                <thead><tr><th>Node</th><th>dist[]</th><th>parent[]</th><th>Vis</th></tr></thead>
                <tbody>${rows}</tbody>
              </table>
              ${s.stack.length ? `<h4 style="margin-top:12px">Midterm 2 Q1 Stack</h4><div>${s.stack.map((x) => `<span class="tag emerald">${x}</span>`).join(' ')}</div>` : ''}
            </div>
          </div>
          ${fcHtml}
        `;
      }

      controlsEl.querySelector('#djRun').addEventListener('click', build);
      selSrc.addEventListener('change', build);
      selDst.addEventListener('change', build);
      build();
    },
  });

  /* ---------------------------------------------------------
     3. FLOYD-WARSHALL & WARSHALL'S TRANSITIVE CLOSURE
     --------------------------------------------------------- */
  registerModule({
    id: 'graph-floyd',
    section: 8,
    sectionTitle: 'Graph Algorithms',
    title: "Floyd-Warshall & Warshall's Algorithm",
    sidebarLabel: 'Floyd-Warshall / Warshall',
    timeComplexity: 'O(V³)',
    spaceComplexity: 'O(V²)',
    codeTitle: 'Floyd-Warshall (All-Pairs) & Warshall (Closure) — §8.3',
    code: [
      'for (int k = 0; k < V; k++) {       // Intermediate vertex k',
      '  for (int i = 0; i < V; i++) {     // Source vertex i',
      '    for (int j = 0; j < V; j++) {   // Destination vertex j',
      '      // Floyd-Warshall (Shortest Path):',
      '      if (dist[i][k] + dist[k][j] < dist[i][j])',
      '        dist[i][j] = dist[i][k] + dist[k][j];',
      '      // Warshall (Transitive Closure):',
      '      // R[i][j] = R[i][j] || (R[i][k] && R[k][j]);',
      '    }',
      '  }',
      '}',
    ],
    notes: `
      <h3>All-Pairs DP via Intermediate Vertex k</h3>
      <p>The outer loop MUST be <code>k</code>! At iteration <code>k</code>, we check if routing from <code>i → k → j</code> beats the best known route from <code>i → j</code>.</p>
      <ul>
        <li><strong>Floyd-Warshall:</strong> Works with negative edge weights too (as long as there are no negative cycles — check if <code>dist[i][i] &lt; 0</code>!).</li>
        <li><strong>Warshall's Algorithm:</strong> Boolean version computing reachability matrix <code>R[i][j] ∈ {0, 1}</code>.</li>
      </ul>
    `,
    mount(controlsEl, stageEl, api) {
      const fwGraphs = {
        el2025: {
          label: '★ el_yazisi_not p.50 (a, b, c, d)',
          directed: true,
          labels: ['a', 'b', 'c', 'd'],
          nodes: [
            { id: 'a', x: 110, y: 75 },
            { id: 'b', x: 380, y: 75 },
            { id: 'c', x: 110, y: 235 },
            { id: 'd', x: 380, y: 235 },
          ],
          edges: [
            { u: 'a', v: 'c', w: 3 },
            { u: 'b', v: 'a', w: 2 },
            { u: 'c', v: 'b', w: 7 },
            { u: 'c', v: 'd', w: 1 },
            { u: 'd', v: 'a', w: 6 },
          ],
        },
        std: {
          label: 'Classic 4-Vertex (0, 1, 2, 3)',
          directed: true,
          labels: ['0', '1', '2', '3'],
          nodes: [
            { id: '0', x: 110, y: 75 },
            { id: '1', x: 380, y: 75 },
            { id: '2', x: 380, y: 235 },
            { id: '3', x: 110, y: 235 },
          ],
          edges: [
            { u: '0', v: '1', w: 3 },
            { u: '0', v: '3', w: 7 },
            { u: '1', v: '0', w: 8 },
            { u: '1', v: '2', w: 2 },
            { u: '2', v: '0', w: 5 },
            { u: '2', v: '3', w: 1 },
            { u: '3', v: '0', w: 2 },
          ],
        },
      };

      let mode = 'floyd';
      let gKey = 'el2025';

      controlsEl.innerHTML = `
        <div class="ctrl-row">
          <div class="preset-chips" id="fwMode">
            <button class="preset-chip active" data-m="floyd">Floyd-Warshall (All-Pairs Shortest Path)</button>
            <button class="preset-chip" data-m="warshall">Warshall's Transitive Closure (0/1)</button>
          </div>
          <div class="preset-chips" id="fwGraph">
            <button class="preset-chip exam active" data-gk="el2025">${fwGraphs.el2025.label}</button>
            <button class="preset-chip" data-gk="std">${fwGraphs.std.label}</button>
          </div>
        </div>
      `;

      function build() {
        const g = fwGraphs[gKey];
        const V = g.nodes.length;
        const idToIdx = Object.fromEntries(g.labels.map((lbl, idx) => [lbl, idx]));
        const M = Array.from({ length: V }, (_, i) =>
          Array.from({ length: V }, (_, j) => (mode === 'floyd' ? (i === j ? 0 : Infinity) : 0))
        );
        g.edges.forEach((e) => {
          M[idToIdx[e.u]][idToIdx[e.v]] = mode === 'floyd' ? e.w : 1;
        });

        const cloneM = (x) => x.map((r) => [...r]);
        const steps = [];
        let updates = 0;

        steps.push({
          badge: 'INIT D(0)',
          tone: '',
          codeLine: 1,
          explanation: mode === 'floyd'
            ? `Initial adjacency weight matrix <code>D⁽⁰⁾</code> for ${V} vertices (0 on diagonal, ∞ for missing edges).`
            : `Initial adjacency reachability matrix <code>R⁽⁰⁾</code> (1 where a direct edge exists, 0 otherwise).`,
          state: { g, M: cloneM(M), k: -1, i: -1, j: -1, improved: false },
          metrics: [{ label: 'Vertices V', value: V }, { label: 'Intermediate k', value: '—' }, { label: 'Updates', value: 0 }],
        });

        for (let k = 0; k < V; k++) {
          const kl = g.labels[k];
          for (let i = 0; i < V; i++) {
            for (let j = 0; j < V; j++) {
              if (i === j || i === k || j === k) continue;
              const il = g.labels[i], jl = g.labels[j];
              if (mode === 'floyd') {
                const via = M[i][k] + M[k][j];
                if (via < M[i][j]) {
                  const old = M[i][j];
                  M[i][j] = via;
                  updates++;
                  steps.push({
                    badge: `k=${kl} IMPROVE`,
                    tone: 'emerald',
                    codeLine: [5, 6],
                    explanation: `Via intermediate <code>k=${kl}</code>: <code>D[${il}][${kl}](${M[i][k]}) + D[${kl}][${jl}](${M[k][j]}) = ${via} &lt; ${old === Infinity ? '∞' : old}</code> → <strong>Updated D[${il}][${jl}] = ${via}</strong>!`,
                    state: { g, M: cloneM(M), k, i, j, improved: true },
                    metrics: [{ label: 'Intermediate k', value: kl, tone: 'accent' }, { label: 'Pair (i, j)', value: `(${il}, ${jl})` }, { label: 'Updates', value: updates, tone: 'emerald' }],
                  });
                }
              } else {
                if (M[i][j] === 0 && M[i][k] === 1 && M[k][j] === 1) {
                  M[i][j] = 1;
                  updates++;
                  steps.push({
                    badge: `k=${kl} REACH`,
                    tone: 'emerald',
                    codeLine: 8,
                    explanation: `Via <code>k=${kl}</code>: <code>R[${il}][${kl}]=1 ∧ R[${kl}][${jl}]=1</code> → Path <code>${il} → ${kl} → ${jl}</code> exists! Set <strong><code>R[${il}][${jl}] = 1</code></strong>.`,
                    state: { g, M: cloneM(M), k, i, j, improved: true },
                    metrics: [{ label: 'Intermediate k', value: kl, tone: 'accent' }, { label: 'New Path', value: `${il} → ${jl}`, tone: 'emerald' }, { label: 'Updates', value: updates }],
                  });
                }
              }
            }
          }
          steps.push({
            badge: `AFTER k=${kl}`,
            tone: 'indigo',
            codeLine: 1,
            explanation: `Finished phase <code>k = ${kl}</code>: Matrix now reflects all paths using intermediate vertices in <code>{${g.labels.slice(0, k + 1).join(', ')}}</code>.`,
            state: { g, M: cloneM(M), k, i: -1, j: -1, improved: false },
            metrics: [{ label: 'Completed k', value: kl, tone: 'indigo' }, { label: 'Total Updates', value: updates, tone: 'emerald' }],
          });
        }

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const g = s.g;
        const V = s.M.length;
        let tbl = `<table class="dp-table"><thead><tr><th>i \\ j</th>`;
        for (let j = 0; j < V; j++) tbl += `<th>${g.labels[j]}</th>`;
        tbl += '</tr></thead><tbody>';
        for (let i = 0; i < V; i++) {
          tbl += `<tr><th>${g.labels[i]}</th>`;
          for (let j = 0; j < V; j++) {
            let cls = '';
            if (i === s.i && j === s.j) cls = 'path';
            else if ((i === s.i && j === s.k) || (i === s.k && j === s.j)) cls = 'dep';
            const val = s.M[i][j] === Infinity ? '∞' : s.M[i][j];
            tbl += `<td class="${cls}">${val}</td>`;
          }
          tbl += '</tr>';
        }
        tbl += '</tbody></table>';

        const gState = {
          kNode: s.k >= 0 ? g.labels[s.k] : null,
          current: s.i >= 0 ? g.labels[s.i] : null,
          pathNodes: s.j >= 0 ? [g.labels[s.j]] : [],
        };

        stage.innerHTML = `
          <div class="split-grid">
            <div>${renderGraphSvg(g, gState)}</div>
            <div class="sub-panel">
              <h4>${mode === 'floyd' ? 'Distance Matrix D[i][j]' : 'Reachability Matrix R[i][j]'} ${s.k >= 0 ? `(k = ${g.labels[s.k]})` : ''}</h4>
              <div class="dp-table-wrap">${tbl}</div>
            </div>
          </div>
        `;
      }

      controlsEl.querySelectorAll('#fwMode .preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          controlsEl.querySelectorAll('#fwMode .preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          mode = chip.dataset.m;
          build();
        });
      });
      controlsEl.querySelectorAll('#fwGraph .preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          controlsEl.querySelectorAll('#fwGraph .preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          gKey = chip.dataset.gk;
          build();
        });
      });

      build();
    },
  });
})();
