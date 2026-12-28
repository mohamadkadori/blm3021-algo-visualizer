/* =========================================================
   AlgoStudio App Bootstrap — Sidebar Navigation & Search
   ========================================================= */

(function () {
  const { cacheDom, bindGlobalControls, getModules, loadModule, escapeHtml } = window.AlgoApp;

  const sectionHeaders = {
    0: '★ Final Exam Prep',
    1: '1. Foundations & Recurrences',
    2: '2. Amortized Analysis',
    3: '3. Dynamic Programming – I',
    4: '4. Dynamic Programming – II',
    5: '5–6. Hashing Algorithms',
    6: '5–6. Hashing Algorithms',
    7: '7. Balanced Trees',
    8: '8. Graph Algorithms',
    9: '9. Backtracking & B&B',
    10: '10. String Search',
    11: '11. Complexity Classes',
  };

  function buildSidebar(filter = '') {
    const nav = document.getElementById('sidebarNav');
    const q = filter.trim().toLowerCase();
    const mods = [...getModules()].sort((a, b) => a.section - b.section);

    const groups = new Map();
    mods.forEach((m) => {
      const hay = `${m.title} ${m.sidebarLabel} ${m.sectionTitle} ${m.examBadge || ''}`.toLowerCase();
      if (q && !hay.includes(q)) return;
      const gName = sectionHeaders[m.section] || `${m.section}. ${m.sectionTitle}`;
      if (!groups.has(gName)) groups.set(gName, []);
      groups.get(gName).push(m);
    });

    if (!groups.size) {
      nav.innerHTML = '<div style="padding:14px;color:var(--text-muted);font-size:12.5px">No algorithms match your search.</div>';
      return;
    }

    let html = '';
    for (const [gName, list] of groups.entries()) {
      html += `<div class="nav-group"><div class="nav-group-title">${escapeHtml(gName)}</div>`;
      list.forEach((m) => {
        const badge = m.examBadge ? `<span class="nav-badge">${escapeHtml(m.examBadge)}</span>` : '';
        const featCls = m.featured ? ' nav-featured' : '';
        html += `<button class="nav-item${featCls}" data-id="${m.id}"><span>${escapeHtml(m.sidebarLabel || m.title)}</span>${badge}</button>`;
      });
      html += '</div>';
    }
    nav.innerHTML = html;

    nav.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        window.location.hash = id;
        loadModule(id);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    cacheDom();
    bindGlobalControls();
    buildSidebar();

    const searchInput = document.getElementById('algoSearchInput');
    searchInput.addEventListener('input', (e) => {
      buildSidebar(e.target.value);
      const curId = window.location.hash.replace('#', '');
      document.querySelectorAll('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.id === curId));
    });

    const hashId = window.location.hash.replace('#', '');
    const mods = getModules();
    const initial = mods.find((m) => m.id === hashId) ? hashId : 'likely-questions';
    loadModule(initial);

    const openLikelyBtn = document.getElementById('openLikelyBtn');
    if (openLikelyBtn) {
      openLikelyBtn.addEventListener('click', () => {
        window.location.hash = 'likely-questions';
        loadModule('likely-questions');
      });
    }

    const openGuideBtn = document.getElementById('openGuideBtn');
    if (openGuideBtn) {
      openGuideBtn.addEventListener('click', () => {
        window.location.hash = 'study-guide';
        loadModule('study-guide');
      });
    }
  });
})();
