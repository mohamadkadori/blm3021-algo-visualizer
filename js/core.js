/* =========================================================
   AlgoStudio Core — Module Registry, Playback Engine, UI Utils
   ========================================================= */

window.AlgoApp = (function () {
  const modules = [];
  let activeModule = null;
  let steps = [];
  let currentStep = 0;
  let playing = false;
  let playTimer = null;
  let renderFn = null;
  let currentCodeLines = [];

  const els = {};

  function cacheDom() {
    els.sidebar = document.getElementById('sidebar');
    els.sidebarNav = document.getElementById('sidebarNav');
    els.algoSearchInput = document.getElementById('algoSearchInput');
    els.algoBreadcrumb = document.getElementById('algoBreadcrumb');
    els.algoTitle = document.getElementById('algoTitle');
    els.complexityPills = document.getElementById('complexityPills');
    els.moduleControls = document.getElementById('moduleControls');
    els.playbackBar = document.getElementById('playbackBar');
    els.btnReset = document.getElementById('btnReset');
    els.btnPrev = document.getElementById('btnPrev');
    els.btnPlay = document.getElementById('btnPlay');
    els.btnNext = document.getElementById('btnNext');
    els.btnEnd = document.getElementById('btnEnd');
    els.stepSlider = document.getElementById('stepSlider');
    els.stepCounter = document.getElementById('stepCounter');
    els.speedSelect = document.getElementById('speedSelect');
    els.metricsStrip = document.getElementById('metricsStrip');
    els.narrationBanner = document.getElementById('narrationBanner');
    els.narrationBadge = document.getElementById('narrationBadge');
    els.narrationText = document.getElementById('narrationText');
    els.visualStage = document.getElementById('visualStage');
    els.codeMeta = document.getElementById('codeMeta');
    els.codeBlock = document.getElementById('codeBlock');
    els.notesContent = document.getElementById('notesContent');
    els.stepLog = document.getElementById('stepLog');
    els.workspace = document.getElementById('workspace');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function registerModule(mod) {
    modules.push(mod);
  }

  function getModules() {
    return modules;
  }

  function stopPlayback() {
    playing = false;
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    if (els.btnPlay) {
      els.btnPlay.textContent = '▶ Play';
      els.btnPlay.classList.remove('playing');
    }
  }

  function startPlayback() {
    if (!steps.length) return;
    if (currentStep >= steps.length - 1) {
      currentStep = 0;
    }
    playing = true;
    els.btnPlay.textContent = '⏸ Pause';
    els.btnPlay.classList.add('playing');
    renderCurrentStep();
    const delay = parseInt(els.speedSelect.value, 10) || 850;
    playTimer = setInterval(() => {
      if (currentStep < steps.length - 1) {
        currentStep++;
        renderCurrentStep();
      } else {
        stopPlayback();
      }
    }, delay);
  }

  function togglePlayback() {
    if (playing) stopPlayback();
    else startPlayback();
  }

  function setCode(lines, metaLabel) {
    currentCodeLines = lines || [];
    els.codeMeta.textContent = metaLabel || 'Pseudocode / C Reference';
    renderCode(null);
  }

  function renderCode(activeLine) {
    if (!currentCodeLines.length) {
      els.codeBlock.innerHTML = '<div class="code-line"><span class="code-ln">-</span><span>Interactive explorer (no step-by-step code)</span></div>';
      return;
    }
    const activeSet = new Set(Array.isArray(activeLine) ? activeLine : (activeLine != null ? [activeLine] : []));
    els.codeBlock.innerHTML = currentCodeLines
      .map((line, idx) => {
        const ln = idx + 1;
        const cls = activeSet.has(ln) ? 'code-line active' : 'code-line';
        return `<div class="${cls}" data-ln="${ln}"><span class="code-ln">${ln}</span><span>${escapeHtml(line)}</span></div>`;
      })
      .join('');
    if (activeSet.size > 0) {
      const firstActive = els.codeBlock.querySelector('.code-line.active');
      if (firstActive) {
        firstActive.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }

  function setMetrics(metrics) {
    if (!metrics || !metrics.length) {
      els.metricsStrip.innerHTML = '';
      return;
    }
    els.metricsStrip.innerHTML = metrics
      .map(
        (m) => `
        <div class="metric-card ${m.tone || ''}">
          <div class="metric-label">${escapeHtml(m.label)}</div>
          <div class="metric-value">${escapeHtml(m.value)}</div>
        </div>`
      )
      .join('');
  }

  function setNarration(badge, htmlText, tone) {
    els.narrationBanner.className = 'narration-banner' + (tone ? ' tone-' + tone : '');
    els.narrationBadge.textContent = badge || 'STEP';
    els.narrationText.innerHTML = htmlText || '';
  }

  function renderStepLog() {
    if (!steps.length) {
      els.stepLog.innerHTML = '<p class="muted">No recorded steps for this mode.</p>';
      return;
    }
    els.stepLog.innerHTML = steps
      .map((s, idx) => {
        const cls = idx === currentStep ? 'log-entry current' : 'log-entry';
        return `<div class="${cls}" data-step="${idx}">
          <span class="log-idx">#${idx + 1}</span>
          <span><strong>${escapeHtml(s.badge || 'STEP')}:</strong> ${s.explanation}</span>
        </div>`;
      })
      .join('');
    els.stepLog.querySelectorAll('.log-entry').forEach((el) => {
      el.addEventListener('click', () => {
        stopPlayback();
        goToStep(parseInt(el.dataset.step, 10));
      });
    });
  }

  function renderCurrentStep() {
    if (!steps.length) {
      els.stepCounter.textContent = 'Step 0 / 0';
      els.stepSlider.max = 0;
      els.stepSlider.value = 0;
      return;
    }
    const step = steps[currentStep];
    els.stepSlider.max = steps.length - 1;
    els.stepSlider.value = currentStep;
    els.stepCounter.textContent = `Step ${currentStep + 1} / ${steps.length}`;
    setMetrics(step.metrics || []);
    setNarration(step.badge || `STEP ${currentStep + 1}`, step.explanation || '', step.tone || '');
    renderCode(step.codeLine);

    if (renderFn) {
      renderFn(step, els.visualStage);
    }

    // Highlight current entry in Step Log without full rebuild
    const prev = els.stepLog.querySelector('.log-entry.current');
    if (prev) prev.classList.remove('current');
    const cur = els.stepLog.querySelector(`.log-entry[data-step="${currentStep}"]`);
    if (cur) {
      cur.classList.add('current');
      cur.scrollIntoView({ block: 'nearest' });
    }
  }

  function setSteps(newSteps, stepRenderer, startIdx = 0) {
    stopPlayback();
    steps = newSteps || [];
    renderFn = stepRenderer;
    currentStep = Math.max(0, Math.min(startIdx, Math.max(0, steps.length - 1)));
    els.playbackBar.classList.remove('hidden');
    els.narrationBanner.style.display = 'flex';
    renderStepLog();
    renderCurrentStep();
  }

  function setInteractiveMode() {
    stopPlayback();
    steps = [];
    renderFn = null;
    els.playbackBar.classList.add('hidden');
    els.metricsStrip.innerHTML = '';
    els.stepLog.innerHTML = '<p class="muted">Interactive exploration mode (live controls above).</p>';
  }

  function goToStep(idx) {
    if (!steps.length) return;
    currentStep = Math.max(0, Math.min(idx, steps.length - 1));
    renderCurrentStep();
  }

  function loadModule(id) {
    const mod = modules.find((m) => m.id === id);
    if (!mod) return;
    stopPlayback();
    activeModule = mod;

    els.algoBreadcrumb.textContent = `Section ${mod.section} · ${mod.sectionTitle}`;
    els.algoTitle.textContent = mod.title;

    const pills = [];
    if (mod.timeComplexity) pills.push(`<span class="pill time">Time: <strong>${escapeHtml(mod.timeComplexity)}</strong></span>`);
    if (mod.spaceComplexity) pills.push(`<span class="pill space">Space: <strong>${escapeHtml(mod.spaceComplexity)}</strong></span>`);
    if (mod.examTag) pills.push(`<span class="pill" style="border-color:var(--amber);color:var(--amber)">★ ${escapeHtml(mod.examTag)}</span>`);
    els.complexityPills.innerHTML = pills.join('');

    setCode(mod.code || [], mod.codeTitle || 'Pseudocode / C Reference');
    els.notesContent.innerHTML = mod.notes || '<p class="muted">No notes available.</p>';
    els.moduleControls.innerHTML = '';
    els.visualStage.innerHTML = '';
    els.metricsStrip.innerHTML = '';
    els.narrationBanner.style.display = 'flex';

    // Update active sidebar item
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.id === id);
    });

    // Close mobile sidebar
    els.sidebar.classList.remove('open');

    // Mount module
    mod.mount(els.moduleControls, els.visualStage, {
      setSteps,
      setInteractiveMode,
      setCode,
      setMetrics,
      setNarration,
      goToStep,
      escapeHtml,
    });
  }

  function isPrime(n) {
    if (n < 2) return false;
    for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  }

  function nextPrime(n) {
    let x = Math.max(2, Math.ceil(n));
    while (!isPrime(x)) x++;
    return x;
  }

  function parseNumberList(str, fallback = []) {
    const arr = String(str)
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => !Number.isNaN(n));
    return arr.length ? arr : fallback;
  }

  function bindGlobalControls() {
    els.btnReset.addEventListener('click', () => { stopPlayback(); goToStep(0); });
    els.btnPrev.addEventListener('click', () => { stopPlayback(); goToStep(currentStep - 1); });
    els.btnNext.addEventListener('click', () => { stopPlayback(); goToStep(currentStep + 1); });
    els.btnEnd.addEventListener('click', () => { stopPlayback(); goToStep(steps.length - 1); });
    els.btnPlay.addEventListener('click', togglePlayback);

    els.stepSlider.addEventListener('input', (e) => {
      stopPlayback();
      goToStep(parseInt(e.target.value, 10));
    });

    els.speedSelect.addEventListener('change', () => {
      if (playing) {
        stopPlayback();
        startPlayback();
      }
    });

    // Inspector tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.inspector-pane').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('pane-' + btn.dataset.tab).classList.add('active');
      });
    });

    // Toggle inspector
    document.getElementById('toggleInspectorBtn').addEventListener('click', () => {
      els.workspace.classList.toggle('inspector-hidden');
    });

    // Theme toggle
    const savedTheme = localStorage.getItem('algostudio_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('algostudio_theme', next);
    });

    // Mobile sidebar
    document.getElementById('openSidebarBtn').addEventListener('click', () => els.sidebar.classList.add('open'));
    document.getElementById('closeSidebarBtn').addEventListener('click', () => els.sidebar.classList.remove('open'));

    // Cheat sheet modal
    const modal = document.getElementById('cheatSheetModal');
    document.getElementById('openCheatSheetBtn').addEventListener('click', () => modal.classList.remove('hidden'));
    document.getElementById('closeCheatSheetBtn').addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });

    // Keyboard shortcuts (ignored when typing in inputs)
    document.addEventListener('keydown', (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (!modal.classList.contains('hidden')) {
        if (e.key === 'Escape') modal.classList.add('hidden');
        return;
      }
      if (e.code === 'Space' && steps.length) {
        e.preventDefault();
        togglePlayback();
      } else if (e.key === 'ArrowRight' && steps.length) {
        e.preventDefault();
        stopPlayback();
        goToStep(currentStep + 1);
      } else if (e.key === 'ArrowLeft' && steps.length) {
        e.preventDefault();
        stopPlayback();
        goToStep(currentStep - 1);
      } else if ((e.key === 'r' || e.key === 'R') && steps.length) {
        stopPlayback();
        goToStep(0);
      } else if ((e.key === 'e' || e.key === 'E') && steps.length) {
        stopPlayback();
        goToStep(steps.length - 1);
      } else if (e.key === 'i' || e.key === 'I') {
        els.workspace.classList.toggle('inspector-hidden');
      }
    });
  }

  return {
    cacheDom,
    bindGlobalControls,
    registerModule,
    getModules,
    loadModule,
    escapeHtml,
    isPrime,
    nextPrime,
    parseNumberList,
  };
})();
