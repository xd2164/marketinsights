import { EvidenceSchema, EvidenceType, EvidenceMaturity } from '../models/evidence.js';

/**
 * Evidence Ladder Service
 * Manages evidence items and organizes them according to the ladder methodology
 */
export class EvidenceService {
  constructor() {
    // In-memory storage for now - replace with database
    this.evidence = [];
    this.nextId = 1;
  }

  /**
   * Get evidence with optional filters
   */
  async getEvidence(filters = {}, pagination = {}) {
    let filtered = [...this.evidence];

    // Apply filters
    if (filters.type) {
      filtered = filtered.filter(e => e.type === filters.type);
    }
    if (filters.maturity) {
      filtered = filtered.filter(e => e.maturity === filters.maturity);
    }
    if (filters.context) {
      filtered = filtered.filter(e => 
        e.context?.classroom === filters.context ||
        e.context?.school === filters.context ||
        e.context?.system === filters.context
      );
    }
    if (filters.intervention) {
      filtered = filtered.filter(e => 
        e.intervention?.id === filters.intervention ||
        e.intervention?.name === filters.intervention
      );
    }
    if (filters.startDate) {
      filtered = filtered.filter(e => e.date >= filters.startDate);
    }
    if (filters.endDate) {
      filtered = filtered.filter(e => e.date <= filters.endDate);
    }

    // Apply pagination
    const limit = pagination.limit || 100;
    const offset = pagination.offset || 0;
    const paginated = filtered.slice(offset, offset + limit);

    return {
      items: paginated,
      total: filtered.length,
      limit,
      offset
    };
  }

  /**
   * Get evidence by ID
   */
  async getEvidenceById(id) {
    return this.evidence.find(e => e.id === id);
  }

  /**
   * Create new evidence
   */
  async createEvidence(data) {
    const validated = EvidenceSchema.parse(data);
    const evidence = {
      ...validated,
      id: `ev_${this.nextId++}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.evidence.push(evidence);
    return evidence;
  }

  /**
   * Update evidence
   */
  async updateEvidence(id, data) {
    const index = this.evidence.findIndex(e => e.id === id);
    if (index === -1) return null;

    const existing = this.evidence[index];
    const validated = EvidenceSchema.partial().parse(data);
    const updated = {
      ...existing,
      ...validated,
      id: existing.id, // Preserve ID
      updatedAt: new Date().toISOString()
    };

    this.evidence[index] = updated;
    return updated;
  }

  /**
   * Delete evidence
   */
  async deleteEvidence(id) {
    const index = this.evidence.findIndex(e => e.id === id);
    if (index === -1) return false;
    this.evidence.splice(index, 1);
    return true;
  }

  /**
   * Get evidence organized by ladder (maturity/type)
   */
  async getEvidenceLadder() {
    const ladder = {
      experimental: [],
      quasi_experimental: [],
      implementation: [],
      qualitative: [],
      market: []
    };

    this.evidence.forEach(evidence => {
      if (ladder[evidence.type]) {
        ladder[evidence.type].push(evidence);
      }
    });

    // Sort each category by maturity and date
    Object.keys(ladder).forEach(type => {
      ladder[type].sort((a, b) => {
        const maturityOrder = {
          [EvidenceMaturity.EMERGING]: 1,
          [EvidenceMaturity.DEVELOPING]: 2,
          [EvidenceMaturity.MATURE]: 3,
          [EvidenceMaturity.ESTABLISHED]: 4
        };
        const maturityDiff = (maturityOrder[b.maturity] || 0) - (maturityOrder[a.maturity] || 0);
        if (maturityDiff !== 0) return maturityDiff;
        return new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt);
      });
    });

    return ladder;
  }

  /**
   * Get analytics summary
   */
  async getAnalyticsSummary() {
    const summary = {
      total: this.evidence.length,
      byType: {},
      byMaturity: {},
      byIntervention: {},
      confidenceDistribution: {
        high: 0, // > 0.7
        medium: 0, // 0.4 - 0.7
        low: 0 // < 0.4
      },
      temporal: {
        recent: 0, // Last 30 days
        lastQuarter: 0,
        lastYear: 0
      }
    };

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const quarterAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);

    this.evidence.forEach(evidence => {
      // By type
      summary.byType[evidence.type] = (summary.byType[evidence.type] || 0) + 1;

      // By maturity
      summary.byMaturity[evidence.maturity] = (summary.byMaturity[evidence.maturity] || 0) + 1;

      // By intervention
      const interventionName = evidence.intervention?.name || 'Unknown';
      summary.byIntervention[interventionName] = (summary.byIntervention[interventionName] || 0) + 1;

      // Confidence distribution
      const confidence = evidence.confidence || 0.5;
      if (confidence > 0.7) summary.confidenceDistribution.high++;
      else if (confidence >= 0.4) summary.confidenceDistribution.medium++;
      else summary.confidenceDistribution.low++;

      // Temporal
      const evidenceDate = new Date(evidence.date || evidence.createdAt);
      if (evidenceDate >= thirtyDaysAgo) summary.temporal.recent++;
      if (evidenceDate >= quarterAgo) summary.temporal.lastQuarter++;
      if (evidenceDate >= yearAgo) summary.temporal.lastYear++;
    });

    return summary;
  }
}
