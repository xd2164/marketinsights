/**
 * Artificial Analysis Dashboard
 * Displays LLM and media benchmark data from artificialanalysis.ai
 */

export class ArtificialAnalysisDashboard {
  constructor(container) {
    this.container = container;
    this.data = {};
    this.activeTab = 'llms-models';
  }

  async load() {
    this.renderSkeleton();
    const datasets = ['llms-models', 'text-to-image', 'image-editing', 'text-to-speech', 'text-to-video', 'image-to-video'];
    try {
      await Promise.all(datasets.map(async (name) => {
        const res = await fetch(`/api/artificial-analysis/${name}`);
        if (res.ok) this.data[name] = await res.json();
      }));
      this.render();
    } catch (err) {
      console.error('Error loading Artificial Analysis data:', err);
      this.renderError(err);
    }
  }

  renderSkeleton() {
    this.container.innerHTML = `
      <div class="aa-dashboard">
        <header class="aa-header">
          <h1>Artificial Analysis</h1>
          <p class="aa-subtitle">Model benchmarks from <a href="https://artificialanalysis.ai/" target="_blank" rel="noopener">artificialanalysis.ai</a></p>
        </header>
        <div class="aa-loading">Loading…</div>
      </div>
    `;
  }

  renderError(err) {
    this.container.innerHTML = `
      <div class="aa-dashboard">
        <header class="aa-header">
          <h1>Artificial Analysis</h1>
        </header>
        <div class="aa-error">
          <p>Could not load data. Make sure the server is running and you have run the download script.</p>
          <pre>${err.message}</pre>
        </div>
      </div>
    `;
  }

  render() {
    const llms = this.data['llms-models']?.data ?? [];
    const tabs = [
      { id: 'llms-models', label: 'LLMs', count: llms.length },
      { id: 'text-to-image', label: 'Text-to-Image', count: this.data['text-to-image']?.data?.length ?? 0 },
      { id: 'image-editing', label: 'Image Editing', count: this.data['image-editing']?.data?.length ?? 0 },
      { id: 'text-to-speech', label: 'Text-to-Speech', count: this.data['text-to-speech']?.data?.length ?? 0 },
      { id: 'text-to-video', label: 'Text-to-Video', count: this.data['text-to-video']?.data?.length ?? 0 },
      { id: 'image-to-video', label: 'Image-to-Video', count: this.data['image-to-video']?.data?.length ?? 0 },
    ];

    this.container.innerHTML = `
      <div class="aa-dashboard">
        <header class="aa-header">
          <h1>Artificial Analysis</h1>
          <p class="aa-subtitle">Model benchmarks from <a href="https://artificialanalysis.ai/" target="_blank" rel="noopener">artificialanalysis.ai</a></p>
        </header>

        <div class="aa-stats">
          <div class="aa-stat-card">
            <span class="aa-stat-value">${llms.length}</span>
            <span class="aa-stat-label">LLM models</span>
          </div>
          <div class="aa-stat-card">
            <span class="aa-stat-value">${this.data['text-to-image']?.data?.length ?? 0}</span>
            <span class="aa-stat-label">Text-to-image</span>
          </div>
          <div class="aa-stat-card">
            <span class="aa-stat-value">${this.data['text-to-video']?.data?.length ?? 0}</span>
            <span class="aa-stat-label">Text-to-video</span>
          </div>
        </div>

        <nav class="aa-tabs">
          ${tabs.map(t => `
            <button type="button" class="aa-tab ${t.id === this.activeTab ? 'active' : ''}" data-tab="${t.id}">
              ${t.label} <span class="aa-tab-count">(${t.count})</span>
            </button>
          `).join('')}
        </nav>

        <div class="aa-content">
          ${this.renderTabContent(this.activeTab)}
        </div>
      </div>
    `;

    this.container.querySelectorAll('.aa-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.tab;
        this.render();
      });
    });
  }

  renderTabContent(tabId) {
    const list = this.data[tabId]?.data ?? [];
    if (tabId === 'llms-models') return this.renderLLMs(list);
    return this.renderMediaTable(list);
  }

  renderLLMs(list) {
    const top = list.slice(0, 50);
    return `
      <section class="aa-section">
        <h2>LLM models (top 50)</h2>
        <div class="aa-table-wrap">
          <table class="aa-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Model</th>
                <th>Creator</th>
                <th>Intelligence</th>
                <th>Coding</th>
                <th>Math</th>
                <th>Output $/1M</th>
                <th>Speed (tok/s)</th>
              </tr>
            </thead>
            <tbody>
              ${top.map((m, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td><strong>${escapeHtml(m.name ?? '')}</strong></td>
                  <td>${escapeHtml(m.model_creator?.name ?? '—')}</td>
                  <td>${num(m.evaluations?.artificial_analysis_intelligence_index)}</td>
                  <td>${num(m.evaluations?.artificial_analysis_coding_index)}</td>
                  <td>${num(m.evaluations?.artificial_analysis_math_index)}</td>
                  <td>$${num(m.pricing?.price_1m_output_tokens)}</td>
                  <td>${num(m.median_output_tokens_per_second)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  renderMediaTable(list) {
    const top = list.slice(0, 30);
    return `
      <section class="aa-section">
        <h2>${top.length} models</h2>
        <div class="aa-table-wrap">
          <table class="aa-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Model</th>
                <th>Creator</th>
                <th>ELO</th>
                <th>CI 95%</th>
                <th>Appearances</th>
                <th>Release</th>
              </tr>
            </thead>
            <tbody>
              ${top.map(m => `
                <tr>
                  <td>${m.rank ?? '—'}</td>
                  <td><strong>${escapeHtml(m.name ?? '')}</strong></td>
                  <td>${escapeHtml(m.model_creator?.name ?? '—')}</td>
                  <td>${num(m.elo)}</td>
                  <td>${escapeHtml(m.ci95 ?? '—')}</td>
                  <td>${num(m.appearances)}</td>
                  <td>${escapeHtml(m.release_date ?? '—')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }
}

function escapeHtml(s) {
  if (s == null) return '';
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

function num(n) {
  if (n == null) return '—';
  if (typeof n === 'number') return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
  return String(n);
}
