/**
 * Evidence Ladder Visualization Component
 * Displays evidence organized by type and maturity
 */

export class EvidenceLadder {
  constructor(container) {
    this.container = container;
    this.evidence = [];
  }

  async load() {
    try {
      const ladder = await fetch('/api/evidence/ladder/maturity').then(r => r.json());
      this.evidence = ladder;
      this.render();
    } catch (error) {
      console.error('Error loading evidence ladder:', error);
      this.renderError(error);
    }
  }

  render() {
    const evidenceTypes = {
      experimental: { label: 'Experimental Studies', color: '#667eea' },
      quasi_experimental: { label: 'Quasi-Experimental Studies', color: '#764ba2' },
      implementation: { label: 'Implementation Data', color: '#51cf66' },
      qualitative: { label: 'Qualitative Insights', color: '#ffa94d' },
      market: { label: 'Market Context', color: '#ff6b6b' }
    };

    const maturityOrder = ['emerging', 'developing', 'mature', 'established'];
    const maturityLabels = {
      emerging: 'Emerging',
      developing: 'Developing',
      mature: 'Mature',
      established: 'Established'
    };

    let html = '<div class="evidence-ladder">';

    Object.entries(evidenceTypes).forEach(([type, config]) => {
      const items = this.evidence[type] || [];
      if (items.length === 0) return;

      html += `
        <div class="ladder-section" data-type="${type}">
          <div class="ladder-section-header" style="border-left: 4px solid ${config.color}">
            <h3>${config.label}</h3>
            <span class="count-badge">${items.length}</span>
          </div>
          <div class="ladder-items">
      `;

      // Group by maturity
      const byMaturity = {};
      items.forEach(item => {
        const maturity = item.maturity || 'emerging';
        if (!byMaturity[maturity]) byMaturity[maturity] = [];
        byMaturity[maturity].push(item);
      });

      maturityOrder.forEach(maturity => {
        if (!byMaturity[maturity]) return;

        html += `
          <div class="maturity-group" data-maturity="${maturity}">
            <div class="maturity-header">
              <span class="maturity-label">${maturityLabels[maturity]}</span>
              <span class="maturity-count">${byMaturity[maturity].length}</span>
            </div>
            <div class="evidence-items">
        `;

        byMaturity[maturity].forEach(item => {
          html += this.renderEvidenceItem(item);
        });

        html += `
            </div>
          </div>
        `;
      });

      html += `
          </div>
        </div>
      `;
    });

    html += '</div>';
    this.container.innerHTML = html;
  }

  renderEvidenceItem(item) {
    const confidence = item.confidence || 0;
    const confidenceColor = confidence > 0.7 ? '#51cf66' : confidence > 0.4 ? '#ffa94d' : '#ff6b6b';
    
    return `
      <div class="evidence-item" data-id="${item.id}">
        <div class="evidence-item-header">
          <h4>${this.escapeHtml(item.title)}</h4>
          <div class="confidence-indicator" style="background: ${confidenceColor}">
            ${Math.round(confidence * 100)}%
          </div>
        </div>
        ${item.description ? `<p class="evidence-description">${this.escapeHtml(item.description)}</p>` : ''}
        <div class="evidence-meta">
          ${item.intervention?.name ? `<span class="meta-tag">${this.escapeHtml(item.intervention.name)}</span>` : ''}
          ${item.date ? `<span class="meta-date">${new Date(item.date).toLocaleDateString()}</span>` : ''}
        </div>
      </div>
    `;
  }

  renderError(error) {
    this.container.innerHTML = `
      <div class="error-message">
        <p>Error loading evidence ladder: ${error.message}</p>
      </div>
    `;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
