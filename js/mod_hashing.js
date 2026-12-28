/* =========================================================
   Section 5 & 6: Hashing Algorithms – I & II
   - Open Addressing & Rehashing Lab:
     Linear, Quadratic, Double Hashing (Midterm 1 Q1 + Rehash),
     Robin Hood Linear Probing (Midterm 1 Q4), Delete Tombstones
   - Separate Chaining, Horner's String Hash & Load Factor Curve
   ========================================================= */

(function () {
  const { registerModule, parseNumberList, nextPrime, escapeHtml } = window.AlgoApp;

  /* ---------------------------------------------------------
     1. OPEN ADDRESSING, ROBIN HOOD & REHASHING LAB
     --------------------------------------------------------- */
  registerModule({
    id: 'hash-open',
    section: 5,
    sectionTitle: 'Hashing Algorithms – I & II',
    title: 'Hash Tables: Probing, Robin Hood & Rehashing',
    sidebarLabel: 'Hash Table (Probing & RH)',
    examBadge: 'Midterm 1 Q1 & Q4',
    examTag: 'Midterm 1 Q1 & Q4',
    timeComplexity: 'Avg O(1) · Worst O(n)',
    spaceComplexity: 'O(M)',
    codeTitle: 'Open Addressing & Robin Hood Logic (Midterm 1 Q1 & Q4)',
    code: [
      '// Linear:      h(k,i) = (k % M + i) % M',
      '// Quadratic:   h(k,i) = (k % M + i*i) % M',
      '// Double Hash: h(k,i) = (h1(k) + i * h2(k)) % M',
      '// Robin Hood Insert (Midterm 1 Q4):',
      'idx = key % M;  dist = 0;',
      'while (Table[idx] != EMPTY) {',
      '  existing_dist = (idx - (Table[idx] % M) + M) % M;',
      '  if (dist > existing_dist) {',
      '    swap(key, Table[idx]); swap(dist, existing_dist);',
      '  }',
      '  idx = (idx + 1) % M;  dist++;',
      '}',
      'Table[idx] = key;',
    ],
    notes: `
      <h3>Key Formulas (Sections 5 & 6)</h3>
      <div class="formula-box">Load Factor:     α = N / M
Unsuccessful:    E[probes] ≈ 1 / (1 - α)
Successful (LP): E[probes] ≈ ½ (1 + 1 / (1 - α))
Rehash Size:     M_new = smallest prime ≥ 2 · M_old</div>
      <ul>
        <li><strong>Deletion:</strong> Never set a deleted slot to <code>EMPTY</code> in open addressing — mark it <code>DELETED</code> (tombstone) so searches don't break prematurely!</li>
        <li><strong>Double Hashing:</strong> <code>h₂(k) = q - (k mod q)</code> must NEVER return 0 (pick prime <code>q &lt; M</code>).</li>
        <li><strong>Robin Hood:</strong> Steals from the rich (small PSL) and gives to the poor (large PSL), minimizing probe-length variance.</li>
      </ul>
      <div class="exam-tip"><strong>Midterm 1 Q1:</strong> <code>m=5, h₁=k%5, h₂=3-(k%3)</code>, keys <code>12, 18, 23, 7, 30</code> → Final table: <code>[30, 7, 12, 18, 23]</code>. Click <strong>Rehash (→ next prime ≥ 2M)</strong> to grow <code>5 → 11</code>!</div>
    `,
    mount(controlsEl, stageEl, api) {
      controlsEl.innerHTML = `
        <div class="ctrl-row">
          <div class="preset-chips" id="hoPresets">
            <button class="preset-chip exam active" data-p="m1q1">★ Midterm 1 Q1 (Double Hash m=5)</button>
            <button class="preset-chip exam" data-p="m1q4">★ Midterm 1 Q4 (Robin Hood m=7)</button>
            <button class="preset-chip" data-p="linear">Linear Probing Clustering (m=7)</button>
            <button class="preset-chip" data-p="quad">Quadratic Probing (m=11)</button>
          </div>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-group"><label>Strategy</label>
            <select id="hoMode">
              <option value="double" selected>Double Hashing</option>
              <option value="robin">Robin Hood Linear</option>
              <option value="linear">Linear Probing</option>
              <option value="quadratic">Quadratic Probing</option>
            </select>
          </div>
          <div class="ctrl-group"><label>Table Size M</label><input type="number" id="hoM" value="5" min="3" max="23" style="width:74px" /></div>
          <div class="ctrl-group"><label>h₂ prime q</label><input type="number" id="hoQ" value="3" min="2" max="19" style="width:74px" /></div>
          <div class="ctrl-group" style="flex:1;min-width:170px;"><label>Keys to Insert</label><input type="text" id="hoKeys" value="12, 18, 23, 7, 30" /></div>
          <button class="btn btn-primary" id="hoRun">Build Trace</button>
          <button class="btn btn-amber" id="hoRehash">⚡ Rehash (≥ 2M)</button>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-group"><label>Search / Delete Key</label><input type="number" id="hoOpKey" value="7" style="width:95px" /></div>
          <button class="btn btn-emerald" id="hoSearchBtn">🔍 Trace Search</button>
          <button class="btn btn-rose" id="hoDelBtn">🗑 Delete (Tombstone)</button>
        </div>
      `;

      const selMode = controlsEl.querySelector('#hoMode');
      const inM = controlsEl.querySelector('#hoM');
      const inQ = controlsEl.querySelector('#hoQ');
      const inKeys = controlsEl.querySelector('#hoKeys');
      const inOpKey = controlsEl.querySelector('#hoOpKey');

      let lastFinalTable = [];
      let lastM = 5;
      let lastQ = 3;
      let lastMode = 'double';

      const cloneTable = (t) => t.map((slot) => (slot ? { ...slot } : null));

      function h1(k, M) { return ((k % M) + M) % M; }
      function h2(k, q) { return q - (((k % q) + q) % q); }

      function probeIdx(k, i, M, q, mode) {
        const base = h1(k, M);
        if (mode === 'linear' || mode === 'robin') return (base + i) % M;
        if (mode === 'quadratic') return (base + i * i) % M;
        return (base + i * h2(k, q)) % M;
      }

      function computeMetrics(table, M, totalProbes, collisions) {
        const count = table.filter((s) => s && !s.deleted).length;
        const alpha = count / M;
        const expU = alpha < 0.99 ? (1 / (1 - alpha)).toFixed(2) : '∞';
        return [
          { label: 'Load α = N/M', value: `${count}/${M} (${alpha.toFixed(2)})`, tone: alpha > 0.7 ? 'amber' : 'accent' },
          { label: 'Total Probes', value: totalProbes },
          { label: 'Collisions', value: collisions, tone: collisions > 0 ? 'rose' : 'emerald' },
          { label: 'E[Unsucc] 1/(1-α)', value: expU },
        ];
      }

      function insertIntoTable(table, M, q, mode, rawKey, steps, counters) {
        let key = rawKey;
        const home = h1(key, M);
        const stepSize = mode === 'double' ? h2(key, q) : 1;

        if (mode === 'robin') {
          let idx = home;
          let dist = 0;
          let probes = 0;
          while (probes < M) {
            probes++;
            counters.probes++;
            const cur = table[idx];
            if (!cur || cur.deleted) {
              table[idx] = { key, home: h1(key, M), psl: dist, deleted: false };
              steps.push({
                badge: `PLACE ${key}`,
                tone: 'emerald',
                codeLine: 13,
                explanation: `Placed <code>${key}</code> at slot <code>[${idx}]</code> with <code>PSL = ${dist}</code> (home <code>${h1(key, M)}</code>).`,
                state: { table: cloneTable(table), M, q, mode, activeIdx: idx, status: 'inserted', carrying: null },
                metrics: computeMetrics(table, M, counters.probes, counters.collisions),
              });
              return true;
            }
            counters.collisions++;
            const existingPsl = (idx - h1(cur.key, M) + M) % M;
            if (dist > existingPsl) {
              steps.push({
                badge: 'ROBIN SWAP',
                tone: 'amber',
                codeLine: [7, 8, 9],
                explanation: `Slot <code>[${idx}]</code> holds <code>${cur.key}</code> (PSL=<code>${existingPsl}</code>). Incoming <code>${key}</code> is poorer (PSL=<code>${dist} &gt; ${existingPsl}</code>) → <strong>SWAP!</strong> Place <code>${key}</code> here and keep probing with displaced <code>${cur.key}</code>.`,
                state: { table: cloneTable(table), M, q, mode, activeIdx: idx, status: 'swapped', carrying: { key, psl: dist } },
                metrics: computeMetrics(table, M, counters.probes, counters.collisions),
              });
              const displaced = cur.key;
              table[idx] = { key, home: h1(key, M), psl: dist, deleted: false };
              key = displaced;
              dist = existingPsl;
            } else {
              steps.push({
                badge: 'COLLISION',
                tone: 'rose',
                codeLine: [6, 7, 11],
                explanation: `Slot <code>[${idx}]</code> occupied by <code>${cur.key}</code> (PSL=<code>${existingPsl}</code> ≥ incoming <code>${key}</code> PSL=<code>${dist}</code>). No swap; advance to <code>[${(idx + 1) % M}]</code>.`,
                state: { table: cloneTable(table), M, q, mode, activeIdx: idx, status: 'collision', carrying: { key, psl: dist } },
                metrics: computeMetrics(table, M, counters.probes, counters.collisions),
              });
            }
            idx = (idx + 1) % M;
            dist++;
          }
          return false;
        }

        // Standard Open Addressing (Linear / Quadratic / Double)
        for (let i = 0; i < M; i++) {
          const idx = probeIdx(key, i, M, q, mode);
          counters.probes++;
          const formulaStr =
            mode === 'linear' ? `(${home} + ${i}) % ${M}`
            : mode === 'quadratic' ? `(${home} + ${i}²) % ${M}`
            : `(${home} + ${i}·${stepSize}) % ${M}`;

          if (!table[idx] || table[idx].deleted) {
            table[idx] = { key, home, psl: i, deleted: false };
            steps.push({
              badge: `INSERT ${key}`,
              tone: 'emerald',
              codeLine: mode === 'linear' ? 1 : mode === 'quadratic' ? 2 : 3,
              explanation: `Insert <code>${key}</code> (i=${i}): <code>${formulaStr} = ${idx}</code>. Slot <code>[${idx}]</code> is open → <strong>Table[${idx}] = ${key}</strong>.`,
              state: { table: cloneTable(table), M, q, mode, activeIdx: idx, status: 'inserted', carrying: null },
              metrics: computeMetrics(table, M, counters.probes, counters.collisions),
            });
            return true;
          } else {
            counters.collisions++;
            steps.push({
              badge: `COLLISION`,
              tone: 'rose',
              codeLine: mode === 'linear' ? 1 : mode === 'quadratic' ? 2 : 3,
              explanation: `Insert <code>${key}</code> (i=${i}): <code>${formulaStr} = ${idx}</code> collides with <code>${table[idx].key}</code>! ${mode === 'double' ? `(h₂(${key}) = ${q} - (${key}%${q}) = ${stepSize}) ` : ''}Increment <code>i → ${i + 1}</code>.`,
              state: { table: cloneTable(table), M, q, mode, activeIdx: idx, status: 'collision', carrying: { key, psl: i } },
              metrics: computeMetrics(table, M, counters.probes, counters.collisions),
            });
          }
        }
        steps.push({
          badge: 'TABLE FULL',
          tone: 'rose',
          codeLine: 3,
          explanation: `Could not insert <code>${key}</code> — no empty slot found in ${M} probes! Click <strong>Rehash</strong> to grow table.`,
          state: { table: cloneTable(table), M, q, mode, activeIdx: -1, status: 'collision', carrying: null },
          metrics: computeMetrics(table, M, counters.probes, counters.collisions),
        });
        return false;
      }

      function buildInsertSequence(keys, M, q, mode, startTable = null, introMsg = null) {
        const table = startTable ? cloneTable(startTable) : Array(M).fill(null);
        const steps = [];
        const counters = { probes: 0, collisions: 0 };

        steps.push({
          badge: 'INIT',
          tone: '',
          codeLine: mode === 'robin' ? 5 : mode === 'double' ? 3 : mode === 'quadratic' ? 2 : 1,
          explanation: introMsg || `Empty hash table of size <code>M = ${M}</code> using <strong>${mode.toUpperCase()}</strong>. Ready to insert <code>[${keys.join(', ')}]</code>.`,
          state: { table: cloneTable(table), M, q, mode, activeIdx: -1, status: '', carrying: null },
          metrics: computeMetrics(table, M, 0, 0),
        });

        keys.forEach((k) => insertIntoTable(table, M, q, mode, k, steps, counters));

        lastFinalTable = cloneTable(table);
        lastM = M;
        lastQ = q;
        lastMode = mode;

        api.setSteps(steps, render);
      }

      function traceSearchOrDelete(targetKey, isDelete) {
        const table = cloneTable(lastFinalTable);
        const M = lastM, q = lastQ, mode = lastMode;
        const steps = [];
        const home = h1(targetKey, M);
        let probes = 0;

        for (let i = 0; i < M; i++) {
          const idx = probeIdx(targetKey, i, M, q, mode === 'robin' ? 'linear' : mode);
          probes++;
          const slot = table[idx];
          if (!slot) {
            steps.push({
              badge: 'NOT FOUND',
              tone: 'rose',
              codeLine: 6,
              explanation: `Probe #${probes} at slot <code>[${idx}]</code>: <code>EMPTY</code> slot reached → Key <code>${targetKey}</code> is <strong>NOT in the table</strong>.`,
              state: { table: cloneTable(table), M, q, mode, activeIdx: idx, status: 'collision', carrying: null },
              metrics: computeMetrics(table, M, probes, probes - 1),
            });
            api.setSteps(steps, render);
            return;
          }
          if (!slot.deleted && slot.key === targetKey) {
            if (isDelete) {
              table[idx] = { key: targetKey, home, psl: 0, deleted: true };
              lastFinalTable = cloneTable(table);
              steps.push({
                badge: 'TOMBSTONE',
                tone: 'amber',
                codeLine: 6,
                explanation: `Found <code>${targetKey}</code> at slot <code>[${idx}]</code> in ${probes} probe(s)! Marked as <code>DELETED</code> tombstone (never set to NULL so probe chains stay intact).`,
                state: { table: cloneTable(table), M, q, mode, activeIdx: idx, status: 'swapped', carrying: null },
                metrics: computeMetrics(table, M, probes, probes - 1),
              });
            } else {
              steps.push({
                badge: 'FOUND',
                tone: 'emerald',
                codeLine: 6,
                explanation: `Found <code>${targetKey}</code> at slot <code>[${idx}]</code> after <code>${probes}</code> probe(s)! (Home slot was <code>${home}</code>).`,
                state: { table: cloneTable(table), M, q, mode, activeIdx: idx, status: 'inserted', carrying: null },
                metrics: computeMetrics(table, M, probes, probes - 1),
              });
            }
            api.setSteps(steps, render);
            return;
          }
          steps.push({
            badge: slot.deleted ? 'SKIP TOMBSTONE' : 'PROBE',
            tone: 'accent',
            codeLine: 11,
            explanation: slot.deleted
              ? `Slot <code>[${idx}]</code> is a <code>DELETED</code> tombstone — must KEEP probing so we don't miss displaced keys!`
              : `Slot <code>[${idx}]</code> holds <code>${slot.key} ≠ ${targetKey}</code> — continue probe sequence.`,
            state: { table: cloneTable(table), M, q, mode, activeIdx: idx, status: 'probing', carrying: null },
            metrics: computeMetrics(table, M, probes, probes),
          });
        }
        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const slotsHtml = s.table
          .map((slot, idx) => {
            let cls = 'hash-slot';
            if (idx === s.activeIdx && s.status) cls += ' ' + s.status;
            if (slot && slot.deleted) cls += ' deleted';
            const valHtml = !slot
              ? '<span class="muted">EMPTY</span>'
              : slot.deleted
              ? '<span style="color:var(--rose);font-size:12px">DELETED 🪦</span>'
              : slot.key;
            const metaHtml =
              slot && !slot.deleted
                ? `h₁=${slot.home} · PSL=${(idx - slot.home + s.M) % s.M}`
                : `index ${idx}`;
            return `
              <div class="${cls}">
                <div class="hash-slot-idx">Table[${idx}]</div>
                <div class="hash-slot-val">${valHtml}</div>
                <div class="hash-slot-meta">${metaHtml}</div>
              </div>
            `;
          })
          .join('');

        const carryingHtml = s.carrying
          ? `<div class="sub-panel" style="margin-bottom:12px"><strong>Currently Probing Key:</strong> <span class="tag amber">${s.carrying.key}</span> (current probe distance = ${s.carrying.psl})</div>`
          : '';

        const fcHtml = window.AlgoFlowcharts
          ? `<details class="fc-details" ${s.mode === 'robin' ? 'open' : ''}><summary>📐 Midterm 1 Q4 — Robin Hood Linear Probing Flowchart (Click to Toggle)</summary>${window.AlgoFlowcharts.renderBlock('robin-hood')}</details>`
          : '';

        stage.innerHTML = `
          <div class="legend-row">
            <span class="legend-item"><span class="legend-dot" style="background:var(--emerald)"></span>Inserted / Found</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--rose)"></span>Collision / Tombstone</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--amber)"></span>Robin Hood Swap</span>
            <span class="legend-item"><span class="legend-dot" style="background:var(--accent)"></span>Probing</span>
          </div>
          ${carryingHtml}
          <div class="hash-grid">${slotsHtml}</div>
          ${fcHtml}
        `;
      }

      controlsEl.querySelectorAll('#hoPresets .preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          controlsEl.querySelectorAll('#hoPresets .preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          const p = chip.dataset.p;
          if (p === 'm1q1') {
            selMode.value = 'double'; inM.value = 5; inQ.value = 3; inKeys.value = '12, 18, 23, 7, 30';
          } else if (p === 'm1q4') {
            selMode.value = 'robin'; inM.value = 7; inQ.value = 5; inKeys.value = '14, 21, 15, 28, 8, 22';
          } else if (p === 'linear') {
            selMode.value = 'linear'; inM.value = 7; inQ.value = 5; inKeys.value = '10, 17, 24, 31, 4, 11';
          } else {
            selMode.value = 'quadratic'; inM.value = 11; inQ.value = 7; inKeys.value = '10, 21, 32, 43, 54, 65';
          }
          buildInsertSequence(parseNumberList(inKeys.value), parseInt(inM.value, 10), parseInt(inQ.value, 10), selMode.value);
        });
      });

      controlsEl.querySelector('#hoRun').addEventListener('click', () => {
        const M = Math.max(3, Math.min(23, parseInt(inM.value, 10) || 7));
        const q = Math.max(2, Math.min(M - 1, parseInt(inQ.value, 10) || 3));
        inM.value = M; inQ.value = q;
        buildInsertSequence(parseNumberList(inKeys.value, [12, 18, 23, 7, 30]), M, q, selMode.value);
      });

      controlsEl.querySelector('#hoRehash').addEventListener('click', () => {
        const existingKeys = lastFinalTable.filter((s) => s && !s.deleted).map((s) => s.key);
        const newM = Math.min(29, nextPrime(lastM * 2));
        const newQ = Math.max(2, nextPrime(Math.floor(newM / 2)));
        inM.value = newM;
        inQ.value = newQ;
        buildInsertSequence(
          existingKeys.length ? existingKeys : parseNumberList(inKeys.value),
          newM,
          newQ,
          selMode.value,
          null,
          `<strong>REHASHING:</strong> Old <code>M = ${lastM}</code> → <code>2·M = ${lastM * 2}</code> → smallest prime ≥ 2M is <strong><code>M_new = ${newM}</code></strong>! Re-inserting ${existingKeys.length} live keys.`
        );
      });

      controlsEl.querySelector('#hoSearchBtn').addEventListener('click', () => {
        traceSearchOrDelete(parseInt(inOpKey.value, 10) || 0, false);
      });
      controlsEl.querySelector('#hoDelBtn').addEventListener('click', () => {
        traceSearchOrDelete(parseInt(inOpKey.value, 10) || 0, true);
      });

      buildInsertSequence([12, 18, 23, 7, 30], 5, 3, 'double');
    },
  });

  /* ---------------------------------------------------------
     2. SEPARATE CHAINING, HORNER STRING HASH & LOAD FACTOR CURVE
     --------------------------------------------------------- */
  registerModule({
    id: 'hash-chaining',
    section: 6,
    sectionTitle: 'Hashing Algorithms – II',
    title: 'Separate Chaining, Horner Hash & α Curve',
    sidebarLabel: 'Chaining & String Hash',
    timeComplexity: 'Avg O(1 + α)',
    spaceComplexity: 'O(M + N)',
    codeTitle: 'Separate Chaining & Horner String Hash (C — §5.1–6.2)',
    code: [
      '// Head-Insert into bucket linked list — O(1):',
      'void insertChaining(HashSlot table[], int M, int key) {',
      '  int idx = key % M;',
      '  Node *newNode = malloc(sizeof(Node));',
      '  newNode->key = key;',
      '  newNode->next = table[idx].head;',
      '  table[idx].head = newNode;',
      '}',
      '// Horner String Hash (prevents anagram collisions):',
      '// h(str) = ∑ str[i] * R^(L-1-i) mod m  (R = 31)',
    ],
    notes: `
      <h3>Separate Chaining vs Open Addressing</h3>
      <ul>
        <li><strong>Chaining allows α &gt; 1</strong> (table size <code>M</code> can be smaller than <code>N</code>). Average search cost is <code>1 + α</code>.</li>
        <li><strong>Horner's Method:</strong> Multiplying by prime <code>R = 31</code> weights positions so anagrams like <code>"ELMA"</code> and <code>"MALE"</code> produce different hashes!</li>
        <li><strong>Universal Hashing:</strong> Randomly pick <code>h_{a,b}(k) = ((a·k + b) mod p) mod m</code> at runtime to defeat worst-case adversary inputs.</li>
      </ul>
    `,
    mount(controlsEl, stageEl, api) {
      controlsEl.innerHTML = `
        <div class="ctrl-row">
          <div class="ctrl-group"><label>Buckets M</label><input type="number" id="hcM" value="7" min="3" max="13" style="width:74px" /></div>
          <div class="ctrl-group" style="flex:1;min-width:190px;"><label>Keys (numbers)</label><input type="text" id="hcKeys" value="15, 22, 8, 30, 1, 29, 14, 36, 5" /></div>
          <button class="btn btn-primary" id="hcRun">Build Chains</button>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-group"><label>Horner String Demo (try ELMA vs MALE)</label><input type="text" id="hcStr" value="ELMA" style="width:160px" /></div>
          <div id="hcHornerOut" class="pill time" style="align-self:center"></div>
        </div>
      `;

      const inM = controlsEl.querySelector('#hcM');
      const inKeys = controlsEl.querySelector('#hcKeys');
      const inStr = controlsEl.querySelector('#hcStr');
      const hornerOut = controlsEl.querySelector('#hcHornerOut');

      function updateHorner() {
        const s = (inStr.value || '').trim();
        const M = Math.max(3, parseInt(inM.value, 10) || 7);
        const R = 31;
        let h = 0;
        for (let i = 0; i < s.length; i++) h = (h * R + s.charCodeAt(i)) % M;
        const naive = s.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % M;
        hornerOut.innerHTML = `Horner(R=31) = <strong>${h}</strong> · Naive ASCII sum % ${M} = ${naive}`;
      }

      function build(keys, M) {
        const buckets = Array.from({ length: M }, () => []);
        const steps = [];

        steps.push({
          badge: 'INIT',
          tone: '',
          codeLine: 2,
          explanation: `Initialized <code>M = ${M}</code> empty linked-list buckets. New elements insert at the <strong>head</strong> in O(1).`,
          state: { buckets: buckets.map((b) => [...b]), M, activeBucket: -1, newestKey: null },
          metrics: [{ label: 'Buckets M', value: M }, { label: 'Elements N', value: 0 }, { label: 'Load α', value: '0.00' }],
        });

        keys.forEach((k, idx) => {
          const b = ((k % M) + M) % M;
          buckets[b].unshift(k); // Head insertion matching C code
          const N = idx + 1;
          const alpha = N / M;
          steps.push({
            badge: `INSERT ${k}`,
            tone: buckets[b].length > 1 ? 'amber' : 'emerald',
            codeLine: [3, 6, 7],
            explanation: `<code>${k} % ${M} = ${b}</code> → Inserted <code>${k}</code> at <strong>head</strong> of Bucket <code>[${b}]</code> (chain length = ${buckets[b].length}).`,
            state: { buckets: buckets.map((arr) => [...arr]), M, activeBucket: b, newestKey: k },
            metrics: [
              { label: 'Elements N', value: N },
              { label: 'Load α = N/M', value: alpha.toFixed(2), tone: 'accent' },
              { label: 'Avg Cost (1+α)', value: (1 + alpha).toFixed(2), tone: 'emerald' },
              { label: 'Longest Chain', value: Math.max(...buckets.map((x) => x.length)) },
            ],
          });
        });

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const rowsHtml = s.buckets
          .map((chain, idx) => {
            const nodes = chain.length
              ? chain
                  .map((v, ni) => `<span style="color:var(--text-muted)">→</span><div class="chain-node ${idx === s.activeBucket && ni === 0 ? 'highlight' : ''}">${v}</div>`)
                  .join('')
              : `<span style="color:var(--text-muted)">→ NULL</span>`;
            return `<div class="chain-row"><div class="chain-bucket ${idx === s.activeBucket ? 'active' : ''}">[${idx}]</div>${nodes}</div>`;
          })
          .join('');

        // Load Factor vs Expected Probes comparison chart
        const W = 340, H = 190, padL = 36, padB = 26, padT = 14, padR = 14;
        const pw = W - padL - padR, ph = H - padT - padB;
        const ptsOpen = [], ptsChain = [];
        for (let a = 0.05; a <= 0.92; a += 0.03) {
          const x = padL + a * pw;
          const yOpen = padT + ph - Math.min(1, (1 / (1 - a)) / 12) * ph;
          const yChain = padT + ph - Math.min(1, (1 + a) / 12) * ph;
          ptsOpen.push(`${x.toFixed(1)},${yOpen.toFixed(1)}`);
          ptsChain.push(`${x.toFixed(1)},${yChain.toFixed(1)}`);
        }

        stage.innerHTML = `
          <div class="split-grid">
            <div class="sub-panel">
              <h4>Separate Chaining Hash Table (Head-Insertion)</h4>
              ${rowsHtml}
            </div>
            <div class="sub-panel">
              <h4>Expected Probes vs Load Factor α</h4>
              <div class="legend-row" style="margin-bottom:6px">
                <span class="legend-item"><span class="legend-dot" style="background:var(--rose)"></span>Open Addr 1/(1-α)</span>
                <span class="legend-item"><span class="legend-dot" style="background:var(--emerald)"></span>Chaining 1+α</span>
              </div>
              <div class="svg-container">
                <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}">
                  <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + ph}" stroke="#475569"/>
                  <line x1="${padL}" y1="${padT + ph}" x2="${W - padR}" y2="${padT + ph}" stroke="#475569"/>
                  <polyline fill="none" stroke="#fb7185" stroke-width="2.5" points="${ptsOpen.join(' ')}"/>
                  <polyline fill="none" stroke="#34d399" stroke-width="2.5" points="${ptsChain.join(' ')}"/>
                  <text x="${W / 2}" y="${H - 5}" fill="#94a3b8" font-size="10.5" text-anchor="middle">Load Factor α (0 → 0.95) — Keep α ≤ 0.5 for O(1)!</text>
                </svg>
              </div>
            </div>
          </div>
        `;
      }

      controlsEl.querySelector('#hcRun').addEventListener('click', () => {
        const M = Math.max(3, Math.min(13, parseInt(inM.value, 10) || 7));
        updateHorner();
        build(parseNumberList(inKeys.value, [15, 22, 8, 30, 1]), M);
      });
      inStr.addEventListener('input', updateHorner);
      inM.addEventListener('input', updateHorner);

      updateHorner();
      build(parseNumberList(inKeys.value), 7);
    },
  });
})();
