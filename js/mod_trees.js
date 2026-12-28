/* =========================================================
   Section 7: Transform-and-Conquer (Balanced Search Trees)
   - AVL Tree Visualizer (Live BF, Heights, LL / RR / LR / RL Rotations)
   - Red-Black Tree Visualizer (5-Property Live Checker & Fixups)
   ========================================================= */

(function () {
  const { registerModule, parseNumberList } = window.AlgoApp;

  /* ---------- Shared Tree SVG Layout & Renderer ---------- */
  function cloneTree(node) {
    if (!node) return null;
    return {
      key: node.key,
      h: node.h,
      bf: node.bf,
      color: node.color,
      left: cloneTree(node.left),
      right: cloneTree(node.right),
    };
  }

  function layoutTree(root) {
    const nodes = [];
    const edges = [];
    let xCounter = 0;

    function inorder(n, depth) {
      if (!n) return null;
      const leftPos = inorder(n.left, depth + 1);
      const x = xCounter++;
      const pos = { node: n, x, depth };
      nodes.push(pos);
      const rightPos = inorder(n.right, depth + 1);
      if (leftPos) edges.push([pos, leftPos]);
      if (rightPos) edges.push([pos, rightPos]);
      return pos;
    }

    inorder(root, 0);
    return { nodes, edges };
  }

  function renderTreeSvg(root, opts = {}) {
    if (!root) {
      return `<div style="padding:48px;text-align:center;color:var(--text-muted)">Tree is empty. Press Step Forward or insert a key.</div>`;
    }
    const { nodes, edges } = layoutTree(root);
    const maxDepth = Math.max(0, ...nodes.map((p) => p.depth));
    const spacingX = Math.max(54, Math.min(82, 620 / Math.max(1, nodes.length)));
    const spacingY = 76;
    const W = Math.max(420, nodes.length * spacingX + 90);
    const H = Math.max(240, (maxDepth + 1) * spacingY + 70);
    const offsetX = (W - (nodes.length - 1) * spacingX) / 2;

    const coord = (p) => ({
      cx: offsetX + p.x * spacingX,
      cy: 46 + p.depth * spacingY,
    });

    const edgeLines = edges
      .map(([a, b]) => {
        const ca = coord(a), cb = coord(b);
        return `<line x1="${ca.cx}" y1="${ca.cy}" x2="${cb.cx}" y2="${cb.cy}" stroke="#475569" stroke-width="2" />`;
      })
      .join('');

    const nodeCircles = nodes
      .map((p) => {
        const { cx, cy } = coord(p);
        const n = p.node;
        const isHighlight = opts.highlightKey === n.key;
        const isUnbalanced = opts.mode === 'avl' && Math.abs(n.bf) > 1;
        const isRotated = (opts.rotatedKeys || []).includes(n.key);

        let fill = '#2b2926';
        let stroke = '#7fb4a8';
        let textFill = '#eceae4';

        if (opts.mode === 'rb') {
          fill = n.color === 'R' ? '#b84a4a' : '#1b1a18';
          stroke = isHighlight ? '#e2b46b' : n.color === 'R' ? '#eca5a5' : '#868075';
        } else {
          if (isUnbalanced) { fill = '#a84444'; stroke = '#f0a6a6'; }
          else if (isRotated) { fill = '#3e7c5d'; stroke = '#9ad4b2'; }
          else if (isHighlight) { fill = '#a67a32'; stroke = '#eed19c'; }
          else { fill = '#2b2926'; stroke = '#7fb4a8'; }
        }

        const badge =
          opts.mode === 'avl'
            ? `<rect x="${cx + 14}" y="${cy - 28}" width="36" height="17" rx="5" fill="${isUnbalanced ? '#df7e7e' : '#171615'}" stroke="${isUnbalanced ? '#fff' : '#46423c'}" />
               <text x="${cx + 32}" y="${cy - 16}" text-anchor="middle" font-size="10" font-family="JetBrains Mono, monospace" font-weight="700" fill="${isUnbalanced ? '#141413' : '#7fb4a8'}">${n.bf >= 0 ? '+' + n.bf : n.bf}</text>
               <text x="${cx}" y="${cy + 34}" text-anchor="middle" font-size="10" font-family="JetBrains Mono, monospace" fill="#9a948a">h=${n.h}</text>`
            : `<text x="${cx}" y="${cy + 34}" text-anchor="middle" font-size="10" font-family="JetBrains Mono, monospace" fill="${n.color === 'R' ? '#df7e7e' : '#9a948a'}">${n.color === 'R' ? 'RED' : 'BLK'}</text>`;

        return `
          <g>
            <circle cx="${cx}" cy="${cy}" r="21" fill="${fill}" stroke="${stroke}" stroke-width="${isHighlight || isUnbalanced || isRotated ? 3.5 : 2}" />
            <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="13.5" font-family="JetBrains Mono, monospace" font-weight="800" fill="${textFill}">${n.key}</text>
            ${badge}
          </g>
        `;
      })
      .join('');

    return `<div class="svg-container"><svg viewBox="0 0 ${W} ${H}" width="100%" height="${Math.min(400, H)}">${edgeLines}${nodeCircles}</svg></div>`;
  }

  /* ---------------------------------------------------------
     1. AVL TREE VISUALIZER
     --------------------------------------------------------- */
  registerModule({
    id: 'tree-avl',
    section: 7,
    sectionTitle: 'Transform-and-Conquer',
    title: 'AVL Balanced Search Tree',
    sidebarLabel: 'AVL Tree (Rotations)',
    timeComplexity: 'O(log n) Search/Insert',
    spaceComplexity: 'O(n)',
    codeTitle: 'AVL Rotations & Balance Factor (C — Study Guide §7.1)',
    code: [
      'int BF(Node *n) { return height(n->left) - height(n->right); }',
      '// After BST insert, update height & check |BF| > 1:',
      'if (bf > 1 && key < node->left->key)  // LL Case',
      '  return rightRotate(node);',
      'if (bf < -1 && key > node->right->key) // RR Case',
      '  return leftRotate(node);',
      'if (bf > 1 && key > node->left->key) { // LR Case',
      '  node->left = leftRotate(node->left);',
      '  return rightRotate(node);',
      '}',
      'if (bf < -1 && key < node->right->key){ // RL Case',
      '  node->right = rightRotate(node->right);',
      '  return leftRotate(node);',
      '}',
    ],
    notes: `
      <h3>The 4 Rotation Cases</h3>
      <div class="formula-box">BF(node) = height(left) - height(right) ∈ {-1, 0, +1}

LL (BF > +1, left-left):   Single Right Rotation
RR (BF < -1, right-right): Single Left Rotation
LR (BF > +1, left-right):  Left(child) → Right(node)
RL (BF < -1, right-left):  Right(child) → Left(node)</div>
      <div class="exam-tip"><strong>Exam Shortcut:</strong> Whenever <code>|BF| = 2</code>, look at the sign of the unbalanced node's BF and its taller child's BF: Same sign (<code>+2, +1</code> or <code>-2, -1</code>) = <strong>Single Rotation</strong>; Opposite sign (<code>+2, -1</code> or <code>-2, +1</code>) = <strong>Double Rotation</strong>!</div>
    `,
    mount(controlsEl, stageEl, api) {
      const presets = [
        { label: '★ el_yazisi_not p.17 (All 4 Rots)', keys: '5, 6, 8, 3, 2, 4, 7' },
        { label: '★ el_yazisi_not p.19 (10 Nodes)', keys: '50, 20, 60, 10, 8, 15, 32, 46, 11, 48' },
        { label: 'LL Case (Right Rot)', keys: '30, 20, 10' },
        { label: 'RR Case (Left Rot)', keys: '10, 20, 30' },
        { label: 'LR Case (Double)', keys: '30, 10, 20' },
        { label: 'RL Case (Double)', keys: '10, 30, 20' },
      ];

      controlsEl.innerHTML = `
        <div class="ctrl-row"><div class="preset-chips" id="avlPresets"></div></div>
        <div class="ctrl-row">
          <div class="ctrl-group" style="flex:1;min-width:200px;"><label>Insert Sequence (max 15 keys)</label><input type="text" id="avlKeys" value="${presets[0].keys}" /></div>
          <button class="btn btn-primary" id="avlRun">Build Trace</button>
          <div class="ctrl-group"><label>Append Key</label><input type="number" id="avlAdd" placeholder="e.g. 35" style="width:90px" /></div>
          <button class="btn btn-emerald" id="avlAddBtn">+ Insert</button>
        </div>
      `;

      const inKeys = controlsEl.querySelector('#avlKeys');
      const inAdd = controlsEl.querySelector('#avlAdd');
      const presetWrap = controlsEl.querySelector('#avlPresets');

      const h = (n) => (n ? n.h : 0);
      function refreshMetrics(n) {
        if (!n) return;
        refreshMetrics(n.left);
        refreshMetrics(n.right);
        n.h = 1 + Math.max(h(n.left), h(n.right));
        n.bf = h(n.left) - h(n.right);
      }

      function rightRotate(y) {
        const x = y.left;
        const T2 = x.right;
        x.right = y;
        y.left = T2;
        refreshMetrics(x);
        return x;
      }

      function leftRotate(x) {
        const y = x.right;
        const T2 = y.left;
        y.left = x;
        x.right = T2;
        refreshMetrics(y);
        return y;
      }

      function build(rawKeys) {
        const keys = [...new Set(rawKeys)].slice(0, 15);
        let root = null;
        let rotCount = 0;
        const steps = [];

        steps.push({
          badge: 'INIT',
          tone: '',
          codeLine: 1,
          explanation: `Empty AVL Tree. Ready to insert <code>[${keys.join(', ')}]</code> and watch Balance Factors &amp; rotations.`,
          state: { root: null, highlightKey: null, rotatedKeys: [] },
          metrics: [{ label: 'Nodes', value: 0 }, { label: 'Height', value: 0 }, { label: 'Rotations', value: 0 }],
        });

        function bstInsert(node, key) {
          if (!node) return { key, h: 1, bf: 0, left: null, right: null };
          if (key < node.key) node.left = bstInsert(node.left, key);
          else if (key > node.key) node.right = bstInsert(node.right, key);
          return node;
        }

        function rebalance(node, insertedKey, rootRef) {
          if (!node) return null;
          if (insertedKey < node.key) node.left = rebalance(node.left, insertedKey, rootRef);
          else if (insertedKey > node.key) node.right = rebalance(node.right, insertedKey, rootRef);

          refreshMetrics(node);
          const bf = node.bf;

          if (bf > 1 && insertedKey < node.left.key) {
            steps.push({
              badge: 'LL VIOLATION',
              tone: 'rose',
              codeLine: [3, 4],
              explanation: `Node <code>${node.key}</code> has <code>BF = +${bf}</code> (left-heavy) and <code>${insertedKey} &lt; ${node.left.key}</code> → <strong>LL Case</strong>! Performing <strong>Single Right Rotation</strong> at <code>${node.key}</code>.`,
              state: { root: cloneTree(rootRef.current), highlightKey: node.key, rotatedKeys: [] },
              metrics: [{ label: 'Violation', value: 'LL Case', tone: 'rose' }, { label: 'Pivot', value: node.key }, { label: 'Rotations', value: rotCount }],
            });
            rotCount++;
            const newSub = rightRotate(node);
            return newSub;
          }
          if (bf < -1 && insertedKey > node.right.key) {
            steps.push({
              badge: 'RR VIOLATION',
              tone: 'rose',
              codeLine: [5, 6],
              explanation: `Node <code>${node.key}</code> has <code>BF = ${bf}</code> (right-heavy) and <code>${insertedKey} &gt; ${node.right.key}</code> → <strong>RR Case</strong>! Performing <strong>Single Left Rotation</strong> at <code>${node.key}</code>.`,
              state: { root: cloneTree(rootRef.current), highlightKey: node.key, rotatedKeys: [] },
              metrics: [{ label: 'Violation', value: 'RR Case', tone: 'rose' }, { label: 'Pivot', value: node.key }, { label: 'Rotations', value: rotCount }],
            });
            rotCount++;
            return leftRotate(node);
          }
          if (bf > 1 && insertedKey > node.left.key) {
            steps.push({
              badge: 'LR VIOLATION',
              tone: 'rose',
              codeLine: [7, 8, 9],
              explanation: `Node <code>${node.key}</code> has <code>BF = +${bf}</code> and <code>${insertedKey} &gt; ${node.left.key}</code> → <strong>LR Case</strong>! Double rotation: <strong>Left Rotate(${node.left.key})</strong> then <strong>Right Rotate(${node.key})</strong>.`,
              state: { root: cloneTree(rootRef.current), highlightKey: node.key, rotatedKeys: [] },
              metrics: [{ label: 'Violation', value: 'LR Case', tone: 'rose' }, { label: 'Pivot', value: node.key }, { label: 'Rotations', value: rotCount }],
            });
            rotCount += 2;
            node.left = leftRotate(node.left);
            return rightRotate(node);
          }
          if (bf < -1 && insertedKey < node.right.key) {
            steps.push({
              badge: 'RL VIOLATION',
              tone: 'rose',
              codeLine: [11, 12, 13],
              explanation: `Node <code>${node.key}</code> has <code>BF = ${bf}</code> and <code>${insertedKey} &lt; ${node.right.key}</code> → <strong>RL Case</strong>! Double rotation: <strong>Right Rotate(${node.right.key})</strong> then <strong>Left Rotate(${node.key})</strong>.`,
              state: { root: cloneTree(rootRef.current), highlightKey: node.key, rotatedKeys: [] },
              metrics: [{ label: 'Violation', value: 'RL Case', tone: 'rose' }, { label: 'Pivot', value: node.key }, { label: 'Rotations', value: rotCount }],
            });
            rotCount += 2;
            node.right = rightRotate(node.right);
            return leftRotate(node);
          }
          return node;
        }

        keys.forEach((k, idx) => {
          root = bstInsert(root, k);
          refreshMetrics(root);
          const beforeRot = rotCount;
          steps.push({
            badge: `INSERT ${k}`,
            tone: 'accent',
            codeLine: 2,
            explanation: `BST-inserted <code>${k}</code> and updated node heights &amp; Balance Factors.`,
            state: { root: cloneTree(root), highlightKey: k, rotatedKeys: [] },
            metrics: [
              { label: 'Nodes', value: idx + 1 },
              { label: 'Tree Height', value: h(root), tone: 'accent' },
              { label: 'Rotations', value: rotCount },
            ],
          });

          const ref = { current: root };
          root = rebalance(root, k, ref);
          refreshMetrics(root);

          if (rotCount > beforeRot) {
            steps.push({
              badge: 'BALANCED',
              tone: 'emerald',
              codeLine: 1,
              explanation: `Rotation complete! All nodes now satisfy <code>|BF| ≤ 1</code>. Tree height is <code>${h(root)}</code>.`,
              state: { root: cloneTree(root), highlightKey: null, rotatedKeys: [k] },
              metrics: [
                { label: 'Nodes', value: idx + 1 },
                { label: 'Tree Height', value: h(root), tone: 'emerald' },
                { label: 'Total Rotations', value: rotCount, tone: 'amber' },
              ],
            });
          }
        });

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        stage.innerHTML = `
          <div class="legend-row">
            <span class="legend-item"><span class="legend-dot" style="background:#d97706"></span>Inserted / Pivot</span>
            <span class="legend-item"><span class="legend-dot" style="background:#be123c"></span>Unbalanced (|BF| &gt; 1)</span>
            <span class="legend-item"><span class="legend-dot" style="background:#059669"></span>Post-Rotation Balanced</span>
            <span class="muted">Top-right badge on each node = Balance Factor (h_L − h_R)</span>
          </div>
          ${renderTreeSvg(s.root, { mode: 'avl', highlightKey: s.highlightKey, rotatedKeys: s.rotatedKeys })}
        `;
      }

      presets.forEach((p, idx) => {
        const chip = document.createElement('button');
        chip.className = 'preset-chip' + (idx === 0 ? ' active' : '');
        chip.textContent = p.label;
        chip.addEventListener('click', () => {
          presetWrap.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          inKeys.value = p.keys;
          build(parseNumberList(p.keys));
        });
        presetWrap.appendChild(chip);
      });

      controlsEl.querySelector('#avlRun').addEventListener('click', () => build(parseNumberList(inKeys.value, [30, 20, 10])));
      controlsEl.querySelector('#avlAddBtn').addEventListener('click', () => {
        const v = parseInt(inAdd.value, 10);
        if (Number.isNaN(v)) return;
        const cur = parseNumberList(inKeys.value);
        if (!cur.includes(v)) cur.push(v);
        inKeys.value = cur.join(', ');
        inAdd.value = '';
        build(cur);
      });

      build(parseNumberList(presets[0].keys));
    },
  });

  /* ---------------------------------------------------------
     2. RED-BLACK TREE VISUALIZER (5 PROPERTIES)
     --------------------------------------------------------- */
  registerModule({
    id: 'tree-rb',
    section: 7,
    sectionTitle: 'Transform-and-Conquer',
    title: 'Red-Black Tree & 5 Properties',
    sidebarLabel: 'Red-Black Tree',
    timeComplexity: 'O(log n) Guaranteed',
    spaceComplexity: 'O(n)',
    codeTitle: 'Red-Black Tree Insert Fixup (§7.2)',
    code: [
      '// New node z is always inserted RED',
      'while (z != root && z.parent.color == RED) {',
      '  if (uncle.color == RED) {',
      '    // Case 1: Recolor parent & uncle BLACK, grandparent RED',
      '    parent.color = BLACK; uncle.color = BLACK;',
      '    grandparent.color = RED;  z = grandparent;',
      '  } else {',
      '    // Case 2 & 3: Rotate (LL/RR/LR/RL) + swap colors',
      '    rotateAndRecolor(z, parent, grandparent);',
      '  }',
      '}',
      'root.color = BLACK; // Property 2: Root is always BLACK',
    ],
    notes: `
      <h3>The 5 Red-Black Properties (§7.2)</h3>
      <ol style="padding-left:18px;font-size:13px;color:var(--text-secondary)">
        <li>Every node is either <strong>Red</strong> or <strong>Black</strong>.</li>
        <li>The <strong>root</strong> is always <strong>Black</strong>.</li>
        <li>All <code>NULL</code> leaves are <strong>Black</strong>.</li>
        <li>No <strong>Red</strong> node has a <strong>Red</strong> child (no consecutive reds).</li>
        <li>Every path from a node to descendant <code>NULL</code> leaves has the <strong>same Black-Height</strong>.</li>
      </ol>
      <div class="exam-tip"><strong>AVL vs Red-Black:</strong> AVL is more strictly balanced (faster lookups), while Red-Black requires fewer rotations on insert/delete (at most 2 rotations per insert!).</div>
    `,
    mount(controlsEl, stageEl, api) {
      const presets = [
        { label: 'Classic Sequence', keys: '10, 20, 30, 15, 25, 5, 1, 18' },
        { label: 'Ascending (1..9)', keys: '1, 2, 3, 4, 5, 6, 7, 8, 9' },
        { label: 'Recolor + Rotate Mix', keys: '41, 38, 31, 12, 19, 8' },
      ];

      controlsEl.innerHTML = `
        <div class="ctrl-row"><div class="preset-chips" id="rbPresets"></div></div>
        <div class="ctrl-row">
          <div class="ctrl-group" style="flex:1;min-width:200px;"><label>Insert Sequence (max 15 keys)</label><input type="text" id="rbKeys" value="${presets[0].keys}" /></div>
          <button class="btn btn-primary" id="rbRun">Build RB Tree</button>
        </div>
      `;

      const inKeys = controlsEl.querySelector('#rbKeys');
      const presetWrap = controlsEl.querySelector('#rbPresets');

      function checkRB(root) {
        if (!root) return { p2: true, p4: true, p5: true, bh: 0 };
        const p2 = root.color === 'B';
        let p4 = true;
        let p5 = true;
        function dfs(n) {
          if (!n) return 1; // NULL leaf is Black
          if (n.color === 'R' && ((n.left && n.left.color === 'R') || (n.right && n.right.color === 'R'))) p4 = false;
          const lh = dfs(n.left);
          const rh = dfs(n.right);
          if (lh !== rh) p5 = false;
          return lh + (n.color === 'B' ? 1 : 0);
        }
        const bh = dfs(root);
        return { p2, p4, p5, bh };
      }

      function build(rawKeys) {
        const keys = [...new Set(rawKeys)].slice(0, 15);
        let root = null;
        const steps = [];

        function rotLeft(x) {
          const y = x.right;
          x.right = y.left;
          if (y.left) y.left.parent = x;
          y.parent = x.parent;
          if (!x.parent) root = y;
          else if (x === x.parent.left) x.parent.left = y;
          else x.parent.right = y;
          y.left = x;
          x.parent = y;
        }

        function rotRight(y) {
          const x = y.left;
          y.left = x.right;
          if (x.right) x.right.parent = y;
          x.parent = y.parent;
          if (!y.parent) root = x;
          else if (y === y.parent.right) y.parent.right = x;
          else y.parent.left = x;
          x.right = y;
          y.parent = x;
        }

        function snap(badge, tone, codeLine, explanation, highlightKey) {
          const props = checkRB(root);
          steps.push({
            badge, tone, codeLine, explanation,
            state: { root: cloneTree(root), highlightKey, props },
            metrics: [
              { label: 'Root Black?', value: props.p2 ? 'Yes ✓' : 'No ✗', tone: props.p2 ? 'emerald' : 'rose' },
              { label: 'No Red-Red?', value: props.p4 ? 'Yes ✓' : 'Violation!', tone: props.p4 ? 'emerald' : 'rose' },
              { label: 'Black-Height', value: props.p5 ? `${props.bh} (Valid ✓)` : 'Mismatch!', tone: props.p5 ? 'emerald' : 'rose' },
            ],
          });
        }

        snap('INIT', '', 1, `Empty Red-Black Tree. Ready to insert <code>[${keys.join(', ')}]</code>.`, null);

        for (const k of keys) {
          const z = { key: k, color: 'R', left: null, right: null, parent: null };
          let y = null, x = root;
          while (x) { y = x; x = k < x.key ? x.left : x.right; }
          z.parent = y;
          if (!y) root = z;
          else if (k < y.key) y.left = z;
          else y.right = z;

          snap(`INSERT ${k}`, 'accent', 1, `Inserted <code>${k}</code> as a <strong>RED</strong> leaf node.`, k);

          let cur = z;
          while (cur.parent && cur.parent.color === 'R') {
            const p = cur.parent;
            const g = p.parent;
            if (!g) break;
            if (p === g.left) {
              const u = g.right;
              if (u && u.color === 'R') {
                p.color = 'B'; u.color = 'B'; g.color = 'R';
                snap('RECOLOR', 'amber', [3, 5, 6], `Red-Red at <code>${cur.key}</code> with <strong>RED uncle ${u.key}</strong> → Recolor parent <code>${p.key}</code> &amp; uncle <code>${u.key}</code> BLACK, grandparent <code>${g.key}</code> RED.`, g.key);
                cur = g;
              } else {
                if (cur === p.right) { cur = p; rotLeft(cur); }
                cur.parent.color = 'B';
                cur.parent.parent.color = 'R';
                rotRight(cur.parent.parent);
                snap('ROTATE', 'emerald', [8, 9], `Red-Red with <strong>BLACK/NULL uncle</strong> → Rotated &amp; recolored around grandparent <code>${g.key}</code>.`, cur.parent.key);
              }
            } else {
              const u = g.left;
              if (u && u.color === 'R') {
                p.color = 'B'; u.color = 'B'; g.color = 'R';
                snap('RECOLOR', 'amber', [3, 5, 6], `Red-Red at <code>${cur.key}</code> with <strong>RED uncle ${u.key}</strong> → Recolor parent <code>${p.key}</code> &amp; uncle <code>${u.key}</code> BLACK, grandparent <code>${g.key}</code> RED.`, g.key);
                cur = g;
              } else {
                if (cur === p.left) { cur = p; rotRight(cur); }
                cur.parent.color = 'B';
                cur.parent.parent.color = 'R';
                rotLeft(cur.parent.parent);
                snap('ROTATE', 'emerald', [8, 9], `Red-Red with <strong>BLACK/NULL uncle</strong> → Rotated &amp; recolored around grandparent <code>${g.key}</code>.`, cur.parent.key);
              }
            }
          }
          if (root.color !== 'B') {
            root.color = 'B';
            snap('ROOT BLACK', 'emerald', 12, `Enforced Property 2: Root <code>${root.key}</code> colored <strong>BLACK</strong>. All 5 RB properties hold!`, root.key);
          }
        }

        api.setSteps(steps, render);
      }

      function render(step, stage) {
        const s = step.state;
        const p = s.props;
        stage.innerHTML = `
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
            <span class="tag emerald">1. Red/Black ✓</span>
            <span class="tag ${p.p2 ? 'emerald' : 'rose'}">2. Black Root ${p.p2 ? '✓' : '✗'}</span>
            <span class="tag emerald">3. NULL Leaves Black ✓</span>
            <span class="tag ${p.p4 ? 'emerald' : 'rose'}">4. No Red-Red ${p.p4 ? '✓' : '✗'}</span>
            <span class="tag ${p.p5 ? 'emerald' : 'rose'}">5. Equal Black-Height (${p.bh}) ${p.p5 ? '✓' : '✗'}</span>
          </div>
          ${renderTreeSvg(s.root, { mode: 'rb', highlightKey: s.highlightKey })}
        `;
      }

      presets.forEach((p, idx) => {
        const chip = document.createElement('button');
        chip.className = 'preset-chip' + (idx === 0 ? ' active' : '');
        chip.textContent = p.label;
        chip.addEventListener('click', () => {
          presetWrap.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          inKeys.value = p.keys;
          build(parseNumberList(p.keys));
        });
        presetWrap.appendChild(chip);
      });
      controlsEl.querySelector('#rbRun').addEventListener('click', () => build(parseNumberList(inKeys.value, [10, 20, 30])));
      build(parseNumberList(presets[0].keys));
    },
  });
})();
