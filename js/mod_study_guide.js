/* =========================================================
   Full Study Guide Reader — BLM 3021
   Renders algorithm_analysis_final_study_guide.md verbatim
   with KaTeX LaTeX math (+ offline Unicode fallback), tables,
   C/pseudocode blocks with copy buttons, chapter jump links,
   in-guide search, and direct links to every visualizer.
   ========================================================= */

(function () {
  const { registerModule, loadModule, escapeHtml } = window.AlgoApp;

  const RAW_MARKDOWN = "# BLM 3021 — Algorithm Analysis Final Exam Study Guide\n\nThis guide follows your course syllabus in order and is written for someone learning these concepts from scratch. It includes intuitive explanations, mathematical formulas, pseudocode, C implementations, and **worked solutions to your professor's midterm questions** at the end.\n\n---\n\n## Table of Contents\n1. [Analysis of Non-Recursive and Recursive Algorithms](#1-analysis-of-non-recursive-and-recursive-algorithms)\n2. [Amortized Analysis](#2-amortized-analysis)\n3. [Dynamic Programming – I](#3-dynamic-programming--i)\n4. [Dynamic Programming – II](#4-dynamic-programming--ii)\n5. [Hashing Algorithms – I](#5-hashing-algorithms--i)\n6. [Hashing Algorithms – II](#6-hashing-algorithms--ii)\n7. [Transform-and-Conquer Algorithms (Balanced Trees)](#7-transform-and-conquer-algorithms-balanced-trees)\n8. [Graph Algorithms](#8-graph-algorithms)\n9. [Backtracking and Branch-and-Bound](#9-backtracking-and-branch-and-bound)\n10. [String Search Algorithms](#10-string-search-algorithms)\n11. [Complexity Classes: P, NP, NP-Complete, and NP-Hard](#11-complexity-classes-p-np-np-complete-and-np-hard)\n12. [Worked Solutions to Your Midterm Questions](#12-worked-solutions-to-your-midterm-questions)\n\n---\n\n## 1. Analysis of Non-Recursive and Recursive Algorithms\n\n### 1.1 Why Analyze Algorithms?\nWe measure how **fast** an algorithm runs (**Time Complexity**) and how much **memory** it uses (**Space Complexity**) as the input size $n$ grows toward infinity.\n* **Empirical Analysis:** Actually running the code and timing it. Depends on hardware, CPU, OS, and compiler.\n* **Theoretical Analysis:** Counting how many times the **basic operation** (the most important operation in the innermost loop, e.g., comparison or multiplication) executes as a function of $n$. Independent of hardware.\n\n### 1.2 Asymptotic Notations\nWhen $n \\to \\infty$, we drop constants and lower-order terms (e.g., $\\frac{1}{2}n^2 + 3n + 5 \\to n^2$).\n\n* **Big-O ($O(g(n))$ — Upper Bound / Worst-case ceiling):**\n  $f(n) \\in O(g(n))$ if there exist constants $c > 0$ and $n_0 \\ge 0$ such that:\n  $$f(n) \\le c \\cdot g(n) \\quad \\text{for all } n \\ge n_0$$\n* **Big-Omega ($\\Omega(g(n))$ — Lower Bound / Floor):**\n  $f(n) \\in \\Omega(g(n))$ if there exist constants $c > 0$ and $n_0 \\ge 0$ such that:\n  $$f(n) \\ge c \\cdot g(n) \\quad \\text{for all } n \\ge n_0$$\n* **Big-Theta ($\\Theta(g(n))$ — Tight Bound):**\n  $f(n) \\in \\Theta(g(n))$ if $f(n)$ is **both** $O(g(n))$ and $\\Omega(g(n))$:\n  $$c_1 \\cdot g(n) \\le f(n) \\le c_2 \\cdot g(n) \\quad \\text{for all } n \\ge n_0$$\n\n**Growth Rates (Fastest to Slowest):**\n$$O(1) < O(\\log n) < O(n) < O(n \\log n) < O(n^2) < O(n^3) < O(2^n) < O(n!)$$\n\n### 1.3 Essential Summation Formulas\n$$\\sum_{i=l}^{u} 1 = u - l + 1$$\n$$\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2} \\approx \\frac{1}{2}n^2 \\in \\Theta(n^2)$$\n$$\\sum_{i=1}^{n} i^2 = \\frac{n(n+1)(2n+1)}{6} \\approx \\frac{1}{3}n^3 \\in \\Theta(n^3)$$\n$$\\sum_{i=0}^{n} 2^i = 2^{n+1} - 1$$\n\n### 1.4 Analyzing Non-Recursive Algorithms (Example: Insertion Sort)\n**Steps:**\n1. Identify input size $n$.\n2. Identify the basic operation (usually inside the innermost loop).\n3. Check if execution depends on input order (Best, Average, Worst case).\n4. Set up a summation and solve it.\n\n```c\n// Insertion Sort in C\nvoid insertionSort(int a[], int n) {\n    for (int i = 1; i < n; i++) {\n        int tmp = a[i];\n        int j = i;\n        while (j > 0 && a[j - 1] > tmp) {\n            a[j] = a[j - 1];\n            j--;\n        }\n        a[j] = tmp;\n    }\n}\n```\n* **Best Case (Already sorted):** Inner `while` runs 0 times. Comparisons: $\\sum_{i=1}^{n-1} 1 = n - 1 \\in \\Theta(n)$.\n* **Worst Case (Reverse sorted):** Inner `while` shifts all previous elements. Comparisons: $\\sum_{i=1}^{n-1} i = \\frac{n(n-1)}{2} \\in \\Theta(n^2)$.\n* **Average Case:** On average, an element shifts halfway back: $\\approx \\frac{n^2}{4} \\in \\Theta(n^2)$.\n\n### 1.5 Analyzing Recursive Algorithms\nSet up a **Recurrence Relation** and an **Initial Condition** (base case), then solve using **Backward Substitution** or the **Master Theorem**.\n\n#### Method 1: Backward Substitution\n**Example: Factorial**\n* Recurrence: $M(n) = M(n-1) + 1$ for $n > 0$, with $M(0) = 0$.\n* Unroll:\n  $$M(n) = M(n-1) + 1 = [M(n-2) + 1] + 1 = M(n-2) + 2 = \\dots = M(n-i) + i$$\n* To reach the base case $M(0)$, set $n - i = 0 \\implies i = n$:\n  $$M(n) = M(0) + n = n \\in \\Theta(n)$$\n\n**Example: Binary Search**\n* Recurrence: $C(n) = C(n/2) + 1$ for $n > 1$, with $C(1) = 1$. Let $n = 2^k$ (so $k = \\log_2 n$).\n* Unroll:\n  $$C(2^k) = C(2^{k-1}) + 1 = C(2^{k-2}) + 2 = \\dots = C(2^{k-i}) + i$$\n* Set $i = k$: $C(n) = C(1) + k = 1 + \\log_2 n \\in \\Theta(\\log n)$.\n\n#### Method 2: Master Theorem\nFor divide-and-conquer recurrences of the form:\n$$T(n) = a \\cdot T(n/b) + f(n)$$\nwhere $a \\ge 1$ (number of subproblems), $b > 1$ (factor by which input shrinks), and $f(n) \\in \\Theta(n^d)$ with $d \\ge 0$:\n\n$$T(n) \\in \\begin{cases} \\Theta(n^d) & \\text{if } a < b^d \\\\ \\Theta(n^d \\log n) & \\text{if } a = b^d \\\\ \\Theta(n^{\\log_b a}) & \\text{if } a > b^d \\end{cases}$$\n\n**Example: Merge Sort**\n$T(n) = 2T(n/2) + n$. Here $a = 2, b = 2, d = 1$. Since $a = b^d$ ($2 = 2^1$), $T(n) \\in \\Theta(n \\log n)$.\n\n---\n\n## 2. Amortized Analysis\n\n**Intuition:** Sometimes an operation is usually very cheap ($O(1)$), but *occasionally* very expensive ($O(n)$). Standard worst-case analysis assumes *every* operation is expensive, which is too pessimistic. **Amortized analysis** averages the cost of a sequence of $n$ operations in the worst case.\n*(Note: Amortized Analysis $\\ne$ Average-Case Analysis! There is no probability involved; it guarantees the average cost per operation over any sequence.)*\n\n### 2.1 The 3 Methods\n1. **Aggregate Method:** Compute the exact total cost $T(n)$ of $n$ operations, then divide by $n$: $\\text{Amortized Cost} = \\frac{T(n)}{n}$.\n2. **Accounting Method:** Charge each cheap operation a slightly higher \"amortized cost\" and save the leftover \"credit\" in a bank to pay for future expensive operations. Credit can never go negative.\n3. **Potential Method:** Define a potential function $\\Phi(D_i)$ representing stored energy in the data structure.\n\n### 2.2 Classic Examples\n1. **Dynamic Array (Doubling when full):**\n   * Start with capacity 1. When full, allocate a new array of size $2 \\times \\text{capacity}$, copy all elements, and insert.\n   * For $n$ insertions, total cost = $n$ (insertions) + $(1 + 2 + 4 + \\dots + n/2)$ (copies) $< n + 2n = 3n$.\n   * Amortized cost per insertion = $\\frac{3n}{n} = 3 \\in O(1)$.\n2. **$k$-bit Binary Counter:**\n   * Incrementing from `0111` to `1000` flips 4 bits (worst case $O(k)$).\n   * Over $n$ increments: bit 0 flips $n$ times, bit 1 flips $n/2$ times, bit 2 flips $n/4$ times...\n   * Total flips $\\le n \\left(1 + \\frac{1}{2} + \\frac{1}{4} + \\dots\\right) = 2n$.\n   * Amortized cost per increment = $\\frac{2n}{n} = 2 \\in O(1)$.\n3. **Augmented Stack (`PUSH`, `POP`, `MULTIPOP(S, k)`):**\n   * An element can only be popped if it was pushed first.\n   * Over $n$ operations, at most $n$ pushes and $n$ pops can happen. Total cost $\\le 2n \\implies O(1)$ amortized per operation.\n\n---\n\n## 3. Dynamic Programming – I\n\n**Intuition:** Dynamic Programming (DP) is used when a problem has:\n1. **Overlapping Subproblems:** Naive recursion solves the same subproblems over and over (e.g., `fib(4)` computed multiple times).\n2. **Optimal Substructure:** The optimal solution to the big problem can be built from optimal solutions to smaller subproblems.\n\n**How to solve any DP problem:**\n1. Define what `dp[i]` or `dp[i][j]` means.\n2. Write the **recurrence relation**.\n3. Initialize the **base cases**.\n4. Fill the table bottom-up and (if asked) **backtrack** to reconstruct the solution.\n\n### 3.1 Minimum Coin Change Problem\nGiven coin denominations $C = \\{c_1, c_2, \\dots, c_m\\}$ and target amount $A$, find the minimum number of coins to make $A$.\n* **State:** `dp[x]` = minimum coins needed for amount $x$.\n* **Base Case:** `dp[0] = 0`, and `dp[x] =` $\\infty$ for $x > 0$.\n* **Recurrence:**\n  $$dp[x] = \\min_{c \\in C, \\; x - c \\ge 0} (1 + dp[x - c])$$\n* **Complexity:** Time $O(A \\cdot |C|)$, Space $O(A)$.\n\n### 3.2 0-1 Knapsack Problem\nYou have $n$ items, each with weight $w_i$ and value $v_i$, and a knapsack of max capacity $W$. You can either **take** an item (1) or **leave** it (0). Maximize total value without exceeding $W$.\n\n* **State:** $P[i][w]$ = maximum value using a subset of the first $i$ items with capacity $w$.\n* **Base Case:** $P[0][w] = 0$ and $P[i][0] = 0$.\n* **Recurrence:**\n  $$P[i][w] = \\begin{cases} P[i-1][w] & \\text{if } w_i > w \\text{ (item doesn't fit)} \\\\ \\max\\big( P[i-1][w], \\; v_i + P[i-1][w - w_i] \\big) & \\text{if } w_i \\le w \\end{cases}$$\n* **Complexity:** Time $O(n \\cdot W)$, Space $O(n \\cdot W)$.\n\n**Reconstructing which items were taken:**\nStart at $P[n][W]$:\n* If $P[i][w] == P[i-1][w]$: item $i$ was **NOT taken**. Move up to $(i-1, w)$.\n* Otherwise: item $i$ **WAS taken**. Move to $(i-1, w - w_i)$.\n\n```c\n// 0-1 Knapsack in C\n#include <stdio.h>\n\nint max(int a, int b) { return (a > b) ? a : b; }\n\nint knapsack(int W, int wt[], int val[], int n) {\n    int P[n + 1][W + 1];\n\n    for (int i = 0; i <= n; i++) {\n        for (int w = 0; w <= W; w++) {\n            if (i == 0 || w == 0)\n                P[i][w] = 0;\n            else if (wt[i - 1] <= w)\n                P[i][w] = max(P[i - 1][w], val[i - 1] + P[i - 1][w - wt[i - 1]]);\n            else\n                P[i][w] = P[i - 1][w];\n        }\n    }\n\n    // Reconstruct chosen items\n    int w = W;\n    printf(\"Selected items (1-indexed): \");\n    for (int i = n; i > 0 && w > 0; i--) {\n        if (P[i][w] != P[i - 1][w]) {\n            printf(\"%d \", i);\n            w -= wt[i - 1];\n        }\n    }\n    printf(\"\\n\");\n    return P[n][W];\n}\n```\n\n---\n\n## 4. Dynamic Programming – II\n\n### 4.1 Edit Distance (Levenshtein Distance)\nFind the minimum number of operations (**Insert, Delete, Replace** — each costing 1) to transform string $X$ (length $n$) into string $Y$ (length $m$).\n\n* **State:** $ED[i][j]$ = min edits to convert $X[0 \\dots i-1]$ to $Y[0 \\dots j-1]$.\n* **Base Cases:** $ED[i][0] = i$ (delete all $i$ chars), $ED[0][j] = j$ (insert all $j$ chars).\n* **Recurrence:**\n  $$ED[i][j] = \\begin{cases} ED[i-1][j-1] & \\text{if } X[i-1] == Y[j-1] \\\\ 1 + \\min\\big( ED[i-1][j], \\; ED[i][j-1], \\; ED[i-1][j-1] \\big) & \\text{otherwise} \\end{cases}$$\n  *(where $ED[i-1][j]$ is Delete, $ED[i][j-1]$ is Insert, $ED[i-1][j-1]$ is Replace).*\n* **Complexity:** Time $O(n \\cdot m)$, Space $O(n \\cdot m)$.\n\n### 4.2 Longest Common Subsequence (LCS)\nA **subsequence** keeps the relative order of characters, but they don't have to be contiguous (e.g., `\"BCB\"` is a subsequence of `\"BACDB\"`).\n\n* **State:** $LCS[i][j]$ = length of LCS of $X[0 \\dots i-1]$ and $Y[0 \\dots j-1]$.\n* **Base Cases:** $LCS[i][0] = 0$, $LCS[0][j] = 0$.\n* **Recurrence:**\n  $$LCS[i][j] = \\begin{cases} LCS[i-1][j-1] + 1 & \\text{if } X[i-1] == Y[j-1] \\\\ \\max\\big( LCS[i-1][j], \\; LCS[i][j-1] \\big) & \\text{if } X[i-1] \\ne Y[j-1] \\end{cases}$$\n* **Complexity:** Time $O(n \\cdot m)$, Space $O(n \\cdot m)$.\n\n```c\n// LCS in C\nint lcs(char X[], char Y[], int n, int m) {\n    int C[n + 1][m + 1];\n    for (int i = 0; i <= n; i++) {\n        for (int j = 0; j <= m; j++) {\n            if (i == 0 || j == 0)\n                C[i][j] = 0;\n            else if (X[i - 1] == Y[j - 1])\n                C[i][j] = C[i - 1][j - 1] + 1;\n            else\n                C[i][j] = (C[i - 1][j] > C[i][j - 1]) ? C[i - 1][j] : C[i][j - 1];\n        }\n    }\n    return C[n][m];\n}\n```\n\n### 4.3 Matrix Chain Multiplication (From Lab/Uygulama)\nGiven matrices $A_1, A_2, \\dots, A_n$ where $A_i$ has dimensions $d_{i-1} \\times d_i$, find the parenthesization that minimizes scalar multiplications.\n* **Recurrence:**\n  $$M[i][j] = \\min_{i \\le k < j} \\big( M[i][k] + M[k+1][j] + d_{i-1} \\cdot d_k \\cdot d_j \\big)$$\n* **Base Case:** $M[i][i] = 0$. **Complexity:** $O(n^3)$.\n\n---\n\n## 5. Hashing Algorithms – I\n\n**Intuition:** A hash table maps a **key** to an array index using a **hash function** $h(k)$, aiming for $O(1)$ average-case Search, Insert, and Delete.\n\n### 5.1 Common Hash Functions\n1. **Division Method:** $h(k) = k \\bmod m$. ($m$ should ideally be a **prime number** not close to a power of 2 to avoid clustering).\n2. **Multiplication Method:** $h(k) = \\lfloor m \\cdot ((k \\cdot A) \\bmod 1) \\rfloor$, where $A \\approx \\frac{\\sqrt{5}-1}{2} \\approx 0.618033$.\n3. **Horner's Method (for Strings):** Prevents anagrams like `\"ELMA\"` and `\"MALE\"` from hashing to the same value by multiplying by a prime $R$ (e.g., $R = 31$):\n   $$h(\\text{str}) = \\sum_{i=0}^{L-1} \\text{str}[i] \\cdot R^{L-1-i} \\bmod m$$\n\n### 5.2 Collision Resolution\nA **collision** occurs when two different keys hash to the same index.\n\n#### A. Open Addressing (All elements stored inside the array; $M > N$)\n1. **Linear Probing:**\n   $$h(k, i) = (h_1(k) + i) \\bmod m \\quad (i = 0, 1, \\dots, m-1)$$\n   * *Problem:* **Primary Clustering** (long contiguous blocks of occupied slots form).\n   * *Deletion:* You **cannot** just set a deleted slot to `NULL` (it breaks search chains). Use a special `DELETED` (tombstone) flag.\n2. **Quadratic Probing:**\n   $$h(k, i) = (h_1(k) + c_1 i + c_2 i^2) \\bmod m$$\n3. **Double Hashing:** Uses a second hash function $h_2(k)$ as the step size to eliminate clustering:\n   $$h(k, i) = (h_1(k) + i \\cdot h_2(k)) \\bmod m$$\n   * $h_2(k)$ must **never** evaluate to 0! Common form: $h_2(k) = q - (k \\bmod q)$ or $1 + (k \\bmod q)$ where $q < m$ is prime.\n4. **Robin Hood Linear Probing:**\n   * \"Steal from the rich, give to the poor.\"\n   * Track each element's **Probe Sequence Length (PSL)** (distance from its ideal home slot `h(k)`).\n   * When inserting a new key: if the current slot is occupied, compare the **new key's PSL** with the **existing key's PSL**. If `new_PSL > existing_PSL`, **swap** them and continue probing with the displaced key! This minimizes variance in search times.\n\n#### B. Rehashing\nWhen the table gets too full (load factor $\\alpha$ exceeds a threshold like $0.5$ or $0.7$), we **rehash**:\n* Allocate a new table of size **$M_{\\text{new}}$ = the smallest prime number $\\ge 2 \\cdot M_{\\text{old}}$** (e.g., if $M = 5$, $2 \\times 5 = 10 \\implies M_{\\text{new}} = 11$).\n* Re-insert all existing keys using the new modulo $M_{\\text{new}}$.\n\n#### C. Separate Chaining (Array of Linked Lists; $M$ can be $< N$)\nEach slot holds a linked list of all keys that hash to that index. New elements are inserted at the **head** of the list in $O(1)$.\n\n```c\n// Separate Chaining Insert & Search in C (from class notes)\n#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct Node {\n    int key;\n    struct Node *next;\n} Node;\n\ntypedef struct HashSlot {\n    Node *head;\n    int count;\n} HashSlot;\n\nvoid insertChaining(HashSlot table[], int M, int key) {\n    int idx = key % M;\n    Node *newNode = (Node *)malloc(sizeof(Node));\n    newNode->key = key;\n    newNode->next = table[idx].head;\n    table[idx].head = newNode;\n    table[idx].count++;\n}\n\nint searchChaining(HashSlot table[], int M, int key) {\n    int idx = key % M;\n    Node *curr = table[idx].head;\n    while (curr != NULL) {\n        if (curr->key == key) return 1; // Found\n        curr = curr->next;\n    }\n    return 0; // Not found\n}\n```\n\n---\n\n## 6. Hashing Algorithms – II\n\n### 6.1 Universal Hashing\nIf an adversary knows your fixed hash function, they can feed you keys that all collide ($O(n)$ worst case). **Universal Hashing** chooses a hash function **randomly** from a family of functions at runtime:\n$$h_{a,b}(k) = ((a \\cdot k + b) \\bmod p) \\bmod m$$\n* $p$ is a prime number larger than any possible key.\n* $a \\in \\{1, 2, \\dots, p-1\\}$ and $b \\in \\{0, 1, \\dots, p-1\\}$ are chosen randomly.\n\n### 6.2 Load Factor & Expected Search Cost\nThe **Load Factor** is $\\alpha = \\frac{N}{M}$ (number of elements / table size).\n* **Separate Chaining:** Average search time is $O(1 + \\alpha)$.\n* **Open Addressing (Uniform Hashing Assumption):**\n  * **Unsuccessful Search / Insert:** Expected probes $= \\frac{1}{1 - \\alpha}$\n  * **Successful Search:** Expected probes $\\approx \\frac{1}{2}\\left(1 + \\frac{1}{1 - \\alpha}\\right)$ (for linear probing, or $\\frac{1}{\\alpha}\\ln\\frac{1}{1-\\alpha}$ for uniform hashing).\n  * Keeping $\\alpha \\le 0.5$ guarantees $O(1)$ average performance!\n\n---\n\n## 7. Transform-and-Conquer Algorithms (Balanced Trees)\n\n**Intuition:** Transform the problem or data into a better representation, then solve it.\n* **Presorting:** Sorting an array in $O(n \\log n)$ makes finding duplicates $O(n)$ instead of $O(n^2)$.\n* **Balanced Search Trees:** A normal BST can degrade into a linked list ($O(n)$ search). Balanced trees guarantee $O(\\log n)$ height.\n\n### 7.1 AVL Trees\nAn **AVL Tree** is a BST where for every node, the **Balance Factor (BF)** is in $\\{-1, 0, +1\\}$:\n$$BF(\\text{node}) = \\text{height}(\\text{left subtree}) - \\text{height}(\\text{right subtree})$$\n\nIf an insertion makes $|BF| > 1$, we fix it with **Rotations**:\n1. **LL Case** ($BF > +1$ and key inserted in left child's left): **Single Right Rotation**.\n2. **RR Case** ($BF < -1$ and key inserted in right child's right): **Single Left Rotation**.\n3. **LR Case** ($BF > +1$ and key inserted in left child's right): **Left Rotation** on left child, then **Right Rotation** on node.\n4. **RL Case** ($BF < -1$ and key inserted in right child's left): **Right Rotation** on right child, then **Left Rotation** on node.\n\n```c\n// AVL Right Rotation in C\ntypedef struct AVLNode {\n    int key;\n    struct AVLNode *left, *right;\n    int height;\n} AVLNode;\n\nint height(AVLNode *n) { return (n == NULL) ? 0 : n->height; }\n\nAVLNode* rightRotate(AVLNode *y) {\n    AVLNode *x = y->left;\n    AVLNode *T2 = x->right;\n\n    // Perform rotation\n    x->right = y;\n    y->left = T2;\n\n    // Update heights\n    y->height = 1 + (height(y->left) > height(y->right) ? height(y->left) : height(y->right));\n    x->height = 1 + (height(x->left) > height(x->right) ? height(x->left) : height(x->right));\n\n    return x; // New root\n}\n```\n\n### 7.2 Red-Black Trees (5 Properties)\n1. Every node is either **Red** or **Black**.\n2. The **root** is always **Black**.\n3. All `NULL` leaves are **Black**.\n4. A **Red** node cannot have a **Red** child (no two consecutive reds).\n5. Every path from a node to its descendant `NULL` leaves has the **same number of Black nodes**.\n\n---\n\n## 8. Graph Algorithms\n\nA graph $G = (V, E)$ can be stored as an **Adjacency Matrix** ($O(V^2)$ space) or an **Adjacency List** ($O(V + E)$ space).\n\n### 8.1 Traversals & Topological Sort\n* **DFS (Depth-First Search):** Uses a **Stack** (or recursion). Produces *Tree edges* and *Back edges*. Complexity: $O(V^2)$ (matrix) or $O(V + E)$ (list).\n* **BFS (Breadth-First Search):** Uses a **Queue**. Finds shortest path in **unweighted** graphs. Produces *Tree edges* and *Cross edges*.\n* **Topological Sort (for DAGs — Directed Acyclic Graphs):**\n  * **Kahn's Algorithm (Source Removal):** Put all vertices with `indegree == 0` into a queue. Repeatedly dequeue a vertex, print it, and decrement the indegree of its neighbors (enqueueing any that reach 0). Complexity: $O(V + E)$.\n\n### 8.2 Dijkstra's Algorithm (Single-Source Shortest Path)\nFinds the shortest path from a source vertex $s$ to all other vertices in a graph with **non-negative edge weights** ($w(u,v) \\ge 0$). Uses a **Greedy** approach + **Priority Queue (Min-Heap)**.\n\n**Pseudocode:**\n```text\nDijkstra(G, s):\n    for each vertex v in V:\n        dist[v] = INFINITY\n        parent[v] = -1\n        visited[v] = false\n    dist[s] = 0\n\n    repeat |V| times:\n        u = unvisited vertex with minimum dist[u]\n        visited[u] = true\n        for each neighbor v of u:\n            if not visited[v] and dist[u] + weight(u, v) < dist[v]:\n                dist[v] = dist[u] + weight(u, v)\n                parent[v] = u\n```\n* **Complexity:** $O((V + E) \\log V)$ with a Binary Heap; $O(V^2)$ with an array/adjacency matrix.\n\n### 8.3 Warshall's & Floyd-Warshall Algorithms\n* **Warshall's Algorithm (Transitive Closure):** Checks if a path exists between every pair $(i, j)$:\n  $$R[i][j] = R[i][j] \\; \\lor \\; (R[i][k] \\land R[k][j])$$\n* **Floyd-Warshall Algorithm (All-Pairs Shortest Path — DP):** Finds shortest path between **all** pairs $(i, j)$ (works with negative weights as long as there are no negative cycles).\n\n```c\n// Floyd-Warshall in C (O(V^3) time, O(V^2) space)\nvoid floydWarshall(int V, int dist[V][V]) {\n    for (int k = 0; k < V; k++) {          // Intermediate vertex\n        for (int i = 0; i < V; i++) {      // Source vertex\n            for (int j = 0; j < V; j++) {  // Destination vertex\n                if (dist[i][k] + dist[k][j] < dist[i][j]) {\n                    dist[i][j] = dist[i][k] + dist[k][j];\n                }\n            }\n        }\n    }\n}\n```\n\n---\n\n## 9. Backtracking and Branch-and-Bound\n\nBoth build a **State-Space Tree** to explore solutions and **prune** (cut off) branches that cannot lead to a valid/optimal answer.\n\n### 9.1 Backtracking (DFS with Pruning)\nUsed for **constraint satisfaction / decision problems** (e.g., N-Queens, Subset Sum, Hamiltonian Circuit).\n* **N-Queens Problem:** Place $N$ queens on an $N \\times N$ board so no two attack each other.\n  * Store queen positions in a 1D array `queen[row] = col`.\n  * Two queens at $(r_1, c_1)$ and $(r_2, c_2)$ are on the same diagonal iff:\n    $$|r_1 - r_2| == |c_1 - c_2|$$\n\n```c\n// N-Queens Backtracking in C\n#include <stdio.h>\n#include <stdlib.h>\n\nint isSafe(int queen[], int row, int col) {\n    for (int i = 0; i < row; i++) {\n        if (queen[i] == col || abs(queen[i] - col) == abs(i - row))\n            return 0; // Conflict\n    }\n    return 1; // Safe\n}\n\nvoid solveNQueens(int queen[], int row, int N) {\n    if (row == N) {\n        for (int i = 0; i < N; i++) printf(\"(%d,%d) \", i, queen[i]);\n        printf(\"\\n\");\n        return;\n    }\n    for (int col = 0; col < N; col++) {\n        if (isSafe(queen, row, col)) {\n            queen[row] = col;\n            solveNQueens(queen, row + 1, N);\n            queen[row] = -1; // Backtrack (undo)\n        }\n    }\n}\n```\n\n### 9.2 Branch-and-Bound (Best-First Search with Bounds)\nUsed for **optimization problems** (minimization or maximization).\n* **Assignment Problem (Minimization):** Assign $n$ people to $n$ jobs to minimize total cost.\n  * Compute a **Lower Bound (LB)** for each node: sum of assigned costs + sum of the minimum available cost for each remaining person.\n  * Always expand the node with the **smallest LB** (using a priority queue). Prune any node whose LB is worse than a complete solution already found.\n* **0-1 Knapsack (Maximization):** Sort items by value-to-weight ratio $v_i / w_i$. Compute an **Upper Bound (UB)** for each node:\n  $$UB = v + (W - w) \\cdot \\left(\\frac{v_{i+1}}{w_{i+1}}\\right)$$\n  Always expand the node with the **largest UB**.\n\n---\n\n## 10. String Search Algorithms\n\nFind pattern `pat` (length $M$) inside `text` (length $N$).\n\n### 10.1 Brute Force\nSlide `pat` one character at a time from left to right.\n* **Worst Case:** $O(N \\cdot M)$.\n\n### 10.2 Boyer-Moore Algorithm *(Professor's Favorite!)*\nCompares `pat` against `text` from **right to left** (starting at index $M-1$). When a mismatch occurs at `text[i + j]`, it uses a **Bad Character Shift Table** (`table[c]` = rightmost index of character `c` in `pat`, or `-1` if not in `pat`) to skip multiple positions!\n\n* **Case 1:** Mismatched char is **not** in `pat` (`table[c] == -1`) $\\implies \\text{skip} = j + 1$.\n* **Case 2:** Mismatched char **is** in `pat` $\\implies \\text{skip} = j - \\text{table}[c]$. (If `skip < 1`, set `skip = 1` so we always move forward).\n* **Complexity:** Average $O(N / M)$ (sublinear!), Worst $O(N \\cdot M)$.\n\n```c\n// Boyer-Moore (Bad Character Heuristic) in C\n#include <stdio.h>\n#include <string.h>\n\nvoid buildShiftTable(char pat[], int table[], int size) {\n    int M = strlen(pat);\n    for (int i = 0; i < size; i++) table[i] = -1;\n    for (int i = 0; i < M; i++) table[(unsigned char)pat[i]] = i;\n}\n\nint boyerMoore(char text[], char pat[]) {\n    int N = strlen(text), M = strlen(pat);\n    int table[256];\n    buildShiftTable(pat, table, 256);\n\n    int skip;\n    for (int i = 0; i <= N - M; i += skip) {\n        int j = M - 1;\n        while (j >= 0 && pat[j] == text[i + j]) {\n            j--;\n        }\n        if (j < 0) {\n            return i; // Pattern found at index i\n        } else {\n            skip = j - table[(unsigned char)text[i + j]];\n            if (skip < 1) skip = 1;\n        }\n    }\n    return -1; // Not found\n}\n```\n\n---\n\n## 11. Complexity Classes: P, NP, NP-Complete, and NP-Hard\n\nThis is a **guaranteed conceptual question** on the final.\n\n* **Decision Problem:** A problem with a **Yes/No** answer (e.g., *\"Is there a path of length $\\le K$?\"*).\n* **Optimization Problem:** A problem asking for the **best** value (e.g., *\"What is the shortest path?\"*).\n\n| Class | Definition | Intuition | Examples |\n| :--- | :--- | :--- | :--- |\n| **P** | **Polynomial Time.** Decision problems that can be **solved** in polynomial time ($O(n^k)$) by a deterministic algorithm. | *Easy to solve* (tractable). | Sorting, Binary Search, Dijkstra, Shortest Path, MST. |\n| **NP** | **Non-Deterministic Polynomial Time.** Decision problems whose candidate solution can be **verified** in polynomial time. | *Easy to check* if someone gives you the answer. (Note: $P \\subseteq NP$). | Sudoku, 0-1 Knapsack (decision), TSP (decision), Hamiltonian Circuit. |\n| **NP-Hard** | Problems that are **at least as hard as the hardest problems in NP**. Every problem in NP can be reduced to it in polynomial time. | Does **not** have to be in NP (can be optimization or even undecidable). | Halting Problem, Optimization version of TSP. |\n| **NP-Complete** | Problems that are **both in NP and NP-Hard**. | The hardest decision problems in NP. If *any* NP-Complete problem is solved in polynomial time, then $P = NP$. | SAT, 3-SAT, Clique, Hamiltonian Circuit, Subset Sum. |\n\n**The Key Difference between P and NP:**\n* **P** = problems we can **solve** quickly (in polynomial time).\n* **NP** = problems where, if someone hands us a solution, we can **verify** it quickly (in polynomial time).\n* Whether $P = NP$ is the biggest unsolved question in computer science.\n\n---\n\n## 12. Worked Solutions to Your Midterm Questions\n\n### Midterm 1 — Q1: Double Hashing & Rehashing\n**Question:** $m = 5$, $h_1(k) = k \\bmod 5$, $h_2(k) = 3 - (k \\bmod 3)$. Insert: `12, 18, 23, 7, 30`. What happens if we rehash?\n\n**Step-by-step Insertion:**\nFormula: $h(k, i) = (h_1(k) + i \\cdot h_2(k)) \\bmod 5$.\n1. **Insert 12:** $h_1(12) = 12 \\bmod 5 = 2$. Slot 2 is empty $\\implies$ **Table[2] = 12**.\n2. **Insert 18:** $h_1(18) = 18 \\bmod 5 = 3$. Slot 3 is empty $\\implies$ **Table[3] = 18**.\n3. **Insert 23:** $h_1(23) = 23 \\bmod 5 = 3$ (Collision!).\n   * $h_2(23) = 3 - (23 \\bmod 3) = 3 - 2 = 1$.\n   * $i=1$: $(3 + 1 \\cdot 1) \\bmod 5 = 4$. Slot 4 is empty $\\implies$ **Table[4] = 23**.\n4. **Insert 7:** $h_1(7) = 7 \\bmod 5 = 2$ (Collision!).\n   * $h_2(7) = 3 - (7 \\bmod 3) = 3 - 1 = 2$.\n   * $i=1$: $(2 + 1 \\cdot 2) \\bmod 5 = 4$ (Collision!).\n   * $i=2$: $(2 + 2 \\cdot 2) \\bmod 5 = 6 \\bmod 5 = 1$. Slot 1 is empty $\\implies$ **Table[1] = 7**.\n5. **Insert 30:** $h_1(30) = 30 \\bmod 5 = 0$. Slot 0 is empty $\\implies$ **Table[0] = 30**.\n\n**Final Table:** `[0]: 30, [1]: 7, [2]: 12, [3]: 18, [4]: 23`.\n**Rehashing:** If we rehash, the new table size $m_{\\text{new}}$ should be the **smallest prime number $\\ge 2m$**. Since $2 \\times 5 = 10$, **$m_{\\text{new}} = 11$**.\n\n---\n\n### Midterm 1 — Q2: 0-1 Knapsack (Cargo Plane)\n**Question:** Max capacity $W = 7$. Items: (wt 2, val 3), (wt 3, val 4), (wt 4, val 5), (wt 5, val 8).\n\n| Item $(w_i, v_i)$ \\ $w$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |\n| :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |\n| **0 (none)** | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |\n| **1 (2, 3)** | 0 | 0 | 3 | 3 | 3 | 3 | 3 | 3 |\n| **2 (3, 4)** | 0 | 0 | 3 | 4 | 4 | 7 | 7 | 7 |\n| **3 (4, 5)** | 0 | 0 | 3 | 4 | 5 | 7 | 8 | 9 |\n| **4 (5, 8)** | 0 | 0 | 3 | 4 | 5 | 8 | 8 | **11** |\n\n* **Max Value:** $P[4][7] = 11$.\n* **Backtracking:** $P[4][7] = 11 \\ne P[3][7] = 9 \\implies$ **Take Item 4** (remaining $w = 7 - 5 = 2$).\n  $P[3][2] = 3 == P[2][2] == P[1][2] \\ne P[0][2] = 0 \\implies$ **Take Item 1** (remaining $w = 2 - 2 = 0$).\n* **Selected Items:** Item 1 (wt 2, val 3) + Item 4 (wt 5, val 8) = Weight 7, Value **11**.\n\n---\n\n### Midterm 1 — Q3: Aggregate Cost for Dynamic Array ($N = 8$)\n**Question:** Array doubles when full. Calculate aggregate cost for $N = 8$ insertions.\n\n| Operation ($i$) | Capacity Before | Resize? | Copy Cost | Insert Cost | Total Cost $c_i$ |\n| :-: | :-: | :-: | :-: | :-: | :-: |\n| 1 | 1 | No | 0 | 1 | 1 |\n| 2 | 1 $\\to$ 2 | Yes | 1 | 1 | 2 |\n| 3 | 2 $\\to$ 4 | Yes | 2 | 1 | 3 |\n| 4 | 4 | No | 0 | 1 | 1 |\n| 5 | 4 $\\to$ 8 | Yes | 4 | 1 | 5 |\n| 6 | 8 | No | 0 | 1 | 1 |\n| 7 | 8 | No | 0 | 1 | 1 |\n| 8 | 8 | No | 0 | 1 | 1 |\n\n* **Total Cost:** $1 + 2 + 3 + 1 + 5 + 1 + 1 + 1 = 15$.\n* **Amortized Cost per Operation:** $\\frac{15}{8} = 1.875 \\in O(1)$.\n\n---\n\n### Midterm 1 — Q4: Robin Hood Linear Probing Logic (Flowchart Steps)\n**Logic to draw in a flowchart for inserting `key` into `Table[0..M-1]`:**\n1. Initialize `idx = key % M`, `dist = 0` (probe distance of `key`).\n2. Loop while `Table[idx]` is **NOT EMPTY**:\n   * Calculate existing element's probe distance: `existing_dist = (idx - (Table[idx] % M) + M) % M`.\n   * If `dist > existing_dist`:\n     * **Swap** `key` with `Table[idx]`.\n     * **Swap** `dist` with `existing_dist`.\n   * Move to next slot: `idx = (idx + 1) % M`, `dist = dist + 1`.\n3. Place `Table[idx] = key` and **STOP**.\n\n---\n\n### Midterm 2 — Q1: Path and Distance from `A` to `X` Using `parent[]` and Adjacency Matrix\n**Question:** Given `parent[]` array (from Dijkstra/BFS) and `adj[V][V]` matrix, find the path and total distance from `A` to `X`.\n\n**Algorithm / Flowchart Logic:**\n1. Initialize `curr = X`, `totalDist = 0`, and an empty `stack` (to reverse the path).\n2. Loop while `curr != A` and `curr != -1`:\n   * `push(stack, curr)`\n   * `prev = parent[curr]`\n   * `totalDist = totalDist + adj[prev][curr]`\n   * `curr = prev`\n3. If `curr == -1`: print `\"No path exists\"`.\n4. Else: `push(stack, A)`, pop and print all elements of `stack` (gives path `A -> ... -> X`), and print `totalDist`.\n\n---\n\n### Midterm 2 — Q2: Search in Row-Wise and Column-Wise Sorted Matrix in $O(n)$\n**Question:** Find `x` in an $n \\times n$ matrix sorted in ascending order by both rows and columns in $O(n)$ time.\n\n**Key Idea (Staircase Search — Decrease-and-Conquer):**\nStart at the **top-right corner** `(row = 0, col = n - 1)`.\n* If `M[row][col] == x`: Found!\n* If `M[row][col] > x`: Move **LEFT** (`col--`), eliminating the entire column below it.\n* If `M[row][col] < x`: Move **DOWN** (`row++`), eliminating the entire row to its left.\n* Maximum steps: $2n \\implies O(n)$.\n\n```c\n// O(n) Sorted Matrix Search in C\nint searchMatrix(int n, int M[n][n], int x) {\n    int row = 0, col = n - 1;\n    while (row < n && col >= 0) {\n        if (M[row][col] == x) {\n            printf(\"Found at (%d, %d)\\n\", row, col);\n            return 1;\n        } else if (M[row][col] > x) {\n            col--; // Move left\n        } else {\n            row++; // Move down\n        }\n    }\n    printf(\"Not found\\n\");\n    return 0;\n}\n```\n**4x4 Trace Example (Search $x = 29$):**\n$$\\begin{pmatrix} 10 & 20 & 30 & \\mathbf{40} \\\\ 15 & 25 & \\mathbf{35} & 45 \\\\ 27 & \\mathbf{29} & 37 & 48 \\\\ 32 & 33 & 39 & 50 \\end{pmatrix}$$\n1. Start at `(0, 3) = 40`: $40 > 29 \\implies$ move left to `(0, 2) = 30`.\n2. `(0, 2) = 30`: $30 > 29 \\implies$ move left to `(0, 1) = 20`.\n3. `(0, 1) = 20`: $20 < 29 \\implies$ move down to `(1, 1) = 25`.\n4. `(1, 1) = 25`: $25 < 29 \\implies$ move down to `(2, 1) = 29`. **Found!**";

  // Map chapter numbers to matching interactive visualizers
  const CHAPTER_VIZ = {
    1: [{ id: 'insertion-sort', label: 'Insertion Sort' }, { id: 'master-theorem', label: 'Master Theorem' }],
    2: [{ id: 'amortized-array', label: 'Dynamic Array' }, { id: 'binary-counter', label: 'Binary Counter' }],
    3: [{ id: 'dp-knapsack', label: '0-1 Knapsack' }, { id: 'dp-coin-change', label: 'Coin Change' }],
    4: [{ id: 'dp-edit-distance', label: 'Edit Distance' }, { id: 'dp-lcs', label: 'LCS' }, { id: 'dp-matrix-chain', label: 'Matrix Chain' }],
    5: [{ id: 'hash-open', label: 'Hash Table Lab' }],
    6: [{ id: 'hash-chaining', label: 'Chaining & α Curve' }],
    7: [{ id: 'tree-avl', label: 'AVL Tree' }, { id: 'tree-rb', label: 'Red-Black Tree' }],
    8: [{ id: 'graph-dijkstra', label: 'Dijkstra' }, { id: 'graph-floyd', label: 'Floyd-Warshall' }],
    9: [{ id: 'bt-nqueens', label: 'N-Queens' }, { id: 'bnb-explorer', label: 'Branch-and-Bound' }],
    10: [{ id: 'str-boyer-moore', label: 'Boyer-Moore' }],
    11: [{ id: 'complexity-np', label: 'P vs NP Quiz' }],
    12: [{ id: 'likely-questions', label: '🎯 Likely Questions' }, { id: 'matrix-search', label: 'Matrix Search' }],
  };

  function slugify(str) {
    return str
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s/g, '-');
  }

  function unicodeMathFallback(tex) {
    return tex
      .replace(/\\text\{([^}]*)\}/g, '$1')
      .replace(/\\mathbf\{([^}]*)\}/g, '$1')
      .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)')
      .replace(/\\sqrt\{([^}]*)\}/g, '√($1)')
      .replace(/\\sum_\{([^}]*)\}\^\{([^}]*)\}/g, '∑($1..$2)')
      .replace(/\\sum/g, '∑')
      .replace(/\\Theta/g, 'Θ')
      .replace(/\\Omega/g, 'Ω')
      .replace(/\\Phi/g, 'Φ')
      .replace(/\\alpha/g, 'α')
      .replace(/\\infty/g, '∞')
      .replace(/\\le/g, '≤')
      .replace(/\\ge/g, '≥')
      .replace(/\\ne/g, '≠')
      .replace(/\\approx/g, '≈')
      .replace(/\\implies/g, '⇒')
      .replace(/\\to/g, '→')
      .replace(/\\in/g, '∈')
      .replace(/\\subseteq/g, '⊆')
      .replace(/\\cdot/g, '·')
      .replace(/\\times/g, '×')
      .replace(/\\lor/g, '∨')
      .replace(/\\land/g, '∧')
      .replace(/\\lfloor/g, '⌊')
      .replace(/\\rfloor/g, '⌋')
      .replace(/\\dots/g, '…')
      .replace(/\\bmod/g, 'mod')
      .replace(/\\quad|\\;|\\,|\\big|\\left|\\right/g, ' ')
      .replace(/\\\\/g, '\n')
      .trim();
  }

  function renderMath(tex, displayMode) {
    const clean = tex.trim();
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        return window.katex.renderToString(clean, { displayMode, throwOnError: false });
      } catch (_) {}
    }
    const fb = escapeHtml(unicodeMathFallback(clean));
    return displayMode
      ? `<span class="sg-math-fallback">${fb}</span>`
      : `<code>${fb}</code>`;
  }

  function renderInline(text) {
    // 1. Protect inline code spans first
    const codeTokens = [];
    let s = text.replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${escapeHtml(code)}</code>`);
      return `\u0000CODE${idx}\u0000`;
    });

    // 2. Protect inline math $...$ (avoid matching $$)
    const mathTokens = [];
    s = s.replace(/\$([^$\n]+?)\$/g, (_, tex) => {
      const idx = mathTokens.length;
      mathTokens.push(renderMath(tex, false));
      return `\u0000MATH${idx}\u0000`;
    });

    // 3. Escape HTML on remaining plain text
    s = escapeHtml(s);

    // 4. Links [label](href)
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
      if (href.startsWith('#')) {
        return `<a href="${href}" class="sg-toc-link" data-anchor="${href.slice(1)}">${label}</a>`;
      }
      return `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
    });

    // 5. Bold & Italic
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');

    // 6. Restore math & code tokens
    s = s.replace(/\u0000MATH(\d+)\u0000/g, (_, i) => mathTokens[Number(i)]);
    s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeTokens[Number(i)]);
    return s;
  }

  function renderMarkdownBlock(mdText) {
    const lines = mdText.replace(/\r\n/g, '\n').split('\n');
    let out = '';
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) { i++; continue; }

      // Horizontal rule
      if (/^---+$/.test(trimmed)) {
        out += '<hr />';
        i++;
        continue;
      }

      // Fenced code block ```lang
      const fenceMatch = trimmed.match(/^```(\w*)/);
      if (fenceMatch) {
        const lang = fenceMatch[1] || 'code';
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // skip closing ```
        const rawCode = codeLines.join('\n');
        out += `
          <div class="sg-code-wrap">
            <div class="sg-code-lang">
              <span>${escapeHtml(lang)}</span>
              <button class="btn sg-copy-btn" style="padding:2px 8px;font-size:11px">Copy</button>
            </div>
            <pre><code>${escapeHtml(rawCode)}</code></pre>
          </div>`;
        continue;
      }

      // Display math block $$...$$ (single or multi-line)
      if (trimmed.startsWith('$$')) {
        let tex = trimmed.slice(2);
        if (tex.endsWith('$$') && tex.length >= 2) {
          tex = tex.slice(0, -2);
          i++;
        } else {
          const mathLines = [tex];
          i++;
          while (i < lines.length) {
            const cur = lines[i].trim();
            if (cur.endsWith('$$')) {
              mathLines.push(cur.slice(0, -2));
              i++;
              break;
            }
            mathLines.push(lines[i]);
            i++;
          }
          tex = mathLines.join('\n');
        }
        out += `<div class="sg-math-block">${renderMath(tex, true)}</div>`;
        continue;
      }

      // Headings
      const hMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
      if (hMatch) {
        const level = hMatch[1].length;
        const text = hMatch[2];
        const id = slugify(text);
        out += `<h${level} id="${id}">${renderInline(text)}</h${level}>`;
        i++;
        continue;
      }

      // Markdown Table
      if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|?$/.test(lines[i + 1].trim())) {
        const parseRow = (r) =>
          r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
        const headers = parseRow(lines[i]);
        const aligns = parseRow(lines[i + 1]).map((sep) => {
          if (sep.startsWith(':') && sep.endsWith(':')) return 'center';
          if (sep.endsWith(':')) return 'right';
          return 'left';
        });
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          rows.push(parseRow(lines[i]));
          i++;
        }
        out += `<div class="sg-table-wrap"><table class="sg-table"><thead><tr>${headers
          .map((h, ci) => `<th style="text-align:${aligns[ci] || 'left'}">${renderInline(h)}</th>`)
          .join('')}</tr></thead><tbody>${rows
          .map(
            (r) =>
              `<tr>${r
                .map((c, ci) => `<td style="text-align:${aligns[ci] || 'left'}">${renderInline(c)}</td>`)
                .join('')}</tr>`
          )
          .join('')}</tbody></table></div>`;
        continue;
      }

      // Lists (unordered * / - and ordered 1. with 1-level nesting)
      if (/^(\s*)([*-]|\d+\.)\s+/.test(line)) {
        const rootOrdered = /^\s*\d+\.\s+/.test(line);
        const tag = rootOrdered ? 'ol' : 'ul';
        out += `<${tag}>`;
        while (i < lines.length) {
          const cur = lines[i];
          if (!cur.trim()) { i++; break; }
          const m = cur.match(/^(\s*)([*-]|\d+\.)\s+(.*)$/);
          if (!m) break;
          const indent = m[1].length;
          if (indent >= 2) {
            // Nested sub-list
            const subTag = /^\d+\./.test(m[2]) ? 'ol' : 'ul';
            out += `<${subTag}>`;
            while (i < lines.length) {
              const sm = lines[i].match(/^(\s{2,})([*-]|\d+\.)\s+(.*)$/);
              if (!sm) break;
              out += `<li>${renderInline(sm[3])}</li>`;
              i++;
            }
            out += `</${subTag}>`;
          } else {
            let itemText = m[3];
            i++;
            // Collect continuation lines (indented text or display math belonging to list item)
            while (i < lines.length && lines[i].startsWith('  ') && !/^\s+([*-]|\d+\.)\s+/.test(lines[i])) {
              const cont = lines[i].trim();
              if (cont.startsWith('$$') && cont.endsWith('$$')) {
                itemText += `<div class="sg-math-block">${renderMath(cont.slice(2, -2), true)}</div>`;
              } else {
                itemText += ' ' + renderInline(cont);
              }
              i++;
            }
            // Note: itemText may already contain pre-rendered math block if continuation had $$
            const renderedHead = itemText.includes('<div class="sg-math-block">')
              ? itemText.replace(/^([^<]+)/, (p) => renderInline(p))
              : renderInline(itemText);
            out += `<li>${renderedHead}</li>`;
          }
        }
        out += `</${tag}>`;
        continue;
      }

      // Paragraph (collect consecutive plain lines)
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^---+$/.test(lines[i].trim()) &&
        !/^#{1,4}\s+/.test(lines[i].trim()) &&
        !lines[i].trim().startsWith('```') &&
        !lines[i].trim().startsWith('$$') &&
        !lines[i].trim().startsWith('|') &&
        !/^(\s*)([*-]|\d+\.)\s+/.test(lines[i])
      ) {
        paraLines.push(lines[i].trim());
        i++;
      }
      if (paraLines.length) {
        out += `<p>${renderInline(paraLines.join(' '))}</p>`;
      }
    }

    return out;
  }

  function splitIntoSections(md) {
    const normalized = md.replace(/\r\n/g, '\n');
    const parts = normalized.split(/\n(?=## )/);
    const intro = parts[0] || '';
    const sections = parts.slice(1).map((raw) => {
      const firstNl = raw.indexOf('\n');
      const headingLine = (firstNl === -1 ? raw : raw.slice(0, firstNl)).replace(/^##\s+/, '').trim();
      const body = firstNl === -1 ? '' : raw.slice(firstNl + 1);
      const numMatch = headingLine.match(/^(\d+)\.\s+(.*)$/);
      return {
        heading: headingLine,
        id: slugify(headingLine),
        num: numMatch ? parseInt(numMatch[1], 10) : null,
        shortTitle: numMatch ? `§${numMatch[1]} ${numMatch[2].split('(')[0].trim().slice(0, 18)}` : headingLine,
        body,
        searchText: (headingLine + ' ' + body).toLowerCase(),
      };
    });
    return { intro, sections };
  }

  registerModule({
    id: 'study-guide',
    section: 0,
    sectionTitle: 'Final Exam Prep',
    title: 'BLM 3021 — Full Study Guide (Markdown)',
    sidebarLabel: '📖 Full Study Guide',
    examBadge: '12 Chapters',
    featured: true,
    timeComplexity: 'Complete Reference',
    spaceComplexity: 'LaTeX + C + Midterms',
    codeTitle: 'Study Guide Quick Navigation',
    code: [
      '// Full BLM 3021 Study Guide embedded offline-ready:',
      '//  §1  Analysis of Non-Recursive & Recursive Algorithms',
      '//  §2  Amortized Analysis (Aggregate, Accounting, Potential)',
      '//  §3  Dynamic Programming I  (Coin Change, 0-1 Knapsack)',
      '//  §4  Dynamic Programming II (Edit Distance, LCS, MCM)',
      '//  §5  Hashing I  (Division, Mult, Horner, Probing, Robin Hood)',
      '//  §6  Hashing II (Universal Hashing, Load Factor)',
      '//  §7  Balanced Trees (AVL Rotations, Red-Black 5 Rules)',
      '//  §8  Graph Algorithms (BFS/DFS/Topo, Dijkstra, Floyd-Warshall)',
      '//  §9  Backtracking (N-Queens) & Branch-and-Bound',
      '//  §10 String Search (Brute Force, Boyer-Moore)',
      '//  §11 Complexity Classes (P, NP, NP-Complete, NP-Hard)',
      '//  §12 Worked Solutions to Midterm 1 & Midterm 2',
    ],
    notes: `
      <h3>How to Use This Page</h3>
      <ul>
        <li>Click any <strong>§1–§12</strong> chip above to jump straight to that chapter.</li>
        <li>Type into the <strong>Search Guide</strong> box to filter chapters mentioning any keyword (e.g., <code>Robin Hood</code>, <code>Master Theorem</code>, <code>Midterm</code>).</li>
        <li>Click <strong>▶ Visualize</strong> on any chapter header to jump straight into its interactive visualizer!</li>
        <li>All C code blocks have a one-click <strong>Copy</strong> button, and formulas render via KaTeX (with automatic offline Unicode fallback).</li>
      </ul>
    `,
    mount(controlsEl, stageEl, api) {
      api.setInteractiveMode();

      const { intro, sections } = splitIntoSections(RAW_MARKDOWN);
      let query = '';

      controlsEl.innerHTML = `
        <div class="ctrl-row" style="align-items:center">
          <div class="ctrl-group" style="flex:1;min-width:220px;">
            <label>Search Inside Study Guide</label>
            <input type="text" id="sgSearch" placeholder="Filter chapters by topic, formula, or midterm Q (e.g. Boyer-Moore, AVL, Knapsack)..." />
          </div>
          <button class="btn" id="sgClear" style="align-self:flex-end">Clear</button>
          <button class="btn btn-amber" id="sgToLikely" style="align-self:flex-end">🎯 Likely Questions</button>
        </div>
        <div class="ctrl-row">
          <div class="preset-chips" id="sgJumpChips">
            ${sections
              .filter((s) => s.num !== null)
              .map((s) => `<button class="preset-chip ${s.num === 12 ? 'exam' : ''}" data-jump="${s.id}">§${s.num}</button>`)
              .join('')}
          </div>
        </div>
      `;

      const searchInput = controlsEl.querySelector('#sgSearch');

      function renderGuide() {
        const q = query.trim().toLowerCase();
        const matched = sections.filter((s) => !q || s.searchText.includes(q));

        api.setMetrics([
          { label: 'Chapters', value: `${sections.filter((s) => s.num !== null).length} + TOC` },
          { label: 'Showing', value: `${matched.length} / ${sections.length} Sections`, tone: 'accent' },
          { label: 'Math Engine', value: window.katex ? 'KaTeX LaTeX ✓' : 'Unicode Fallback', tone: window.katex ? 'emerald' : 'amber' },
          { label: 'Midterm Solutions', value: 'MT1 (4) + MT2 (2)', tone: 'emerald' },
        ]);

        api.setNarration(
          'FULL GUIDE',
          `Cleanly rendered complete copy of <code>algorithm_analysis_final_study_guide.md</code> with LaTeX formulas, C implementations, tables, and direct links to every interactive visualizer.`,
          'indigo'
        );

        const introHtml = !q
          ? `<div class="sg-section">${renderMarkdownBlock(intro)}</div>`
          : '';

        const sectionsHtml = matched
          .map((sec) => {
            const vizBtns = (CHAPTER_VIZ[sec.num] || [])
              .map((v) => `<button class="btn btn-emerald" style="padding:4px 10px;font-size:11.5px" data-viz="${v.id}">▶ ${escapeHtml(v.label)}</button>`)
              .join('');

            const bodyHtml = renderMarkdownBlock(sec.body);

            return `
              <section class="sg-section" id="${sec.id}">
                <div class="sg-sec-head">
                  <h2>${renderInline(sec.heading)}</h2>
                  ${vizBtns ? `<div style="display:flex;gap:6px;flex-wrap:wrap">${vizBtns}</div>` : ''}
                </div>
                ${bodyHtml}
              </section>
            `;
          })
          .join('');

        stageEl.innerHTML = `
          <article class="sg-article">
            ${introHtml}
            ${sectionsHtml || '<div class="sg-section" style="text-align:center">No chapters match that search term.</div>'}
          </article>
        `;

        // Bind visualizer deep-links
        stageEl.querySelectorAll('[data-viz]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.viz;
            window.location.hash = id;
            loadModule(id);
          });
        });

        // Bind in-guide TOC anchor links
        stageEl.querySelectorAll('.sg-toc-link').forEach((a) => {
          a.addEventListener('click', (e) => {
            e.preventDefault();
            const raw = a.dataset.anchor;
            const norm = raw.replace(/-+/g, '-');
            const target =
              document.getElementById(raw) ||
              Array.from(stageEl.querySelectorAll('section[id], h2[id], h3[id]')).find(
                (el) => el.id.replace(/-+/g, '-') === norm
              );
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        });

        // Bind code copy buttons
        stageEl.querySelectorAll('.sg-copy-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const codeEl = btn.closest('.sg-code-wrap').querySelector('pre code');
            if (!codeEl) return;
            navigator.clipboard && navigator.clipboard.writeText(codeEl.textContent).then(() => {
              btn.textContent = 'Copied ✓';
              setTimeout(() => (btn.textContent = 'Copy'), 1200);
            });
          });
        });
      }

      controlsEl.querySelectorAll('#sgJumpChips .preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          if (query) {
            query = '';
            searchInput.value = '';
            renderGuide();
          }
          const target = document.getElementById(chip.dataset.jump);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });

      searchInput.addEventListener('input', (e) => {
        query = e.target.value;
        renderGuide();
      });

      controlsEl.querySelector('#sgClear').addEventListener('click', () => {
        query = '';
        searchInput.value = '';
        renderGuide();
      });

      controlsEl.querySelector('#sgToLikely').addEventListener('click', () => {
        window.location.hash = 'likely-questions';
        loadModule('likely-questions');
      });

      renderGuide();

      // If KaTeX defer script finishes right after mount, re-render once for full LaTeX
      if (!window.katex) {
        let attempts = 0;
        const timer = setInterval(() => {
          attempts++;
          if (window.katex) {
            clearInterval(timer);
            if (document.getElementById('sgSearch')) renderGuide();
          } else if (attempts > 25) {
            clearInterval(timer);
          }
        }, 120);
      }
    },
  });
})();
