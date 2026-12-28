/* =========================================================
   Likely Final Exam Questions — BLM 3021
   Synthesized strictly following the Fall 2026 Syllabus order,
   prioritizing el_yazisi_not (Fall 2025, most recent) +
   Post-Midterm-II topics + professor's explicit exam hints.
   ========================================================= */

(function () {
  const { registerModule, loadModule, escapeHtml } = window.AlgoApp;

  const STORAGE_KEY = 'algostudio_lq_mastered_v1';

  const QUESTIONS = [
    /* =====================================================
       TIER 1: ULTRA-HIGH PROBABILITY (POST-MT2 & PROF HINTS)
       ===================================================== */
    {
      id: 'lq-boyer-moore',
      tier: 1,
      tierLabel: '🔥 Tier 1 · Prof Hint + Post-MT2',
      week: 'Wk 12',
      group: 'wk12',
      qType: 'Trace / Code',
      typeKey: 'trace',
      title: 'Boyer-Moore String Search: Build Shift Table & Trace Skips',
      source: 'el_yazisi_not pp. 29–31 · Syllabus Wk 12 (14.12)',
      why: 'Covered AFTER Midterm II AND professor explicitly stated in el_yazisi_not p. 30: "sınavlarda çok severiz bu konuyu" ("We love this topic in exams").',
      vizId: 'str-boyer-moore',
      flowcharts: ['boyer-moore'],
      prompt: `Given <code>text = "FINDINAHAYSTACKNEEDLE"</code> (N = 21) and <code>pat = "NEEDLE"</code> (M = 6):
        (a) Construct the Bad Character <code>shiftTABLE</code> (rightmost index in pattern, else <code>-1</code>).
        (b) Trace Boyer-Moore step-by-step showing alignment <code>i</code>, mismatch index <code>j</code>, and exact <code>skip</code> formula.
        (c) State Average vs. Worst-case time complexity and compare with Brute Force.`,
      solution: `
        <strong>(a) Bad Character Shift Table for <code>"NEEDLE"</code> (indices 0..5):</strong>
        <pre>N→0, E→5 (rightmost!), D→3, L→4, all other letters → -1</pre>
        <strong>(b) Step-by-Step Trace (compare right-to-left from j = 5):</strong>
        <ol style="padding-left:18px">
          <li><code>i = 0</code> (<code>"FINDIN"</code> vs <code>"NEEDLE"</code>): At <code>j = 5</code>, <code>text[5]='N' ≠ 'E'</code>. <code>'N'</code> is in pattern at index <code>0</code> → <code>skip = j - table['N'] = 5 - 0 = 5</code>.</li>
          <li><code>i = 5</code> (<code>"NAHAYS"</code> vs <code>"NEEDLE"</code>): At <code>j = 5</code>, <code>text[10]='S' ≠ 'E'</code>. <code>'S'</code> not in pattern (<code>-1</code>) → <code>skip = 5 - (-1) = 6</code> (Case 1: <code>j + 1</code>).</li>
          <li><code>i = 11</code> (<code>"TACKNE"</code> vs <code>"NEEDLE"</code>): <code>j = 5</code> matches (<code>'E'=='E'</code>), at <code>j = 4</code> mismatch <code>text[15]='N' ≠ 'L'</code> → <code>skip = 4 - table['N'] = 4 - 0 = 4</code>.</li>
          <li><code>i = 15</code> (<code>"NEEDLE"</code> vs <code>"NEEDLE"</code>): All 6 chars match right-to-left (<code>j = 5..0</code>) → <strong>FOUND at index 15!</strong></li>
        </ol>
        <strong>(c) Complexity:</strong> Boyer-Moore Average <code>O(N / M)</code> (sublinear!), Worst <code>O(N · M)</code>. Brute Force: Best <code>O(M)</code>, Worst <code>(N - M + 1)·M ≈ O(N · M)</code>.
        <div class="exam-tip"><strong>Trap to Avoid:</strong> If <code>j - table[c] ≤ 0</code> (the rightmost occurrence is to the right of <code>j</code>), NEVER move backwards — always enforce <code>if (skip &lt; 1) skip = 1;</code>!</div>
      `,
    },
    {
      id: 'lq-p-np-tree',
      tier: 1,
      tierLabel: '🔥 Tier 1 · Guaranteed Post-MT2',
      week: 'Wk 13',
      group: 'wk13',
      qType: 'Concept / Proof',
      typeKey: 'concept',
      title: 'P, NP, NP-Complete & NP-Hard Classification Decision Tree',
      source: 'el_yazisi_not p. 8 & p. 58 · Syllabus Wk 13 (21.12)',
      why: 'Taught in the final week ("son hafta işledi" on p. 8) and NOT tested on Midterm I or II — virtually guaranteed conceptual question on the Final.',
      vizId: 'complexity-np',
      prompt: `(a) Draw the relationship diagram between <code>P</code>, <code>NP</code>, <code>NP-Complete</code>, and <code>NP-Hard</code> (under <code>P ≠ NP</code>).
        (b) Explain the 2 stages of a Non-Deterministic algorithm (guessing + verification).
        (c) Using the classification flowchart from class, classify: <strong>(1)</strong> Dijkstra's Shortest Path, <strong>(2)</strong> Decision TSP ("Is there a Hamiltonian Circuit of cost ≤ K?"), <strong>(3)</strong> Optimization TSP ("Find the shortest tour"), and <strong>(4)</strong> The Halting Problem.`,
      solution: `
        <strong>(a) Classification Flowchart (el_yazisi_not p. 58):</strong>
        <pre>1. Is it a Decision (Yes/No) problem?
   ├─ NO  → Cannot be NP-Complete! (If Optimization of an NPC problem → NP-Hard)
   └─ YES → 2. Can a candidate solution be VERIFIED in polynomial time?
             ├─ NO  → Not in NP (may still be NP-Hard, e.g., Halting Problem)
             └─ YES → In NP! → 3. Can an NP-Complete problem reduce to it in poly-time?
                                ├─ NO  → NP (or P if solvable in poly-time)
                                └─ YES → NP-Complete (NP ∩ NP-Hard)</pre>
        <strong>(b) Non-Deterministic Algorithm:</strong> Stage 1 (<em>Guessing</em>) generates a random candidate solution; Stage 2 (<em>Verification</em>) checks validity in <strong>polynomial time</strong>.
        <br/><strong>(c) Answers:</strong>
        <ul style="padding-left:18px;margin-top:4px">
          <li><strong>Dijkstra:</strong> <code>P</code> (solvable in <code>O((V+E) log V)</code>, and since <code>P ⊆ NP</code>, also in NP).</li>
          <li><strong>Decision TSP:</strong> <code>NP-Complete</code> (Yes/No question, verifiable in <code>O(V)</code>, proven NP-Hard).</li>
          <li><strong>Optimization TSP:</strong> <code>NP-Hard</code> (NOT in NP because it is an optimization problem, not a Yes/No decision problem).</li>
          <li><strong>Halting Problem:</strong> <code>NP-Hard</code> (undecidable — cannot even be verified in polynomial time).</li>
        </ul>
      `,
    },
    {
      id: 'lq-dijkstra-trace',
      tier: 1,
      tierLabel: '🔥 Tier 1 · Post-MT2 Core',
      week: 'Wk 9',
      group: 'wk9',
      qType: 'Trace / Table',
      typeKey: 'trace',
      title: "Dijkstra's Shortest Path Table Trace (d[], pred[], color[] & PQ)",
      source: 'el_yazisi_not pp. 46–48 · Syllabus Wk 9 (09.12 — after MT2!)',
      why: 'Look at the Fall 2026 schedule dates: Midterm II is 07.12, while Graph Algorithms (Dijkstra & Floyd) is 09.12 — AFTER Midterm II!',
      vizId: 'graph-dijkstra',
      prompt: `Given the weighted directed graph from class with vertices <code>{s, a, b, c, d}</code> and edges:
        <code>s→a(2), s→b(7), a→b(3), a→c(8), a→d(5), b→a(2), b→c(1), c→d(4), d→c(5)</code>:
        (a) Trace Dijkstra's algorithm starting from <code>s</code> showing <code>d[v]</code>, <code>pred[v]</code>, <code>color[v]</code>, and the Min-Heap dequeue order.
        (b) Reconstruct the shortest path from <code>s</code> to <code>d</code> and from <code>s</code> to <code>c</code>.
        (c) Why does Dijkstra fail on negative edge weights, and what is its complexity with a Binary Heap?`,
      solution: `
        <strong>(a) Step-by-Step Table Evolution (el_yazisi_not p. 47):</strong>
        <pre>Init:       d=[s:0, a:∞, b:∞, c:∞, d:∞], pred=[N,N,N,N,N]
Dequeue s:  d=[0, 2, 7, ∞, ∞],   pred=[N, s, s, N, N]   (relax s→a, s→b)
Dequeue a:  d=[0, 2, 5, 10, 7],  pred=[N, s, a, a, a]   (2+3=5&lt;7, 2+8=10, 2+5=7)
Dequeue b:  d=[0, 2, 5, 6, 7],   pred=[N, s, a, b, a]   (5+1=6&lt;10; b→a ignored, a black)
Dequeue c:  d=[0, 2, 5, 6, 7],   pred=[N, s, a, b, a]   (6+4=10 ≥ 7, no update)
Dequeue d:  d=[0, 2, 5, 6, 7]    — ALL BLACK (Done!)</pre>
        <strong>(b) Reconstructed Paths:</strong> <code>s → a → d</code> (cost <strong>7</strong>) and <code>s → a → b → c</code> (cost <strong>6</strong>).
        <br/><strong>(c) Complexity & Negative Weights:</strong> With a Min-Heap: <code>extract-min</code> runs <code>V</code> times and <code>decrease-key</code> at most <code>E</code> times → <code>O((V + E) log V)</code> (worst dense graph: <code>O(V² log V)</code> or <code>O(V²)</code> with array). Greedy choice assumes once a node is finalized (black), no longer path can later decrease its distance — negative weights break that guarantee!
      `,
    },
    {
      id: 'lq-floyd-warshall',
      tier: 1,
      tierLabel: '🔥 Tier 1 · Post-MT2 Core',
      week: 'Wk 9',
      group: 'wk9',
      qType: 'Trace / Table',
      typeKey: 'trace',
      title: "Floyd-Warshall APSP (D₀→D₄) & Warshall's Transitive Closure",
      source: 'el_yazisi_not pp. 49–50 · Syllabus Wk 9 (09.12 — after MT2!)',
      why: 'Explicitly listed on the syllabus under Week 9 (09.12 — after Midterm II) and traced in full detail on el_yazisi_not pp. 49–50.',
      vizId: 'graph-floyd',
      flowcharts: ['floyd-warshall'],
      prompt: `Given the 4-vertex directed weighted graph (<code>a, b, c, d</code>) with initial matrix:
        <code>D₀ = [[0, ∞, 3, ∞], [2, 0, ∞, ∞], [∞, 7, 0, 1], [6, ∞, ∞, 0]]</code>:
        (a) Write the DP recurrence for Floyd-Warshall and compute <code>D₁</code> (via <code>a</code>), <code>D₂</code> (via <code>b</code>), <code>D₃</code> (via <code>c</code>), and <code>D₄</code> (via <code>d</code>).
        (b) Write the Boolean formula for Warshall's Transitive Closure and state the time & space complexity of both.`,
      solution: `
        <strong>(a) Recurrence:</strong> <code>D_k[i][j] = min(D_{k-1}[i][j], D_{k-1}[i][k] + D_{k-1}[k][j])</code>
        <pre>D₁ (via a):  b→c becomes 2+3=5;  d→c becomes 6+3=9
             [[0, ∞, 3, ∞], [2, 0, 5, ∞], [∞, 7, 0, 1], [6, ∞, 9, 0]]
D₂ (via b):  c→a becomes 7+2=9
             [[0, ∞, 3, ∞], [2, 0, 5, ∞], [9, 7, 0, 1], [6, ∞, 9, 0]]
D₃ (via c):  a→b=10, a→d=4; b→d=6; d→b=16
             [[0, 10, 3, 4], [2, 0, 5, 6], [9, 7, 0, 1], [6, 16, 9, 0]]
D₄ (via d):  c→a=min(9,1+6)=7!  b→a stays 2, a→b stays 10
             [[0, 10, 3, 4], [2, 0, 5, 6], [7, 7, 0, 1], [6, 16, 9, 0]]</pre>
        <strong>(b) Warshall's Formula:</strong> <code>R_k[i][j] = R_{k-1}[i][j] ∨ (R_{k-1}[i][k] ∧ R_{k-1}[k][j])</code>.
        <br/><strong>Complexity:</strong> Time <code>O(V³)</code>, Space <code>O(V²)</code>. Outer loop MUST be <code>k</code>!
      `,
    },
    {
      id: 'lq-bnb-knapsack',
      tier: 1,
      tierLabel: '🔥 Tier 1 · Prof Left as Exercise!',
      week: 'Wk 10',
      group: 'wk10',
      qType: 'Trace / Table',
      typeKey: 'trace',
      title: 'Branch-and-Bound 0-1 Knapsack (Upper Bound State-Space Tree)',
      source: 'el_yazisi_not p. 57 ("kalanını kendiniz deneyin!") · Syllabus Wk 10',
      why: 'In el_yazisi_not p. 57, the professor drew the first level and wrote "// kalanını kendiniz deneyin!" ("try the rest yourself") — a classic exam signal!',
      vizId: 'bnb-explorer',
      prompt: `Given capacity <code>W = 10</code> and 4 items already sorted by value-to-weight ratio <code>vᵢ/wᵢ</code>:
        Item 1: (w=4, v=40, r=10), Item 2: (w=7, v=42, r=6), Item 3: (w=5, v=25, r=5), Item 4: (w=3, v=12, r=4).
        Using <code>UB = v + (W - w) · (v_{i+1} / w_{i+1})</code>, construct the Best-First Branch-and-Bound state-space tree, clearly marking pruned branches and the optimal items.`,
      solution: `
        <strong>Best-First Expansion (always expand highest UB):</strong>
        <pre>1. Root (w=0, v=0): UB = 0 + (10-0)*10 = 100
   ├─ with I1    (w=4, v=40): UB = 40 + (10-4)*6 = 76   ← highest UB!
   └─ without I1 (w=0, v=0):  UB = 0  + (10-0)*6 = 60

2. Expand [with I1] on I2 (w=7, v=42):
   ├─ with I2    (w=11 > 10): INFEASIBLE ✂ (Pruned!)
   └─ without I2 (w=4, v=40): UB = 40 + (10-4)*5 = 70   ← highest UB!

3. Expand [I1, ¬I2] on I3 (w=5, v=25):
   ├─ with I3    (w=9, v=65): UB = 65 + (10-9)*4 = 69   ← best feasible v = 65!
   └─ without I3 (w=4, v=40): UB = 40 + (10-4)*4 = 64   (≤ 65 → PRUNED ✂!)

4. Expand [I1, ¬I2, I3] on I4 (w=3, v=12):
   ├─ with I4    (w=12 > 10): INFEASIBLE ✂
   └─ without I4 (w=9, v=65): Leaf v = 65 (Optimal!)

5. Remaining node [without I1] has UB = 60 ≤ 65 → PRUNED ✂!</pre>
        <strong>Optimal Solution:</strong> Take <strong>Item 1 + Item 3</strong> → Weight <code>9/10</code>, Value <strong><code>65</code></strong>.
      `,
    },
    {
      id: 'lq-suffix-quantum',
      tier: 1,
      tierLabel: '🔥 Tier 1 · Post-MT2 Syllabus Specials',
      week: 'Wk 12–13',
      group: 'wk12',
      qType: 'Concept / Trace',
      typeKey: 'concept',
      title: 'String Suffix Array Construction & Quantum Algorithms Basics',
      source: 'Syllabus Wk 12 (String Suffix Array) & Wk 13 (Quantum Algorithms)',
      why: 'Both appear explicitly in the final 2 weeks of the Fall 2026 syllabus right after Midterm II — ideal for short-answer or conceptual points!',
      vizId: 'str-boyer-moore',
      prompt: `(a) Construct the <strong>Suffix Array</strong> for <code>S = "BANANA$"</code> and explain how Binary Search finds a pattern of length <code>M</code> in <code>O(M log N)</code> time.
        (b) Briefly explain the core conceptual idea behind <strong>Quantum Algorithms</strong> (qubit superposition vs. classical bit) and name two famous quantum speedups (Grover's Search & Shor's Factoring).`,
      solution: `
        <strong>(a) Suffix Array for <code>"BANANA$"</code> (indices 0..6):</strong>
        <pre>All suffixes:                Sorted lexicographically:
0: BANANA$                   6: $
1: ANANA$                    5: A$
2: NANA$                     3: ANA$
3: ANA$        ── sort ──▶   1: ANANA$
4: NA$                       0: BANANA$
5: A$                        4: NA$
6: $                         2: NANA$

Suffix Array SA = [6, 5, 3, 1, 0, 4, 2]</pre>
        Because every substring is a prefix of some suffix, searching for pattern <code>P</code> (length <code>M</code>) is just <strong>Binary Search</strong> on the sorted Suffix Array: <code>O(log N)</code> probes × <code>O(M)</code> string comparison = <strong><code>O(M log N)</code></strong>!
        <br/><strong>(b) Quantum Algorithms Concepts:</strong>
        <ul style="padding-left:18px;margin-top:4px">
          <li><strong>Qubit & Superposition:</strong> Unlike a classical bit (0 or 1), a qubit exists in a linear combination <code>α|0⟩ + β|1⟩</code> (with <code>|α|² + |β|² = 1</code>), enabling quantum interference/parallelism.</li>
          <li><strong>Grover's Algorithm:</strong> Unstructured database search in <code>O(√N)</code> instead of classical <code>O(N)</code>.</li>
          <li><strong>Shor's Algorithm:</strong> Integer factorization in polynomial time <code>O((log N)³)</code> (exponential speedup over best known classical algorithms — impacts RSA cryptography).</li>
        </ul>
      `,
    },

    /* =====================================================
       TIER 2: HIGH PROBABILITY (LATE-SEMESTER CORE & LABS)
       ===================================================== */
    {
      id: 'lq-avl-rotations',
      tier: 2,
      tierLabel: '⭐ Tier 2 · High Yield',
      week: 'Wk 7',
      group: 'wk7',
      qType: 'Trace / Code',
      typeKey: 'trace',
      title: 'AVL Tree Construction (All 4 Rotations) + rightRotate() C Code',
      source: 'el_yazisi_not pp. 16–19 · Syllabus Wk 7 (30.11)',
      why: 'Covered in depth right around Midterm II (30.11 & Lab V), with exact C code for rightRotate() and two full step-by-step sequences in el_yazisi_not.',
      vizId: 'tree-avl',
      prompt: `(a) Insert <code>5, 6, 8, 3, 2, 4, 7</code> into an initially empty AVL Tree. Show the Balance Factor <code>BF = h(L) - h(R)</code> after each insertion and name every rotation (L, R, LR, RL).
        (b) Write the C function <code>struct Node* rightRotate(struct Node *y)</code> including height updates.`,
      solution: `
        <strong>(a) Step-by-Step Rotation Triggers (el_yazisi_not p. 17):</strong>
        <ol style="padding-left:18px">
          <li>Insert <code>5, 6, 8</code> → Node <code>5</code> gets <code>BF = -2</code> (RR) → <strong>Left Rotation L(5)</strong>. Root becomes <code>6</code> (children <code>5, 8</code>).</li>
          <li>Insert <code>3, 2</code> → Node <code>5</code> gets <code>BF = +2</code> (LL) → <strong>Right Rotation R(5)</strong>. Left subtree becomes <code>3 (2, 5)</code>.</li>
          <li>Insert <code>4</code> → Root <code>6</code> gets <code>BF = +2</code>, left child <code>3</code> has <code>BF = -1</code> (LR) → <strong>LR Rotation: L(3) then R(6)</strong>! Root becomes <code>5</code>.</li>
          <li>Insert <code>7</code> → Node <code>6</code> gets <code>BF = -2</code>, right child <code>8</code> has <code>BF = +1</code> (RL) → <strong>RL Rotation: R(8) then L(6)</strong>! Right subtree becomes <code>7 (6, 8)</code>.</li>
        </ol>
        <strong>(b) C Implementation (el_yazisi_not p. 18):</strong>
        <pre>struct Node* rightRotate(struct Node *y) {
    struct Node *x = y->left;
    struct Node *T2 = x->right;
    x->right = y;
    y->left = T2;
    y->height = 1 + max(getHeight(y->left), getHeight(y->right));
    x->height = 1 + max(getHeight(x->left), getHeight(x->right));
    return x;
}</pre>
      `,
    },
    {
      id: 'lq-rbt-properties',
      tier: 2,
      tierLabel: '⭐ Tier 2 · High Yield',
      week: 'Wk 7',
      group: 'wk7',
      qType: 'Concept / Proof',
      typeKey: 'concept',
      title: 'Red-Black Tree: 5 Properties & AVL vs. Red-Black Trade-Off',
      source: 'el_yazisi_not p. 16 & p. 25 · Syllabus Wk 7',
      why: 'Classic short-answer conceptual question explicitly boxed in el_yazisi_not p. 25 and the study guide.',
      vizId: 'tree-rb',
      prompt: `(a) State all <strong>5 properties</strong> that define a valid Red-Black Tree.
        (b) When should you prefer an <strong>AVL Tree</strong> over a <strong>Red-Black Tree</strong> (and vice versa)?`,
      solution: `
        <strong>(a) The 5 Red-Black Tree Properties:</strong>
        <ol style="padding-left:18px">
          <li>Every node is either <strong>RED</strong> or <strong>BLACK</strong>.</li>
          <li>The <strong>root</strong> is always <strong>BLACK</strong>.</li>
          <li>All <code>NULL</code> (leaf) nodes are considered <strong>BLACK</strong>.</li>
          <li>A <strong>RED</strong> node cannot have a <strong>RED</strong> child (no two consecutive reds).</li>
          <li>Every path from a given node to any of its descendant <code>NULL</code> leaves contains the <strong>same number of BLACK nodes</strong> (equal black-height).</li>
        </ol>
        <strong>(b) Trade-Off (el_yazisi_not p. 16):</strong>
        <ul style="padding-left:18px;margin-top:4px">
          <li>Use <strong>AVL Trees</strong> when <em>searches are MORE frequent than insertions and deletions</em> (stricter balance → slightly shorter height → faster lookups).</li>
          <li>Use <strong>Red-Black Trees</strong> when insertions/deletions are frequent (fewer rotations needed to rebalance — at most 2 rotations per insert!).</li>
        </ul>
      `,
    },
    {
      id: 'lq-bnb-assignment',
      tier: 2,
      tierLabel: '⭐ Tier 2 · High Yield',
      week: 'Wk 10',
      group: 'wk10',
      qType: 'Trace / Table',
      typeKey: 'trace',
      title: 'Branch-and-Bound: 4×4 Assignment Problem (Lower Bound Tree)',
      source: 'el_yazisi_not pp. 55–56 · Syllabus Wk 10 (Explicitly listed!)',
      why: 'Named directly in the Fall 2026 syllabus ("State-Space Tree, n-Queen Problem, Assignment Problem") and worked across two full pages in BOTH sets of notes.',
      vizId: 'bnb-explorer',
      prompt: `Assign 4 people (<code>a, b, c, d</code>) to 4 jobs (<code>J1..J4</code>) to minimize total cost given:
        <code>C = [[9, 2, 7, 8], [6, 4, 3, 7], [5, 8, 1, 8], [7, 6, 9, 4]]</code>.
        Calculate the root Lower Bound (LB), draw the Best-First State-Space Tree, and explain why remaining branches are pruned once a leaf with cost 13 is found.`,
      solution: `
        <strong>State-Space Tree Trace (el_yazisi_not p. 56):</strong>
        <pre>Root LB = min(row a)+min(row b)+min(row c)+min(row d) = 2 + 3 + 1 + 4 = 10

Level 1 (branch on person a):
  a←J1: 9 + 3 + 1 + 4 = 17
  a←J2: 2 + 3 + 1 + 4 = 10  ← smallest LB! Expand this node.
  a←J3: 7 + 4 + 5 + 4 = 20
  a←J4: 8 + 3 + 1 + 6 = 18

Level 2 (from a←J2, branch on person b):
  b←J1: 2 + 6 + 1 + 4 = 13  ← smallest LB! Expand this node.
  b←J3: 2 + 3 + 5 + 4 = 14
  b←J4: 2 + 7 + 1 + 7 = 17

Level 3 (from a←J2, b←J1, branch on person c):
  c←J3 (d←J4): 2 + 6 + 1 + 4 = 13  ← COMPLETE SOLUTION (cost = 13)!
  c←J4 (d←J3): 2 + 6 + 8 + 9 = 25</pre>
        <strong>Pruning:</strong> Every remaining unexpanded node in the PQ has <code>LB ≥ 14 &gt; 13</code> — it is mathematically impossible for them to beat 13, so all are pruned! Optimal: <strong><code>a→J2, b→J1, c→J3, d→J4</code> (Cost = 13)</strong>.
      `,
    },
    {
      id: 'lq-nqueens',
      tier: 2,
      tierLabel: '⭐ Tier 2 · High Yield',
      week: 'Wk 10',
      group: 'wk10',
      qType: 'Code / Trace',
      typeKey: 'code',
      title: 'N-Queens Backtracking: 1D Array, Diagonal Check & C Code',
      source: 'el_yazisi_not pp. 51–54 · Syllabus Wk 10 & Lab VII',
      why: 'Explicitly listed on the syllabus (Wk 10 + Lab VII Backtracking) with full C code for Backtrack() and isSafe() on pp. 53–54.',
      vizId: 'bt-nqueens',
      prompt: `(a) Why don't we need a 2D matrix to represent the N-Queens board? How is a diagonal conflict between <code>(i, queen[i])</code> and <code>(row, col)</code> checked in O(1)?
        (b) Write <code>isSafe(row, col)</code> and <code>Backtrack(row)</code> in C/pseudocode.
        (c) Trace the first valid solution for <code>N = 4</code>.`,
      solution: `
        <strong>(a) 1D Array & Diagonal Formula:</strong> Since each row holds exactly 1 queen, store <code>queen[row] = col</code>. Two queens share a diagonal iff <code>|i - row| == |queen[i] - col|</code> (and same column iff <code>queen[i] == col</code>).
        <br/><strong>(b) Code (el_yazisi_not pp. 53–54):</strong>
        <pre>int isSafe(int queen[], int row, int col) {
    for (int i = 0; i &lt; row; i++)
        if (queen[i] == col || abs(queen[i] - col) == abs(i - row))
            return 0;
    return 1;
}
void Backtrack(int queen[], int row, int N) {
    if (row == N) { print(queen); return; }
    for (int col = 0; col &lt; N; col++) {
        if (isSafe(queen, row, col)) {
            queen[row] = col;
            Backtrack(queen, row + 1, N);
            queen[row] = -1; // undo choice
        }
    }
}</pre>
        <strong>(c) N = 4 First Solution:</strong> Trying <code>(0,0)</code> hits dead ends at rows 2 & 3 → backtracks to <code>(0,1)</code> → <code>(1,3)</code> → <code>(2,0)</code> → <code>(3,2)</code> → <strong><code>queen = [1, 3, 0, 2]</code></strong>!
      `,
    },
    {
      id: 'lq-subset-hamilton',
      tier: 2,
      tierLabel: '⭐ Tier 2 · High Yield',
      week: 'Wk 10',
      group: 'wk10',
      qType: 'Trace / Table',
      typeKey: 'trace',
      title: 'Backtracking State-Space Trees: Subset Sum & Hamiltonian Circuit',
      source: 'el_yazisi_not pp. 54–55 · PDF 1 p. 46',
      why: 'Both state-space trees are drawn step-by-step in el_yazisi_not pp. 54–55 (plus professor side-note "also check: 3 coloring problem").',
      vizId: 'bt-nqueens',
      prompt: `(a) Draw the pruned State-Space Tree for <strong>Subset Sum</strong> with sorted set <code>S = {3, 5, 6, 7}</code> and target <code>d = 15</code>. What are the two pruning rules when <code>S</code> is sorted ascending?
        (b) Define the <strong>Hamiltonian Circuit</strong> problem and explain how backtracking prunes dead ends.`,
      solution: `
        <strong>(a) Subset Sum Pruning Rules (when S is sorted ascending):</strong>
        Let <code>s</code> = current sum, <code>s'</code> = sum of remaining unselected elements. Prune a node if:
        <pre>1. s + s_{i+1} &gt; d   (even adding the smallest remaining item exceeds d)
2. s + s' &lt; d        (even taking ALL remaining items cannot reach d)</pre>
        For <code>S = {3, 5, 6, 7}, d = 15</code>:
        <ul style="padding-left:18px">
          <li><code>0 → +3 (3) → +5 (8) → +6 (14)</code>: <code>14 + 7 = 21 &gt; 15</code> (prune!)</li>
          <li>Backtrack to <code>8 → skip 6 (8) → +7 (15)</code> → <strong>SOLUTION: <code>{3, 5, 7}</code>!</strong></li>
          <li>Right branch <code>skip 3 (0)</code>: max remaining is <code>5+6+7=18</code>, only subset reaching 15? None (<code>5+6=11, 5+7=12, 6+7=13</code>).</li>
        </ul>
        <strong>(b) Hamiltonian Circuit:</strong> Does there exist a cycle visiting every vertex in <code>G(V, E)</code> <em>exact ONCE</em> and returning to the start? Backtracking builds a path via DFS and prunes whenever a neighbor is already visited (unless it's the start vertex at depth <code>|V|</code>) or has no unvisited neighbors.
      `,
    },
    {
      id: 'lq-topo-dfs-bfs',
      tier: 2,
      tierLabel: '⭐ Tier 2 · High Yield',
      week: 'Wk 9',
      group: 'wk9',
      qType: 'Trace / Concept',
      typeKey: 'trace',
      title: "Topological Sort (Kahn's Queue vs. DFS Reverse Order) & DFS vs. BFS",
      source: 'el_yazisi_not pp. 12–14 · PDF 1 pp. 42–45',
      why: 'Full comparison table (DFS vs BFS) and BOTH topological sort algorithms (Indegree Queue + DFS Reverse Finish Order) are carefully traced in the notes.',
      vizId: 'graph-traversal',
      prompt: `(a) What condition must a graph satisfy to have a Topological Sort? Show how <strong>Kahn's Algorithm (Source Removal)</strong> runs in <code>O(|V| + |E|)</code> and detects cycles.
        (b) Compare <strong>DFS</strong> vs. <strong>BFS</strong> across: Data Structure, Edge Types produced, and Time Complexity (Adjacency Matrix vs. Adjacency List).`,
      solution: `
        <strong>(a) Topological Sort (el_yazisi_not pp. 12–14):</strong>
        <ul style="padding-left:18px">
          <li>Graph MUST be a <strong>DAG (Directed Acyclic Graph)</strong>. Topological order is NOT necessarily unique!</li>
          <li><strong>Kahn's Algorithm:</strong> (1) Compute <code>indegree[]</code> in <code>O(|E|)</code>; (2) Enqueue all vertices with <code>indegree == 0</code> in <code>O(|V|)</code>; (3) Dequeue <code>u</code>, output <code>u</code>, decrement neighbors' indegrees and enqueue any reaching 0. Total: <strong><code>O(|V| + |E|)</code></strong>. If fewer than <code>|V|</code> vertices are output → <strong>Graph contains a cycle!</strong></li>
          <li><strong>DFS Method:</strong> Run DFS and output vertices in <strong>reverse order of completion (finish times)</strong>.</li>
        </ul>
        <strong>(b) DFS vs. BFS Table (PDF 1 p. 45):</strong>
        <pre>Property       | DFS                  | BFS
---------------+----------------------+---------------------
Data Structure | Stack (or Recursion) | Queue (FIFO)
Edge Types     | Tree Edge, Back Edge | Tree Edge, Cross Edge
Adj. Matrix    | Θ(|V|²)              | Θ(|V|²)
Adj. List      | Θ(|V| + |E|)         | Θ(|V| + |E|)
Key Use        | Cycles, Topo Sort    | Unweighted Shortest Path</pre>
      `,
    },

    /* =====================================================
       TIER 3: CUMULATIVE FINAL STAPLES (DP, HASHING, AMORTIZED, ANALYSIS)
       ===================================================== */
    {
      id: 'lq-dp-knapsack',
      tier: 3,
      tierLabel: '📘 Tier 3 · Cumulative DP',
      week: 'Wk 3',
      group: 'wk34',
      qType: 'Trace / Table',
      typeKey: 'trace',
      title: '0-1 Knapsack DP Table & Solution Reconstruction (Backtracking)',
      source: 'el_yazisi_not pp. 24–25 · Midterm 1 Q2 · Syllabus Wk 3',
      why: 'Core DP staple covered in both notes and Midterm 1; finals frequently combine table filling with item reconstruction.',
      vizId: 'dp-knapsack',
      flowcharts: ['dp-knapsack-fc'],
      prompt: `Solve the 0-1 Knapsack problem for <code>W = 5</code> with items:
        <code>I1(w=2, v=12), I2(w=1, v=10), I3(w=3, v=20), I4(w=2, v=15)</code>.
        (a) Write the recurrence relation and base cases.
        (b) Fill the DP table <code>P[0..4][0..5]</code> and backtrack from <code>P[4][5]</code> to find which items are taken.`,
      solution: `
        <strong>(a) Recurrence:</strong> <code>P[0][w]=0, P[i][0]=0</code>; if <code>wᵢ &gt; w</code> then <code>P[i][w] = P[i-1][w]</code>, else <code>max(P[i-1][w], vᵢ + P[i-1][w - wᵢ])</code>. Complexity: <code>O(n·W)</code> vs Brute Force <code>O(2ⁿ)</code>.
        <br/><strong>(b) DP Table (el_yazisi_not p. 24):</strong>
        <pre>i \ w | 0  1   2   3   4   5
------+---------------------
0     | 0  0   0   0   0   0
1(2,12)| 0  0  12  12  12  12
2(1,10)| 0 10  12  22  22  22
3(3,20)| 0 10  12  22  30  32
4(2,15)| 0 10  15  25  30 [37]</pre>
        <strong>Backtracking from P[4][5] = 37:</strong>
        <code>P[4][5](37) ≠ P[3][5](32)</code> → <strong>Take I4</strong> (w→3); <code>P[3][3](22) == P[2][3](22)</code> → Skip I3; <code>P[2][3](22) ≠ P[1][3](12)</code> → <strong>Take I2</strong> (w→2); <code>P[1][2](12) ≠ P[0][2](0)</code> → <strong>Take I1</strong> (w→0).
        <br/><strong>Selected: Items 1, 2, 4</strong> (Weight = 2+1+2 = 5, Value = <strong>37</strong>).
      `,
    },
    {
      id: 'lq-dp-robot-coin',
      tier: 3,
      tierLabel: '📘 Tier 3 · Syllabus Wk 3 Special',
      week: 'Wk 3',
      group: 'wk34',
      qType: 'Trace / Math',
      typeKey: 'trace',
      title: 'Robot Coin Collection & Minimum Coin Change DP',
      source: 'Syllabus Wk 3 (RobotCoin Collection) · el_yazisi_not p. 23',
      why: 'RobotCoin Collection is explicitly named on the Fall 2026 Syllabus Week 3, and Minimum Coin Change ({1,2,5}, A=11) is traced in el_yazisi_not p. 23.',
      vizId: 'dp-coin-change',
      prompt: `(a) <strong>Robot Coin Collection:</strong> A robot starts at top-left <code>(1,1)</code> of an <code>n × m</code> grid containing coins <code>c[i][j] ∈ {0,1}</code> and can only move <strong>right</strong> or <strong>down</strong>. Write the DP recurrence <code>F[i][j]</code> and time/space complexity.
        (b) <strong>Minimum Coin Change:</strong> Given coins <code>C = {1, 2, 5}</code> and target <code>A = 11</code>, write the recurrence for <code>dp[x]</code> and show why Greedy fails on <code>{1, 3, 4}, A = 6</code>.`,
      solution: `
        <strong>(a) Robot Coin Collection DP:</strong>
        <pre>Base Cases:
  F[1][1] = c[1][1]
  F[1][j] = F[1][j-1] + c[1][j]   (top row: can only come from left)
  F[i][1] = F[i-1][1] + c[i][1]   (left col: can only come from above)

Recurrence (i ≥ 2, j ≥ 2):
  F[i][j] = max(F[i-1][j], F[i][j-1]) + c[i][j]

Complexity: Time O(n · m), Space O(n · m)</pre>
        <strong>(b) Minimum Coin Change (el_yazisi_not p. 23):</strong>
        <code>dp[0] = 0</code>, <code>dp[x] = min_{c ∈ C, x-c ≥ 0}(1 + dp[x - c])</code>, Time <code>O(A · |C|)</code>.
        For <code>{1, 2, 5}, A=11</code> → <code>dp[11] = 3</code> (<code>5+5+1</code>).
        On <code>{1, 3, 4}, A=6</code>: Greedy picks <code>4+1+1</code> (3 coins), while DP finds optimal <code>3+3</code> (2 coins)!
      `,
    },
    {
      id: 'lq-dp-edit-lcs',
      tier: 3,
      tierLabel: '📘 Tier 3 · Tagged "sınav sorusu"',
      week: 'Wk 4',
      group: 'wk34',
      qType: 'Trace / Table',
      typeKey: 'trace',
      title: 'Edit Distance (MATHS → ARTS) & Longest Common Subsequence (LCS)',
      source: 'el_yazisi_not pp. 26–28 · PDF 1 p. 35 ("sınav sorusu") · Syllabus Wk 4',
      why: 'Both are explicitly listed in Syllabus Week 4, and PDF 1 p. 35 literally wrote "? sınav sorusu" next to the LCS recurrence!',
      vizId: 'dp-edit-distance',
      prompt: `(a) Compute the <strong>Edit Distance</strong> table transforming <code>X = "MATHS"</code> into <code>Y = "ARTS"</code> (Insert/Delete/Replace = 1, Match = 0) and backtrack one optimal alignment.
        (b) Write the <strong>LCS</strong> recurrence and find the LCS length and ALL valid LCS strings for <code>X = "BACDB"</code> and <code>Y = "BDCB"</code>.`,
      solution: `
        <strong>(a) Edit Distance <code>MATHS → ARTS</code> (el_yazisi_not p. 27):</strong>
        <pre>    ∅ A R T S
∅ | 0 1 2 3 4
M | 1 1 2 3 4
A | 2 1 2 3 4
T | 3 2 2 2 3
H | 4 3 3 3 3
S | 5 4 4 4 [3]</pre>
        Minimum Edit Distance = <strong>3</strong>! Example alignments: <code>M A T H S / - A R T S</code> (Del M, Rep T→R... wait: Del M, Ins R, Del H → <code>MA_THS / -ART_S</code>: Del M, Ins R, Del H = 3 edits).
        <br/><strong>(b) LCS Recurrence & Trace (el_yazisi_not p. 28):</strong>
        <code>LCS[i][j] = LCS[i-1][j-1] + 1</code> if <code>X[i]==Y[j]</code>, else <code>max(LCS[i-1][j], LCS[i][j-1])</code>.
        For <code>BACDB</code> & <code>BDCB</code>: <code>LCS[5][4] = 3</code>. Remember <strong>LCS is NOT unique</strong>: both <code>"BCB"</code> and <code>"BDB"</code> have length 3! Complexity: <code>O(n · m)</code>.
      `,
    },
    {
      id: 'lq-dp-mcm-wis',
      tier: 3,
      tierLabel: '📘 Tier 3 · Uygulama 2 Favorites',
      week: 'Wk 4',
      group: 'wk34',
      qType: 'Trace / Table',
      typeKey: 'trace',
      title: 'Matrix Chain Multiplication (M & S Tables) & Weighted Interval Scheduling',
      source: 'el_yazisi_not Uygulama 2 pp. 32–35',
      why: 'Full Uygulama 2 in Fall 2025 was dedicated to Matrix Chain Multiplication (5×4, 4×6, 6×2, 2×7) and Weighted Interval Scheduling.',
      vizId: 'dp-matrix-chain',
      prompt: `(a) Given 4 matrices <code>A₁(5×4), A₂(4×6), A₃(6×2), A₄(2×7)</code> (so <code>d = [5, 4, 6, 2, 7]</code>), compute cost table <code>M[i][j]</code> and split table <code>S[i][j]</code>. Write the optimal parenthesization and complexity.
        (b) Write the DP recurrence for <strong>Weighted Interval Scheduling</strong> (jobs sorted by finish time, where <code>q(j)</code> is the rightmost non-overlapping job before <code>j</code>).`,
      solution: `
        <strong>(a) Matrix Chain Multiplication (el_yazisi_not pp. 33–34):</strong>
        <pre>Length 2:
  M[1][2] = 5·4·6 = 120 (k=1)
  M[2][3] = 4·6·2 = 48  (k=2)
  M[3][4] = 6·2·7 = 84  (k=3)
Length 3:
  M[1][3] = min(0+48+5·4·2 = 88, 120+0+5·6·2 = 180) = 88  (k=1)
  M[2][4] = min(0+84+4·6·7 = 252, 48+0+4·2·7 = 104) = 104 (k=3)
Length 4:
  M[1][4] = min(0+104+5·4·7 = 244, 120+84+5·6·7 = 414, 88+0+5·2·7 = 158) = 158 (k=3)</pre>
        Optimal Cost = <strong>158</strong>; Parenthesization: <code>((A₁(A₂A₃))A₄)</code>. Complexity: <code>O(n³)</code>.
        <br/><strong>(b) Weighted Interval Scheduling (p. 35):</strong>
        <code>MP[0] = 0</code>; <code>MP[j] = max(MP[j-1], w(j) + MP[q(j)])</code>.
      `,
    },
    {
      id: 'lq-hash-double-rehash',
      tier: 3,
      tierLabel: '📘 Tier 3 · Cumulative Hashing',
      week: 'Wk 5–6',
      group: 'wk56',
      qType: 'Trace / Math',
      typeKey: 'trace',
      title: 'Double Hashing, Rehashing, Robin Hood & Tombstone Deletion',
      source: 'el_yazisi_not pp. 38–43 · Midterm 1 Q1 & Q4 · Syllabus Wk 5–6',
      why: 'Hashing spans TWO full syllabus weeks (Wk 5 & Wk 6) plus Lab III; prime sizing, tombstones, and probe formulas are perennial favorites.',
      vizId: 'hash-open',
      flowcharts: ['robin-hood'],
      prompt: `(a) With <code>m = 13</code>, <code>h₁(k) = k mod 13</code>, <code>h₂(k) = k mod 11</code> (or <code>1 + (k mod 11)</code>), insert <code>14, 27, 40</code> using Double Hashing. Why does Double Hashing solve Linear Probing's clustering?
        (b) Why can't we simply set a deleted slot to <code>NULL</code> in Open Addressing?
        (c) If a table of size <code>m = 5</code> needs rehashing, what is the new size <code>m_new</code>? And what are the expected probe counts at load factor <code>α = 0.5</code>?`,
      solution: `
        <strong>(a) Double Hashing Trace (el_yazisi_not p. 40):</strong>
        <ul style="padding-left:18px">
          <li><code>14</code>: <code>14 % 13 = 1</code> → <code>Table[1] = 14</code>.</li>
          <li><code>27</code>: <code>27 % 13 = 1</code> (collision!), <code>h₂(27) = 27 % 11 = 5</code> → <code>(1 + 1·5) % 13 = 6</code> → <code>Table[6] = 27</code>.</li>
          <li><code>40</code>: <code>40 % 13 = 1</code> (collision!), <code>h₂(40) = 40 % 11 = 7</code> → <code>(1 + 1·7) % 13 = 8</code> → <code>Table[8] = 40</code>.</li>
        </ul>
        Double Hashing gives each colliding key a different step size <code>h₂(k)</code>, breaking up primary & secondary clusters!
        <br/><strong>(b) Deletion Problem (p. 43):</strong> Setting a slot to <code>NULL</code> breaks search probe chains for keys that were displaced past that slot — searches stop early and falsely report "not found"! Solution: mark with a <code>DELETED</code> tombstone flag.
        <br/><strong>(c) Rehashing & Expected Probes:</strong> New size = smallest prime <code>≥ 2·m</code> → for <code>m=5</code>, <code>m_new = 11</code>. At <code>α = 0.5</code>: Unsuccessful = <code>1/(1-0.5) = 2.0</code>; Successful (LP) = <code>½(1 + 1/(1-0.5)) = 1.5</code>; Chaining = <code>1 + α = 1.5</code>.
      `,
    },
    {
      id: 'lq-hash-horner-universal',
      tier: 3,
      tierLabel: '📘 Tier 3 · Cumulative Hashing',
      week: 'Wk 5–6',
      group: 'wk56',
      qType: 'Code / Math',
      typeKey: 'code',
      title: "Horner's String Hash, Multiplication Method, Universal Hashing & LP Flowchart",
      source: 'el_yazisi_not pp. 37, 39, 45 · PDF 1 p. 40 Q6',
      why: 'Universal Hashing is explicitly listed in Syllabus Week 6, and Linear Probing insert/duplicate flowcharts appear in BOTH sets of notes!',
      vizId: 'hash-chaining',
      flowcharts: ['linear-probing'],
      prompt: `(a) Why do <code>"berna"</code> and <code>"ernab"</code> collide with naive ASCII summation? Write Horner's method with <code>R = 31</code>.
        (b) Compute <code>h_{3,4}(8)</code> for Universal Hashing <code>h_{a,b}(k) = ((a·k + b) mod p) mod m</code> with <code>p = 17, m = 7</code>. Why is Universal Hashing used?
        (c) Trace the key condition in a Linear Probing insertion loop that prevents infinite loops AND detects duplicates.`,
      solution: `
        <strong>(a) Horner's Method (el_yazisi_not p. 37):</strong>
        Naive sum ignores character positions (anagrams produce identical sums). Horner multiplies by prime <code>R = 31</code> each step:
        <pre>int key = 0;
for (int i = 0; i &lt; strlen(str); i++)
    key = 31 * key + (str[i] - 'a' + 1);</pre>
        <strong>(b) Universal Hashing (p. 45):</strong>
        <code>h_{3,4}(8) = ((3·8 + 4) mod 17) mod 7 = (28 mod 17) mod 7 = 11 mod 7 = <strong>4</strong></code>.
        Choosing <code>a, b</code> randomly at runtime defeats adversarial worst-case inputs (like keys <code>m, 2m, 3m...</code> that all collide under a fixed hash function).
        <br/><strong>(c) Linear Probing Duplicate-Safe Loop (el_yazisi_not p. 39):</strong>
        <pre>while (i &lt; m &amp;&amp; hash[adr] != NULL &amp;&amp; hash[adr] != key) {
    i++;
    adr = (adr + 1) % m;
}
// After loop: if (i == m) table full; else if (hash[adr] == key) duplicate!; else insert!</pre>
      `,
    },
    {
      id: 'lq-amortized-3methods',
      tier: 3,
      tierLabel: '📘 Tier 3 · Cumulative Amortized',
      week: 'Wk 2',
      group: 'wk1_2',
      qType: 'Math / Concept',
      typeKey: 'math',
      title: 'Amortized Analysis: k-Bit Counter, Dynamic Array & Multipop Stack',
      source: 'el_yazisi_not pp. 2–6 · Midterm 1 Q3 · Syllabus Wk 2',
      why: 'Amortized Analysis has its own full syllabus week (Wk 2) and is heavily emphasized with 5 pages in el_yazisi_not.',
      vizId: 'binary-counter',
      prompt: `(a) Explain why <strong>Amortized Analysis ≠ Average-Case Analysis</strong>.
        (b) Prove that <code>n</code> increments on a <code>k</code>-bit binary counter take <code>O(n)</code> total time (<code>O(1)</code> amortized per increment) using BOTH the Aggregate and Accounting methods.
        (c) Prove that a sequence of <code>n</code> stack operations (<code>PUSH</code>, <code>POP</code>, <code>MULTIPOP(S, k)</code>) costs <code>O(1)</code> amortized per operation.`,
      solution: `
        <strong>(a) Key Distinction (el_yazisi_not p. 4):</strong> Average-case uses <em>probability</em> over random inputs. Amortized analysis is a <strong>worst-case guarantee</strong> averaging the total cost over ANY sequence of <code>n</code> operations.
        <br/><strong>(b) k-bit Binary Counter (pp. 4–6):</strong>
        <ul style="padding-left:18px">
          <li><strong>Aggregate:</strong> Bit <code>j</code> flips <code>⌊n / 2ʲ⌋</code> times → Total flips <code>≤ ∑ n/2ʲ &lt; 2n</code> → Amortized <code>2n / n = 2 ∈ O(1)</code> (much tighter than naive worst-case <code>O(n log n)</code>!).</li>
          <li><strong>Accounting:</strong> Charge <strong>2 coins</strong> per increment: 1 coin pays for setting the single <code>0→1</code> bit, and 1 coin stays stored on that <code>1</code>-bit to pay for its future <code>1→0</code> reset! Credit never drops below 0.</li>
        </ul>
        <strong>(c) Augmented Stack (p. 5):</strong> Every item can be popped at most once per push. Over <code>n</code> operations, total pushes <code>≤ n</code> and total pops (including inside <code>MULTIPOP</code>) <code>≤ #pushes ≤ n</code> → Total cost <code>≤ 2n</code> → <strong><code>O(1)</code> amortized</strong>.
      `,
    },
    {
      id: 'lq-recurrences-master',
      tier: 3,
      tierLabel: '📘 Tier 3 · Cumulative Analysis',
      week: 'Wk 1',
      group: 'wk1_2',
      qType: 'Math / Proof',
      typeKey: 'math',
      title: 'Backward Substitution, Master Theorem & When Master Theorem Fails',
      source: 'el_yazisi_not pp. 9–11, 15 · Syllabus Wk 1',
      why: 'Recurrence Relations, Backward Substitution, and Master Theorem are explicitly listed in Syllabus Week 1c.',
      vizId: 'master-theorem',
      prompt: `(a) Solve <code>T(n) = 2T(n/2) + n</code> (<code>T(1) = 1</code>) using BOTH <strong>Backward Substitution</strong> (let <code>n = 2ⁱ</code>) and the <strong>Master Theorem</strong>.
        (b) Solve <code>A(n) = 2A(n/2) + 1</code> and <code>C(n) = C(n/2) + 1</code>.
        (c) Give examples of recurrences where the Master Theorem <strong>CANNOT</strong> be applied.`,
      solution: `
        <strong>(a) Merge Sort <code>T(n) = 2T(n/2) + n</code> (el_yazisi_not p. 11):</strong>
        <pre>Backward Substitution:
  T(n) = 2[2T(n/4) + n/2] + n = 4T(n/4) + 2n
       = 2ⁱ T(n / 2ⁱ) + i · n
  Set n = 2ⁱ ⇒ i = log₂n:
  T(n) = n · T(1) + n log₂n = n + n log₂n ∈ Θ(n log n)

Master Theorem: a = 2, b = 2, d = 1 → a = bᵈ (2 = 2¹) → Case 2: Θ(n log n) ✓</pre>
        <strong>(b) Other Classics:</strong>
        <code>A(n) = 2A(n/2) + 1</code>: <code>a=2, b=2, d=0</code> → <code>a &gt; bᵈ</code> (Case 3) → <code>Θ(n^(log₂2)) = Θ(n)</code>.
        <code>C(n) = C(n/2) + 1</code>: <code>a=1, b=2, d=0</code> → <code>a = bᵈ</code> (Case 2) → <code>Θ(log n)</code>.
        <br/><strong>(c) Master Theorem Cannot Be Used When (p. 10 bottom):</strong>
        <code>f(n)</code> is not polynomial (e.g., <code>f(n) = 2ⁿ</code> or <code>sin n</code>), or <code>a</code> is not a constant (e.g., <code>a = 2n</code>), or subproblem size isn't <code>n/b</code> (e.g., <code>T(n-1)</code>).
      `,
    },
    {
      id: 'lq-asymptotic-scaling',
      tier: 3,
      tierLabel: '📘 Tier 3 · Past Exam Classics',
      week: 'Wk 1',
      group: 'wk1_2',
      qType: 'Math / Proof',
      typeKey: 'math',
      title: 'Big-O / Big-Theta Proofs, Runtime Scaling & Growth Comparisons',
      source: 'PDF 1 Vize-1 Q1, Q2, Q5 (pp. 38, 40) · el_yazisi_not pp. 7–8',
      why: 'Classic exam warm-up questions tested directly by MEK in past exams (explicitly preserved in the handwritten Vize-1 archive!).',
      vizId: 'insertion-sort',
      prompt: `(a) An algorithm with running time <code>8N² + 13N^(4/3) + 12N + 3</code> takes <strong>1 hour</strong> on input size <code>N</code>. How long will it take for input size <code>2N</code> on a machine that is <strong>2× faster</strong>?
        (b) Prove <code>3n³ + 20n² + 5 ∈ O(n³)</code> by finding explicit constants <code>c &gt; 0</code> and <code>n₀</code>.
        (c) Compare growth rates (Equal / Smaller / Bigger): <code>2^(n-1)</code> vs <code>2^(n+1)</code>; <code>log₂n</code> vs <code>ln n</code>; <code>(n-5)!</code> vs <code>2ⁿ</code>.`,
      solution: `
        <strong>(a) Scaling Question (Vize-1 Q1, p. 38):</strong>
        Dominant term is <code>N²</code>. Doubling input <code>N → 2N</code> multiplies work by <code>(2N)² / N² = 4×</code> (4 hours). Running on a <strong>2× faster</strong> machine divides time by 2 → <strong><code>4 / 2 = 2 hours</code></strong>!
        <br/><strong>(b) Big-O Proof (Vize-1 Q2, p. 38):</strong>
        We need <code>3n³ + 20n² + 5 ≤ c·n³</code> for all <code>n ≥ n₀</code>. For <code>n ≥ 1</code>: <code>20n² ≤ 20n³</code> and <code>5 ≤ 5n³</code> → <code>3n³ + 20n² + 5 ≤ (3+20+5)n³ = 28n³</code>. Choose <strong><code>c = 28, n₀ = 1</code></strong> ✓.
        <br/><strong>(c) Growth Comparisons (Vize-1 Q5, p. 40):</strong>
        <ul style="padding-left:18px">
          <li><code>2^(n-1)</code> vs <code>2^(n+1)</code>: <strong>EQUAL</strong> (differ only by constant factor 4!).</li>
          <li><code>log₂n</code> vs <code>ln n</code>: <strong>EQUAL</strong> (differ only by constant factor <code>ln 2</code>!).</li>
          <li><code>(n-5)!</code> vs <code>2ⁿ</code>: <strong>BIGGER</strong> (factorial always dominates exponential!).</li>
        </ul>
      `,
    },
    {
      id: 'lq-quickselect-median',
      tier: 3,
      tierLabel: '📘 Tier 3 · Uygulama 1 & Decrease-Conquer',
      week: 'Wk 4 / 7',
      group: 'wk7',
      qType: 'Trace / Math',
      typeKey: 'trace',
      title: 'QuickSelect (k-th Smallest) & Median of Two Sorted Arrays',
      source: 'el_yazisi_not Uygulama 1 pp. 19–21 · Lab IV (Divide & Conquer)',
      why: 'Full Uygulama 1 in Fall 2025 covered QuickSelect (Lomuto partition) and O(log min(n,m)) Median of Two Sorted Arrays.',
      vizId: 'matrix-search',
      prompt: `(a) Trace <strong>QuickSelect</strong> on <code>[4, 1, 10, 8, 7, 12, 9, 2, 15]</code> to find the <code>k = 5</code>-th smallest element (index <code>k - 1 = 4</code>). State Average vs. Worst-case complexity.
        (b) Explain the key idea of finding the <strong>Median of Two Sorted Arrays</strong> of sizes <code>n, m</code> without merging them in <code>O(log(min(n, m)))</code>.`,
      solution: `
        <strong>(a) QuickSelect Trace (el_yazisi_not pp. 19–20):</strong>
        <ol style="padding-left:18px">
          <li>Pivot = <code>4</code> (first element). Elements <code>&lt; 4</code> are <code>{1, 2}</code> → after partition, <code>[2, 1, <strong>4</strong>, 8, 7, 12, 9, 10, 15]</code>. Pivot lands at index <code>s = 2</code>.</li>
          <li>Compare <code>s = 2 &lt; k - 1 = 4</code> → Discard left half! Recurse only on right subarray <code>[8, 7, 12, 9, 10, 15]</code> (indices 3..8).</li>
          <li>New Pivot = <code>8</code>. Only <code>7 &lt; 8</code> → after partition, <code>8</code> lands at index <code>s = 4 == k - 1</code> → <strong>Answer is <code>8</code>!</strong></li>
        </ol>
        <strong>Complexity:</strong> Average <code>O(n)</code> (<code>n + n/2 + n/4 + ... = 2n</code>), Worst <code>O(n²)</code> (if pivot is always min/max).
        <br/><strong>(b) Median of Two Sorted Arrays (p. 21):</strong>
        Binary search a partition <code>mid₁</code> in the smaller array <code>A</code> and set <code>mid₂ = ⌊(n+m+1)/2⌋ - mid₁</code> in <code>B</code> until <code>L₁ ≤ R₂</code> AND <code>L₂ ≤ R₁</code>. Then median is <code>max(L₁, L₂)</code> (odd total) or <code>(max(L₁,L₂) + min(R₁,R₂))/2</code> (even total).
      `,
    },
    {
      id: 'lq-matrix-staircase-parent',
      tier: 3,
      tierLabel: '📘 Tier 3 · Midterm 2 Recap',
      week: 'Wk 1 / 9',
      group: 'wk9',
      qType: 'Code / Flowchart',
      typeKey: 'code',
      title: 'Staircase Matrix Search O(n) & Reconstructing Path from parent[]',
      source: 'Midterm 2 Q1 & Q2 · Study Guide §12',
      why: 'Both appeared on your professor\'s actual Midterm 2 and illustrate the exact C / flowchart coding style she grades on.',
      vizId: 'matrix-search',
      flowcharts: ['m2-q1-path', 'm2-q2-matrix'],
      prompt: `(a) Write the <code>O(n)</code> algorithm to search for <code>x</code> in an <code>n × n</code> row-wise and column-wise sorted matrix, and explain why starting at top-left fails.
        (b) Given <code>parent[]</code> and weight matrix <code>adj[V][V]</code>, write the stack-based loop to print the path from <code>A</code> to <code>X</code> and compute its total distance.`,
      solution: `
        <strong>(a) O(n) Staircase Search:</strong> Start at <strong>top-right <code>(0, n-1)</code></strong> (or bottom-left). At top-left, both right and down increase, so you cannot eliminate a row or column!
        <pre>int row = 0, col = n - 1;
while (row &lt; n &amp;&amp; col &gt;= 0) {
    if (M[row][col] == x) return 1;
    else if (M[row][col] &gt; x) col--; // eliminate column
    else row++;                      // eliminate row
} // Max 2n iterations → O(n)</pre>
        <strong>(b) Stack Path Reconstruction:</strong>
        <pre>curr = X; totalDist = 0;
while (curr != A &amp;&amp; curr != -1) {
    push(stack, curr);
    prev = parent[curr];
    totalDist += adj[prev][curr];
    curr = prev;
}
if (curr == -1) printf("No path");
else { push(stack, A); while (!empty(stack)) print(pop(stack)); }</pre>
      `,
    },
    {
      id: 'lq-insertion-bubble',
      tier: 3,
      tierLabel: '📘 Tier 3 · Past Exam Classic',
      week: 'Wk 1',
      group: 'wk1_2',
      qType: 'Code / Math',
      typeKey: 'code',
      title: 'Insertion Sort Exact Cases & O(n) Best-Case Bubble Sort Optimization',
      source: 'el_yazisi_not pp. 7–8 · PDF 1 Vize-1 Q4 (p. 39)',
      why: 'Both Insertion Sort exact summations (Best n-1, Avg (n²+3n+2)/4, Worst n(n-1)/2) and optimizing Bubble Sort to O(n) best-case with a swap flag are classic MEK questions.',
      vizId: 'insertion-sort',
      flowcharts: ['insertion-sort-fc', 'bubble-sort-fc'],
      prompt: `(a) Why can we write <code>C_insertionSort ∈ O(n²)</code> and <code>Ω(n)</code>, yet NOT <code>Θ(n²)</code> overall? Give exact comparison formulas for Best, Average, and Worst cases.
        (b) Modify Bubble Sort using a <code>swap</code> flag so its Best-Case complexity on an already-sorted array drops from <code>O(n²)</code> to <code>O(n)</code>.`,
      solution: `
        <strong>(a) Insertion Sort Bounds (el_yazisi_not pp. 7–8):</strong>
        Because Best Case is <code>n - 1 ∈ Θ(n)</code> and Worst Case is <code>n(n-1)/2 ∈ Θ(n²)</code>, the upper and lower bounds do not match — so Insertion Sort as a whole is <code>O(n²)</code> and <code>Ω(n)</code>, NOT <code>Θ(n²)</code>! Average case: <code>(n² + 3n + 2) / 4 ≈ n²/4 ∈ Θ(n²)</code>.
        <br/><strong>(b) O(n) Best-Case Bubble Sort (PDF 1 p. 39):</strong>
        <pre>void bubbleSort(int a[], int n) {
    int i = 0, swapped = 1;
    while (i &lt; n - 1 &amp;&amp; swapped) {
        swapped = 0;
        for (int j = 0; j &lt; n - 1 - i; j++) {
            if (a[j] &gt; a[j + 1]) {
                swap(a[j], a[j + 1]);
                swapped = 1;
            }
        }
        i++;
    }
} // Already sorted → 1 pass of (n-1) comparisons, swapped stays 0 → O(n)!</pre>
      `,
    },
  ];

  registerModule({
    id: 'likely-questions',
    section: 0,
    sectionTitle: 'Final Exam Prep',
    title: 'Likely Final Exam Questions (Syllabus-Aligned)',
    sidebarLabel: '🎯 Likely Final Questions',
    examBadge: `${QUESTIONS.length} Qs`,
    featured: true,
    timeComplexity: 'Fall 2026 Syllabus + el_yazisi_not',
    spaceComplexity: 'Post-MT2 Prioritized',
    codeTitle: 'Final Exam Study Strategy (Fall 2026 Schedule)',
    code: [
      '// FALL 2026 SYLLABUS STRATEGIC ANALYSIS:',
      '// Midterm I  (16.11) covered Wk 1–6 (Analysis, Amortized, DP, Hashing)',
      '// Midterm II (07.12) covered Wk 7 & 10 (Balanced Trees, Backtracking/B&B)',
      '//',
      '// >>> POST-MIDTERM-II TOPICS (NEVER TESTED ON MT1/MT2!) <<<',
      '//   Wk  9 (09.12): Graph Algorithms — Dijkstra & Floyd-Warshall',
      '//   Wk 12 (14.12): Boyer-Moore ("sınavlarda çok severiz!") & Suffix Array',
      '//   Wk 13 (21.12): P, NP, NP-Complete, NP-Hard & Quantum Concepts',
      '//',
      '// RULE OF THUMB: Master all 6 Tier-1 Qs first, then Tier-2, then Tier-3!',
      '// Note: Passing grade on Final >= 40 required (from el_yazisi_not p. 1).',
    ],
    notes: `
      <h3>How These Questions Were Prioritized</h3>
      <ul>
        <li><strong>Schedule-Driven (Fall 2026 Syllabus):</strong> Topics taught <em>after</em> Midterm II (07.12) — Graphs (09.12), String Search (14.12), and P/NP (21.12) — have the highest weight in Tier 1.</li>
        <li><strong>Most Recent Notes (<code>el_yazisi_not</code>, Fall 2025):</strong> Direct professor hints like <em>"sınavlarda çok severiz"</em> (Boyer-Moore), <em>"// kalanını kendiniz deneyin!"</em> (Knapsack B&amp;B), and the exact P/NP decision tree are prioritized first.</li>
        <li><strong>Cross-Verified with Older Notes (2018):</strong> Confirmed professor's recurring style (table tracing, C/flowchart snippets, runtime scaling, and Big-O proofs).</li>
      </ul>
      <div class="exam-tip"><strong>Tip:</strong> Check off questions as <strong>Mastered ✓</strong> as you solve them on paper first, then click <strong>▶ Open in Visualizer</strong> to verify your trace step-by-step!</div>
    `,
    mount(controlsEl, stageEl, api) {
      api.setInteractiveMode();

      let tierFilter = 'all';
      let weekFilter = 'all';
      let typeFilter = 'all';
      let onlyUnmastered = false;
      let showLegend = false;
      let mastered = new Set();
      try {
        mastered = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
      } catch (_) {}

      const openSolutions = new Set();

      function saveMastered() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify([...mastered]));
        } catch (_) {}
      }

      controlsEl.innerHTML = `
        <div class="ctrl-row" style="justify-content:space-between;align-items:center">
          <div class="preset-chips" id="lqTierChips">
            <button class="preset-chip active" data-t="all">All (${QUESTIONS.length})</button>
            <button class="preset-chip exam" data-t="1">🔥 Tier 1: Post-MT2 &amp; Prof Hints</button>
            <button class="preset-chip" data-t="2">⭐ Tier 2: High Yield</button>
            <button class="preset-chip" data-t="3">📘 Tier 3: Cumulative</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="btn btn-amber" id="lqToggleLegend">📐 Flowchart Notation</button>
            <button class="btn" id="lqExpandAll">Expand All Solutions</button>
            <button class="btn" id="lqCollapseAll">Collapse All</button>
          </div>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-group"><label>Syllabus Topic</label>
            <select id="lqWeek">
              <option value="all">All Syllabus Weeks</option>
              <option value="wk12">Wk 12: String Search &amp; Suffix Array (Post-MT2)</option>
              <option value="wk13">Wk 13: P / NP / NP-Complete (Post-MT2)</option>
              <option value="wk9">Wk 9: Graph Algorithms (Post-MT2)</option>
              <option value="wk10">Wk 10: Backtracking &amp; Branch-and-Bound</option>
              <option value="wk7">Wk 7: Balanced Trees &amp; Transform-Conquer</option>
              <option value="wk34">Wk 3–4: Dynamic Programming</option>
              <option value="wk56">Wk 5–6: Hashing Algorithms</option>
              <option value="wk1_2">Wk 1–2: Analysis, Recurrences &amp; Amortized</option>
            </select>
          </div>
          <div class="ctrl-group"><label>Question Format</label>
            <select id="lqType">
              <option value="all">All Formats</option>
              <option value="flowchart">📐 Includes Official Flowchart</option>
              <option value="trace">Trace / Table / Tree</option>
              <option value="code">Code / Flowchart</option>
              <option value="concept">Conceptual / Proof</option>
              <option value="math">Math / Complexity</option>
            </select>
          </div>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--text-secondary);cursor:pointer;padding:6px 4px">
            <input type="checkbox" id="lqUnmastered" /> Hide Mastered
          </label>
        </div>
      `;

      const selWeek = controlsEl.querySelector('#lqWeek');
      const selType = controlsEl.querySelector('#lqType');
      const chkUnm = controlsEl.querySelector('#lqUnmastered');

      function getFiltered() {
        return QUESTIONS.filter((q) => {
          if (tierFilter !== 'all' && String(q.tier) !== tierFilter) return false;
          if (weekFilter !== 'all' && q.group !== weekFilter) return false;
          if (typeFilter === 'flowchart') {
            if (!q.flowcharts || !q.flowcharts.length) return false;
          } else if (typeFilter !== 'all' && q.typeKey !== typeFilter) return false;
          if (onlyUnmastered && mastered.has(q.id)) return false;
          return true;
        });
      }

      function render() {
        const list = getFiltered();
        const t1Total = QUESTIONS.filter((q) => q.tier === 1).length;
        const t1Done = QUESTIONS.filter((q) => q.tier === 1 && mastered.has(q.id)).length;
        const pct = Math.round((mastered.size / QUESTIONS.length) * 100);

        api.setMetrics([
          { label: 'Overall Readiness', value: `${mastered.size} / ${QUESTIONS.length} (${pct}%)`, tone: pct >= 75 ? 'emerald' : 'accent' },
          { label: '🔥 Tier 1 Ready', value: `${t1Done} / ${t1Total}`, tone: t1Done === t1Total ? 'emerald' : 'rose' },
          { label: 'Showing', value: `${list.length} Qs` },
          { label: 'Syllabus Anchor', value: 'Fall 2026 + el_yazisi_not' },
        ]);

        api.setNarration(
          'EXAM STRATEGY',
          `Prioritized by the <strong>Fall 2026 Tentative Schedule</strong> &amp; <code>el_yazisi_not</code> (Fall 2025): <strong>Dijkstra, Floyd-Warshall, Boyer-Moore, Suffix Arrays, and P/NP</strong> were all taught <em>after</em> Midterm II (07.12), making Tier 1 your highest-ROI final prep!`,
          'amber'
        );

        const cardsHtml = list.length
          ? list
              .map((q, idx) => {
                const isMastered = mastered.has(q.id);
                const isOpen = openSolutions.has(q.id);
                const tierTone = q.tier === 1 ? 'rose' : q.tier === 2 ? 'amber' : 'indigo';
                const fcHtml =
                  q.flowcharts && window.AlgoFlowcharts
                    ? q.flowcharts.map((fid) => window.AlgoFlowcharts.renderBlock(fid)).join('')
                    : '';
                return `
                  <article class="lq-card tier-${q.tier} ${isMastered ? 'mastered' : ''}" data-qid="${q.id}">
                    <div class="lq-card-top">
                      <div class="lq-tags">
                        <span class="tag ${tierTone}">${escapeHtml(q.tierLabel)}</span>
                        <span class="tag accent">${escapeHtml(q.week)}</span>
                        <span class="tag">${escapeHtml(q.qType)}</span>
                        ${q.flowcharts ? '<span class="tag amber">📐 Flowchart</span>' : ''}
                        <span class="muted" style="font-size:11.5px">${escapeHtml(q.source)}</span>
                      </div>
                      <button class="btn lq-master-btn ${isMastered ? 'checked' : ''}" data-master="${q.id}">
                        ${isMastered ? '✓ Mastered' : '○ Mark Mastered'}
                      </button>
                    </div>
                    <div class="lq-title">Q${idx + 1}. ${escapeHtml(q.title)}</div>
                    <div class="lq-why"><strong>Why Likely:</strong> ${escapeHtml(q.why)}</div>
                    <div class="lq-prompt">${q.prompt}</div>
                    <div class="lq-actions">
                      <button class="btn btn-primary" data-toggle="${q.id}">
                        ${isOpen ? '▲ Hide Worked Solution' : '▼ Reveal Step-by-Step Solution'}
                      </button>
                      ${q.vizId ? `<button class="btn btn-emerald" data-viz="${q.vizId}">▶ Open in Visualizer</button>` : ''}
                    </div>
                    <div class="lq-solution ${isOpen ? '' : 'hidden'}">${q.solution}${fcHtml}</div>
                  </article>
                `;
              })
              .join('')
          : `<div class="sub-panel" style="text-align:center;padding:30px">No questions match the current filters. Try switching back to <strong>All</strong>.</div>`;

        const legendHtml = showLegend && window.AlgoFlowcharts ? window.AlgoFlowcharts.renderLegendCard() : '';

        stageEl.innerHTML = `
          <div class="sub-panel" style="margin-bottom:12px">
            <div class="lq-progress-wrap">
              <strong style="font-size:12.5px">Final Exam Readiness: ${mastered.size}/${QUESTIONS.length} (${pct}%)</strong>
              <div class="lq-progress-bar"><div class="lq-progress-fill" style="width:${pct}%"></div></div>
              ${mastered.size > 0 ? '<button class="btn" id="lqResetProg" style="padding:4px 9px;font-size:11.5px">Reset Progress</button>' : ''}
            </div>
          </div>
          ${legendHtml}
          <div class="lq-list">${cardsHtml}</div>
        `;

        stageEl.querySelectorAll('[data-toggle]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.toggle;
            if (openSolutions.has(id)) openSolutions.delete(id);
            else openSolutions.add(id);
            render();
          });
        });

        stageEl.querySelectorAll('[data-master]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.master;
            if (mastered.has(id)) mastered.delete(id);
            else mastered.add(id);
            saveMastered();
            render();
          });
        });

        stageEl.querySelectorAll('[data-viz]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const target = btn.dataset.viz;
            window.location.hash = target;
            loadModule(target);
          });
        });

        const resetBtn = stageEl.querySelector('#lqResetProg');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            mastered.clear();
            saveMastered();
            render();
          });
        }
      }

      controlsEl.querySelectorAll('#lqTierChips .preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          controlsEl.querySelectorAll('#lqTierChips .preset-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          tierFilter = chip.dataset.t;
          render();
        });
      });

      selWeek.addEventListener('change', () => { weekFilter = selWeek.value; render(); });
      selType.addEventListener('change', () => { typeFilter = selType.value; render(); });
      chkUnm.addEventListener('change', () => { onlyUnmastered = chkUnm.checked; render(); });

      controlsEl.querySelector('#lqToggleLegend').addEventListener('click', () => {
        showLegend = !showLegend;
        render();
      });

      controlsEl.querySelector('#lqExpandAll').addEventListener('click', () => {
        getFiltered().forEach((q) => openSolutions.add(q.id));
        render();
      });
      controlsEl.querySelector('#lqCollapseAll').addEventListener('click', () => {
        openSolutions.clear();
        render();
      });

      render();
    },
  });
})();
