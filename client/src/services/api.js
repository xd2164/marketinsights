/**
 * API Service
 * Centralized API client for communicating with the backend
 */

const API_BASE = '/api';

export class ApiService {
  /**
   * Evidence API
   */
  static async getEvidence(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE}/evidence?${params}`);
    if (!response.ok) throw new Error('Failed to fetch evidence');
    return response.json();
  }

  static async getEvidenceById(id) {
    const response = await fetch(`${API_BASE}/evidence/${id}`);
    if (!response.ok) throw new Error('Failed to fetch evidence');
    return response.json();
  }

  static async createEvidence(data) {
    const response = await fetch(`${API_BASE}/evidence`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to create evidence');
    return response.json();
  }

  static async updateEvidence(id, data) {
    const response = await fetch(`${API_BASE}/evidence/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to update evidence');
    return response.json();
  }

  static async deleteEvidence(id) {
    const response = await fetch(`${API_BASE}/evidence/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to delete evidence');
    return response.json();
  }

  static async getEvidenceLadder() {
    const response = await fetch(`${API_BASE}/evidence/ladder/maturity`);
    if (!response.ok) throw new Error('Failed to fetch evidence ladder');
    return response.json();
  }

  static async getAnalyticsSummary() {
    const response = await fetch(`${API_BASE}/evidence/analytics/summary`);
    if (!response.ok) throw new Error('Failed to fetch analytics');
    return response.json();
  }

  /**
   * Knowledge Graph API
   */
  static async getInterventions() {
    const response = await fetch(`${API_BASE}/knowledge-graph/interventions`);
    if (!response.ok) throw new Error('Failed to fetch interventions');
    return response.json();
  }

  static async getIntervention(id) {
    const response = await fetch(`${API_BASE}/knowledge-graph/interventions/${id}`);
    if (!response.ok) throw new Error('Failed to fetch intervention');
    return response.json();
  }

  static async getPredictiveInsights(interventionId) {
    const response = await fetch(`${API_BASE}/knowledge-graph/predictive/${interventionId}`);
    if (!response.ok) throw new Error('Failed to fetch predictive insights');
    return response.json();
  }

  /**
   * Synthesis API
   */
  static async synthesize(query, options = {}) {
    const response = await fetch(`${API_BASE}/synthesis/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, ...options })
    });
    if (!response.ok) throw new Error('Failed to synthesize');
    return response.json();
  }

  static async analyzeVariation(interventionId) {
    const response = await fetch(`${API_BASE}/synthesis/variation/${interventionId}`);
    if (!response.ok) throw new Error('Failed to analyze variation');
    return response.json();
  }
}
