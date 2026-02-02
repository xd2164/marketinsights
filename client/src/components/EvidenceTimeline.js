/**
 * Evidence Timeline Visualization
 * Shows evidence ladder as a historical timeline to understand education burden
 */

export class EvidenceTimeline {
  constructor(container) {
    this.container = container;
    this.evidence = [];
    this.timelineData = null;
  }

  async load() {
    try {
      const response = await fetch('/api/evidence');
      const data = await response.json();
      this.evidence = data.items || [];
      this.processTimelineData();
      this.render();
    } catch (error) {
      console.error('Error loading evidence timeline:', error);
      this.renderError(error);
    }
  }

  processTimelineData() {
    // Group evidence by year/month
    const byYear = {};
    const byIntervention = {};
    const cumulative = {
      total: 0,
      byType: {},
      byMaturity: {},
      interventions: new Set(),
      contexts: new Set()
    };

    this.evidence.forEach(evidence => {
      const date = new Date(evidence.date || evidence.createdAt);
      const year = date.getFullYear();
      const month = date.getMonth();
      const yearMonth = `${year}-${String(month + 1).padStart(2, '0')}`;

      // Group by time period
      if (!byYear[year]) {
        byYear[year] = {
          year,
          months: {},
          total: 0,
          interventions: new Set(),
          evidenceTypes: {},
          cumulative: { ...cumulative }
        };
      }
      if (!byYear[year].months[yearMonth]) {
        byYear[year].months[yearMonth] = [];
      }

      byYear[year].months[yearMonth].push(evidence);
      byYear[year].total++;
      if (evidence.intervention?.name) {
        byYear[year].interventions.add(evidence.intervention.name);
      }

      // Track by intervention
      const interventionName = evidence.intervention?.name || 'Unknown';
      if (!byIntervention[interventionName]) {
        byIntervention[interventionName] = {
          name: interventionName,
          evidence: [],
          firstSeen: date,
          lastSeen: date,
          totalEvidence: 0,
          contexts: new Set()
        };
      }
      byIntervention[interventionName].evidence.push(evidence);
      byIntervention[interventionName].totalEvidence++;
      if (date < byIntervention[interventionName].firstSeen) {
        byIntervention[interventionName].firstSeen = date;
      }
      if (date > byIntervention[interventionName].lastSeen) {
        byIntervention[interventionName].lastSeen = date;
      }

      // Update cumulative
      cumulative.total++;
      cumulative.byType[evidence.type] = (cumulative.byType[evidence.type] || 0) + 1;
      cumulative.byMaturity[evidence.maturity] = (cumulative.byMaturity[evidence.maturity] || 0) + 1;
      if (evidence.intervention?.name) {
        cumulative.interventions.add(evidence.intervention.name);
      }
      if (evidence.context) {
        if (evidence.context.gradeLevels) {
          evidence.context.gradeLevels.forEach(g => cumulative.contexts.add(g));
        }
        if (evidence.context.region) {
          evidence.context.region.forEach(r => cumulative.contexts.add(r));
        }
      }

      // Update cumulative for this year
      byYear[year].cumulative = { ...cumulative };
    });

    this.timelineData = {
      byYear: Object.values(byYear).sort((a, b) => a.year - b.year),
      byIntervention: Object.values(byIntervention),
      cumulative
    };
  }

  render() {
    if (!this.timelineData || this.timelineData.byYear.length === 0) {
      this.renderEmpty();
      return;
    }

    const html = `
      <div class="evidence-timeline">
        <div class="timeline-header">
          <h2>Evidence Timeline: Understanding Education Burden</h2>
          <p class="subtitle">Historical progression of evidence accumulation and intervention development</p>
        </div>

        <div class="timeline-stats">
          ${this.renderCumulativeStats()}
        </div>

        <div class="timeline-visualization">
          ${this.renderTimeline()}
        </div>

        <div class="intervention-timeline">
          <h3>Intervention Evidence Over Time</h3>
          ${this.renderInterventionTimeline()}
        </div>

        <div class="burden-analysis">
          <h3>Education Burden Analysis</h3>
          ${this.renderBurdenAnalysis()}
        </div>
      </div>
    `;

    this.container.innerHTML = html;
  }

  renderCumulativeStats() {
    const cum = this.timelineData.cumulative;
    return `
      <div class="cumulative-stats-grid">
        <div class="cumulative-stat">
          <div class="stat-icon">📊</div>
          <div class="stat-content">
            <div class="stat-value">${cum.total}</div>
            <div class="stat-label">Total Evidence Items</div>
          </div>
        </div>
        <div class="cumulative-stat">
          <div class="stat-icon">🎯</div>
          <div class="stat-content">
            <div class="stat-value">${cum.interventions.size}</div>
            <div class="stat-label">Unique Interventions</div>
          </div>
        </div>
        <div class="cumulative-stat">
          <div class="stat-icon">🌍</div>
          <div class="stat-content">
            <div class="stat-value">${cum.contexts.size}</div>
            <div class="stat-label">Context Dimensions</div>
          </div>
        </div>
        <div class="cumulative-stat">
          <div class="stat-icon">📈</div>
          <div class="stat-content">
            <div class="stat-value">${this.timelineData.byYear.length}</div>
            <div class="stat-label">Years of Evidence</div>
          </div>
        </div>
      </div>
    `;
  }

