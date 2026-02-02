/**
 * WWC vs Learning-Oriented Comparison Visualization
 * Shows the contrast between retrospective proof and learning-oriented evidence
 */

export class WWCComparison {
  constructor(container) {
    this.container = container;
    this.data = null;
  }

  async load() {
    try {
      const response = await fetch('/api/wwc/comparison');
      this.data = await response.json();
      this.render();
    } catch (error) {
      console.error('Error loading WWC comparison:', error);
      this.renderError(error);
    }
  }

  render() {
    if (!this.data) return;

    const html = `
      <div class="wwc-comparison">
        <div class="comparison-header">
          <h2>From Retrospective Proof to Learning-Oriented Evidence</h2>
          <p class="subtitle">Comparing WWC's approach with the new learning-centered model</p>
        </div>

        <div class="comparison-grid">
          ${this.renderWWCApproach()}
          ${this.renderLearningOrientedApproach()}
        </div>

        <div class="comparison-stats">
          ${this.renderStats()}
        </div>

        <div class="key-differences">
          <h3>Key Differences</h3>
          ${this.renderDifferences()}
        </div>
      </div>
    `;

    this.container.innerHTML = html;
  }

  renderWWCApproach() {
    const wwc = this.data.wwc;
    return `
      <div class="approach-card wwc-approach">
        <div class="approach-header">
          <h3>What Works Clearinghouse</h3>
          <span class="approach-badge retrospective">Retrospective</span>
        </div>
        <div class="approach-content">
          <div class="core-question">
            <strong>Core Question:</strong> "Does it work?"
          </div>
          <div class="focus">
            <strong>Focus:</strong> ${this.data.differences.retrospective.focus}
          </div>
          <div class="stats-mini">
            <div class="stat-item">
              <span class="stat-value">${wwc.total}</span>
              <span class="stat-label">Studies</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">${wwc.contextVariation.gradeLevels}</span>
              <span class="stat-label">Grade Levels</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">${wwc.contextVariation.regions}</span>
              <span class="stat-label">Regions</span>
            </div>
          </div>
          <div class="strengths">
            <h4>Strengths</h4>
            <ul>
              ${this.data.differences.retrospective.strengths.map(s => `<li>${s}</li>`).join('')}
            </ul>
          </div>
          <div class="limitations">
            <h4>Limitations</h4>
            <ul>
              ${this.data.differences.retrospective.limitations.map(l => `<li>${l}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  renderLearningOrientedApproach() {
    const lo = this.data.learningOriented;
    return `
      <div class="approach-card learning-oriented">
        <div class="approach-header">
          <h3>Learning-Oriented Evidence</h3>
          <span class="approach-badge predictive">Predictive</span>
        </div>
        <div class="approach-content">
          <div class="core-question">
            <strong>Core Questions:</strong> "When, for whom, and under what conditions does it work?"
          </div>
          <div class="focus">
            <strong>Focus:</strong> ${this.data.differences.learningOriented.focus}
          </div>
          <div class="stats-mini">
            <div class="stat-item">
              <span class="stat-value">${lo.total}</span>
              <span class="stat-label">Evidence Items</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">${lo.contextVariation.gradeLevels}</span>
              <span class="stat-label">Grade Levels</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">${lo.contextVariation.regions}</span>
              <span class="stat-label">Regions</span>
            </div>
          </div>
          <div class="strengths">
            <h4>Strengths</h4>
            <ul>
              ${this.data.differences.learningOriented.strengths.map(s => `<li>${s}</li>`).join('')}
            </ul>
          </div>
          <div class="limitations">
            <h4>Considerations</h4>
            <ul>
              ${this.data.differences.learningOriented.limitations.map(l => `<li>${l}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  renderStats() {
    return `
      <div class="stats-grid">
        <div class="stat-card">
          <h4>WWC Evidence</h4>
          <div class="stat-number">${this.data.wwc.total}</div>
          <p>Retrospective studies</p>
        </div>
        <div class="stat-card">
          <h4>Learning-Oriented</h4>
          <div class="stat-number">${this.data.learningOriented.total}</div>
          <p>Evidence items</p>
        </div>
        <div class="stat-card">
          <h4>Context Diversity</h4>
          <div class="stat-number">${this.data.learningOriented.contextVariation.diversity}</div>
          <p>Contextual dimensions</p>
        </div>
      </div>
    `;
  }

  renderDifferences() {
    return `
      <div class="differences-grid">
        <div class="difference-item">
          <h4>Question Framing</h4>
          <p><strong>WWC:</strong> "Does it work?"</p>
          <p><strong>Learning-Oriented:</strong> "When, for whom, and under what conditions?"</p>
        </div>
        <div class="difference-item">
          <h4>Evidence Treatment</h4>
          <p><strong>WWC:</strong> Aggregates to average effects</p>
          <p><strong>Learning-Oriented:</strong> Surfaces variation as signal</p>
        </div>
        <div class="difference-item">
          <h4>Temporal Orientation</h4>
          <p><strong>WWC:</strong> Retrospective validation</p>
          <p><strong>Learning-Oriented:</strong> Forward-looking prediction</p>
        </div>
        <div class="difference-item">
          <h4>Decision Support</h4>
          <p><strong>WWC:</strong> Quality gate for past performance</p>
          <p><strong>Learning-Oriented:</strong> Real-time adaptation guidance</p>
        </div>
      </div>
    `;
  }

  renderError(error) {
    this.container.innerHTML = `
      <div class="error-message">
        <p>Error loading comparison: ${error.message}</p>
      </div>
    `;
  }
}
