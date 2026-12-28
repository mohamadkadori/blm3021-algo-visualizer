/* =========================================================
   Section 3 & 4: Dynamic Programming – I & II
   - 0-1 Knapsack (Midterm 1 Q2 Cargo Plane + Backtracking)
   - Minimum Coin Change (with Greedy Trap comparison)
   - Edit Distance (Levenshtein + Alignment Backtrack)
   - Longest Common Subsequence (LCS + Backtrack)
   - Matrix Chain Multiplication (M & S Tables + Parenthesization)
   ========================================================= */

(function () {
  const { registerModule, parseNumberList, escapeHtml } = window.AlgoApp;

  const clone2D = (m) => m.map((r) => [...r]);

  /* ---------------------------------------------------------
     1. 0-1 KNAPSACK (MIDTERM 1 Q2)
     --------------------------------------------------------- */
  registerModule({
    id: 'dp-knapsack',
    section: 3,
    sectionTitle: 'Dynamic Programming – I',
    title: '0-1 Knapsack Problem',
    sidebarLabel: '0-1 Knapsack',
    examBadge: 'Midterm 1 Q2',
    examTag: 'Midterm 1 Q2',
    timeComplexity: 'O(n · W)',
    spaceComplexity: 'O(n · W)',
    codeTitle: '0-1 Knapsack + Backtracking (C — Study Guide §3.2)',
    code: [
      'for (int i = 0; i <= n; i++) {',
      '  for (int w = 0; w <= W; w++) {',
      '    if (i == 0 || w == 0) P[i][w] = 0;',
      '    else if (wt[i-1] <= w)',
      '      P[i][w] = max(P[i-1][w], val[i-1] + P[i-1][w - wt[i-1]]);',
      '    else',
      '      P[i][w] = P[i-1][w];',
      '  }',
      '}',
      '// Backtrack from P[n][W]:',
      'for (int i = n, w = W; i > 0 && w > 0; i--) {',
      '  if (P[i][w] != P[i-1][w]) { take(i); w -= wt[i-1]; }',
      '}',
    ],
    notes: `
      <h3>Recurrence Relation</h3>
      <div class="formula-box">Base: P[0][w] = 0, P[i][0] = 0
If wᵢ > w:  P[i][w] = P[i-1][w]   (cannot fit)
If wᵢ ≤ w:  P[i][w] = max( P[i-1][w],  vᵢ + P[i-1][w - wᵢ] )</div>
      <h3>Reconstructing Selected Items</h3>
      <p>Start at <code>P[n][W]</code>:</p>
      <ul>
        <li>If <code>P[i][w] == P[i-1][w]</code>: Item <code>i</code> was <strong>NOT taken</strong> → move up to <code>(i-1, w)</code>.</li>
        <li>Otherwise: Item <code>i</code> <strong>WAS taken</strong> → move to <code>(i-1, w - wᵢ)</code>.</li>
      </ul>
      <div class="exam-tip"><strong>Midterm 1 Q2 (Cargo Plane):</strong> Capacity <code>W = 7</code>, items <code>(2,3), (3,4), (4,5), (5,8)</code> → Optimal value is <code>11</code> by selecting Item 1 (w=2, v=3) and Item 4 (w=5, v=8).</div>
    `,
    mount(controlsEl, stageEl, api) {
      const presets = [
        { label: '★ Midterm 1 Q2 (Cargo Plane)', exam: true, W: 7, items: '2:3, 3:4, 4:5, 5:8' },
        { label: '★ el_yazisi_not p.24 (W=5 → 37)', exam: true, W: 5, items: '2:12, 1:10, 3:20, 2:15' },
        { label: 'Classic Textbook (W=8)', W: 8, items: '2:1, 3:2, 4:5, 5:6' },
      ];

      controlsEl.innerHTML = `
        <div class="ctrl-row"><div class="preset-chips" id="ksPresets"></div></div>
        <div class="ctrl-row">
          <div class="ctrl-group"><label>Capacity W (1–12)</label><input type="number" id="ksW" value="7" min="1" max="12" style="width:90px" /></div>
          <div class="ctrl-group" style="flex:1;min-width:220px;"><label>Items as weight:value (max 7 items)</label><input type="text" id="ksItems" value="${presets[0].items}" /></div>
          <button class="btn btn-primary" id="ksRun">Build Table</button>
        </div>
      `;

      const presetWrap = controlsEl.querySelector('#ksPresets');
      const inW = controlsEl.querySelector('#ksW');
      const inItems = controlsEl.querySelector('#ksItems');

      function parseItems(str) {
        const list = str
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) => {
            const [w, v] = p.split(':').map((x) => parseInt(x.trim(), 10));
            return { w: Math.max(1, w || 1), v: Math.max(0, v || 0) };
          })
          .slice(0, 7);
        return list.length ? list : [{ w: 2, v: 3 }, { w: 3, v: 4 }];
      }

      function build(W, items) {
        const n = items.length;
        const P = Array.from({ length: n + 1 }, () => Array(W + 1).fill(null));
        const steps = [];

        for (let i = 0; i <= n; i++) P[i][0] = 0;
        for (let w = 0; w <= W; w++) P[0][w] = 0;

        steps.push({
          badge: 'BASE CASES',
          tone: '',
          codeLine: 3,
          explanation: `Initialized base cases: row <code>i=0</code> (0 items) and col <code>w=0</code> (0 capacity) are all <code>0</code>.`,
          state: { P: clone2D(P), items, W, cur: null, deps: [], bestDep: null, path: [], chosen: [] },
          metrics: [
            { label: 'Items (n)', value: n },
            { label: 'Capacity (W)', value: W },
            { label: 'Table Cells', value: `${(n + 1) * (W + 1)}` },
          ],
        });

        for (let i = 1; i <= n; i++) {
          const { w: wi, v: vi } = items[i - 1];
          for (let w = 1; w <= W; w++) {
            const skip = P[i - 1][w];
            if (wi <= w) {
              const take = vi + P[i - 1][w - wi];
              const chosenTake = take > skip;
              P[i][w] = Math.max(skip, take);
              steps.push({
                badge: `P[${i}][${w}]`,
                tone: chosenTake ? 'emerald' : 'accent',
                codeLine: [4, 5],
                explanation: `Item ${i} (<code>w=${wi}, v=${vi}</code>) fits in <code>w=${w}</code>. Compare Skip <code>P[${i - 1}][${w}]=${skip}</code> vs Take <code>${vi} + P[${i - 1}][${w - wi}](${P[i - 1][w - wi]}) = ${take}</code> → <strong>${P[i][w]} (${chosenTake ? 'TAKE' : 'SKIP'})</strong>.`,
                state: {
                  P: clone2D(P), items, W,
                  cur: [i, w],
                  deps: [[i - 1, w], [i - 1, w - wi]],
                  bestDep: chosenTake ? [i - 1, w - wi] : [i - 1, w],
                  path: [], chosen: [],
                },
                metrics: [
                  { label: 'Active Cell', value: `P[${i}][${w}]`, tone: 'accent' },
                  { label: 'Skip Val', value: skip },
                  { label: 'Take Val', value: take, tone: chosenTake ? 'emerald' : '' },
                  { label: 'Chosen', value: P[i][w], tone: 'emerald' },
                ],
              });
            } else {
              P[i][w] = skip;
              steps.push({
                badge: `P[${i}][${w}]`,
                tone: 'amber',
                codeLine: [6, 7],
                explanation: `Item ${i} weight <code>wᵢ=${wi} &gt; ${w}</code> (doesn't fit). Copy Skip value <code>P[${i - 1}][${w}] = ${skip}</code>.`,
                state: {
                  P: clone2D(P), items, W,
                  cur: [i, w],
                  deps: [[i - 1, w]],
                  bestDep: [i - 1, w],
                  path: [], chosen: [],
                },
                metrics: [
                  { label: 'Active Cell', value: `P[${i}][${w}]`, tone: 'accent' },
                  { label: 'Fits?', value: `No (${wi} > ${w})`, tone: 'amber' },
                  { label: 'Value', value: P[i][w] },
                ],
              });
            }
          }
        }

        // Backtracking phase
        const path = [];
        const chosen = [];
        let remW = W;
        for (let i = n; i > 0; i--) {
          path.push([i, remW]);
          if (P[i][remW] !== P[i - 1][remW]) {
            const item = items[i - 1];
            chosen.push({ idx: i, ...item });
            const nextW = remW - item.w;
            steps.push({
              badge: `BACKTRACK`,
              tone: 'emerald',
              codeLine: [11, 12],
              explanation: `Backtrack at <code>P[${i}][${remW}]=${P[i][remW]} ≠ P[${i - 1}][${remW}]=${P[i - 1][remW]}</code> → <strong>TAKE Item ${i}</strong> (w=${item.w}, v=${item.v})! Remaining capacity: <code>${remW} - ${item.w} = ${nextW}</code>.`,
              state: { P: clone2D(P), items, W, cur: [i, remW], deps: [[i - 1, nextW]], bestDep: [i - 1, nextW], path: [...path], chosen: [...chosen] },
              metrics: [
                { label: 'Max Value', value: P[n][W], tone: 'emerald' },
                { label: 'Action', value: `Take Item ${i}`, tone: 'emerald' },
                { label: 'Rem. Weight', value: nextW, tone: 'accent' },
              ],
            });
            remW = nextW;
          } else {
            steps.push({
              badge: `BACKTRACK`,
              tone: 'indigo',
              codeLine: [11, 12],
              explanation: `Backtrack at <code>P[${i}][${remW}]=${P[i][remW]} == P[${i - 1}][${remW}]</code> → Item ${i} was <strong>NOT taken</strong>. Move up to <code>(${i - 1}, ${remW})</code>.`,
              state: { P: clone2D(P), items, W, cur: [i, remW], deps: [[i - 1, remW]], bestDep: [i - 1, remW], path: [...path], chosen: [...chosen] },
              metrics: [
                { label: 'Max Value', value: P[n][W], tone: 'emerald' },
                { label: 'Action', value: `Skip Item ${i}` },
                { label: 'Rem. Weight', value: remW },
              ],
            });
          }
        }
        path.push([0, remW]);
        const chosenStr = chosen.slice().reverse().map((c) => `Item ${c.idx} (w=${c.w}, v=${c.v})`).join(' + ') || 'None';
        const usedW = chosen.reduce((a, c) => a + c.w, 0);

        steps.push({
          badge: 'OPTIMAL',
          tone: 'emerald',
          codeLine: 13,
          explanation: `<strong>Optimal Value = ${P[n][W]}</strong> (Total Weight ${usedW}/${W}). Selected: ${chosenStr}.`,
          state: { P: clone2D(P), items, W, cur: [n, W], deps: [], bestDep: null, path: [...path], chosen: [...chosen] },
          metrics: [
            { label: 'Max Value', value: P[n][W], tone: 'emerald' },
            { label: 'Weight Used', value: `${usedW} / ${W}`, tone: 'accent' },
            { label: 'Items Picked', value: chosen.map((c) => `#${c.idx}`).reverse().join(', ') || 'None', tone: 'emerald' },
          ],
        });

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const pathSet = new Set(s.path.map(([r, c]) => `${r},${c}`));
        const depSet = new Set(s.deps.map(([r, c]) => `${r},${c}`));
        const bestKey = s.bestDep ? `${s.bestDep[0]},${s.bestDep[1]}` : '';
        const curKey = s.cur ? `${s.cur[0]},${s.cur[1]}` : '';

        let html = `
          <div class="legend-row">
            <span class="legend-item"><span class="legend-dot" style="background:var(--accent)"></span>Current Cell</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--amber)"></span>Candidate Dependency</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--violet)"></span>Winning Subproblem</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--emerald)"></span>Backtrack Path</span>
          </div>
          <div class="dp-table-wrap"><table class="dp-table"><thead><tr><th>Item (w, v) \\ w</th>`;
        for (let w = 0; w <= s.W; w++) html += `<th>${w}</th>`;
        html += '</tr></thead><tbody>';

        for (let i = 0; i <= s.items.length; i++) {
          const rowLbl = i === 0 ? '0 (none)' : `${i} (w=${s.items[i - 1].w}, v=${s.items[i - 1].v})`;
          html += `<tr><th style="text-align:left;padding:4px 9px">${rowLbl}</th>`;
          for (let w = 0; w <= s.W; w++) {
            const key = `${i},${w}`;
            const val = s.P[i][w];
            let cls = val === null ? 'empty-cell' : '';
            if (key === curKey) cls = 'current';
            else if (pathSet.has(key)) cls = 'path';
            else if (key === bestKey) cls = 'dep-best';
            else if (depSet.has(key)) cls = 'dep';
            html += `<td class="${cls}">${val === null ? '·' : val}</td>`;
          }
          html += '</tr>';
        }
        html += '</tbody></table></div>';

        if (s.chosen.length) {
          html += `<div class="sub-panel" style="margin-top:12px"><h4>Selected Items</h4><div style="display:flex;gap:8px;flex-wrap:wrap">` +
            s.chosen.slice().reverse().map((c) => `<span class="tag emerald">Item ${c.idx}: weight=${c.w}, value=${c.v}</span>`).join('') +
            `</div></div>`;
        }
        stage.innerHTML = html;
      }

      presets.forEach((p, idx) => {
        const chip = document.createElement('button');
        chip.className = 'preset-chip' + (p.exam ? ' exam' : '') + (idx === 0 ? ' active' : '');
        chip.textContent = p.label;
        chip.addEventListener('click', () => {
          presetWrap.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          inW.value = p.W;
          inItems.value = p.items;
          build(p.W, parseItems(p.items));
        });
        presetWrap.appendChild(chip);
      });

      controlsEl.querySelector('#ksRun').addEventListener('click', () => {
        const W = Math.max(1, Math.min(12, parseInt(inW.value, 10) || 7));
        build(W, parseItems(inItems.value));
      });

      build(7, parseItems(presets[0].items));
    },
  });

  /* ---------------------------------------------------------
     2. MINIMUM COIN CHANGE
     --------------------------------------------------------- */
  registerModule({
    id: 'dp-coin-change',
    section: 3,
    sectionTitle: 'Dynamic Programming – I',
    title: 'Minimum Coin Change',
    sidebarLabel: 'Minimum Coin Change',
    timeComplexity: 'O(A · |C|)',
    spaceComplexity: 'O(A)',
    codeTitle: 'Minimum Coin Change (Bottom-Up DP — §3.1)',
    code: [
      'dp[0] = 0;  for (x = 1..A) dp[x] = INF;',
      'for (int x = 1; x <= A; x++) {',
      '  for (each coin c in C) {',
      '    if (x - c >= 0 && dp[x - c] + 1 < dp[x]) {',
      '      dp[x] = dp[x - c] + 1;',
      '      choice[x] = c;',
      '    }',
      '  }',
      '}',
      '// Reconstruct coins from x = A down to 0 via choice[x]',
    ],
    notes: `
      <h3>Why Greedy Fails (And Why DP Works)</h3>
      <p>With coins <code>{1, 3, 4}</code> and amount <code>A = 6</code>, Greedy picks <code>4 + 1 + 1</code> (3 coins), whereas DP checks all subproblems and finds <code>3 + 3</code> (2 coins)!</p>
      <div class="formula-box">Base: dp[0] = 0, dp[x] = ∞ for x > 0
Recurrence: dp[x] = min_{c ∈ C, x - c ≥ 0} (1 + dp[x - c])</div>
    `,
    mount(controlsEl, stageEl, api) {
      const presets = [
        { label: 'Greedy Trap: {1, 3, 4}, A=6', coins: '1, 3, 4', A: 6 },
        { label: '★ el_yazisi_not p.23: {1, 2, 5}, A=11', coins: '1, 2, 5', A: 11 },
        { label: 'Standard: {1, 5, 6, 9}, A=11', coins: '1, 5, 6, 9', A: 11 },
        { label: 'Impossible Case: {2, 5}, A=3', coins: '2, 5', A: 3 },
      ];

      controlsEl.innerHTML = `
        <div class="ctrl-row"><div class="preset-chips" id="ccPresets"></div></div>
        <div class="ctrl-row">
          <div class="ctrl-group"><label>Coins</label><input type="text" id="ccCoins" value="1, 3, 4" style="width:160px" /></div>
          <div class="ctrl-group"><label>Target A (1–18)</label><input type="number" id="ccA" value="6" min="1" max="18" style="width:90px" /></div>
          <button class="btn btn-primary" id="ccRun">Compute DP</button>
        </div>
      `;

      const inCoins = controlsEl.querySelector('#ccCoins');
      const inA = controlsEl.querySelector('#ccA');
      const presetWrap = controlsEl.querySelector('#ccPresets');

      function build(coins, A) {
        const cleanCoins = [...new Set(coins.filter((c) => c > 0))].sort((a, b) => a - b);
        const dp = Array(A + 1).fill(Infinity);
        const choice = Array(A + 1).fill(null);
        dp[0] = 0;
        const steps = [];

        steps.push({
          badge: 'INIT',
          tone: '',
          codeLine: 1,
          explanation: `Coins = <code>{${cleanCoins.join(', ')}}</code>, Target <code>A = ${A}</code>. Base case <code>dp[0] = 0</code>, all others <code>∞</code>.`,
          state: { dp: [...dp], choice: [...choice], cur: 0, dep: -1, path: [], coins: cleanCoins, usedCoins: [] },
          metrics: [
            { label: 'Coins', value: `{${cleanCoins.join(',')}}` },
            { label: 'Target A', value: A },
            { label: 'dp[A]', value: '∞' },
          ],
        });

        for (let x = 1; x <= A; x++) {
          for (const c of cleanCoins) {
            if (x - c >= 0) {
              const cand = dp[x - c] + 1;
              const improved = cand < dp[x];
              if (improved) {
                dp[x] = cand;
                choice[x] = c;
              }
              steps.push({
                badge: `x=${x}, c=${c}`,
                tone: improved ? 'emerald' : 'amber',
                codeLine: improved ? [4, 5, 6] : 4,
                explanation: `Amount <code>${x}</code> with coin <code>${c}</code>: look back at <code>dp[${x - c}] = ${dp[x - c] === Infinity ? '∞' : dp[x - c]}</code> → candidate <code>${cand === Infinity ? '∞' : cand}</code>. ${improved ? `<strong>Improved dp[${x}] = ${dp[x]}!</strong>` : `No improvement (keep ${dp[x] === Infinity ? '∞' : dp[x]}).`}`,
                state: { dp: [...dp], choice: [...choice], cur: x, dep: x - c, coin: c, path: [], coins: cleanCoins, usedCoins: [] },
                metrics: [
                  { label: 'Amount x', value: x, tone: 'accent' },
                  { label: 'Testing Coin', value: c },
                  { label: 'Candidate', value: cand === Infinity ? '∞' : cand },
                  { label: `dp[${x}]`, value: dp[x] === Infinity ? '∞' : dp[x], tone: improved ? 'emerald' : '' },
                ],
              });
            }
          }
        }

        // Reconstruct
        const path = [];
        const usedCoins = [];
        if (dp[A] < Infinity) {
          let cur = A;
          while (cur > 0) {
            path.push(cur);
            usedCoins.push(choice[cur]);
            cur -= choice[cur];
          }
          path.push(0);
        }

        // Greedy comparison
        let gRem = A, gCoins = [];
        for (const c of [...cleanCoins].reverse()) {
          while (gRem >= c) { gRem -= c; gCoins.push(c); }
        }
        const greedyMsg = gRem === 0 ? `Greedy picks <code>[${gCoins.join(' + ')}]</code> (${gCoins.length} coins)` : `Greedy gets stuck!`;

        steps.push({
          badge: dp[A] < Infinity ? 'OPTIMAL' : 'IMPOSSIBLE',
          tone: dp[A] < Infinity ? 'emerald' : 'rose',
          codeLine: 10,
          explanation: dp[A] < Infinity
            ? `<strong>Minimum coins for ${A} = ${dp[A]}</strong> → <code>[${usedCoins.join(' + ')}]</code>. (${greedyMsg}).`
            : `No combination of <code>{${cleanCoins.join(', ')}}</code> sums to <code>${A}</code>.`,
          state: { dp: [...dp], choice: [...choice], cur: A, dep: -1, path, coins: cleanCoins, usedCoins },
          metrics: [
            { label: 'DP Optimal', value: dp[A] < Infinity ? `${dp[A]} coins` : '∞', tone: dp[A] < Infinity ? 'emerald' : 'rose' },
            { label: 'Greedy Result', value: gRem === 0 ? `${gCoins.length} coins` : 'Failed', tone: gRem === 0 && gCoins.length > dp[A] ? 'amber' : '' },
            { label: 'Chosen Coins', value: usedCoins.join('+') || '—', tone: 'emerald' },
          ],
        });

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const pathSet = new Set(s.path);
        let html = `
          <div class="legend-row">
            <span class="legend-item"><span class="legend-dot" style="background:var(--accent)"></span>Computing dp[x]</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--amber)"></span>Subproblem dp[x - c]</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--emerald)"></span>Optimal Backtrack Chain</span>
          </div>
          <div class="dp-table-wrap"><table class="dp-table"><thead><tr><th>Amount x</th>`;
        for (let x = 0; x < s.dp.length; x++) html += `<th>${x}</th>`;
        html += '</tr></thead><tbody><tr><th>dp[x]</th>';
        for (let x = 0; x < s.dp.length; x++) {
          let cls = '';
          if (x === s.cur) cls = 'current';
          else if (pathSet.has(x)) cls = 'path';
          else if (x === s.dep) cls = 'dep';
          html += `<td class="${cls}">${s.dp[x] === Infinity ? '∞' : s.dp[x]}</td>`;
        }
        html += '</tr><tr><th>coin[x]</th>';
        for (let x = 0; x < s.choice.length; x++) {
          html += `<td class="${pathSet.has(x) ? 'path' : ''}">${s.choice[x] ?? '—'}</td>`;
        }
        html += '</tr></tbody></table></div>';
        if (s.usedCoins.length) {
          html += `<div class="sub-panel" style="margin-top:12px"><h4>Optimal Coin Reconstruction</h4><div style="display:flex;gap:8px;flex-wrap:wrap">` +
            s.usedCoins.map((c) => `<span class="tag emerald">Coin ${c}</span>`).join(' + ') +
            ` = <strong>${s.dp.length - 1}</strong></div></div>`;
        }
        stage.innerHTML = html;
      }

      presets.forEach((p, idx) => {
        const chip = document.createElement('button');
        chip.className = 'preset-chip' + (idx === 0 ? ' active' : '');
        chip.textContent = p.label;
        chip.addEventListener('click', () => {
          presetWrap.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          inCoins.value = p.coins;
          inA.value = p.A;
          build(parseNumberList(p.coins, [1, 3, 4]), p.A);
        });
        presetWrap.appendChild(chip);
      });

      controlsEl.querySelector('#ccRun').addEventListener('click', () => {
        build(parseNumberList(inCoins.value, [1, 3, 4]), Math.max(1, Math.min(18, parseInt(inA.value, 10) || 6)));
      });
      build([1, 3, 4], 6);
    },
  });

  /* ---------------------------------------------------------
     3. EDIT DISTANCE (LEVENSHTEIN)
     --------------------------------------------------------- */
  registerModule({
    id: 'dp-edit-distance',
    section: 4,
    sectionTitle: 'Dynamic Programming – II',
    title: 'Edit Distance (Levenshtein)',
    sidebarLabel: 'Edit Distance',
    timeComplexity: 'O(n · m)',
    spaceComplexity: 'O(n · m)',
    codeTitle: 'Edit Distance (DP — Study Guide §4.1)',
    code: [
      'for (i = 0..n) ED[i][0] = i;  // Delete all',
      'for (j = 0..m) ED[0][j] = j;  // Insert all',
      'for (int i = 1; i <= n; i++) {',
      '  for (int j = 1; j <= m; j++) {',
      '    if (X[i-1] == Y[j-1])',
      '      ED[i][j] = ED[i-1][j-1];         // Match (cost 0)',
      '    else',
      '      ED[i][j] = 1 + min(ED[i-1][j],   // Delete',
      '                         ED[i][j-1],   // Insert',
      '                         ED[i-1][j-1]);// Replace',
      '  }',
      '}',
    ],
    notes: `
      <h3>Three Operations (Cost = 1 each)</h3>
      <ul>
        <li><strong>Up <code>ED[i-1][j] + 1</code>:</strong> Delete <code>X[i-1]</code>.</li>
        <li><strong>Left <code>ED[i][j-1] + 1</code>:</strong> Insert <code>Y[j-1]</code>.</li>
        <li><strong>Diagonal <code>ED[i-1][j-1] + 1</code>:</strong> Replace <code>X[i-1] → Y[j-1]</code> (or <code>+0</code> if equal!).</li>
      </ul>
    `,
    mount(controlsEl, stageEl, api) {
      const presets = [
        { label: '★ el_yazisi_not p.27: MATHS → ARTS', x: 'MATHS', y: 'ARTS' },
        { label: 'KITTEN → SITTING', x: 'KITTEN', y: 'SITTING' },
        { label: 'SATURDAY → SUNDAY', x: 'SATURDAY', y: 'SUNDAY' },
        { label: 'INTENT → EXEC', x: 'INTENT', y: 'EXEC' },
      ];

      controlsEl.innerHTML = `
        <div class="ctrl-row"><div class="preset-chips" id="edPresets"></div></div>
        <div class="ctrl-row">
          <div class="ctrl-group"><label>String X (source, max 9)</label><input type="text" id="edX" value="MATHS" maxlength="9" style="width:140px" /></div>
          <div class="ctrl-group"><label>String Y (target, max 9)</label><input type="text" id="edY" value="ARTS" maxlength="9" style="width:140px" /></div>
          <button class="btn btn-primary" id="edRun">Compute Distance</button>
        </div>
      `;

      const inX = controlsEl.querySelector('#edX');
      const inY = controlsEl.querySelector('#edY');
      const presetWrap = controlsEl.querySelector('#edPresets');

      function build(X, Y) {
        X = (X || 'CAT').toUpperCase().slice(0, 9);
        Y = (Y || 'CUT').toUpperCase().slice(0, 9);
        const n = X.length, m = Y.length;
        const ED = Array.from({ length: n + 1 }, () => Array(m + 1).fill(null));
        const steps = [];

        for (let i = 0; i <= n; i++) ED[i][0] = i;
        for (let j = 0; j <= m; j++) ED[0][j] = j;

        steps.push({
          badge: 'BASE CASES',
          tone: '',
          codeLine: [1, 2],
          explanation: `Initialized base cases: <code>ED[i][0] = i</code> (deletions) and <code>ED[0][j] = j</code> (insertions).`,
          state: { ED: clone2D(ED), X, Y, cur: null, deps: [], bestDep: null, path: [], ops: [] },
          metrics: [
            { label: 'Source X', value: X },
            { label: 'Target Y', value: Y },
          ],
        });

        for (let i = 1; i <= n; i++) {
          for (let j = 1; j <= m; j++) {
            if (X[i - 1] === Y[j - 1]) {
              ED[i][j] = ED[i - 1][j - 1];
              steps.push({
                badge: 'MATCH (+0)',
                tone: 'emerald',
                codeLine: [5, 6],
                explanation: `<code>X[${i - 1}]='${X[i - 1]}' == Y[${j - 1}]='${Y[j - 1]}'</code> → No cost! Copy diagonal <code>ED[${i - 1}][${j - 1}] = ${ED[i][j]}</code>.`,
                state: { ED: clone2D(ED), X, Y, cur: [i, j], deps: [[i - 1, j - 1]], bestDep: [i - 1, j - 1], path: [], ops: [] },
                metrics: [
                  { label: 'Chars', value: `'${X[i - 1]}' == '${Y[j - 1]}'`, tone: 'emerald' },
                  { label: `ED[${i}][${j}]`, value: ED[i][j], tone: 'emerald' },
                ],
              });
            } else {
              const del = ED[i - 1][j], ins = ED[i][j - 1], rep = ED[i - 1][j - 1];
              const mn = Math.min(del, ins, rep);
              ED[i][j] = 1 + mn;
              const bestDep = mn === rep ? [i - 1, j - 1] : mn === del ? [i - 1, j] : [i, j - 1];
              const opName = mn === rep ? 'Replace' : mn === del ? 'Delete' : 'Insert';
              steps.push({
                badge: opName.toUpperCase(),
                tone: 'amber',
                codeLine: [8, 9, 10],
                explanation: `<code>'${X[i - 1]}' ≠ '${Y[j - 1]}'</code>: 1 + min(Del=${del}, Ins=${ins}, Rep=${rep}) = <strong>${ED[i][j]}</strong> via <strong>${opName}</strong>.`,
                state: { ED: clone2D(ED), X, Y, cur: [i, j], deps: [[i - 1, j], [i, j - 1], [i - 1, j - 1]], bestDep, path: [], ops: [] },
                metrics: [
                  { label: 'Del / Ins / Rep', value: `${del} / ${ins} / ${rep}` },
                  { label: 'Best Op', value: opName, tone: 'amber' },
                  { label: `ED[${i}][${j}]`, value: ED[i][j], tone: 'accent' },
                ],
              });
            }
          }
        }

        // Backtrack alignment
        const path = [];
        const ops = [];
        let i = n, j = m;
        while (i > 0 || j > 0) {
          path.push([i, j]);
          if (i > 0 && j > 0 && X[i - 1] === Y[j - 1]) {
            ops.push({ type: 'Match', desc: `Keep '${X[i - 1]}'`, tone: 'emerald' });
            i--; j--;
          } else if (i > 0 && j > 0 && ED[i][j] === ED[i - 1][j - 1] + 1) {
            ops.push({ type: 'Replace', desc: `'${X[i - 1]}' → '${Y[j - 1]}'`, tone: 'amber' });
            i--; j--;
          } else if (i > 0 && ED[i][j] === ED[i - 1][j] + 1) {
            ops.push({ type: 'Delete', desc: `Del '${X[i - 1]}'`, tone: 'rose' });
            i--;
          } else {
            ops.push({ type: 'Insert', desc: `Ins '${Y[j - 1]}'`, tone: 'accent' });
            j--;
          }
        }
        path.push([0, 0]);
        ops.reverse();

        steps.push({
          badge: 'DONE',
          tone: 'emerald',
          codeLine: 12,
          explanation: `<strong>Minimum Edit Distance("${X}", "${Y}") = ${ED[n][m]}</strong>. Green cells trace an optimal sequence of edits.`,
          state: { ED: clone2D(ED), X, Y, cur: [n, m], deps: [], bestDep: null, path, ops },
          metrics: [
            { label: 'Edit Distance', value: ED[n][m], tone: 'emerald' },
            { label: 'Edits Required', value: ops.filter((o) => o.type !== 'Match').length, tone: 'amber' },
          ],
        });

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const pathSet = new Set(s.path.map(([r, c]) => `${r},${c}`));
        const depSet = new Set(s.deps.map(([r, c]) => `${r},${c}`));
        const bestKey = s.bestDep ? `${s.bestDep[0]},${s.bestDep[1]}` : '';
        const curKey = s.cur ? `${s.cur[0]},${s.cur[1]}` : '';

        let html = `<div class="dp-table-wrap"><table class="dp-table"><thead><tr><th>X \\ Y</th><th>∅</th>`;
        for (let j = 0; j < s.Y.length; j++) html += `<th>${escapeHtml(s.Y[j])}</th>`;
        html += '</tr></thead><tbody>';

        for (let i = 0; i <= s.X.length; i++) {
          html += `<tr><th>${i === 0 ? '∅' : escapeHtml(s.X[i - 1])}</th>`;
          for (let j = 0; j <= s.Y.length; j++) {
            const k = `${i},${j}`;
            const val = s.ED[i][j];
            let cls = val === null ? 'empty-cell' : '';
            if (k === curKey) cls = 'current';
            else if (pathSet.has(k)) cls = 'path';
            else if (k === bestKey) cls = 'dep-best';
            else if (depSet.has(k)) cls = 'dep';
            html += `<td class="${cls}">${val === null ? '·' : val}</td>`;
          }
          html += '</tr>';
        }
        html += '</tbody></table></div>';

        if (s.ops.length) {
          html += `<div class="sub-panel" style="margin-top:12px"><h4>Reconstructed Edit Operations</h4><div style="display:flex;gap:6px;flex-wrap:wrap">` +
            s.ops.map((o) => `<span class="tag ${o.tone}">${o.desc}</span>`).join('') +
            `</div></div>`;
        }
        stage.innerHTML = html;
      }

      presets.forEach((p, idx) => {
        const chip = document.createElement('button');
        chip.className = 'preset-chip' + (idx === 0 ? ' active' : '');
        chip.textContent = p.label;
        chip.addEventListener('click', () => {
          presetWrap.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          inX.value = p.x; inY.value = p.y;
          build(p.x, p.y);
        });
        presetWrap.appendChild(chip);
      });
      controlsEl.querySelector('#edRun').addEventListener('click', () => build(inX.value, inY.value));
      build('MATHS', 'ARTS');
    },
  });

  /* ---------------------------------------------------------
     4. LONGEST COMMON SUBSEQUENCE (LCS)
     --------------------------------------------------------- */
  registerModule({
    id: 'dp-lcs',
    section: 4,
    sectionTitle: 'Dynamic Programming – II',
    title: 'Longest Common Subsequence (LCS)',
    sidebarLabel: 'Longest Common Subseq.',
    timeComplexity: 'O(n · m)',
    spaceComplexity: 'O(n · m)',
    codeTitle: 'LCS in C (Study Guide §4.2)',
    code: [
      'for (int i = 0; i <= n; i++) {',
      '  for (int j = 0; j <= m; j++) {',
      '    if (i == 0 || j == 0) C[i][j] = 0;',
      '    else if (X[i-1] == Y[j-1])',
      '      C[i][j] = C[i-1][j-1] + 1;  // ↖ Match!',
      '    else',
      '      C[i][j] = max(C[i-1][j], C[i][j-1]); // ↑ or ←',
      '  }',
      '}',
      '// Backtrack from C[n][m]: collect chars on ↖ match moves',
    ],
    notes: `
      <h3>Subsequence vs. Substring</h3>
      <p>A <strong>subsequence</strong> preserves relative order, not contiguity. E.g., <code>"BCB"</code> is a subsequence of <code>"BACDB"</code>.</p>
      <div class="formula-box">If X[i-1] == Y[j-1]:  LCS[i][j] = LCS[i-1][j-1] + 1  (↖)
Else:                 LCS[i][j] = max(LCS[i-1][j], LCS[i][j-1])</div>
    `,
    mount(controlsEl, stageEl, api) {
      const presets = [
        { label: 'Study Guide: BACDB & BDCB', x: 'BACDB', y: 'BDCB' },
        { label: 'Classic: AGGTAB & GXTXAYB', x: 'AGGTAB', y: 'GXTXAYB' },
        { label: 'DNA: ABCBDAB & BDCABA', x: 'ABCBDAB', y: 'BDCABA' },
      ];

      controlsEl.innerHTML = `
        <div class="ctrl-row"><div class="preset-chips" id="lcsPresets"></div></div>
        <div class="ctrl-row">
          <div class="ctrl-group"><label>String X (max 9)</label><input type="text" id="lcsX" value="BACDB" maxlength="9" style="width:140px" /></div>
          <div class="ctrl-group"><label>String Y (max 9)</label><input type="text" id="lcsY" value="BDCB" maxlength="9" style="width:140px" /></div>
          <button class="btn btn-primary" id="lcsRun">Compute LCS</button>
        </div>
      `;
      const inX = controlsEl.querySelector('#lcsX');
      const inY = controlsEl.querySelector('#lcsY');
      const presetWrap = controlsEl.querySelector('#lcsPresets');

      function build(X, Y) {
        X = (X || 'BACDB').toUpperCase().slice(0, 9);
        Y = (Y || 'BDCB').toUpperCase().slice(0, 9);
        const n = X.length, m = Y.length;
        const C = Array.from({ length: n + 1 }, () => Array(m + 1).fill(null));
        const arrows = Array.from({ length: n + 1 }, () => Array(m + 1).fill(''));
        const steps = [];

        for (let i = 0; i <= n; i++) C[i][0] = 0;
        for (let j = 0; j <= m; j++) C[0][j] = 0;

        steps.push({
          badge: 'INIT',
          tone: '',
          codeLine: 3,
          explanation: `Base cases <code>C[i][0] = 0</code> and <code>C[0][j] = 0</code> initialized.`,
          state: { C: clone2D(C), arrows: clone2D(arrows), X, Y, cur: null, deps: [], bestDep: null, path: [], lcs: '', xMatched: [], yMatched: [] },
          metrics: [{ label: 'String X', value: X }, { label: 'String Y', value: Y }],
        });

        for (let i = 1; i <= n; i++) {
          for (let j = 1; j <= m; j++) {
            if (X[i - 1] === Y[j - 1]) {
              C[i][j] = C[i - 1][j - 1] + 1;
              arrows[i][j] = '↖';
              steps.push({
                badge: 'MATCH ↖',
                tone: 'emerald',
                codeLine: [4, 5],
                explanation: `Match <code>X[${i - 1}] = Y[${j - 1}] = '${X[i - 1]}'</code>! <code>C[${i}][${j}] = C[${i - 1}][${j - 1}](${C[i - 1][j - 1]}) + 1 = ${C[i][j]}</code>.`,
                state: { C: clone2D(C), arrows: clone2D(arrows), X, Y, cur: [i, j], deps: [[i - 1, j - 1]], bestDep: [i - 1, j - 1], path: [], lcs: '', xMatched: [], yMatched: [] },
                metrics: [
                  { label: 'Compare', value: `'${X[i - 1]}' == '${Y[j - 1]}'`, tone: 'emerald' },
                  { label: `C[${i}][${j}]`, value: C[i][j], tone: 'emerald' },
                ],
              });
            } else {
              const up = C[i - 1][j], left = C[i][j - 1];
              const pickUp = up >= left;
              C[i][j] = Math.max(up, left);
              arrows[i][j] = pickUp ? '↑' : '←';
              steps.push({
                badge: pickUp ? 'MAX ↑' : 'MAX ←',
                tone: 'accent',
                codeLine: 7,
                explanation: `<code>'${X[i - 1]}' ≠ '${Y[j - 1]}'</code>: max(up=${up}, left=${left}) = <strong>${C[i][j]}</strong> (${arrows[i][j]}).`,
                state: { C: clone2D(C), arrows: clone2D(arrows), X, Y, cur: [i, j], deps: [[i - 1, j], [i, j - 1]], bestDep: pickUp ? [i - 1, j] : [i, j - 1], path: [], lcs: '', xMatched: [], yMatched: [] },
                metrics: [
                  { label: 'Up / Left', value: `${up} / ${left}` },
                  { label: `C[${i}][${j}]`, value: C[i][j], tone: 'accent' },
                ],
              });
            }
          }
        }

        // Backtrack LCS
        const path = [];
        const lcsChars = [];
        const xMatched = [], yMatched = [];
        let i = n, j = m;
        while (i > 0 && j > 0) {
          path.push([i, j]);
          if (X[i - 1] === Y[j - 1]) {
            lcsChars.push(X[i - 1]);
            xMatched.push(i - 1);
            yMatched.push(j - 1);
            i--; j--;
          } else if (C[i - 1][j] >= C[i][j - 1]) {
            i--;
          } else {
            j--;
          }
        }
        path.push([i, j]);
        const lcs = lcsChars.reverse().join('');

        steps.push({
          badge: 'LCS FOUND',
          tone: 'emerald',
          codeLine: 10,
          explanation: `<strong>LCS("${X}", "${Y}") = "${lcs}"</strong> (length <code>${C[n][m]}</code>). Follow green ↖ cells to reconstruct!`,
          state: { C: clone2D(C), arrows: clone2D(arrows), X, Y, cur: [n, m], deps: [], bestDep: null, path, lcs, xMatched, yMatched },
          metrics: [
            { label: 'LCS Length', value: C[n][m], tone: 'emerald' },
            { label: 'LCS String', value: lcs || '∅', tone: 'emerald' },
          ],
        });

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const pathSet = new Set(s.path.map(([r, c]) => `${r},${c}`));
        const depSet = new Set(s.deps.map(([r, c]) => `${r},${c}`));
        const bestKey = s.bestDep ? `${s.bestDep[0]},${s.bestDep[1]}` : '';
        const curKey = s.cur ? `${s.cur[0]},${s.cur[1]}` : '';

        let html = `<div class="dp-table-wrap"><table class="dp-table"><thead><tr><th>X \\ Y</th><th>∅</th>`;
        for (let j = 0; j < s.Y.length; j++) html += `<th>${escapeHtml(s.Y[j])}</th>`;
        html += '</tr></thead><tbody>';

        for (let i = 0; i <= s.X.length; i++) {
          html += `<tr><th>${i === 0 ? '∅' : escapeHtml(s.X[i - 1])}</th>`;
          for (let j = 0; j <= s.Y.length; j++) {
            const k = `${i},${j}`;
            const val = s.C[i][j];
            let cls = val === null ? 'empty-cell' : '';
            if (k === curKey) cls = 'current';
            else if (pathSet.has(k)) cls = 'path';
            else if (k === bestKey) cls = 'dep-best';
            else if (depSet.has(k)) cls = 'dep';
            html += `<td class="${cls}">${val === null ? '·' : `${s.arrows[i][j]} ${val}`}</td>`;
          }
          html += '</tr>';
        }
        html += '</tbody></table></div>';

        if (s.lcs) {
          const renderStr = (str, matched) =>
            str.split('').map((ch, idx) => `<span class="tag ${matched.includes(idx) ? 'emerald' : ''}">${escapeHtml(ch)}</span>`).join(' ');
          html += `<div class="sub-panel" style="margin-top:12px">
            <h4>Highlighted Subsequence: "${escapeHtml(s.lcs)}"</h4>
            <div style="margin-bottom:6px"><strong>X:</strong> ${renderStr(s.X, s.xMatched)}</div>
            <div><strong>Y:</strong> ${renderStr(s.Y, s.yMatched)}</div>
          </div>`;
        }
        stage.innerHTML = html;
      }

      presets.forEach((p, idx) => {
        const chip = document.createElement('button');
        chip.className = 'preset-chip' + (idx === 0 ? ' active' : '');
        chip.textContent = p.label;
        chip.addEventListener('click', () => {
          presetWrap.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          inX.value = p.x; inY.value = p.y;
          build(p.x, p.y);
        });
        presetWrap.appendChild(chip);
      });
      controlsEl.querySelector('#lcsRun').addEventListener('click', () => build(inX.value, inY.value));
      build('BACDB', 'BDCB');
    },
  });

  /* ---------------------------------------------------------
     5. MATRIX CHAIN MULTIPLICATION
     --------------------------------------------------------- */
  registerModule({
    id: 'dp-matrix-chain',
    section: 4,
    sectionTitle: 'Dynamic Programming – II',
    title: 'Matrix Chain Multiplication',
    sidebarLabel: 'Matrix Chain Mult.',
    timeComplexity: 'O(n³)',
    spaceComplexity: 'O(n²)',
    codeTitle: 'Matrix Chain Multiplication (DP — §4.3)',
    code: [
      'for (i = 1..n) M[i][i] = 0;',
      'for (len = 2; len <= n; len++) {       // Chain length',
      '  for (i = 1; i <= n - len + 1; i++) {',
      '    int j = i + len - 1;  M[i][j] = INF;',
      '    for (int k = i; k < j; k++) {',
      '      int q = M[i][k] + M[k+1][j] + d[i-1]*d[k]*d[j];',
      '      if (q < M[i][j]) { M[i][j] = q; S[i][j] = k; }',
      '    }',
      '  }',
      '}',
    ],
    notes: `
      <h3>Diagonal-by-Diagonal Filling</h3>
      <p>Matrix <code>Aᵢ</code> has dimensions <code>d[i-1] × d[i]</code>. We fill table <code>M[i][j]</code> in increasing chain length <code>len = 2..n</code>.</p>
      <div class="formula-box">M[i][j] = min_{i ≤ k &lt; j} ( M[i][k] + M[k+1][j] + d[i-1] · d[k] · d[j] )</div>
      <div class="exam-tip"><strong>Exam Tip:</strong> Always record the optimal split index <code>k</code> in <code>S[i][j]</code> so you can print the exact parenthesization like <code>((A₁(A₂A₃))A₄)</code>.</div>
    `,
    mount(controlsEl, stageEl, api) {
      const presets = [
        { label: '★ Uygulama 2: [5, 4, 6, 2, 7] → 158', d: '5, 4, 6, 2, 7' },
        { label: 'Classic 4 Matrices: [10, 30, 5, 60, 10]', d: '10, 30, 5, 60, 10' },
        { label: 'CLRS 6 Matrices: [30, 35, 15, 5, 10, 20, 25]', d: '30, 35, 15, 5, 10, 20, 25' },
      ];

      controlsEl.innerHTML = `
        <div class="ctrl-row"><div class="preset-chips" id="mcPresets"></div></div>
        <div class="ctrl-row">
          <div class="ctrl-group" style="flex:1;min-width:220px;"><label>Dimensions d[0..n] (3 to 7 numbers)</label><input type="text" id="mcDims" value="${presets[0].d}" /></div>
          <button class="btn btn-primary" id="mcRun">Solve Chain</button>
        </div>
      `;

      const inD = controlsEl.querySelector('#mcDims');
      const presetWrap = controlsEl.querySelector('#mcPresets');

      function parenthesize(S, i, j) {
        if (i === j) return `A${i}`;
        return `(${parenthesize(S, i, S[i][j])} × ${parenthesize(S, S[i][j] + 1, j)})`;
      }

      function build(d) {
        d = d.filter((x) => x > 0).slice(0, 7);
        if (d.length < 3) d = [10, 30, 5, 60];
        const n = d.length - 1;
        const M = Array.from({ length: n + 1 }, () => Array(n + 1).fill(null));
        const S = Array.from({ length: n + 1 }, () => Array(n + 1).fill(null));
        const steps = [];

        for (let i = 1; i <= n; i++) M[i][i] = 0;

        steps.push({
          badge: 'INIT',
          tone: '',
          codeLine: 1,
          explanation: `${n} matrices: ` + Array.from({ length: n }, (_, k) => `<code>A${k + 1}(${d[k]}×${d[k + 1]})</code>`).join(', ') + `. Diagonal <code>M[i][i] = 0</code>.`,
          state: { M: clone2D(M), S: clone2D(S), d, n, cur: null, deps: [], paren: '' },
          metrics: [{ label: 'Matrices (n)', value: n }, { label: 'Complexity', value: 'O(n³)' }],
        });

        for (let len = 2; len <= n; len++) {
          for (let i = 1; i <= n - len + 1; i++) {
            const j = i + len - 1;
            M[i][j] = Infinity;
            for (let k = i; k < j; k++) {
              const multCost = d[i - 1] * d[k] * d[j];
              const q = M[i][k] + M[k + 1][j] + multCost;
              const better = q < M[i][j];
              if (better) {
                M[i][j] = q;
                S[i][j] = k;
              }
              steps.push({
                badge: `len=${len} [${i},${j}]`,
                tone: better ? 'emerald' : 'amber',
                codeLine: better ? [6, 7] : 6,
                explanation: `Split <code>A${i}..A${j}</code> at <code>k=${k}</code>: <code>M[${i}][${k}](${M[i][k]}) + M[${k + 1}][${j}](${M[k + 1][j]}) + ${d[i - 1]}·${d[k]}·${d[j]}(${multCost}) = ${q}</code>. ${better ? `<strong>New best M[${i}][${j}] = ${q}!</strong>` : `Keep ${M[i][j]}.`}`,
                state: { M: clone2D(M), S: clone2D(S), d, n, cur: [i, j], deps: [[i, k], [k + 1, j]], paren: '' },
                metrics: [
                  { label: 'Chain', value: `A${i}..A${j}`, tone: 'accent' },
                  { label: 'Split k', value: k },
                  { label: 'Candidate q', value: q },
                  { label: `Best M[${i}][${j}]`, value: M[i][j], tone: 'emerald' },
                ],
              });
            }
          }
        }

        const paren = parenthesize(S, 1, n);
        steps.push({
          badge: 'OPTIMAL',
          tone: 'emerald',
          codeLine: 10,
          explanation: `<strong>Minimum scalar multiplications = ${M[1][n]}</strong> with optimal parenthesization: <code>${paren}</code>.`,
          state: { M: clone2D(M), S: clone2D(S), d, n, cur: [1, n], deps: [], paren },
          metrics: [
            { label: 'Min Multiplications', value: M[1][n], tone: 'emerald' },
            { label: 'Optimal Order', value: paren, tone: 'accent' },
          ],
        });

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const depSet = new Set(s.deps.map(([r, c]) => `${r},${c}`));
        const curKey = s.cur ? `${s.cur[0]},${s.cur[1]}` : '';

        let html = `<div class="dp-table-wrap"><table class="dp-table"><thead><tr><th>i \\ j</th>`;
        for (let j = 1; j <= s.n; j++) html += `<th>A${j} (${s.d[j - 1]}×${s.d[j]})</th>`;
        html += '</tr></thead><tbody>';

        for (let i = 1; i <= s.n; i++) {
          html += `<tr><th>A${i}</th>`;
          for (let j = 1; j <= s.n; j++) {
            if (j < i) {
              html += `<td class="empty-cell">—</td>`;
            } else {
              const k = `${i},${j}`;
              let cls = s.M[i][j] === null ? 'empty-cell' : '';
              if (k === curKey) cls = s.paren ? 'path' : 'current';
              else if (depSet.has(k)) cls = 'dep';
              const splitSub = s.S[i][j] ? `<span class="dp-sub">k=${s.S[i][j]}</span>` : '';
              html += `<td class="${cls}">${s.M[i][j] === null ? '·' : s.M[i][j]}${splitSub}</td>`;
            }
          }
          html += '</tr>';
        }
        html += '</tbody></table></div>';
        if (s.paren) {
          html += `<div class="sub-panel" style="margin-top:12px"><h4>Optimal Parenthesization</h4><div class="formula-box">${escapeHtml(s.paren)}  →  ${s.M[1][s.n]} multiplications</div></div>`;
        }
        stage.innerHTML = html;
      }

      presets.forEach((p, idx) => {
        const chip = document.createElement('button');
        chip.className = 'preset-chip' + (idx === 0 ? ' active' : '');
        chip.textContent = p.label;
        chip.addEventListener('click', () => {
          presetWrap.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          inD.value = p.d;
          build(parseNumberList(p.d, [10, 30, 5, 60, 10]));
        });
        presetWrap.appendChild(chip);
      });
      controlsEl.querySelector('#mcRun').addEventListener('click', () => build(parseNumberList(inD.value, [10, 30, 5, 60, 10])));
      build(parseNumberList(presets[0].d));
    },
  });
})();
