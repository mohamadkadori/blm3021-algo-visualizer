/* =========================================================
   Section 1 & 2: Foundations, Recurrences & Amortized Analysis
   - Insertion Sort (Sec 1.4)
   - Staircase Sorted Matrix Search (Midterm 2 Q2)
   - Master Theorem & Growth Rates Explorer (Sec 1.2 & 1.5)
   - Amortized Dynamic Array Doubling (Sec 2.2 & Midterm 1 Q3)
   - Amortized k-bit Binary Counter (Sec 2.2)
   ========================================================= */

(function () {
  const { registerModule, parseNumberList, escapeHtml } = window.AlgoApp;

  /* ---------------------------------------------------------
     1. INSERTION SORT
     --------------------------------------------------------- */
  registerModule({
    id: 'insertion-sort',
    section: 1,
    sectionTitle: 'Algorithm Analysis',
    title: 'Insertion Sort',
    sidebarLabel: 'Insertion Sort',
    timeComplexity: 'Best Θ(n) · Avg/Worst Θ(n²)',
    spaceComplexity: 'O(1)',
    codeTitle: 'Insertion Sort (C — Study Guide §1.4)',
    code: [
      'void insertionSort(int a[], int n) {',
      '  for (int i = 1; i < n; i++) {',
      '    int tmp = a[i];',
      '    int j = i;',
      '    while (j > 0 && a[j - 1] > tmp) {',
      '      a[j] = a[j - 1];',
      '      j--;',
      '    }',
      '    a[j] = tmp;',
      '  }',
      '}',
    ],
    notes: `
      <h3>Basic Operation Analysis</h3>
      <p>The basic operation is the key comparison <code>a[j - 1] &gt; tmp</code> inside the inner <code>while</code> loop.</p>
      <div class="formula-box">Best Case (sorted):    ∑(i=1..n-1) 1 = n - 1 ∈ Θ(n)
Worst Case (reversed): ∑(i=1..n-1) i = n(n-1)/2 ∈ Θ(n²)
Average Case:          ≈ n² / 4 ∈ Θ(n²)</div>
      <div class="exam-tip"><strong>Exam Tip:</strong> Insertion Sort is <em>adaptive</em> and <em>stable</em>. Notice how toggling between "Already Sorted" and "Reverse Sorted" presets dramatically changes the exact comparison count from <code>n - 1</code> to <code>n(n-1)/2</code>.</div>
    `,
    mount(controlsEl, stageEl, api) {
      const presets = [
        { label: 'Average Case', arr: [29, 10, 14, 37, 13, 22, 8, 31] },
        { label: 'Worst Case (Reversed)', arr: [45, 38, 30, 24, 18, 12, 7, 3] },
        { label: 'Best Case (Sorted)', arr: [5, 11, 17, 23, 29, 34, 41, 48] },
        { label: 'Nearly Sorted', arr: [8, 12, 19, 15, 25, 32, 28, 40] },
      ];

      controlsEl.innerHTML = `
        <div class="ctrl-row">
          <div class="preset-chips" id="insPresets"></div>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-group" style="flex:1;min-width:220px;">
            <label>Array Elements (comma or space separated, max 14)</label>
            <input type="text" id="insInput" value="${presets[0].arr.join(', ')}" />
          </div>
          <button class="btn btn-primary" id="insRun">Build Steps</button>
          <button class="btn" id="insRand">🎲 Random</button>
        </div>
      `;

      const presetWrap = controlsEl.querySelector('#insPresets');
      const inputEl = controlsEl.querySelector('#insInput');

      function build(rawArr) {
        const a = rawArr.slice(0, 14);
        const n = a.length;
        const steps = [];
        let comparisons = 0;
        let shifts = 0;

        steps.push({
          badge: 'INIT',
          tone: '',
          codeLine: 1,
          explanation: `Starting Insertion Sort on <code>n = ${n}</code> elements. Theoretical worst-case comparisons: <code>n(n-1)/2 = ${(n * (n - 1)) / 2}</code>, best-case: <code>${Math.max(0, n - 1)}</code>.`,
          state: { arr: [...a], sortedUntil: 0, i: -1, j: -1, tmp: null, compareIdx: -1, shiftedIdx: -1 },
          metrics: [
            { label: 'n (Input Size)', value: n },
            { label: 'Comparisons', value: 0, tone: 'accent' },
            { label: 'Shifts', value: 0, tone: 'amber' },
            { label: 'Worst Bound', value: (n * (n - 1)) / 2 },
          ],
        });

        for (let i = 1; i < n; i++) {
          const tmp = a[i];
          let j = i;
          steps.push({
            badge: `PICK i=${i}`,
            tone: 'amber',
            codeLine: [2, 3, 4],
            explanation: `Pick <code>tmp = a[${i}] = ${tmp}</code> and prepare to insert it into sorted prefix <code>a[0..${i - 1}]</code>.`,
            state: { arr: [...a], sortedUntil: i - 1, i, j, tmp, compareIdx: -1, shiftedIdx: -1 },
            metrics: [
              { label: 'Current i', value: i },
              { label: 'Key (tmp)', value: tmp, tone: 'amber' },
              { label: 'Comparisons', value: comparisons, tone: 'accent' },
              { label: 'Shifts', value: shifts },
            ],
          });

          while (j > 0) {
            comparisons++;
            const gt = a[j - 1] > tmp;
            steps.push({
              badge: 'COMPARE',
              tone: gt ? 'rose' : 'emerald',
              codeLine: 5,
              explanation: `Compare <code>a[${j - 1}] (${a[j - 1]}) &gt; tmp (${tmp})</code> → <strong>${gt ? 'TRUE (shift right)' : 'FALSE (stop inner loop)'}</strong>.`,
              state: { arr: [...a], sortedUntil: i - 1, i, j, tmp, compareIdx: j - 1, shiftedIdx: -1 },
              metrics: [
                { label: 'Current i / j', value: `${i} / ${j}` },
                { label: 'Key (tmp)', value: tmp, tone: 'amber' },
                { label: 'Comparisons', value: comparisons, tone: 'accent' },
                { label: 'Shifts', value: shifts },
              ],
            });
            if (!gt) break;

            a[j] = a[j - 1];
            shifts++;
            j--;
            steps.push({
              badge: 'SHIFT',
              tone: 'indigo',
              codeLine: [6, 7],
              explanation: `Shifted <code>${a[j + 1]}</code> right from index <code>${j}</code> to <code>${j + 1}</code>, decremented <code>j = ${j}</code>.`,
              state: { arr: [...a], sortedUntil: i - 1, i, j, tmp, compareIdx: -1, shiftedIdx: j + 1 },
              metrics: [
                { label: 'Current i / j', value: `${i} / ${j}` },
                { label: 'Key (tmp)', value: tmp, tone: 'amber' },
                { label: 'Comparisons', value: comparisons, tone: 'accent' },
                { label: 'Shifts', value: shifts, tone: 'amber' },
              ],
            });
          }

          a[j] = tmp;
          steps.push({
            badge: 'INSERT',
            tone: 'emerald',
            codeLine: 9,
            explanation: `Placed <code>tmp = ${tmp}</code> at <code>a[${j}]</code>. Prefix <code>a[0..${i}]</code> is now sorted.`,
            state: { arr: [...a], sortedUntil: i, i, j, tmp: null, compareIdx: -1, shiftedIdx: -1, placedIdx: j },
            metrics: [
              { label: 'Sorted Prefix', value: `0..${i}`, tone: 'emerald' },
              { label: 'Comparisons', value: comparisons, tone: 'accent' },
              { label: 'Shifts', value: shifts },
              { label: 'Ops Ratio', value: n > 1 ? `${comparisons} / ${(n * (n - 1)) / 2}` : '0' },
            ],
          });
        }

        steps.push({
          badge: 'DONE',
          tone: 'emerald',
          codeLine: 11,
          explanation: `Array completely sorted! Total comparisons: <code>${comparisons}</code> (Best: <code>${Math.max(0, n - 1)}</code>, Worst: <code>${(n * (n - 1)) / 2}</code>), Total shifts: <code>${shifts}</code>.`,
          state: { arr: [...a], sortedUntil: n - 1, i: -1, j: -1, tmp: null, compareIdx: -1, shiftedIdx: -1 },
          metrics: [
            { label: 'Status', value: 'Sorted', tone: 'emerald' },
            { label: 'Comparisons', value: comparisons, tone: 'accent' },
            { label: 'Shifts', value: shifts, tone: 'amber' },
            { label: 'Worst n(n-1)/2', value: (n * (n - 1)) / 2 },
          ],
        });

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const maxVal = Math.max(1, ...s.arr.map(Math.abs));
        const barsHtml = s.arr
          .map((val, idx) => {
            const pct = Math.max(16, Math.round((Math.abs(val) / maxVal) * 85));
            let cls = 'bar-rect';
            if (idx === s.compareIdx) cls += ' compare';
            else if (idx === s.shiftedIdx) cls += ' shifted';
            else if (idx === s.j && s.tmp !== null) cls += ' key';
            else if (idx === s.placedIdx) cls += ' sorted';
            else if (idx <= s.sortedUntil) cls += ' sorted';

            const ptrs = [];
            if (idx === s.i) ptrs.push('i');
            if (idx === s.j) ptrs.push('j');
            return `
              <div class="bar-col">
                <div class="${cls}" style="height:${pct}%">${val}</div>
                <div class="bar-idx">[${idx}]</div>
                ${ptrs.length ? `<div class="bar-ptr">${ptrs.join(',')}</div>` : ''}
              </div>
            `;
          })
          .join('');

        stage.innerHTML = `
          <div class="legend-row">
            <span class="legend-item"><span class="legend-dot" style="background:var(--emerald)"></span>Sorted Prefix</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--amber)"></span>Active Slot / Key (tmp${s.tmp !== null ? ' = ' + s.tmp : ''})</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--rose)"></span>Comparing a[j-1]</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--indigo)"></span>Shifted Right</span>
          </div>
          <div class="bars-wrap">${barsHtml}</div>
        `;
      }

      presets.forEach((p, idx) => {
        const chip = document.createElement('button');
        chip.className = 'preset-chip' + (idx === 0 ? ' active' : '');
        chip.textContent = p.label;
        chip.addEventListener('click', () => {
          presetWrap.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          inputEl.value = p.arr.join(', ');
          build(p.arr);
        });
        presetWrap.appendChild(chip);
      });

      controlsEl.querySelector('#insRun').addEventListener('click', () => {
        build(parseNumberList(inputEl.value, presets[0].arr));
      });
      controlsEl.querySelector('#insRand').addEventListener('click', () => {
        const arr = Array.from({ length: 8 }, () => Math.floor(Math.random() * 45) + 5);
        inputEl.value = arr.join(', ');
        build(arr);
      });

      build(presets[0].arr);
    },
  });

  /* ---------------------------------------------------------
     2. STAIRCASE SORTED MATRIX SEARCH (MIDTERM 2 Q2)
     --------------------------------------------------------- */
  registerModule({
    id: 'matrix-search',
    section: 1,
    sectionTitle: 'Algorithm Analysis',
    title: 'O(n) Sorted Matrix Search (Staircase)',
    sidebarLabel: 'Sorted Matrix Search',
    examBadge: 'Midterm 2 Q2',
    examTag: 'Midterm 2 Q2',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    codeTitle: 'Staircase Search (C — Midterm 2 Q2)',
    code: [
      'int searchMatrix(int n, int M[n][n], int x) {',
      '  int row = 0, col = n - 1; // Top-right',
      '  while (row < n && col >= 0) {',
      '    if (M[row][col] == x) return 1; // Found!',
      '    else if (M[row][col] > x)',
      '      col--; // Eliminate entire column',
      '    else',
      '      row++; // Eliminate entire row',
      '  }',
      '  return 0; // Not found',
      '}',
    ],
    notes: `
      <h3>Why Start at Top-Right (or Bottom-Left)?</h3>
      <p>At <code>(0, n-1)</code>, moving <strong>LEFT</strong> always gives smaller values and moving <strong>DOWN</strong> always gives larger values. Starting at top-left wouldn't work because both right and down increase!</p>
      <div class="formula-box">Each comparison eliminates 1 full row OR 1 full column.
Maximum iterations = n (down) + n (left) = 2n ∈ O(n)</div>
      <div class="exam-tip"><strong>Midterm 2 Q2 Trace:</strong> For <code>x = 29</code>, the trace starts at <code>(0,3)=40 → (0,2)=30 → (0,1)=20 → (1,1)=25 → (2,1)=29</code> in just 5 steps!</div>
    `,
    mount(controlsEl, stageEl, api) {
      const midtermMatrix = [
        [10, 20, 30, 40],
        [15, 25, 35, 45],
        [27, 29, 37, 48],
        [32, 33, 39, 50],
      ];
      const largeMatrix = [
        [4, 9, 14, 21, 28],
        [7, 13, 19, 25, 33],
        [11, 18, 24, 31, 40],
        [16, 22, 29, 37, 46],
        [20, 27, 35, 44, 55],
      ];

      let currentMatrix = midtermMatrix;

      controlsEl.innerHTML = `
        <div class="ctrl-row">
          <div class="preset-chips" id="msPresets">
            <button class="preset-chip exam active" data-p="m2q2">★ Midterm 2 Q2 (4×4, x = 29)</button>
            <button class="preset-chip" data-p="notfound">4×4 Not Found (x = 31)</button>
            <button class="preset-chip" data-p="big">5×5 Matrix (x = 27)</button>
          </div>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-group">
            <label>Target x</label>
            <input type="number" id="msTarget" value="29" style="width:100px" />
          </div>
          <button class="btn btn-primary" id="msRun">Search Matrix</button>
          <span class="muted">Click any cell in the matrix below to search for its value!</span>
        </div>
      `;

      const targetInput = controlsEl.querySelector('#msTarget');

      function build(M, x) {
        const n = M.length;
        const steps = [];
        let row = 0, col = n - 1;
        const trail = [];
        let comps = 0;

        steps.push({
          badge: 'START',
          tone: '',
          codeLine: 2,
          explanation: `Start at top-right corner <code>(row=0, col=${n - 1})</code> where value is <code>${M[0][n - 1]}</code>. Searching for <code>x = ${x}</code>.`,
          state: { M, x, row, col, elimRows: 0, elimColsFrom: n, trail: [], found: false },
          metrics: [
            { label: 'Target x', value: x, tone: 'accent' },
            { label: 'Position', value: `(0, ${n - 1})` },
            { label: 'Steps Used', value: 0 },
            { label: 'Max Steps (2n)', value: 2 * n },
          ],
        });

        let found = false;
        while (row < n && col >= 0) {
          comps++;
          const val = M[row][col];
          trail.push(`${row},${col}`);
          if (val === x) {
            found = true;
            steps.push({
              badge: 'FOUND',
              tone: 'emerald',
              codeLine: 4,
              explanation: `<code>M[${row}][${col}] = ${val} == ${x}</code>. Target found in <code>${comps}</code> comparisons!`,
              state: { M, x, row, col, elimRows: row, elimColsFrom: col + 1, trail: [...trail], found: true },
              metrics: [
                { label: 'Result', value: `(${row}, ${col})`, tone: 'emerald' },
                { label: 'Comparisons', value: comps, tone: 'accent' },
                { label: 'Max Steps (2n)', value: 2 * n },
              ],
            });
            break;
          } else if (val > x) {
            steps.push({
              badge: 'MOVE LEFT',
              tone: 'amber',
              codeLine: [5, 6],
              explanation: `<code>M[${row}][${col}] = ${val} &gt; ${x}</code> → Everything below in column <code>${col}</code> is even larger, so <strong>eliminate column ${col}</strong> and move LEFT (<code>col--</code>).`,
              state: { M, x, row, col, elimRows: row, elimColsFrom: col, trail: [...trail], found: false },
              metrics: [
                { label: 'Comparing', value: `${val} > ${x}`, tone: 'amber' },
                { label: 'Action', value: `Eliminate Col ${col}` },
                { label: 'Comparisons', value: comps, tone: 'accent' },
              ],
            });
            col--;
          } else {
            steps.push({
              badge: 'MOVE DOWN',
              tone: 'indigo',
              codeLine: [7, 8],
              explanation: `<code>M[${row}][${col}] = ${val} &lt; ${x}</code> → Everything left in row <code>${row}</code> is even smaller, so <strong>eliminate row ${row}</strong> and move DOWN (<code>row++</code>).`,
              state: { M, x, row, col, elimRows: row + 1, elimColsFrom: col + 1, trail: [...trail], found: false },
              metrics: [
                { label: 'Comparing', value: `${val} < ${x}`, tone: 'accent' },
                { label: 'Action', value: `Eliminate Row ${row}` },
                { label: 'Comparisons', value: comps, tone: 'accent' },
              ],
            });
            row++;
          }
        }

        if (!found) {
          steps.push({
            badge: 'NOT FOUND',
            tone: 'rose',
            codeLine: 10,
            explanation: `Pointer exited matrix bounds at <code>(${row}, ${col})</code>. Value <code>${x}</code> is not in the matrix (${comps} comparisons).`,
            state: { M, x, row: -1, col: -1, elimRows: row, elimColsFrom: col + 1, trail: [...trail], found: false },
            metrics: [
              { label: 'Result', value: 'Not Found', tone: 'rose' },
              { label: 'Comparisons', value: comps, tone: 'accent' },
              { label: 'Max Steps (2n)', value: 2 * n },
            ],
          });
        }

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const n = s.M.length;
        const trailSet = new Set(s.trail);
        let html = `<div class="legend-row">
          <span class="legend-item"><span class="legend-dot" style="background:var(--accent)"></span>Current Pointer</span>
          <span class="legend-item"><span class="legend-dot" style="background:var(--emerald)"></span>Found / Visited Trail</span>
          <span class="legend-item"><span class="legend-dot" style="background:var(--rose)"></span>Eliminated Region</span>
        </div><div class="dp-table-wrap"><table class="dp-table"><thead><tr><th>r \\ c</th>`;
        for (let c = 0; c < n; c++) html += `<th>c=${c}</th>`;
        html += '</tr></thead><tbody>';

        for (let r = 0; r < n; r++) {
          html += `<tr><th>r=${r}</th>`;
          for (let c = 0; c < n; c++) {
            let cls = '';
            const isCur = r === s.row && c === s.col;
            if (isCur && s.found) cls = 'path';
            else if (isCur) cls = 'current';
            else if (r < s.elimRows || c >= s.elimColsFrom) cls = 'eliminated';
            else if (trailSet.has(`${r},${c}`)) cls = 'dep';
            html += `<td class="${cls}" data-val="${s.M[r][c]}" style="cursor:pointer;min-width:62px;height:52px;font-size:15px;">${s.M[r][c]}</td>`;
          }
          html += '</tr>';
        }
        html += '</tbody></table></div>';
        if (window.AlgoFlowcharts) {
          html += `<details class="fc-details" open><summary>📐 Midterm 2 Q2 — Official Course Flowchart (Click to Toggle)</summary>${window.AlgoFlowcharts.renderBlock('m2-q2-matrix')}</details>`;
        }
        stage.innerHTML = html;

        stage.querySelectorAll('td[data-val]').forEach((td) => {
          td.addEventListener('click', () => {
            const v = parseInt(td.dataset.val, 10);
            targetInput.value = v;
            build(currentMatrix, v);
          });
        });
      }

      controlsEl.querySelectorAll('#msPresets .preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          controlsEl.querySelectorAll('#msPresets .preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          const p = chip.dataset.p;
          if (p === 'm2q2') { currentMatrix = midtermMatrix; targetInput.value = 29; }
          else if (p === 'notfound') { currentMatrix = midtermMatrix; targetInput.value = 31; }
          else { currentMatrix = largeMatrix; targetInput.value = 27; }
          build(currentMatrix, parseInt(targetInput.value, 10));
        });
      });

      controlsEl.querySelector('#msRun').addEventListener('click', () => {
        build(currentMatrix, parseInt(targetInput.value, 10) || 0);
      });

      build(currentMatrix, 29);
    },
  });

  /* ---------------------------------------------------------
     3. MASTER THEOREM & GROWTH RATES EXPLORER
     --------------------------------------------------------- */
  registerModule({
    id: 'master-theorem',
    section: 1,
    sectionTitle: 'Algorithm Analysis',
    title: 'Master Theorem & Growth Curves',
    sidebarLabel: 'Master Theorem & Big-O',
    timeComplexity: 'T(n) = aT(n/b) + Θ(nᵈ)',
    spaceComplexity: 'Recursion Tree',
    codeTitle: 'Master Theorem Decision Rules (§1.5)',
    code: [
      '// Recurrence: T(n) = a * T(n / b) + f(n), f(n) ∈ Θ(n^d)',
      'double crit = pow(b, d);',
      'if (a < crit)       // Case 1: Root dominates',
      '  return "Θ(n^d)";',
      'else if (a == crit) // Case 2: Equal work per level',
      '  return "Θ(n^d * log n)";',
      'else                // Case 3: Leaves dominate',
      '  return "Θ(n^(log_b(a)))";',
    ],
    notes: `
      <h3>Master Theorem Intuition</h3>
      <p>Think of the recursion tree of height <code>log_b(n)</code>:</p>
      <ul>
        <li><strong>Case 1 (<code>a &lt; bᵈ</code>):</strong> Work shrinks geometrically down the tree → Root dominates → <code>Θ(nᵈ)</code>.</li>
        <li><strong>Case 2 (<code>a = bᵈ</code>):</strong> Every level does equal work <code>nᵈ</code> across <code>log n</code> levels → <code>Θ(nᵈ log n)</code>.</li>
        <li><strong>Case 3 (<code>a &gt; bᵈ</code>):</strong> Work grows geometrically toward the leaves → Leaves dominate → <code>Θ(n^(log_b a))</code>.</li>
      </ul>
      <div class="exam-tip"><strong>Quick Check:</strong> Binary Search (<code>a=1, b=2, d=0</code> → <code>1 = 2⁰</code> → <code>Θ(log n)</code>). Merge Sort (<code>a=2, b=2, d=1</code> → <code>2 = 2¹</code> → <code>Θ(n log n)</code>).</div>
    `,
    mount(controlsEl, stageEl, api) {
      api.setInteractiveMode();

      controlsEl.innerHTML = `
        <div class="ctrl-row">
          <div class="preset-chips" id="mtPresets">
            <button class="preset-chip active" data-a="2" data-b="2" data-d="1">Merge Sort (a=2, b=2, d=1)</button>
            <button class="preset-chip" data-a="1" data-b="2" data-d="0">Binary Search (a=1, b=2, d=0)</button>
            <button class="preset-chip" data-a="3" data-b="2" data-d="1">Karatsuba (a=3, b=2, d=1)</button>
            <button class="preset-chip" data-a="7" data-b="2" data-d="2">Strassen (a=7, b=2, d=2)</button>
            <button class="preset-chip" data-a="2" data-b="2" data-d="2">Root Heavy (a=2, b=2, d=2)</button>
          </div>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-group"><label>a (subproblems)</label><input type="number" id="mtA" value="2" min="1" max="16" style="width:90px" /></div>
          <div class="ctrl-group"><label>b (shrink factor)</label><input type="number" id="mtB" value="2" min="2" max="10" style="width:90px" /></div>
          <div class="ctrl-group"><label>d (combine power nᵈ)</label><input type="number" id="mtD" value="1" min="0" max="4" step="0.5" style="width:110px" /></div>
          <div class="ctrl-group"><label>Growth Chart max n</label><input type="range" id="mtMaxN" min="4" max="30" value="14" style="width:140px" /></div>
        </div>
      `;

      const inA = controlsEl.querySelector('#mtA');
      const inB = controlsEl.querySelector('#mtB');
      const inD = controlsEl.querySelector('#mtD');
      const inN = controlsEl.querySelector('#mtMaxN');

      function update() {
        const a = Math.max(1, parseFloat(inA.value) || 1);
        const b = Math.max(2, parseFloat(inB.value) || 2);
        const d = Math.max(0, parseFloat(inD.value) || 0);
        const maxN = parseInt(inN.value, 10) || 14;

        const bd = Math.pow(b, d);
        const logba = Math.log(a) / Math.log(b);
        let caseNum, result, desc, tone;
        if (Math.abs(a - bd) < 1e-6) {
          caseNum = 'Case 2 (a = bᵈ)';
          result = d === 0 ? 'Θ(log n)' : d === 1 ? 'Θ(n log n)' : `Θ(n^${d} log n)`;
          desc = `Work per level stays constant (ratio a/bᵈ = 1.00). Multiplying by log_${b}(n) levels gives ${result}.`;
          tone = 'accent';
        } else if (a < bd) {
          caseNum = 'Case 1 (a < bᵈ)';
          result = d === 0 ? 'Θ(1)' : d === 1 ? 'Θ(n)' : `Θ(n^${d})`;
          desc = `Work shrinks geometrically per level (a/bᵈ = ${(a / bd).toFixed(2)} < 1). Root dominates → ${result}.`;
          tone = 'emerald';
        } else {
          caseNum = 'Case 3 (a > bᵈ)';
          result = `Θ(n^${logba.toFixed(2)})`;
          desc = `Work grows geometrically per level (a/bᵈ = ${(a / bd).toFixed(2)} > 1). Leaves dominate → ${result}.`;
          tone = 'amber';
        }

        api.setMetrics([
          { label: 'Recurrence', value: `T(n) = ${a}T(n/${b}) + Θ(n^${d})` },
          { label: 'a vs bᵈ', value: `${a} vs ${bd.toFixed(2)}`, tone },
          { label: 'log_b(a)', value: logba.toFixed(3) },
          { label: 'Tight Bound', value: result, tone: 'emerald' },
        ]);
        api.setNarration(caseNum, desc, tone);

        // Build Recursion Tree work bars (levels 0..4)
        const levels = [0, 1, 2, 3, 4];
        const ratio = a / bd;
        const levelRows = levels
          .map((k) => {
            const nodes = Math.pow(a, k);
            const workFactor = Math.pow(ratio, k);
            const barPct = Math.min(100, Math.max(6, Math.round((workFactor / Math.max(...levels.map((l) => Math.pow(ratio, l)))) * 100)));
            return `
              <div style="display:grid;grid-template-columns:76px 110px 1fr 90px;gap:8px;align-items:center;margin-bottom:7px;font-family:var(--font-mono);font-size:12px;">
                <span class="muted">Level ${k}</span>
                <span>${nodes}×(n/${Math.pow(b, k)})</span>
                <div style="background:var(--bg-input);height:16px;border-radius:4px;overflow:hidden;border:1px solid var(--border)">
                  <div style="width:${barPct}%;height:100%;background:var(--${tone === 'amber' ? 'amber' : tone === 'emerald' ? 'emerald' : 'accent'})"></div>
                </div>
                <span style="text-align:right">${workFactor.toFixed(2)}·n^${d}</span>
              </div>
            `;
          })
          .join('');

        // Build Growth Curve SVG
        const W = 440, H = 250, padL = 42, padB = 28, padT = 16, padR = 16;
        const plotW = W - padL - padR, plotH = H - padT - padB;
        const curves = [
          { name: 'O(1)', color: '#34d399', fn: () => 1 },
          { name: 'O(log n)', color: '#38bdf8', fn: (n) => Math.log2(n) },
          { name: 'O(n)', color: '#818cf8', fn: (n) => n },
          { name: 'O(n log n)', color: '#c084fc', fn: (n) => n * Math.log2(n) },
          { name: 'O(n²)', color: '#fbbf24', fn: (n) => n * n },
          { name: 'O(2ⁿ)', color: '#fb7185', fn: (n) => Math.pow(2, n) },
        ];
        const yMax = Math.max(20, maxN * maxN);
        const paths = curves
          .map((c) => {
            const pts = [];
            for (let n = 1; n <= maxN; n += 0.5) {
              const y = c.fn(n);
              if (y > yMax * 1.15) continue;
              const px = padL + ((n - 1) / Math.max(1, maxN - 1)) * plotW;
              const py = padT + plotH - Math.min(1, y / yMax) * plotH;
              pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
            }
            return pts.length > 1
              ? `<polyline fill="none" stroke="${c.color}" stroke-width="2.5" points="${pts.join(' ')}" />`
              : '';
          })
          .join('');

        const legendHtml = curves
          .map((c) => `<span class="legend-item"><span class="legend-dot" style="background:${c.color}"></span>${c.name}</span>`)
          .join('');

        stageEl.innerHTML = `
          <div class="split-grid">
            <div class="sub-panel">
              <h4>Recursion Tree Work Per Level (Levels 0–4)</h4>
              ${levelRows}
              <p class="muted" style="margin-top:10px">Height = <code>log_${b}(n)</code> · Leaf count = <code>n^(log_${b}(${a})) = n^${logba.toFixed(2)}</code></p>
            </div>
            <div class="sub-panel">
              <h4>Asymptotic Growth Comparison (n = 1..${maxN})</h4>
              <div class="legend-row" style="margin-bottom:6px">${legendHtml}</div>
              <div class="svg-container">
                <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}">
                  <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#475569" />
                  <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#475569" />
                  ${paths}
                  <text x="${W / 2}" y="${H - 6}" fill="#94a3b8" font-size="11" text-anchor="middle">Input Size n (1 → ${maxN})</text>
                  <text x="14" y="${H / 2}" fill="#94a3b8" font-size="11" text-anchor="middle" transform="rotate(-90 14 ${H / 2})">Operations</text>
                </svg>
              </div>
            </div>
          </div>
        `;
      }

      controlsEl.querySelectorAll('#mtPresets .preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          controlsEl.querySelectorAll('#mtPresets .preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          inA.value = chip.dataset.a;
          inB.value = chip.dataset.b;
          inD.value = chip.dataset.d;
          update();
        });
      });

      [inA, inB, inD, inN].forEach((el) => el.addEventListener('input', update));
      update();
    },
  });

  /* ---------------------------------------------------------
     4. AMORTIZED DYNAMIC ARRAY DOUBLING (MIDTERM 1 Q3)
     --------------------------------------------------------- */
  registerModule({
    id: 'amortized-array',
    section: 2,
    sectionTitle: 'Amortized Analysis',
    title: 'Dynamic Array Doubling',
    sidebarLabel: 'Dynamic Array (Doubling)',
    examBadge: 'Midterm 1 Q3',
    examTag: 'Midterm 1 Q3',
    timeComplexity: 'O(1) Amortized · O(n) Worst',
    spaceComplexity: 'O(n)',
    codeTitle: 'Dynamic Array Append (Aggregate & Accounting)',
    code: [
      'void pushBack(DynArray *A, int val) {',
      '  if (A->size == A->capacity) {',
      '    int newCap = A->capacity * 2;',
      '    int *newBuf = malloc(newCap * sizeof(int));',
      '    for (int k = 0; k < A->size; k++)',
      '      newBuf[k] = A->data[k]; // Copy cost = size',
      '    A->data = newBuf; A->capacity = newCap;',
      '  }',
      '  A->data[A->size++] = val;   // Insert cost = 1',
      '}',
    ],
    notes: `
      <h3>Three Amortized Views</h3>
      <ul>
        <li><strong>Aggregate Method:</strong> For <code>N = 8</code>, costs are <code>1+2+3+1+5+1+1+1 = 15</code> → <code>15/8 = 1.875 ∈ O(1)</code>. In general, total cost <code>&lt; 3n</code>.</li>
        <li><strong>Accounting Method:</strong> Charge <strong>3 credits</strong> per insert: spend 1 credit to insert, save 2 credits in the bank. Every doubling copies <code>k</code> items and spends <code>k</code> saved credits — bank balance NEVER drops below 0!</li>
        <li><strong>Potential Method:</strong> <code>Φ = 2·size - capacity</code> (always ≥ 0 after first insert).</li>
      </ul>
      <div class="exam-tip"><strong>Exam Warning:</strong> Amortized analysis is <em>NOT</em> average-case analysis! There is no randomness — it guarantees the average cost per op over ANY worst-case sequence.</div>
    `,
    mount(controlsEl, stageEl, api) {
      controlsEl.innerHTML = `
        <div class="ctrl-row">
          <div class="preset-chips" id="daPresets">
            <button class="preset-chip exam active" data-n="8">★ Midterm 1 Q3 (N = 8)</button>
            <button class="preset-chip" data-n="16">N = 16 Insertions</button>
            <button class="preset-chip" data-n="20">N = 20 Insertions</button>
          </div>
          <div class="ctrl-group">
            <label>Custom N (1–32)</label>
            <input type="number" id="daN" value="8" min="1" max="32" style="width:90px" />
          </div>
          <button class="btn btn-primary" id="daRun">Simulate</button>
        </div>
      `;

      const inN = controlsEl.querySelector('#daN');

      function build(N) {
        const steps = [];
        let cap = 1;
        let size = 0;
        let totalCost = 0;
        let bank = 0;
        const history = [];

        steps.push({
          badge: 'INIT',
          tone: '',
          codeLine: 1,
          explanation: `Empty dynamic array initialized with <code>capacity = 1</code>, <code>size = 0</code>. Accounting charge = <code>3</code> credits per insertion.`,
          state: { size, cap, copied: 0, history: [], bank, totalCost },
          metrics: [
            { label: 'Capacity', value: 1 },
            { label: 'Total Cost', value: 0 },
            { label: 'Amortized T(n)/n', value: '—' },
            { label: 'Credit Bank (ĉ=3)', value: 0, tone: 'emerald' },
          ],
        });

        for (let i = 1; i <= N; i++) {
          let resized = false;
          let copyCost = 0;
          const capBefore = cap;
          if (size === cap) {
            resized = true;
            copyCost = size;
            cap *= 2;
          }
          const opCost = copyCost + 1;
          size++;
          totalCost += opCost;
          bank += 3 - opCost; // Charge 3, spend opCost

          history.push({ i, capBefore, capAfter: cap, resized, copyCost, opCost, totalCost, avg: (totalCost / i).toFixed(3), bank });

          steps.push({
            badge: resized ? `RESIZE ${capBefore}→${cap}` : `INSERT #${i}`,
            tone: resized ? 'amber' : 'emerald',
            codeLine: resized ? [2, 3, 5, 6, 9] : [2, 9],
            explanation: resized
              ? `Op <code>#${i}</code>: Array FULL (<code>size=${capBefore}</code>)! Allocate <code>${cap}</code>, copy <code>${copyCost}</code> items + insert 1 → <strong>cost cᵢ = ${opCost}</strong>. Accounting bank: <code>+3 - ${opCost} = ${bank}</code>.`
              : `Op <code>#${i}</code>: Space available (<code>size=${size}/${cap}</code>). Direct insert → <strong>cost cᵢ = 1</strong>. Accounting bank saves +2 → <code>${bank}</code> credits.`,
            state: { size, cap, copied: copyCost, history: [...history], bank, totalCost, resized },
            metrics: [
              { label: 'Size / Cap', value: `${size} / ${cap}` },
              { label: 'Op Cost cᵢ', value: opCost, tone: resized ? 'amber' : 'emerald' },
              { label: 'Total Cost', value: totalCost, tone: 'accent' },
              { label: 'Avg T(i)/i', value: (totalCost / i).toFixed(3), tone: 'emerald' },
              { label: 'Credit Bank', value: bank, tone: bank >= 0 ? 'emerald' : 'rose' },
            ],
          });
        }

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const slots = [];
        for (let k = 0; k < s.cap; k++) {
          let cls = 'dyn-slot';
          let lbl = '·';
          if (k < s.size) {
            lbl = `x${k + 1}`;
            if (k === s.size - 1) cls += ' newest';
            else if (s.resized && k < s.copied) cls += ' copied';
            else cls += ' filled';
          } else {
            cls += ' empty';
          }
          slots.push(`<div class="${cls}">${lbl}</div>`);
        }

        const maxCost = Math.max(5, ...s.history.map((h) => h.opCost));
        const costBars = s.history
          .map((h) => {
            const pct = Math.max(12, Math.round((h.opCost / maxCost) * 100));
            return `
              <div style="display:flex;flex-direction:column;align-items:center;flex:1;min-width:22px;height:120px;justify-content:flex-end;">
                <div style="width:100%;height:${pct}%;background:${h.resized ? 'var(--amber)' : 'var(--accent)'};border-radius:4px 4px 0 0;display:flex;align-items:flex-start;justify-content:center;font-family:var(--font-mono);font-size:11px;font-weight:700;color:#08101e;padding-top:2px;">${h.opCost}</div>
                <span style="font-size:10px;color:var(--text-muted);margin-top:3px">#${h.i}</span>
              </div>
            `;
          })
          .join('');

        const rows = s.history
          .map(
            (h, idx) => `
          <tr class="${idx === s.history.length - 1 ? 'active-row' : ''}">
            <td>${h.i}</td>
            <td>${h.capBefore}${h.resized ? ' → ' + h.capAfter : ''}</td>
            <td>${h.resized ? 'Yes' : 'No'}</td>
            <td>${h.copyCost}</td>
            <td>${h.opCost}</td>
            <td>${h.totalCost}</td>
            <td>${h.avg}</td>
            <td>${h.bank}</td>
          </tr>`
          )
          .join('');

        stage.innerHTML = `
          <div class="sub-panel" style="margin-bottom:12px">
            <h4>Array Buffer (Size ${s.size} / Capacity ${s.cap})</h4>
            <div class="dyn-slots">${slots.join('')}</div>
          </div>
          <div class="split-grid">
            <div class="sub-panel">
              <h4>Actual Cost cᵢ Per Operation (Amber = Doubling Spike)</h4>
              <div style="display:flex;gap:4px;align-items:flex-end;padding-top:10px">${costBars || '<span class="muted">Press Step Forward to insert elements.</span>'}</div>
            </div>
            <div class="sub-panel" style="max-height:240px;overflow:auto;">
              <h4>Midterm 1 Q3 Cost Table</h4>
              <table class="mini-table">
                <thead><tr><th>i</th><th>Cap</th><th>Resize</th><th>Copy</th><th>cᵢ</th><th>Sum</th><th>Avg</th><th>Bank</th></tr></thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          </div>
        `;
      }

      controlsEl.querySelectorAll('#daPresets .preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          controlsEl.querySelectorAll('#daPresets .preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          inN.value = chip.dataset.n;
          build(parseInt(chip.dataset.n, 10));
        });
      });
      controlsEl.querySelector('#daRun').addEventListener('click', () => {
        build(Math.max(1, Math.min(32, parseInt(inN.value, 10) || 8)));
      });

      build(8);
    },
  });

  /* ---------------------------------------------------------
     5. AMORTIZED k-BIT BINARY COUNTER
     --------------------------------------------------------- */
  registerModule({
    id: 'binary-counter',
    section: 2,
    sectionTitle: 'Amortized Analysis',
    title: 'k-bit Binary Counter',
    sidebarLabel: 'k-bit Binary Counter',
    timeComplexity: 'O(1) Amortized · O(k) Worst',
    spaceComplexity: 'O(k)',
    codeTitle: 'Binary Counter INCREMENT (§2.2)',
    code: [
      'void increment(int A[], int k) {',
      '  int i = 0;',
      '  while (i < k && A[i] == 1) {',
      '    A[i] = 0;  // Reset trailing 1 -> 0',
      '    i++;',
      '  }',
      '  if (i < k)',
      '    A[i] = 1;  // Flip first 0 -> 1',
      '}',
    ],
    notes: `
      <h3>Aggregate & Potential Analysis</h3>
      <p>Over <code>n</code> increments starting from 0: bit 0 flips every step (<code>n</code> times), bit 1 flips every 2nd step (<code>⌊n/2⌋</code>), bit <code>i</code> flips <code>⌊n/2ⁱ⌋</code> times.</p>
      <div class="formula-box">Total flips ≤ n · (1 + 1/2 + 1/4 + ...) &lt; 2n
Amortized cost per INCREMENT = 2n / n = 2 ∈ O(1)

Potential Φ(D) = number of 1-bits in counter:
  Actual cost = t + 1 (t resets + 1 set)
  ΔΦ = 1 - t
  Amortized cost ĉ = (t + 1) + (1 - t) = 2!</div>
    `,
    mount(controlsEl, stageEl, api) {
      controlsEl.innerHTML = `
        <div class="ctrl-row">
          <div class="ctrl-group"><label>Bits (k)</label>
            <select id="bcK"><option value="4" selected>4 bits (0..15)</option><option value="5">5 bits (0..31)</option><option value="6">6 bits</option></select>
          </div>
          <div class="ctrl-group"><label>Increments (n)</label><input type="number" id="bcN" value="16" min="1" max="32" style="width:90px" /></div>
          <button class="btn btn-primary" id="bcRun">Simulate</button>
        </div>
      `;

      const selK = controlsEl.querySelector('#bcK');
      const inN = controlsEl.querySelector('#bcN');

      function build(k, n) {
        const bits = Array(k).fill(0);
        const flipCounts = Array(k).fill(0);
        let totalFlips = 0;
        const steps = [];

        steps.push({
          badge: 'INIT',
          tone: '',
          codeLine: 1,
          explanation: `Initialized ${k}-bit counter to <code>${bits.join('')}</code> (decimal 0). Potential <code>Φ = 0</code>.`,
          state: { bits: [...bits], flipCounts: [...flipCounts], resetBits: [], setBit: -1, dec: 0, totalFlips: 0, n },
          metrics: [
            { label: 'Decimal', value: 0 },
            { label: 'Flips (cᵢ)', value: 0 },
            { label: 'Total Flips', value: 0 },
            { label: 'Potential Φ (#1s)', value: 0, tone: 'indigo' },
          ],
        });

        for (let step = 1; step <= n; step++) {
          const prevPhi = bits.reduce((a, b) => a + b, 0);
          let i = 0;
          const resetBits = [];
          while (i < k && bits[i] === 1) {
            bits[i] = 0;
            flipCounts[i]++;
            resetBits.push(i);
            i++;
          }
          let setBit = -1;
          if (i < k) {
            bits[i] = 1;
            flipCounts[i]++;
            setBit = i;
          }
          const flips = resetBits.length + (setBit >= 0 ? 1 : 0);
          totalFlips += flips;
          const phi = bits.reduce((a, b) => a + b, 0);
          const amortized = flips + (phi - prevPhi);
          const dec = parseInt([...bits].reverse().join(''), 2);

          steps.push({
            badge: `INC #${step}`,
            tone: flips >= 3 ? 'amber' : 'emerald',
            codeLine: resetBits.length ? [3, 4, 8] : [7, 8],
            explanation: `Increment #${step} → decimal <code>${dec}</code>. Flipped <code>${flips}</code> bit(s) (${resetBits.length} reset 1→0${setBit >= 0 ? `, bit ${setBit} set 0→1` : ', overflow'}). Potential <code>ΔΦ = ${phi - prevPhi}</code> → Amortized <code>ĉ = ${flips} + (${phi - prevPhi}) = ${amortized}</code>.`,
            state: { bits: [...bits], flipCounts: [...flipCounts], resetBits, setBit, dec, totalFlips, n: step },
            metrics: [
              { label: 'Decimal', value: dec },
              { label: 'Actual Flips cᵢ', value: flips, tone: flips >= 3 ? 'amber' : 'emerald' },
              { label: 'Total / Avg', value: `${totalFlips} (${(totalFlips / step).toFixed(2)})`, tone: 'accent' },
              { label: 'Potential Φ', value: phi, tone: 'indigo' },
              { label: 'Amortized ĉ', value: amortized, tone: 'emerald' },
            ],
          });
        }

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const k = s.bits.length;
        const boxes = [];
        for (let i = k - 1; i >= 0; i--) {
          let cls = 'bit-box';
          if (s.setBit === i) cls += ' flipped-1';
          else if (s.resetBits.includes(i)) cls += ' flipped-0';
          else if (s.bits[i] === 1) cls += ' is-one';
          boxes.push(`
            <div class="${cls}">
              <span class="bit-val">${s.bits[i]}</span>
              <span class="bit-lbl">bit ${i} (2^${i})</span>
            </div>
          `);
        }

        const hist = [];
        for (let i = k - 1; i >= 0; i--) {
          const pct = s.n ? Math.round((s.flipCounts[i] / Math.max(1, s.n)) * 100) : 0;
          hist.push(`
            <div style="display:grid;grid-template-columns:70px 1fr 90px;gap:8px;align-items:center;margin-bottom:6px;font-family:var(--font-mono);font-size:12px;">
              <span>bit ${i}</span>
              <div style="background:var(--bg-input);height:14px;border-radius:4px;overflow:hidden;border:1px solid var(--border)">
                <div style="width:${pct}%;height:100%;background:var(--accent)"></div>
              </div>
              <span style="text-align:right">${s.flipCounts[i]} flips</span>
            </div>
          `);
        }

        stage.innerHTML = `
          <div class="legend-row">
            <span class="legend-item"><span class="legend-dot" style="background:var(--emerald)"></span>Flipped 0 → 1</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--rose)"></span>Reset 1 → 0</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--indigo)"></span>Stored 1-bit (Φ credit)</span>
          </div>
          <div class="bit-box-row">${boxes.join('')}</div>
          <div class="sub-panel">
            <h4>Cumulative Flips Per Bit Position (Geometric Decay: n, n/2, n/4, ...)</h4>
            ${hist.join('')}
          </div>
        `;
      }

      controlsEl.querySelector('#bcRun').addEventListener('click', () => {
        build(parseInt(selK.value, 10), Math.max(1, Math.min(32, parseInt(inN.value, 10) || 16)));
      });
      selK.addEventListener('change', () => build(parseInt(selK.value, 10), parseInt(inN.value, 10) || 16));
      build(4, 16);
    },
  });
})();
