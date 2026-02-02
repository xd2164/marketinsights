// Main application entry point
export function createApp() {
  const app = {
    mount(selector) {
      const container = document.querySelector(selector);
      if (!container) {
        console.error(`Container ${selector} not found`);
        return;
      }

      // Initialize the application
      this.render(container);
      this.setupEventListeners();
    },

    render(container) {
      container.innerHTML = `
        <div class="app">
          <header class="app-header">
            <h1>Evidence Ladder</h1>
            <p class="subtitle">Learning-Centered Predictive Evidence Infrastructure</p>
          </header>
          
          <nav class="main-nav">
            <a href="#dashboard" class="nav-link active">Dashboard</a>
            <a href="#evidence" class="nav-link">Evidence</a>
            <a href="#knowledge-graph" class="nav-link">Knowledge Graph</a>
            <a href="#synthesis" class="nav-link">Synthesis</a>
            <a href="#analytics" class="nav-link">Analytics</a>
            <a href="#wwc-comparison" class="nav-link">WWC Comparison</a>
            <a href="#timeline" class="nav-link">Timeline</a>
            <a href="#ai-models" class="nav-link">AI Models</a>
          </nav>

          <main class="main-content" id="main-content">
            <div class="dashboard">
              <section class="stats-grid">
                <div class="stat-card">
                  <h3>Total Evidence</h3>
                  <p class="stat-value" id="total-evidence">0</p>
                </div>
                <div class="stat-card">
                  <h3>Interventions</h3>
                  <p class="stat-value" id="total-interventions">0</p>
                </div>
                <div class="stat-card">
                  <h3>Contexts</h3>
                  <p class="stat-value" id="total-contexts">0</p>
                </div>
                <div class="stat-card">
                  <h3>Confidence</h3>
                  <p class="stat-value" id="avg-confidence">0%</p>
                </div>
              </section>

              <section class="evidence-ladder-viz">
                <h2>Evidence Ladder</h2>
                <div id="ladder-visualization"></div>
              </section>

              <section class="evidence-timeline-section">
                <h2>Evidence Timeline</h2>
                <div id="timeline-visualization"></div>
              </section>

              <section class="recent-evidence">
                <h2>Recent Evidence</h2>
                <div id="recent-evidence-list"></div>
              </section>
            </div>
          </main>
        </div>
      `;
    },

    setupEventListeners() {
      // Navigation
      document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          this.handleNavigation(link.getAttribute('href'));
        });
      });

      // Load initial data
      this.loadDashboardData();
    },

    async handleNavigation(route) {
      // Update active nav
      document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === route) {
          link.classList.add('active');
        }
      });

      // Load route content
      const mainContent = document.getElementById('main-content');
      switch(route) {
        case '#dashboard':
          await this.loadDashboard();
          break;
        case '#evidence':
          await this.loadEvidenceView();
          break;
        case '#knowledge-graph':
          await this.loadKnowledgeGraphView();
          break;
        case '#synthesis':
          await this.loadSynthesisView();
          break;
        case '#analytics':
          await this.loadAnalyticsView();
          break;
        case '#wwc-comparison':
          await this.loadWWCComparison();
          break;
        case '#timeline':
          await this.loadTimeline();
          break;
        case '#ai-models':
          await this.loadAIModelsDashboard();
          break;
        case '#market-insights':
          await this.loadMarketInsightsView();
          break;
      }
    },

    async loadDashboardData() {
      try {
        const response = await fetch('/api/evidence/analytics/summary');
        const data = await response.json();
        
        document.getElementById('total-evidence').textContent = data.total || 0;
        // Update other stats as needed
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      }
    },

    async loadDashboard() {
      const mainContent = document.getElementById('main-content');
      mainContent.innerHTML = `
        <div class="dashboard">
          <section class="stats-grid">
            <div class="stat-card">
              <h3>Total Evidence</h3>
              <p class="stat-value" id="total-evidence">0</p>
            </div>
            <div class="stat-card">
              <h3>Interventions</h3>
              <p class="stat-value" id="total-interventions">0</p>
            </div>
            <div class="stat-card">
              <h3>Contexts</h3>
              <p class="stat-value" id="total-contexts">0</p>
            </div>
            <div class="stat-card">
              <h3>Confidence</h3>
              <p class="stat-value" id="avg-confidence">0%</p>
            </div>
          </section>

          <section class="evidence-ladder-viz">
            <h2>Evidence Ladder</h2>
            <div id="ladder-visualization"></div>
          </section>

          <section class="recent-evidence">
            <h2>Recent Evidence</h2>
            <div id="recent-evidence-list"></div>
          </section>
        </div>
      `;
      
      await this.loadDashboardData();
      await this.loadLadderVisualization();
      await this.loadTimelineVisualization();
    },

    async loadTimelineVisualization() {
      const { EvidenceTimeline } = await import('./components/EvidenceTimeline.js');
      const container = document.getElementById('timeline-visualization');
      if (container) {
        const timeline = new EvidenceTimeline(container);
        await timeline.load();
      }
    },

    async loadLadderVisualization() {
      const { EvidenceLadder } = await import('./components/EvidenceLadder.js');
      const container = document.getElementById('ladder-visualization');
      if (container) {
        const ladder = new EvidenceLadder(container);
        await ladder.load();
      }
    },

    async loadEvidenceView() {
      // Evidence view implementation
    },

    async loadKnowledgeGraphView() {
      // Knowledge graph view implementation
    },

    async loadSynthesisView() {
      // Synthesis view implementation
    },

    async loadAnalyticsView() {
      // Analytics view implementation
    },

    async loadWWCComparison() {
      const mainContent = document.getElementById('main-content');
      mainContent.innerHTML = `
        <div id="wwc-comparison-container"></div>
      `;
      
      const { WWCComparison } = await import('./components/WWCComparison.js');
      const container = document.getElementById('wwc-comparison-container');
      if (container) {
        const comparison = new WWCComparison(container);
        await comparison.load();
      }
    },

    async loadTimeline() {
      const mainContent = document.getElementById('main-content');
      mainContent.innerHTML = `
        <div id="timeline-container"></div>
      `;
      
      const { EvidenceTimeline } = await import('./components/EvidenceTimeline.js');
      const container = document.getElementById('timeline-container');
      if (container) {
        const timeline = new EvidenceTimeline(container);
        await timeline.load();
      }
    },

    async loadAIModelsDashboard() {
      const mainContent = document.getElementById('main-content');
      mainContent.innerHTML = `<div id="ai-models-dashboard"></div>`;
      const { ArtificialAnalysisDashboard } = await import('./components/ArtificialAnalysisDashboard.js');
      const container = document.getElementById('ai-models-dashboard');
      if (container) {
        const dashboard = new ArtificialAnalysisDashboard(container);
        await dashboard.load();
      }
    }
  };

  return app;
}