  renderTimeline() {
    const years = this.timelineData.byYear;
    const maxEvidence = Math.max(...years.map(y => y.total));
    
    return `
      <div class="timeline-container">
        ${years.map(year => {
          const heightPercent = (year.total / maxEvidence) * 100;
          const interventionCount = year.interventions.size;
          
          return `
            <div class="timeline-year" data-year="${year.year}">
              <div class="year-header">
                <span class="year-label">${year.year}</span>
                <span class="year-count">${year.total} items</span>
              </div>
              <div class="year-bar-container">
                <div class="year-bar" style="height: ${heightPercent}%">
                  <div class="bar-tooltip">
                    <strong>${year.year}</strong><br>
                    ${year.total} evidence items<br>
                    ${interventionCount} interventions<br>
                    Cumulative: ${year.cumulative.total} total
                  </div>
                </div>
              </div>
              <div class="year-details">
                <div class="evidence-types">
                  ${Object.entries(year.cumulative.byType).slice(0, 3).map(([type, count]) => 
                    `<span class="type-badge" data-type="${type}">${this.formatType(type)}: ${count}</span>`
                  ).join('')}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  renderInterventionTimeline() {
    const interventions = this.timelineData.byIntervention
      .sort((a, b) => a.firstSeen - b.firstSeen)
      .slice(0, 20); // Top 20 by evidence count

    const earliestYear = Math.min(...interventions.map(i => i.firstSeen.getFullYear()));
    const latestYear = Math.max(...interventions.map(i => i.lastSeen.getFullYear()));
    const yearRange = latestYear - earliestYear + 1;

    return `
      <div class="intervention-timeline-container">
        ${interventions.map(intervention => {
          const startYear = intervention.firstSeen.getFullYear();
          const endYear = intervention.lastSeen.getFullYear();
          const duration = endYear - startYear + 1;
          const leftPercent = ((startYear - earliestYear) / yearRange) * 100;
          const widthPercent = (duration / yearRange) * 100;
          const intensity = Math.min(intervention.totalEvidence / 10, 1);

          return `
            <div class="intervention-bar" 
                 style="left: ${leftPercent}%; width: ${widthPercent}%; opacity: ${0.5 + intensity * 0.5}"
                 data-intervention="${this.escapeHtml(intervention.name)}"
                 title="${intervention.name}: ${intervention.totalEvidence} evidence items (${startYear}-${endYear})">
              <div class="intervention-label">${this.truncate(intervention.name, 20)}</div>
            </div>
          `;
        }).join('')}
        <div class="timeline-axis">
          ${Array.from({ length: yearRange }, (_, i) => {
            const year = earliestYear + i;
            return `<div class="axis-tick" style="left: ${(i / yearRange) * 100}%">${year}</div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  renderBurdenAnalysis() {
    const cum = this.timelineData.cumulative;
    const evidencePerIntervention = cum.total / cum.interventions.size;
    const years = this.timelineData.byYear.length;
    const evidencePerYear = cum.total / years;

    return `
      <div class="burden-metrics">
        <div class="burden-card">
          <h4>Evidence Density</h4>
          <div class="burden-value">${evidencePerIntervention.toFixed(1)}</div>
          <p>Evidence items per intervention</p>
        </div>
        <div class="burden-card">
          <h4>Accumulation Rate</h4>
          <div class="burden-value">${evidencePerYear.toFixed(1)}</div>
          <p>Evidence items per year</p>
        </div>
        <div class="burden-card">
          <h4>Evidence Diversity</h4>
          <div class="burden-value">${Object.keys(cum.byType).length}</div>
          <p>Evidence types represented</p>
        </div>
        <div class="burden-card">
          <h4>Context Coverage</h4>
          <div class="burden-value">${cum.contexts.size}</div>
          <p>Unique context dimensions</p>
        </div>
      </div>

      <div class="burden-breakdown">
        <div class="breakdown-section">
          <h4>Evidence by Type</h4>
          <div class="breakdown-chart">
            ${Object.entries(cum.byType).map(([type, count]) => {
              const percent = (count / cum.total) * 100;
              return `
                <div class="breakdown-item">
                  <div class="breakdown-label">
                    <span class="type-indicator" data-type="${type}"></span>
                    ${this.formatType(type)}
                  </div>
                  <div class="breakdown-bar">
                    <div class="breakdown-fill" style="width: ${percent}%"></div>
                  </div>
                  <div class="breakdown-value">${count} (${percent.toFixed(1)}%)</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="breakdown-section">
          <h4>Evidence by Maturity</h4>
          <div class="breakdown-chart">
            ${Object.entries(cum.byMaturity).map(([maturity, count]) => {
              const percent = (count / cum.total) * 100;
              return `
                <div class="breakdown-item">
                  <div class="breakdown-label">${this.formatMaturity(maturity)}</div>
                  <div class="breakdown-bar">
                    <div class="breakdown-fill" style="width: ${percent}%"></div>
                  </div>
                  <div class="breakdown-value">${count} (${percent.toFixed(1)}%)</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  formatType(type) {
    const types = {
      experimental: 'Experimental',
      quasi_experimental: 'Quasi-Experimental',
      implementation: 'Implementation',
      qualitative: 'Qualitative',
      market: 'Market'
    };
    return types[type] || type;
  }

  formatMaturity(maturity) {
    const maturities = {
      emerging: 'Emerging',
      developing: 'Developing',
      mature: 'Mature',
      established: 'Established'
    };
    return maturities[maturity] || maturity;
  }

  truncate(str, length) {
    return str.length > length ? str.substring(0, length) + '...' : str;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  renderEmpty() {
    this.container.innerHTML = `
      <div class="empty-timeline">
        <p>No evidence data available for timeline visualization.</p>
        <p>Import evidence data to see the historical progression.</p>
      </div>
    `;
  }

  renderError(error) {
    this.container.innerHTML = `
      <div class="error-message">
        <p>Error loading timeline: ${error.message}</p>
      </div>
    `;
  }
}
